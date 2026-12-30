const mysql = require('mysql2/promise');
require('dotenv').config();

// Membuat connection pool ke database MySQL
const pool = mysql.createPool({
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'db_laundry',
  port: parseInt(process.env.DB_PORT, 10) || 3306,
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
  dateStrings: true // Menjaga format DATE / DATETIME sesuai string aslinya
});

// Verifikasi koneksi saat server mulai
(async () => {
  try {
    const connection = await pool.getConnection();
    console.log(`✅ [Database] Berhasil terhubung ke MySQL: "${process.env.DB_NAME || 'db_laundry'}"`);
    connection.release();
  } catch (err) {
    console.error(`❌ [Database] Gagal terhubung ke MySQL:`, err.message);
    console.warn(`⚠️  Pastikan server MySQL Anda (XAMPP/Laragon) aktif dan database "${process.env.DB_NAME || 'db_laundry'}" sudah dibuat.`);
  }
})();

module.exports = pool;

