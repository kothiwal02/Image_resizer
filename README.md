# Image Optimization Platform

Image Optimization is a high-performance, full-stack MERN (MongoDB, Express, React, Node.js) web utility designed for secure in-memory image resizing, cross-format conversions, watermarking, and exact file size (KB) targeting. 

By leveraging the server-side **Sharp Library**, the platform executes fast binary-search optimization routines entirely in RAM, ensuring zero permanent file footprint on the local server disk.

---

## 🚀 Core Features

### 1. **Batch Uploading & Bulk Resizing**
* Select and optimize up to 10 images concurrently.
* View individual progress bars, original vs. compressed dimensions, and percentage savings.
* Download all processed assets at once with a single click.

### 2. **Canvas Fit & Padding Control**
* **Fit Modes**: Choose between `Cover` (autocrop scale), `Contain` (fit with borders), `Inside` (preserve bounds), and `Fill` (stretch to fit).
* **Color Letterboxing**: Customize padding border hex colors or make them transparent when utilizing the `Contain` fit mode.

### 3. **Text & Image Logo Watermarks**
* **Text Watermarks**: Input custom text strings, change typography size, modify hex colors, and set opacity sliders.
* **Logo Watermarks**: Drag and drop a PNG brand logo. Decoded and composited proportionally in-memory.
* **Alignment Grid**: Position watermarks in any corner or the center using alignment grids.

### 4. **Real-time File Size Estimator**
* Employs client-side **Bits-Per-Pixel (BPP)** estimation formulas to display estimated output file sizes dynamically in the console as you adjust settings.

### 5. **Mobile-First Responsive Design**
* Desktop left-side navigation panel collapses into a compact top header bar with a sliding drawers menu on tablets and mobile phones.

---

## 🛠️ Monorepo Structure

```
manage-images/
├── backend/            # Express Node Server Layer
│   ├── config/         # Database configs
│   ├── controllers/    # Sharp optimization algorithms & DB metrics logging
│   ├── middleware/     # Multer memory buffer upload filters
│   ├── models/         # Mongoose DB schema
│   ├── routes/         # Public router gateways
│   └── server.js       # Entry server setups with security controls
├── frontend/           # React Client Layer
│   ├── src/
│   │   ├── components/ # Drag zones, sliders, controls grids
│   │   ├── pages/      # Workspace control card & analytics panels
│   │   ├── index.css   # Glassmorphic layout rules and responsive designs
│   │   └── App.jsx     # Main central container mounts
│   └── index.html      # SEO titles and tags configuration
└── README.md           # Documentation guide
```

---

## 🔌 API Reference Guide

All image processing requests are public and do not require account onboarding tokens:

| Action | HTTP Method | Endpoint | Description |
|---|---|---|---|
| **Process Image** | `POST` | `/api/images/process` | Optimizes and streams back binary buffers |
| **Get History** | `GET` | `/api/images/history` | Fetches lists of previous operations |
| **Get Stats** | `GET` | `/api/images/analytics` | Aggregates space savings & format counts |
| **Delete Log** | `DELETE` | `/api/images/history/:id` | Removes individual log entry |
| **Clear logs** | `DELETE` | `/api/images/history` | Deletes entire history collection |

---

## 🚦 How to Setup & Run

Follow these instructions to run the platform locally in your VS Code terminals:

### 1. Prerequisite Checklist
* Make sure **Node.js** (v18+) is installed on your computer.
* Ensure a local instance of **MongoDB** is running on port `27017` (the backend includes an auto-warning fallback, allowing Guest Mode optimization to work even if MongoDB is offline).

### 2. Start Backend API Server
Open a terminal tab in VS Code and run:
```bash
cd backend
npm install       # Install Node dependencies
npm run dev       # Starts Nodemon watcher on port 5000
```

### 3. Start React Frontend Client
Open a second terminal tab in VS Code and run:
```bash
cd frontend
npm install       # Install Vite dependencies
npm run dev       # Starts Vite hot-reload on port 3000
```

Now open **[http://localhost:3000](http://localhost:3000)** in your browser!
