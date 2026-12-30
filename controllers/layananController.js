const db = require('../config/database');
const fallback = require('../config/vercelFallback');

// Menampilkan daftar layanan
exports.index = async (req, res) => {
  try {
    if (fallback.isVercelWithoutDb()) {
      return res.render('layanan/index', {
        title: 'Data Layanan - Sistem Informasi Laundry',
        currentPath: '/layanan',
        layananList: fallback.layanan
      });
    }
    const [layananList] = await db.query('SELECT * FROM layanan ORDER BY id ASC');

    res.render('layanan/index', {
      title: 'Data Layanan - Sistem Informasi Laundry',
      currentPath: '/layanan',
      layananList
    });
  } catch (error) {
    console.error('Error saat mengambil data layanan:', error);
    req.flash('error_msg', 'Gagal memuat data layanan.');
    res.redirect('/dashboard');
  }
};

// Form tambah layanan
exports.createForm = (req, res) => {
  res.render('layanan/tambah', {
    title: 'Tambah Layanan Baru - Sistem Informasi Laundry',
    currentPath: '/layanan',
    formData: {}
  });
};

// Simpan layanan baru
exports.store = async (req, res) => {
  const { nama_layanan, harga_per_kg, estimasi_hari } = req.body;

  if (!nama_layanan || !harga_per_kg || !estimasi_hari) {
    req.flash('error_msg', 'Semua kolom data layanan wajib diisi!');
    return res.render('layanan/tambah', {
      title: 'Tambah Layanan Baru - Sistem Informasi Laundry',
      currentPath: '/layanan',
      formData: { nama_layanan, harga_per_kg, estimasi_hari }
    });
  }

  const hargaNum = parseFloat(harga_per_kg);
  const estimasiNum = parseInt(estimasi_hari, 10);

  if (isNaN(hargaNum) || hargaNum <= 0 || isNaN(estimasiNum) || estimasiNum <= 0) {
    req.flash('error_msg', 'Harga dan estimasi hari harus berupa angka positif!');
    return res.render('layanan/tambah', {
      title: 'Tambah Layanan Baru - Sistem Informasi Laundry',
      currentPath: '/layanan',
      formData: { nama_layanan, harga_per_kg, estimasi_hari }
    });
  }

  try {
    await db.query(
      'INSERT INTO layanan (nama_layanan, harga_per_kg, estimasi_hari) VALUES (?, ?, ?)',
      [nama_layanan.trim(), hargaNum, estimasiNum]
    );

    req.flash('success_msg', 'Layanan laundry berhasil ditambahkan!');
    res.redirect('/layanan');
  } catch (error) {
    console.error('Error saat menyimpan layanan:', error);
    req.flash('error_msg', 'Gagal menyimpan data layanan.');
    res.redirect('/layanan/tambah');
  }
};

// Form edit layanan
exports.editForm = async (req, res) => {
  const { id } = req.params;

  try {
    const [rows] = await db.query('SELECT * FROM layanan WHERE id = ?', [id]);

    if (rows.length === 0) {
      req.flash('error_msg', 'Data layanan tidak ditemukan.');
      return res.redirect('/layanan');
    }

    res.render('layanan/edit', {
      title: 'Edit Layanan - Sistem Informasi Laundry',
      currentPath: '/layanan',
      layanan: rows[0]
    });
  } catch (error) {
    console.error('Error saat memuat form edit layanan:', error);
    req.flash('error_msg', 'Terjadi kesalahan sistem.');
    res.redirect('/layanan');
  }
};

// Update layanan
exports.update = async (req, res) => {
  const { id } = req.params;
  const { nama_layanan, harga_per_kg, estimasi_hari } = req.body;

  if (!nama_layanan || !harga_per_kg || !estimasi_hari) {
    req.flash('error_msg', 'Semua kolom layanan wajib diisi!');
    return res.redirect(`/layanan/edit/${id}`);
  }

  const hargaNum = parseFloat(harga_per_kg);
  const estimasiNum = parseInt(estimasi_hari, 10);

  if (isNaN(hargaNum) || hargaNum <= 0 || isNaN(estimasiNum) || estimasiNum <= 0) {
    req.flash('error_msg', 'Harga dan estimasi hari harus berupa angka positif!');
    return res.redirect(`/layanan/edit/${id}`);
  }

  try {
    await db.query(
      'UPDATE layanan SET nama_layanan = ?, harga_per_kg = ?, estimasi_hari = ? WHERE id = ?',
      [nama_layanan.trim(), hargaNum, estimasiNum, id]
    );

    req.flash('success_msg', 'Data layanan berhasil diperbarui!');
    res.redirect('/layanan');
  } catch (error) {
    console.error('Error saat memperbarui layanan:', error);
    req.flash('error_msg', 'Gagal memperbarui data layanan.');
    res.redirect(`/layanan/edit/${id}`);
  }
};

// Hapus layanan
exports.destroy = async (req, res) => {
  const { id } = req.params;

  try {
    // Cek apakah layanan sedang dipakai transaksi
    const [transaksi] = await db.query('SELECT id FROM transaksi WHERE layanan_id = ? LIMIT 1', [id]);
    if (transaksi.length > 0) {
      req.flash('error_msg', 'Layanan tidak dapat dihapus karena telah digunakan pada transaksi.');
      return res.redirect('/layanan');
    }

    await db.query('DELETE FROM layanan WHERE id = ?', [id]);
    req.flash('success_msg', 'Data layanan berhasil dihapus!');
    res.redirect('/layanan');
  } catch (error) {
    console.error('Error saat menghapus layanan:', error);
    req.flash('error_msg', 'Gagal menghapus data layanan.');
    res.redirect('/layanan');
  }
};

