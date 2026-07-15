const sharp = require('sharp');
const ImageHistory = require('../models/ImageHistory');
const { getDbStatus } = require('../config/db');

// @desc    Process uploaded image (Resize, convert, compress to target KB)
// @route   POST /api/images/process
// @access  Public (Optional Auth - saves to history if authenticated)
const processImage = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ success: false, message: 'Please upload an image' });
    }

    const {
      maintainAspectRatio = 'true',
      format,
      fit = 'inside',
      background = '#00000000',
      watermarkType = 'none',
      watermarkText = '',
      watermarkColor = '#ffffff',
      watermarkOpacity = '0.5',
      watermarkSize = '24',
      watermarkPosition = 'southeast',
      watermarkImage = '',
      watermarkImageSize = '15',
    } = req.body;

    let width = req.body.width ? parseInt(req.body.width) : null;
    let height = req.body.height ? parseInt(req.body.height) : null;
    let targetKb = req.body.targetKb ? parseInt(req.body.targetKb) : null;

    const originalName = req.file.originalname;
    const originalSize = req.file.buffer.length;

    // Initialize sharp pipeline with input buffer
    let pipeline = sharp(req.file.buffer);

    // Fetch original metadata
    const metadata = await pipeline.metadata();
    const originalFormat = metadata.format;
    const originalWidth = metadata.width;
    const originalHeight = metadata.height;

    // Determine target format
    let targetFormat = format ? format.toLowerCase() : originalFormat;
    if (targetFormat === 'jpg') targetFormat = 'jpeg';

    // 1. Resizing & Fit mode canvas calculations
    if (width || height) {
      const resizeOptions = {
        fit: fit,
        background: background
      };
      // Aspect ratio lock bypasses fill stretching
      if (maintainAspectRatio === 'true' && fit === 'fill') {
        resizeOptions.fit = 'inside';
      }
      pipeline = pipeline.resize(width, height, resizeOptions);
    }

    // Lock dimensions of the resized canvas to apply watermarks correctly
    let resizedBuffer = await pipeline.toBuffer();
    const resizedMetadata = await sharp(resizedBuffer).metadata();
    const w = resizedMetadata.width;
    const h = resizedMetadata.height;

    let watermarkApplied = false;
    let watermarkedPipeline = sharp(resizedBuffer);

    // 2. SVG-based Text Watermark Overlay
    if (watermarkType === 'text' && watermarkText) {
      const fontSize = parseInt(watermarkSize) || 24;
      
      let x = '92%';
      let y = '92%';
      let anchor = 'end';
      if (watermarkPosition === 'northwest') {
        x = '8%'; y = '8%'; anchor = 'start';
      } else if (watermarkPosition === 'northeast') {
        x = '92%'; y = '8%'; anchor = 'end';
      } else if (watermarkPosition === 'center') {
        x = '50%'; y = '50%'; anchor = 'middle';
      } else if (watermarkPosition === 'southwest') {
        x = '8%'; y = '92%'; anchor = 'start';
      } else if (watermarkPosition === 'southeast') {
        x = '92%'; y = '92%'; anchor = 'end';
      }

      const svgText = `
        <svg width="${w}" height="${h}">
          <text
            x="${x}"
            y="${y}"
            font-family="sans-serif"
            font-size="${fontSize}px"
            font-weight="bold"
            fill="${watermarkColor}"
            fill-opacity="${watermarkOpacity}"
            text-anchor="${anchor}"
            dominant-baseline="middle"
          >${watermarkText}</text>
        </svg>
      `;
      const svgBuffer = Buffer.from(svgText);
      watermarkedPipeline = watermarkedPipeline.composite([{ input: svgBuffer, blend: 'over' }]);
      watermarkApplied = true;
    } 
    // 3. Base64-decoded PNG Image Watermark Overlay
    else if (watermarkType === 'image' && watermarkImage) {
      try {
        const base64Data = watermarkImage.replace(/^data:image\/\w+;base64,/, "");
        const watermarkBuffer = Buffer.from(base64Data, 'base64');
        const watermarkPercent = parseInt(watermarkImageSize) || 15;
        const watermarkW = Math.round(w * (watermarkPercent / 100));

        let watermarkImgPipeline = sharp(watermarkBuffer).resize(watermarkW);
        if (watermarkOpacity) {
          const op = parseFloat(watermarkOpacity);
          // Apply multiplier to alpha channel to modulate transparency
          watermarkImgPipeline = watermarkImgPipeline.linear([1, 1, 1, op], [0, 0, 0, 0]);
        }
        
        const resizedWatermarkBuffer = await watermarkImgPipeline.png().toBuffer();
        
        watermarkedPipeline = watermarkedPipeline.composite([{
          input: resizedWatermarkBuffer,
          gravity: watermarkPosition,
          blend: 'over'
        }]);
        watermarkApplied = true;
      } catch (err) {
        console.error('Failed to apply image watermark:', err.message);
      }
    }

    if (watermarkApplied) {
      pipeline = sharp(await watermarkedPipeline.toBuffer());
    } else {
      pipeline = sharp(resizedBuffer);
    }

    // Convert to target format stream type
    if (targetFormat === 'jpeg' || targetFormat === 'jpg') {
      pipeline = pipeline.jpeg();
    } else if (targetFormat === 'png') {
      pipeline = pipeline.png();
    } else if (targetFormat === 'webp') {
      pipeline = pipeline.webp();
    } else if (targetFormat === 'avif') {
      pipeline = pipeline.avif();
    }

    let processedBuffer;
    let optimizedSize;

    // 2. Quality Search Logic for Exact Target KB
    if (targetKb && targetKb > 0) {
      const targetBytes = targetKb * 1024;
      let low = 1;
      let high = 100;
      let bestQuality = 80;
      let bestBuffer = null;

      // Binary search over quality parameters (0-100)
      for (let i = 0; i < 8; i++) {
        const mid = Math.floor((low + high) / 2);
        let tempPipeline = pipeline.clone();

        if (targetFormat === 'jpeg' || targetFormat === 'jpg') {
          tempPipeline = tempPipeline.jpeg({ quality: mid });
        } else if (targetFormat === 'webp') {
          tempPipeline = tempPipeline.webp({ quality: mid });
        } else if (targetFormat === 'avif') {
          tempPipeline = tempPipeline.avif({ quality: mid });
        } else if (targetFormat === 'png') {
          // Sharp uses quantization palette if quality is specified for PNG
          tempPipeline = tempPipeline.png({ quality: mid, effort: 6 });
        }

        const tempBuffer = await tempPipeline.toBuffer();
        const tempSize = tempBuffer.length;

        if (tempSize <= targetBytes) {
          // File fits under target size. Record it and try to search for higher quality
          bestQuality = mid;
          bestBuffer = tempBuffer;
          low = mid + 1;
        } else {
          // File is too large. Decrease the quality bounds
          high = mid - 1;
        }
      }

      // Fallback: If even quality 1 is larger than target bytes, use the lowest quality buffer
      if (!bestBuffer) {
        let tempPipeline = pipeline.clone();
        if (targetFormat === 'jpeg' || targetFormat === 'jpg') {
          tempPipeline = tempPipeline.jpeg({ quality: 1 });
        } else if (targetFormat === 'webp') {
          tempPipeline = tempPipeline.webp({ quality: 1 });
        } else if (targetFormat === 'avif') {
          tempPipeline = tempPipeline.avif({ quality: 1 });
        } else if (targetFormat === 'png') {
          tempPipeline = tempPipeline.png({ quality: 1, effort: 6 });
        }
        bestBuffer = await tempPipeline.toBuffer();
      }

      processedBuffer = bestBuffer;
      optimizedSize = processedBuffer.length;
    } else {
      // Visually lossless direct compression when target KB is not specified
      if (targetFormat === 'jpeg' || targetFormat === 'jpg') {
        pipeline = pipeline.jpeg({ quality: 95 });
      } else if (targetFormat === 'webp') {
        pipeline = pipeline.webp({ quality: 95 });
      } else if (targetFormat === 'avif') {
        pipeline = pipeline.avif({ quality: 95 });
      } else if (targetFormat === 'png') {
        pipeline = pipeline.png({ effort: 6 });
      }
      processedBuffer = await pipeline.toBuffer();
      optimizedSize = processedBuffer.length;
    }

    // Retrieve final dimensions from processed buffer
    const finalMetadata = await sharp(processedBuffer).metadata();
    const finalWidth = finalMetadata.width || width || originalWidth;
    const finalHeight = finalMetadata.height || height || originalHeight;

    const savedSpaceBytes = Math.max(0, originalSize - optimizedSize);
    const savedSpacePercentage = parseFloat(((savedSpaceBytes / originalSize) * 100).toFixed(2));

    // Store history record if database is online
    if (getDbStatus()) {
      await ImageHistory.create({
        originalName: originalName,
        originalSize: originalSize,
        optimizedSize: optimizedSize,
        savedSpacePercentage: savedSpacePercentage,
        dimensions: {
          width: finalWidth,
          height: finalHeight,
        },
        format: targetFormat.toUpperCase(),
      });
    }

    // Expose metadata through custom response headers and stream binary image
    res.set({
      'Access-Control-Expose-Headers': 'x-original-name, x-original-size, x-optimized-size, x-saved-space-percentage, x-width, x-height, x-format',
      'Content-Type': `image/${targetFormat}`,
      'Content-Disposition': `attachment; filename="optimized_${originalName.split('.')[0]}.${targetFormat}"`,
      'x-original-name': encodeURIComponent(originalName),
      'x-original-size': originalSize,
      'x-optimized-size': optimizedSize,
      'x-saved-space-percentage': savedSpacePercentage,
      'x-width': finalWidth,
      'x-height': finalHeight,
      'x-format': targetFormat.toUpperCase(),
    });

    return res.send(processedBuffer);
  } catch (error) {
    console.error('Image processing error:', error);
    return res.status(500).json({ success: false, message: error.message || 'Image processing failed' });
  }
};

// @desc    Get user's processed images history log
// @route   GET /api/images/history
// @access  Private
const getUserHistory = async (req, res) => {
  try {
    const history = await ImageHistory.find()
      .sort({ processedAt: -1 });

    return res.json({ success: true, count: history.length, data: history });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ success: false, message: 'Server error fetching history' });
  }
};

// @desc    Get aggregated user analytics (space saved, counts)
// @route   GET /api/images/analytics
// @access  Private
const getUserAnalytics = async (req, res) => {
  try {
    const analytics = await ImageHistory.aggregate([
      {
        $group: {
          _id: null,
          totalProcessed: { $sum: 1 },
          totalOriginalSize: { $sum: '$originalSize' },
          totalOptimizedSize: { $sum: '$optimizedSize' },
        },
      },
    ]);

    // Format distribution stats
    const formatStats = await ImageHistory.aggregate([
      {
        $group: {
          _id: '$format',
          count: { $sum: 1 },
        },
      },
    ]);

    const formattedFormats = formatStats.map((item) => ({
      format: item._id,
      count: item.count,
    }));

    if (analytics.length === 0) {
      return res.json({
        success: true,
        data: {
          totalProcessed: 0,
          totalOriginalSize: 0,
          totalOptimizedSize: 0,
          totalSavedSpace: 0,
          formats: [],
        },
      });
    }

    const { totalProcessed, totalOriginalSize, totalOptimizedSize } = analytics[0];
    const totalSavedSpace = Math.max(0, totalOriginalSize - totalOptimizedSize);

    return res.json({
      success: true,
      data: {
        totalProcessed,
        totalOriginalSize,
        totalOptimizedSize,
        totalSavedSpace,
        formats: formattedFormats,
      },
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ success: false, message: 'Server error fetching analytics' });
  }
};

// @desc    Delete single history entry
// @route   DELETE /api/images/history/:id
// @access  Private
const deleteHistoryItem = async (req, res) => {
  try {
    const historyItem = await ImageHistory.findById(req.params.id);

    if (!historyItem) {
      return res.status(404).json({ success: false, message: 'History record not found' });
    }

    await historyItem.deleteOne();
    return res.json({ success: true, message: 'History record removed' });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ success: false, message: 'Server error deleting history record' });
  }
};

// @desc    Clear entire user history log
// @route   DELETE /api/images/history
// @access  Private
const clearUserHistory = async (req, res) => {
  try {
    await ImageHistory.deleteMany({});
    return res.json({ success: true, message: 'History cleared successfully' });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ success: false, message: 'Server error clearing history' });
  }
};

module.exports = {
  processImage,
  getUserHistory,
  getUserAnalytics,
  deleteHistoryItem,
  clearUserHistory,
};
