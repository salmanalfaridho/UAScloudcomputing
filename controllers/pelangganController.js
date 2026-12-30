const db = require('../config/database');
const fallback = require('../config/vercelFallback');

// Menampilkan daftar pelanggan dengan fitur pencarian
exports.index = async (req, res) => {
  const search = req.query.search ? req.query.search.trim() : '';

  try {
    if (fallback.isVercelWithoutDb()) {
      const s = search.toLowerCase();
      const pelangganList = s
        ? fallback.pelanggan.filter(
            (p) =>
              p.nama.toLowerCase().includes(s) ||
              p.no_hp.toLowerCase().includes(s) ||
              (p.alamat && p.alamat.toLowerCase().includes(s))
          )
        : fallback.pelanggan;
      return res.render('pelanggan/index', {
        title: 'Data Pelanggan - Sistem Informasi Laundry',
        currentPath: '/pelanggan',
        pelangganList,
        search
      });
    }
    let query = 'SELECT * FROM pelanggan';
    let params = [];

    if (search) {
      query += ' WHERE nama LIKE ? OR no_hp LIKE ? OR alamat LIKE ?';
      const searchParam = `%${search}%`;
      params = [searchParam, searchParam, searchParam];
    }

    query += ' ORDER BY created_at DESC';

    const [pelangganList] = await db.query(query, params);

    res.render('pelanggan/index', {
      title: 'Data Pelanggan - Sistem Informasi Laundry',
      currentPath: '/pelanggan',
      pelangganList,
      search
    });
  } catch (error) {
    console.error('Error saat mengambil data pelanggan:', error);
    req.flash('error_msg', 'Gagal memuat data pelanggan.');
    res.redirect('/dashboard');
  }
};

// Menampilkan form tambah pelanggan
exports.createForm = (req, res) => {
  res.render('pelanggan/tambah', {
    title: 'Tambah Pelanggan Baru - Sistem Informasi Laundry',
    currentPath: '/pelanggan',
    formData: {}
  });
};

// Memproses penambahan data pelanggan
exports.store = async (req, res) => {
  const { nama, no_hp, alamat } = req.body;

  if (!nama || !no_hp) {
    req.flash('error_msg', 'Nama dan Nomor HP pelanggan wajib diisi!');
    return res.render('pelanggan/tambah', {
      title: 'Tambah Pelanggan Baru - Sistem Informasi Laundry',
      currentPath: '/pelanggan',
      formData: { nama, no_hp, alamat }
    });
  }

  try {
    await db.query(
      'INSERT INTO pelanggan (nama, no_hp, alamat) VALUES (?, ?, ?)',
      [nama.trim(), no_hp.trim(), alamat ? alamat.trim() : '']
    );

    req.flash('success_msg', 'Data pelanggan berhasil ditambahkan!');
    res.redirect('/pelanggan');
  } catch (error) {
    console.error('Error saat menyimpan pelanggan:', error);
    req.flash('error_msg', 'Gagal menyimpan data pelanggan.');
    res.redirect('/pelanggan/tambah');
  }
};

// Menampilkan form edit pelanggan
exports.editForm = async (req, res) => {
  const { id } = req.params;

  try {
    const [rows] = await db.query('SELECT * FROM pelanggan WHERE id = ?', [id]);

    if (rows.length === 0) {
      req.flash('error_msg', 'Data pelanggan tidak ditemukan.');
      return res.redirect('/pelanggan');
    }

    res.render('pelanggan/edit', {
      title: 'Edit Data Pelanggan - Sistem Informasi Laundry',
      currentPath: '/pelanggan',
      pelanggan: rows[0]
    });
  } catch (error) {
    console.error('Error saat memuat form edit pelanggan:', error);
    req.flash('error_msg', 'Terjadi kesalahan sistem.');
    res.redirect('/pelanggan');
  }
};

// Memproses update data pelanggan
exports.update = async (req, res) => {
  const { id } = req.params;
  const { nama, no_hp, alamat } = req.body;

  if (!nama || !no_hp) {
    req.flash('error_msg', 'Nama dan Nomor HP pelanggan wajib diisi!');
    return res.redirect(`/pelanggan/edit/${id}`);
  }

  try {
    await db.query(
      'UPDATE pelanggan SET nama = ?, no_hp = ?, alamat = ? WHERE id = ?',
      [nama.trim(), no_hp.trim(), alamat ? alamat.trim() : '', id]
    );

    req.flash('success_msg', 'Data pelanggan berhasil diperbarui!');
    res.redirect('/pelanggan');
  } catch (error) {
    console.error('Error saat memperbarui pelanggan:', error);
    req.flash('error_msg', 'Gagal memperbarui data pelanggan.');
    res.redirect(`/pelanggan/edit/${id}`);
  }
};

// Memproses hapus data pelanggan
exports.destroy = async (req, res) => {
  const { id } = req.params;

  try {
    // Cek apakah pelanggan memiliki transaksi
    const [transaksi] = await db.query('SELECT id FROM transaksi WHERE pelanggan_id = ? LIMIT 1', [id]);
    if (transaksi.length > 0) {
      req.flash('error_msg', 'Pelanggan tidak dapat dihapus karena memiliki riwayat transaksi.');
      return res.redirect('/pelanggan');
    }

    await db.query('DELETE FROM pelanggan WHERE id = ?', [id]);
    req.flash('success_msg', 'Data pelanggan berhasil dihapus!');
    res.redirect('/pelanggan');
  } catch (error) {
    console.error('Error saat menghapus pelanggan:', error);
    req.flash('error_msg', 'Gagal menghapus data pelanggan.');
    res.redirect('/pelanggan');
  }
};

