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
    if (qrcode.indexOf('mch') === 0 && qrcode.length === 16) {
      return {
        0: '01',
        1: '11',
        33: {
          0: 'BCEL',
          1: 'ONEPAY',
          2: qrcode,
        },
      };
    }

    if (
      !(qrcode.startsWith('000201010211') || qrcode.startsWith('000201010212'))
    )
      throw new Error('QR is not a supported EMV format');

    var res = parseEmvQrLine(qrcode);
    if (res[33]) res[33] = parseEmvQrLine(res[33]);
    if (res[38]) res[38] = parseEmvQrLine(res[38]);
    if (res[62]) res[62] = parseEmvQrLine(res[62]);
    if (res[64]) res[64] = parseEmvQrLine(res[64]);
    return res;
  } catch (e) {
    console.error(e);
  }
  return {};
}

// Public API route
app.get('/api/oneproof/:id', async (req, res) => {
  try {
    const qrId = req.params.id;
    if (typeof qrId === 'string' && !!qrId) {
      const result = parseEmvQr(qrId);

      if (!result['33'] || !result['33']['4'] || !result['33']['3']) {
        return res.status(400).json({ msg: 'Invalid QR format' });
      }

      const response = await axios.get(
        `https://bcel.la:8083/onesure.php?fccref=${result['33']['4']}&ticket=${result['33']['3']}`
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
