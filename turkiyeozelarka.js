const express = require('express');
const mysql = require('mysql2/promise');
const path = require('path'); // Dosya yolları için gerekli
const app = express();

// --- VERİTABANI BAĞLANTISI ---
const pool = mysql.createPool({
    host: 'localhost',
    user: 'root',
    password: 'admin',
    database: 'sorular', // Veritabanı adın 'sorular' mı 'KullaniciBilgileri' mi? Kontrol et.
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0
});

pool.getConnection()
    .then(conn => {
        console.log("✅ Veritabanı Bağlantısı Aktif!");
        conn.release();
    })
    .catch(err => console.log("❌ Bağlantı Hatası:", err.message));

// --- STATİK DOSYA AYARLARI (404 HATASINI ÇÖZEN KISIM) ---

// 1. Ana dizindeki dosyaları tanıtır (app.js yanındaki dosyalar)
app.use(express.static(path.join(__dirname))); 

// 2. 'bolumler' klasöründeki dosyaları tanıtır
app.use('/bolumler', express.static(path.join(__dirname, 'bolumler')));

// --- API ROTASI ---
app.get('/api/sorular-getir', async (req, res) => {
    try {
        const [rows] = await pool.query('SELECT * FROM sorular ORDER BY RAND() LIMIT 5');
        res.json(rows);
    } catch (err) {
        console.error(err);
        res.status(500).send("Sorular getirilemedi.");
    }
});

app.listen(3000, () => console.log("🚀 Sunucu http://localhost:3000 adresinde hazır."));