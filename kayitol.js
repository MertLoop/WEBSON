const express = require('express');
const bodyParser = require('body-parser');
const mysql = require('mysql2/promise'); 
const path = require('path');
const app = express();

// Middleware Ayarları
app.use('/bolumler', express.static('bolumler'));
app.use(express.static(path.join(__dirname))); // Statik dosyaları (HTML, CSS) doğrudan okuması için
app.use(bodyParser.urlencoded({ extended: true }));
app.use(bodyParser.json());

// Veritabanı Bağlantı Havuzu
const pool = mysql.createPool({
    host: 'localhost',         
    user: 'root',             
    password: 'admin', 
    database: 'KullaniciBilgileri',  
    waitForConnections: true,
    connectionLimit: 10
});

// Veritabanı Bağlantı Testi
pool.getConnection()
    .then(connection => {
        console.log('Veritabanı Başarıyla Bağlandı.');
        connection.release(); 
    })
    .catch(err => {
        console.error('Veritabanı Hatası:', err.message);
    });

// --- KAYIT OL ROTASI ---
app.post('/api/kullanici-kayit', async (req, res) => {
    const { username, password } = req.body;

    if (!username || !password) {
        return res.status(400).send('Kullanıcı Adı ve Şifre zorunludur.');
    }

    try {
        const sql = 'INSERT INTO users (username, password) VALUES (?, ?)';
        await pool.execute(sql, [username, password]);
        
        console.log(`Yeni Kayıt: ${username}`);
        
        // BAŞARILI KAYIT SONRASI YÖNLENDİRME
        res.redirect('/anasayfa.html'); 

    } catch (error) {
        console.error('Kayıt Hatası:', error);
        let errorMessage = 'Kayıt sırasında bir hata oluştu.';
        
        if (error.code === 'ER_DUP_ENTRY') { 
            errorMessage = `'${username}' adı zaten alınmış.`;
        }

        res.status(500).send(`<h2>Hata!</h2><p>${errorMessage}</p><a href="/">Geri dön</a>`);
    }
});

// --- GİRİŞ YAP ROTASI ---
app.post('/api/kullanici-giris', async (req, res) => {
    const { username, password } = req.body;

    try {
        const sql = 'SELECT * FROM users WHERE username = ? AND password = ?';
        const [rows] = await pool.execute(sql, [username, password]);

        if (rows.length > 0) {
            console.log(`Giriş Yapıldı: ${username}`);
            res.redirect('/anasayfa.html'); // Başarılı girişte de anasayfaya
        } else {
            res.status(401).send('Kullanıcı adı veya şifre hatalı! <a href="/">Tekrar dene</a>');
        }
    } catch (error) {
        console.error('Giriş Hatası:', error);
        res.status(500).send('Sunucu hatası.');
    }
});

// Sayfa Yönlendirmeleri
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'index.html')); // Kayıt formunun olduğu ana sayfa
});

app.get('/anasayfa.html', (req, res) => {
   res.sendFile(path.join(__dirname, 'anasayfa.html'));
});

app.get('/seyahatiniziplanlayin.html', (req, res) => {
   res.sendFile(path.join(__dirname, 'seyahatiniziplanlayin.html'));
});

app.listen(3000, () => {
    console.log("Sunucu http://localhost:3000 adresinde çalışıyor.");
});