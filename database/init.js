/**
 * Database Initialization Script
 * Menjalankan file SQL db_laundry.sql secara otomatis ke server MySQL
 */
require('dotenv').config();
const mysql = require('mysql2/promise');
const fs = require('fs');
const path = require('path');

async function initDB() {
  console.log('🔄 Memulai inisialisasi database MySQL...');

  // Koneksi awal tanpa menentukan database untuk membuat database db_laundry jika belum ada
  const connectionConfig = {
    host: process.env.DB_HOST || 'localhost',
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    port: process.env.DB_PORT || 3306,
    multipleStatements: true
  };

  let connection;
  try {
    connection = await mysql.createConnection(connectionConfig);
    console.log('✅ Berhasil terhubung ke server MySQL.');

    const sqlPath = path.join(__dirname, 'db_laundry.sql');
    const sql = fs.readFileSync(sqlPath, 'utf8');

    console.log('⏳ Menjalankan skrip SQL db_laundry.sql...');
    await connection.query(sql);

    console.log('🎉 Inisialisasi database "db_laundry" berhasil!');
    console.log('----------------------------------------------------');
    console.log('Data awal berhasil dimasukkan:');
    console.log('- 1 Akun Admin (username: admin, password: admin123)');
    console.log('- 4 Layanan laundry');
    console.log('- 4 Data contoh pelanggan');
    console.log('- 4 Data contoh transaksi');
    console.log('- 3 Data contoh pembayaran');
    console.log('----------------------------------------------------');
  } catch (error) {
    console.error('❌ Gagal menginisialisasi database:');
    console.error(error.message);
    console.log('\n💡 Tips:');
    console.log('1. Pastikan service MySQL/XAMPP/Laragon Anda sudah aktif.');
    console.log('2. Periksa pengaturan file .env (DB_HOST, DB_USER, DB_PASSWORD, DB_PORT).');
    console.log('3. Atau Anda dapat mengimpor database/db_laundry.sql secara manual melalui phpMyAdmin.');
  } finally {
    if (connection) {
      await connection.end();
    }
  }
}

initDB();

