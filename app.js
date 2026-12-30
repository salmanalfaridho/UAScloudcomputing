require('dotenv').config();
const express = require('express');
const path = require('path');
const expressLayouts = require('express-ejs-layouts');
const session = require('express-session');
const cookieSession = require('cookie-session');
const flash = require('connect-flash');

// Inisialisasi Express
const app = express();
const PORT = process.env.PORT || 3000;

// Middleware Body Parser
app.use(express.urlencoded({ extended: true }));
app.use(express.json());

// Static Files
app.use(express.static(path.join(__dirname, 'public')));

// Set Template Engine EJS & EJS Layouts
app.set('views', path.join(__dirname, 'views'));
app.set('view engine', 'ejs');
app.use(expressLayouts);
app.set('layout', 'layouts/main');
app.set('layout extractScripts', true);
app.set('layout extractStyles', true);

// Konfigurasi Session (gunakan cookie-session di Vercel agar stateless di serverless)
const sessionSecret = process.env.SESSION_SECRET || 'laundry_super_secret_key_2026';
if (process.env.VERCEL) {
  app.set('trust proxy', 1);
  app.use(
    cookieSession({
      name: 'laundry_session',
      keys: [sessionSecret],
      maxAge: 1000 * 60 * 60 * 24 // 24 jam
    })
  );
} else {
  app.use(
    session({
      secret: sessionSecret,
      resave: false,
      saveUninitialized: false,
      cookie: {
        maxAge: 1000 * 60 * 60 * 24 // 24 jam
      }
    })
  );
}

// Connect Flash
app.use(flash());

// Helper format mata uang Rupiah
const formatRupiah = (number) => {
  if (number === null || number === undefined) return 'Rp 0';
  return 'Rp ' + Number(number).toLocaleString('id-ID');
};

// Helper format tanggal Indonesia
const formatTanggal = (dateStr) => {
  if (!dateStr) return '-';
  try {
    const d = new Date(dateStr);
    if (isNaN(d.getTime())) return dateStr;
    return d.toLocaleDateString('id-ID', {
      day: '2-digit',
      month: 'short',
      year: 'numeric'
    });
  } catch (e) {
    return dateStr;
  }
};

// Global Variables Middleware (Tersedia di semua template EJS)
app.use((req, res, next) => {
  res.locals.user = req.session.user || null;
  res.locals.success_msg = req.flash('success_msg');
  res.locals.error_msg = req.flash('error_msg');
  res.locals.currentPath = req.path;
  res.locals.formatRupiah = formatRupiah;
  res.locals.formatTanggal = formatTanggal;
  next();
});

// Import Routes
const authRoutes = require('./routes/authRoutes');
const dashboardRoutes = require('./routes/dashboardRoutes');
const pelangganRoutes = require('./routes/pelangganRoutes');
const layananRoutes = require('./routes/layananRoutes');
const transaksiRoutes = require('./routes/transaksiRoutes');
const pembayaranRoutes = require('./routes/pembayaranRoutes');
const laporanRoutes = require('./routes/laporanRoutes');

// Daftarkan Routes
app.use('/', authRoutes);
app.use('/', dashboardRoutes);
app.use('/pelanggan', pelangganRoutes);
app.use('/layanan', layananRoutes);
app.use('/transaksi', transaksiRoutes);
app.use('/pembayaran', pembayaranRoutes);
app.use('/laporan', laporanRoutes);

// Route 404 Not Found
app.use((req, res) => {
  res.status(404).render('layouts/404', {
    title: '404 - Halaman Tidak Ditemukan',
    currentPath: ''
  });
});

// Global Error Handler
app.use((err, req, res, next) => {
  console.error('Unhandled Application Error:', err);
  res.status(500).render('layouts/500', {
    title: '500 - Kesalahan Server',
    currentPath: '',
    error: process.env.NODE_ENV === 'development' ? err : null
  });
});

// Start Server (hanya dijalankan secara lokal, bukan di environment serverless Vercel)
if (!process.env.VERCEL) {
  app.listen(PORT, () => {
    console.log(`====================================================`);
    console.log(`🚀 Aplikasi Laundry berjalan di http://localhost:${PORT}`);
    console.log(`👤 Login Admin: http://localhost:${PORT}/login`);
    console.log(`====================================================`);
  });
}

module.exports = app;

