/**
 * Middleware untuk memverifikasi apakah user sudah login
 */
const isAuthenticated = (req, res, next) => {
  if (req.session && req.session.user) {
    return next();
  }
  req.flash('error_msg', 'Silakan login terlebih dahulu untuk mengakses sistem.');
  res.redirect('/login');
};

/**
 * Middleware untuk mencegah user yang sudah login mengakses halaman login
 */
const isGuest = (req, res, next) => {
  if (req.session && req.session.user) {
    return res.redirect('/dashboard');
  }
  next();
};

module.exports = {
  isAuthenticated,
  isGuest
};

