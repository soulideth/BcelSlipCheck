import React, { useState, useRef, useEffect } from 'react';
import axios from 'axios';
import { QrReader } from 'react-qr-reader';
import jsQR from 'jsqr';
import OneProofSlipCard from './components/OneProofSlipCard';
import {
  Container,
  Box,
  Typography,
  Button,
  CircularProgress,
  IconButton,
  Alert,
  Stack,
  Paper,
  Fade,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Tooltip,
  Link
} from '@mui/material';
import {
  Camera as CameraIcon,
  Image as ImageIcon,
  CheckCircle as CheckIcon,
  X as CloseIcon,
  RefreshCcw as RefreshIcon,
  Info as InfoIcon,
  Maximize as MaximizeIcon
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const API_BASE_URL = 'http://localhost:5551/api';

function App() {
  const [qrString, setQrString] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [oneProofData, setOneProofData] = useState(null);

  const [openSelectQR, setOpenSelectQR] = useState(false);
  const [showScanner, setShowScanner] = useState(false);

  const fileRef = useRef(null);
  const canvasRef = useRef(null);

  const handleResult = (result, error) => {
    if (result) {
      const data = result?.text;
      if (data) {
        setQrString(data);
        setShowScanner(false);
        fetchOneProof(data);
      }
    }
    if (error && error?.name !== 'QrReaderError') {
      console.error(error);
    }
  };

  const fetchOneProof = async (qr) => {
    setLoading(true);
    setError('');
    try {
      const response = await axios.get(`${API_BASE_URL}/oneproof/${qr}`);
      setOneProofData(response.data);
    } catch (err) {
      console.error(err);
      setError(err.response?.data?.msg || 'Failed to fetch proof data');
      setOneProofData(null);
    } finally {
      setLoading(false);
    }
  };

  const handleFileUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const img = new Image();
      img.onload = () => {
        const canvas = canvasRef.current;
        if (!canvas) return;
        const context = canvas.getContext('2d');
        canvas.width = img.width;
        canvas.height = img.height;
        context.drawImage(img, 0, 0, img.width, img.height);
        const imageData = context.getImageData(0, 0, canvas.width, canvas.height);
        const code = jsQR(imageData.data, imageData.width, imageData.height, {
          inversionAttempts: "attemptBoth",
        });

        if (code) {
          setQrString(code.data);
          setOpenSelectQR(false);
          fetchOneProof(code.data);
        } else {
          setError("Could not detect QR code in image. Please try another image or use camera.");
        }
      };
      img.src = event.target.result;
    };
    reader.readAsDataURL(file);
    e.target.value = null; // Reset input
  };

  const reset = () => {
    setQrString('');
    setOneProofData(null);
    setError('');
    setShowScanner(false);
    setOpenSelectQR(false);
  };

  return (
    <Container maxWidth="sm" sx={{ py: 4, minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
      {/* Header */}
      <Box sx={{ textAlign: 'center', mb: 6 }}>
        <motion.div
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.5 }}
        >
          <img src="/oneproof.svg" alt="Logo" style={{ width: 100, height: 100, filter: 'drop-shadow(0 0 10px rgba(212, 32, 38, 0.5))' }} />
        </motion.div>
        <Typography variant="h4" sx={{ mt: 2, fontWeight: 700, color: '#212121' }}>
          BCEL OneProof Verify
        </Typography>
        <Typography variant="body2" sx={{ color: 'var(--text-muted)' }}>
          Public Verification Tool
        </Typography>
      </Box>

      {/* Main Content */}
      <Paper className="glass-card" sx={{ p: 3, flexGrow: 1, display: 'flex', flexDirection: 'column', bgcolor: '#f8f9fa' }}>
        <AnimatePresence mode="wait">
          {!oneProofData && !showScanner && !loading && (
            <motion.div
              key="start"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              style={{ flexGrow: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center', width: '100%', alignItems: 'center' }}
            >
              <Box sx={{ textAlign: 'center', mb: 4, width: '100%' }}>
                <InfoIcon size={48} color="#d42026" style={{ marginBottom: '16px' }} />
                <Typography variant="h6" gutterBottom color="#d7dcec">
                  Verify Transaction
                </Typography>
                <Typography variant="body2" color="var(--text-muted)">
                  Tap the button below to scan a BCEL OnePay QR code.
                </Typography>
              </Box>

              <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 2, width: '100%' }}>
                <Button
                  aria-label="Scan Option"
                  className="shine"
                  sx={{
                    width: 128,
                    height: 128,
                    borderRadius: '16px',
                    bgcolor: 'rgba(212, 32, 38, 0.1)',
                    border: '1px solid rgba(212, 32, 38, 0.3)',
                    '&:hover': { bgcolor: 'rgba(212, 32, 38, 0.2)' },
                    display: 'flex',
                    justifyContent: 'center',
                    alignItems: 'center'
                  }}
                  onClick={() => setOpenSelectQR(true)}
                >
                  <MaximizeIcon size={64} color="#d42026" />
                </Button>

                <Button
                  variant="text"
                  onClick={() => {
                    const text = prompt('Enter QR String:');
                    if (text) {
                      setQrString(text);
                      fetchOneProof(text);
                    }
                  }}
                  sx={{ mt: 2, color: 'var(--text-muted)', fontSize: '0.75rem', textTransform: 'none' }}
                >
                  Or Enter QR Text Manually
                </Button>
              </Box>
            </motion.div>
          )}

          {showScanner && (
            <motion.div
              key="scanner"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
            >
              <Box sx={{ position: 'relative', borderRadius: '16px', overflow: 'hidden', mb: 2, border: '1px solid rgba(212, 32, 38, 0.5)' }}>
                <QrReader
                  onResult={handleResult}
                  constraints={{ facingMode: 'environment' }}
                  style={{ width: '100%' }}
                />
                <IconButton
                  onClick={() => setShowScanner(false)}
                  sx={{ position: 'absolute', top: 10, right: 10, bgcolor: 'rgba(0,0,0,0.5)', color: 'white', zIndex: 10 }}
                >
                  <CloseIcon size={20} />
                </IconButton>
              </Box>
              <Typography variant="body2" textAlign="center" color="var(--text-muted)">
                Align QR code within the frame
              </Typography>
            </motion.div>
          )}

          {loading && (
            <motion.div
              key="loading"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', flexGrow: 1 }}
            >
              <CircularProgress size={60} thickness={4} sx={{ color: '#d42026' }} />
              <Typography sx={{ mt: 2, color: 'var(--text-muted)' }}>Verifying with BCEL...</Typography>
            </motion.div>
          )}

          {oneProofData && (
            <motion.div
              key="result"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              style={{ flexGrow: 1 }}
            >
              <Box sx={{ textAlign: 'center', mb: 1 }}>
                <CheckIcon size={48} color="#00e676" style={{ marginBottom: '4px' }} />
                <Typography variant="h5" fontWeight={700} color="#d7dcec">Verification Success</Typography>
              </Box>

              <OneProofSlipCard OneProofData={oneProofData} />

              <Button
                fullWidth
                variant="contained"
                startIcon={<RefreshIcon size={20} />}
                onClick={reset}
                sx={{ mt: 2, py: 1.5, borderRadius: '8px', bgcolor: 'rgba(212, 32, 38, 0.1)', color: '#d42026', '&:hover': { bgcolor: 'rgba(212, 32, 38, 0.2)' } }}
              >
                Scan Another
              </Button>
            </motion.div>
          )}
        </AnimatePresence>

        {error && (
          <Fade in={!!error}>
            <Alert
              severity="error"
              sx={{ mt: 2, borderRadius: '8px', bgcolor: 'rgba(244, 67, 54, 0.1)', color: '#f44336', border: '1px solid rgba(244, 67, 54, 0.2)' }}
              onClose={() => setError('')}
            >
              {error}
            </Alert>
          </Fade>
        )}
      </Paper>

      {/* Select Option Dialog */}
      <Dialog
        open={openSelectQR}
        onClose={() => setOpenSelectQR(false)}
        PaperProps={{ sx: { borderRadius: '16px', bgcolor: '#ffffff', border: '1px solid rgba(0,0,0,0.1)' } }}
      >
        <DialogTitle sx={{ color: '#212121' }}>Select Option</DialogTitle>
        <DialogContent>
          <Stack direction="row" spacing={3} justifyContent="center" sx={{ py: 2 }}>
            <Tooltip title="Open Camera">
              <Button
                onClick={() => {
                  setShowScanner(true);
                  setOpenSelectQR(false);
                }}
                sx={{
                  flexDirection: 'column',
                  gap: 1,
                  p: 3,
                  borderRadius: '12px',
                  bgcolor: 'rgba(0,0,0,0.03)',
                  '&:hover': { bgcolor: 'rgba(0,0,0,0.06)' }
                }}
              >
                <CameraIcon size={48} color="#d42026" />
                <Typography variant="body2" color="#bdc8f0">Camera</Typography>
              </Button>
            </Tooltip>
            <Tooltip title="Select Image">
              <Button
                onClick={() => fileRef.current.click()}
                sx={{
                  flexDirection: 'column',
                  gap: 1,
                  p: 3,
                  borderRadius: '12px',
                  bgcolor: 'rgba(0,0,0,0.03)',
                  '&:hover': { bgcolor: 'rgba(0,0,0,0.06)' }
                }}
              >
                <ImageIcon size={48} color="#d42026" />
                <Typography variant="body2" color="#bdc8f0">Image</Typography>
              </Button>
            </Tooltip>
          </Stack>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button onClick={() => setOpenSelectQR(false)} sx={{ color: 'var(--text-muted)' }}>Close</Button>
        </DialogActions>
      </Dialog>

      {/* Hidden File Input and Canvas */}
      <input
        type="file"
        ref={fileRef}
        style={{ display: 'none' }}
        accept="image/*"
        onChange={handleFileUpload}
      />
      <canvas ref={canvasRef} style={{ display: 'none' }} />

      {/* Footer */}
      <Box sx={{ mt: 'auto', pt: 4, pb: 2, textAlign: 'center' }}>
        <Typography variant="caption" sx={{ color: 'var(--text-muted)', opacity: 0.5, display: 'block', mb: 1 }}>
          © 2026 BCEL OneProof Verification System
        </Typography>
        <Link
          href="https://github.com/soulideth/BcelSlipCheck"
          target="_blank"
          rel="noopener noreferrer"
          sx={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 1,
            // color: 'var(--text-muted)',
            textDecoration: 'none',
            fontSize: '1rem',
            // opacity: 0.7,
            transition: 'all 0.3s',
            '&:hover': {
              color: '#d42026',
              opacity: 1
            }
          }}
        >
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M9 19c-5 1.5-5-2.5-7-3m14 6v-3.87a3.37 3.37 0 0 0-.94-2.61c3.14-.35 6.44-1.54 6.44-7A5.44 5.44 0 0 0 20 4.77 5.07 5.07 0 0 0 19.91 1S18.73.65 16 2.48a13.38 13.38 0 0 0-7 0C6.27.65 5.09 1 5.09 1A5.07 5.07 0 0 0 5 4.77a5.44 5.44 0 0 0-1.5 3.78c0 5.42 3.3 6.61 6.44 7A3.37 3.37 0 0 0 9 18.13V22"></path>
          </svg>
          <span>OpenSource on GitHub BcelSlipCheck</span>
        </Link>
      </Box>
    </Container>
  );
}

export default App;
