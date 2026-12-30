const db = require('../config/database');
const bcrypt = require('bcryptjs');
const { isVercelWithoutDb } = require('../config/vercelFallback');

// Menampilkan halaman login
exports.getLogin = (req, res) => {
  res.render('auth/login', {
    layout: false,
    title: 'Login Admin - Sistem Informasi Laundry'
  });
};

// Memproses autentikasi login
exports.postLogin = async (req, res) => {
  const { username, password } = req.body;

  if (!username || !password) {
    req.flash('error_msg', 'Silakan masukkan username dan password.');
    return res.redirect('/login');
  }

  try {
    // Mode demo Vercel apabila MySQL cloud (DB_HOST) belum dikonfigurasi
    if (isVercelWithoutDb()) {
      const defaultAdminHash = '$2b$10$l7qhX14VbP7HowxZuHNGTe7qZ4OsZI9TL.aHE4SpSVbP0NLA6zRGG';
      if (username.trim() !== 'admin') {
        req.flash('error_msg', 'Username tidak ditemukan.');
        return res.redirect('/login');
      }
      const isMatch = await bcrypt.compare(password, defaultAdminHash);
      if (!isMatch) {
        req.flash('error_msg', 'Password yang Anda masukkan salah.');
        return res.redirect('/login');
      }
      req.session.user = {
        id: 1,
        username: 'admin',
        nama: 'Administrator Laundry'
      };
      req.flash('success_msg', 'Selamat datang, Administrator Laundry!');
      return res.redirect('/dashboard');
    }

    const [rows] = await db.query('SELECT * FROM users WHERE username = ? LIMIT 1', [username.trim()]);

    if (rows.length === 0) {
      req.flash('error_msg', 'Username tidak ditemukan.');
      return res.redirect('/login');
    }

    const user = rows[0];
    const isMatch = await bcrypt.compare(password, user.password);

    if (!isMatch) {
      req.flash('error_msg', 'Password yang Anda masukkan salah.');
      return res.redirect('/login');
    }

    // Set session data
    req.session.user = {
      id: user.id,
      username: user.username,
      nama: user.nama
    };

    req.flash('success_msg', `Selamat datang, ${user.nama}!`);
    return res.redirect('/dashboard');
  } catch (error) {
    console.error('Error saat login:', error);
    req.flash('error_msg', 'Terjadi kesalahan sistem saat proses login.');
    return res.redirect('/login');
  }
};

// Memproses logout admin
exports.logout = (req, res) => {
  if (req.session && typeof req.session.destroy === 'function') {
    req.session.destroy((err) => {
      if (err) {
        console.error('Error saat logout:', err);
      }
      res.redirect('/login');
    });
  } else {
    req.session = null;
    res.redirect('/login');
  }
};

