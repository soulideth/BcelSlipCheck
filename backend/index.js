const express = require('express');
const cors = require('cors');
const axios = require('axios');
require('dotenv').config();
const path = require('path');

const app = express();
const port = process.env.PORT || 5551;

app.use(cors());
app.use(express.json());
// Helper functions for EMV QR parsing
function parseEmvQrLine(qrcode) {
  var res = {};
  var qrlen = qrcode.length;
  var pos = 0;
  try {
    while (pos < qrlen) {
      var field = parseInt(qrcode.substring(pos, pos + 2));
      var length = parseInt(qrcode.substring(pos + 2, pos + 4));
      var data = qrcode.substring(pos + 4, pos + 4 + length);
      res[field] = data;
      pos += 4 + length;
    }
  } catch (error) {
    console.log(error);
  }
  return res;
}

function parseEmvQr(qrcode) {
  try {
    var res = parseEmvQrLine(qrcode);
    console.log('--- Raw EMV Result ---', res);

    if (res[33]) {
      res[33] = parseEmvQrLine(res[33]);
      console.log('Tag 33 Decoded:', res[33]);
    }
    if (res[38]) {
      res[38] = parseEmvQrLine(res[38]);
      console.log('Tag 38 Decoded:', res[38]);
    }
    if (res[62]) res[62] = parseEmvQrLine(res[62]);
    if (res[64]) res[64] = parseEmvQrLine(res[64]);
    return res;
  } catch (e) {
    console.error('Parse Error:', e);
  }
  return {};
}

// Public API route
app.get('/api/oneproof/:id', async (req, res) => {
  try {
    const qrId = req.params.id;
    if (typeof qrId === 'string' && !!qrId) {
      const result = parseEmvQr(qrId);

      // Try to find fccref and ticket in either Tag 33 or Tag 38
      const fccref = (result[33]?.['4'] || result[38]?.['4'] || '').replace(/\s+/g, '');
      const ticket = (result[33]?.['3'] || result[38]?.['3'] || '').replace(/\s+/g, '');

      if (!fccref || !ticket) {
        console.error('Missing required fields. FCCRef:', fccref, 'Ticket:', ticket);
        return res.status(400).json({ msg: 'Invalid QR format: Missing FCCRef or Ticket' });
      }

      console.log(`Verifying: FCCRef=${fccref}, Ticket=${ticket}`);

      const response = await axios.get(
        `https://bcel.la:8083/onesure.php?fccref=${fccref}&ticket=${ticket}`,
        {
          headers: { 'User-Agent': 'Dart/2.10 (dart:io)' },
        }
      );
      return res.json(response.data);
    } else {
      return res.status(400).json({ msg: 'QR is not a valid string' });
    }
  } catch (error) {
    console.error('API Error:', error.message);
    return res.status(500).json({ msg: `Error occurred: ${error.message}` });
  }
});

// Serve static files from the React app
app.use(express.static('public'));
app.use(express.static(path.join(__dirname, './dist')));

// Final catch-all for SPA
app.use((req, res) => {
  res.sendFile(path.join(__dirname, 'dist', 'index.html'));
});

app.listen(port, () => {
  console.log(`Server is running on port ${port}`);
});
