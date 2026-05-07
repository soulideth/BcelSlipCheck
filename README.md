# BCEL Slip Verification (OneProof)

This project is a standalone tool to verify BCEL OnePay transaction slips using the BCEL OneProof API.

## Project Structure

- `backend/`: Node.js Express server providing a public API for QR decoding and verification.
- `frontend/`: Vite React application with a premium UI for scanning and displaying verification results.

## Prerequisites

- Node.js (v16 or higher)
- npm or yarn

## Getting Started

### 1. Backend

```bash
cd backend
npm install
npm run dev # or node index.js
```

The backend runs on `http://localhost:5000`.

### 2. Frontend

```bash
cd frontend
npm install
npm run dev
```

The frontend runs on `http://localhost:5173`.

## Features

- **QR Scanner**: Scan BCEL OnePay QR codes directly from your camera.
- **Image Upload**: Upload a slip image to decode the QR and verify.
- **Manual Input**: Manually paste a QR string for verification.
- **Real-time Verification**: Connects directly to the BCEL OneProof API for live verification.
- **Premium UI**: Modern dark-themed interface with smooth animations and responsive design.

## Technical Details

- **Backend**: Express.js, Axios, EMV QR Parser logic.
- **Frontend**: React, Vite, MUI, Framer Motion, Lucide Icons, react-qr-reader.
