require('dotenv').config()
const express = require('express');
const cors = require('cors');
const { google } = require('googleapis');
const credentials = require('./credentials.json');

const app = express();
app.use(cors());
app.use(express.json());

const SPREADSHEET_ID = process.env.SPREADSHEET_ID;
const SHEET_NAME = process.env.SHEET_NAME;

const auth = new google.auth.GoogleAuth({
  credentials,
  scopes: ['https://www.googleapis.com/auth/spreadsheets'],
});

const sheets = google.sheets({ version: 'v4', auth });

async function getSheetId() {
  const meta = await sheets.spreadsheets.get({ spreadsheetId: SPREADSHEET_ID });
  const sheet = meta.data.sheets.find(s => s.properties.title === SHEET_NAME);
  return sheet.properties.sheetId;
}

// GET - ambil semua data
app.get('/videos', async (req, res) => {
  try {
    const result = await sheets.spreadsheets.values.get({
      spreadsheetId: SPREADSHEET_ID,
      range: SHEET_NAME,
    });

    const rows = result.data.values || [];
    const headers = rows[0];
    const data = rows.slice(1).map(row => {
      const obj = {};
      headers.forEach((header, i) => {
        obj[header] = row[i] || '';
      });
      return obj;
    });

    res.json(data);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Gagal mengambil data' });
  }
});

// POST - tambah data baru
app.post('/videos', async (req, res) => {
  try {
    const { judulKonten, kategori, status, penanggungJawab, tanggalRencanaUpload, tanggalUpload, linkVideo, catatan, script, durasi, talent } = req.body;

    const existing = await sheets.spreadsheets.values.get({
      spreadsheetId: SPREADSHEET_ID,
      range: SHEET_NAME,
    });
    const existingRows = existing.data.values || [];
    const dataRows = existingRows.slice(1);

    let maxId = 0;
    dataRows.forEach(row => {
      const id = parseInt(row[0]);
      if (!isNaN(id) && id > maxId) {
        maxId = id;
      }
    });

    const newId = maxId + 1;

    await sheets.spreadsheets.values.append({
      spreadsheetId: SPREADSHEET_ID,
      range: SHEET_NAME,
      valueInputOption: 'USER_ENTERED',
      resource: {
        values: [[
          newId,
          judulKonten,
          kategori,
          status,
          penanggungJawab,
          tanggalRencanaUpload,
          tanggalUpload,
          linkVideo,
          catatan,
          script || '',
          durasi || '',
          talent || '',
        ]],
      },
    });

    res.json({ success: true, message: 'Data berhasil ditambahkan', id: newId });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Gagal menambahkan data' });
  }
});

// PUT - update data berdasarkan ID
app.put('/videos/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const {
      judulKonten, kategori, status, penanggungJawab,
      tanggalRencanaUpload, tanggalUpload, linkVideo, catatan,
      script, durasi, talent
    } = req.body;

    const result = await sheets.spreadsheets.values.get({
      spreadsheetId: SPREADSHEET_ID,
      range: SHEET_NAME,
    });
    const rows = result.data.values || [];
    const rowIndex = rows.findIndex((row, i) => i > 0 && String(row[0]) === String(id));

    if (rowIndex === -1) {
      return res.status(404).json({ error: 'Data tidak ditemukan' });
    }

    const sheetRowNumber = rowIndex + 1;

    await sheets.spreadsheets.values.update({
      spreadsheetId: SPREADSHEET_ID,
      range: `${SHEET_NAME}!A${sheetRowNumber}:L${sheetRowNumber}`,
      valueInputOption: 'USER_ENTERED',
      resource: {
        values: [[
          id,
          judulKonten,
          kategori,
          status,
          penanggungJawab,
          tanggalRencanaUpload,
          tanggalUpload,
          linkVideo,
          catatan,
          script,
          durasi,
          talent,
        ]],
      },
    });

    res.json({ success: true, message: 'Data berhasil diupdate' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Gagal update data' });
  }
});

// DELETE - hapus data berdasarkan ID
app.delete('/videos/:id', async (req, res) => {
  try {
    const { id } = req.params;

    const result = await sheets.spreadsheets.values.get({
      spreadsheetId: SPREADSHEET_ID,
      range: SHEET_NAME,
    });
    const rows = result.data.values || [];
    const rowIndex = rows.findIndex((row, i) => i > 0 && String(row[0]) === String(id));

    if (rowIndex === -1) {
      return res.status(404).json({ error: 'Data tidak ditemukan' });
    }

    const sheetId = await getSheetId();

    await sheets.spreadsheets.batchUpdate({
      spreadsheetId: SPREADSHEET_ID,
      resource: {
        requests: [{
          deleteDimension: {
            range: {
              sheetId,
              dimension: 'ROWS',
              startIndex: rowIndex,
              endIndex: rowIndex + 1,
            },
          },
        }],
      },
    });

    res.json({ success: true, message: 'Data berhasil dihapus' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Gagal menghapus data' });
  }
});

const PORT = 3000;
app.listen(PORT, () => {
  console.log(`Server jalan di http://localhost:${PORT}`);
});