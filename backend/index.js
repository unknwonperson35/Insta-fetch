const express = require('express');
const cors = require('cors');
const downloadRoute = require('./routes/downloadRoute');

const app = express();
const PORT = process.env.PORT || 5000;

app.use(express.json({ limit: '10kb' }));
app.use(cors({ origin: '*', methods: ['GET', 'POST', 'OPTIONS'] }));

app.use('/download', downloadRoute);

app.use((_req, res) => res.status(404).json({ error: 'Route not found.' }));

app.listen(PORT, () => {
    console.log(`\n🚀 Modular Instagram Downloader running on http://localhost:${PORT}`);
});
