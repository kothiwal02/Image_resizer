const multer = require('multer');

// Configure memory storage to keep files in RAM buffers
const storage = multer.memoryStorage();

// File filter to validate acceptable file formats
const fileFilter = (req, file, cb) => {
  const allowedTypes = [
    'image/png',
    'image/jpeg',
    'image/jpg',
    'image/webp',
    'image/avif'
  ];

  if (allowedTypes.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new Error('Invalid file type. Supported formats: PNG, JPG, JPEG, WebP, AVIF'), false);
  }
};

// Multer upload middleware setup with a strict 10MB size limit
const upload = multer({
  storage: storage,
  limits: {
    fileSize: 10 * 1024 * 1024, // 10MB
  },
  fileFilter: fileFilter,
});

module.exports = upload;
