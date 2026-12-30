const db = require('../config/database');
const fallback = require('../config/vercelFallback');

// Menampilkan daftar status pembayaran transaksi
exports.index = async (req, res) => {
  const filter = req.query.filter || 'semua';
  const search = req.query.search ? req.query.search.trim() : '';

  try {
    if (fallback.isVercelWithoutDb()) {
      let pembayaranList = fallback.transaksi;
      if (filter === 'lunas') pembayaranList = pembayaranList.filter((p) => p.status_pembayaran === 'Lunas');
      if (filter === 'belum_lunas') pembayaranList = pembayaranList.filter((p) => p.status_pembayaran === 'Belum Lunas');
      if (search) {
        const s = search.toLowerCase();
        pembayaranList = pembayaranList.filter(
          (p) => p.kode_transaksi.toLowerCase().includes(s) || p.nama_pelanggan.toLowerCase().includes(s)
        );
      }
      return res.render('pembayaran/index', {
        title: 'Data Pembayaran - Sistem Informasi Laundry',
        currentPath: '/pembayaran',
        pembayaranList,
        filter,
        search
      });
    }
    let query = `
      SELECT 
        t.id,
        t.kode_transaksi,
        t.berat,
        t.total_harga,
        t.tanggal_masuk,
        t.status_laundry,
        t.status_pembayaran,
        p.nama AS nama_pelanggan,
        p.no_hp,
        l.nama_layanan,
        pem.total_bayar,
        pem.kembalian,
        pem.tanggal_bayar
      FROM transaksi t
      JOIN pelanggan p ON t.pelanggan_id = p.id
      JOIN layanan l ON t.layanan_id = l.id
      LEFT JOIN pembayaran pem ON pem.transaksi_id = t.id
      WHERE 1=1
    `;
    const params = [];

    if (filter === 'lunas') {
      query += " AND t.status_pembayaran = 'Lunas'";
    } else if (filter === 'belum_lunas') {
      query += " AND t.status_pembayaran = 'Belum Lunas'";
    }

    if (search) {
      query += ' AND (t.kode_transaksi LIKE ? OR p.nama LIKE ?)';
      params.push(`%${search}%`, `%${search}%`);
    }

    query += ' ORDER BY t.created_at DESC';

    const [pembayaranList] = await db.query(query, params);

    res.render('pembayaran/index', {
      title: 'Data Pembayaran - Sistem Informasi Laundry',
      currentPath: '/pembayaran',
      pembayaranList,
      filter,
      search
    });
  } catch (error) {
    console.error('Error saat memuat daftar pembayaran:', error);
    req.flash('error_msg', 'Gagal memuat data pembayaran.');
    res.redirect('/dashboard');
  }
};

// Form proses pembayaran untuk transaksi tertentu
exports.bayarForm = async (req, res) => {
  const { id } = req.params;

  try {
    const [rows] = await db.query(`
      SELECT 
        t.*,
        p.nama AS nama_pelanggan,
        p.no_hp,
        p.alamat,
        l.nama_layanan,
        l.harga_per_kg
      FROM transaksi t
      JOIN pelanggan p ON t.pelanggan_id = p.id
      JOIN layanan l ON t.layanan_id = l.id
      WHERE t.id = ?
    `, [id]);

    if (rows.length === 0) {
      req.flash('error_msg', 'Data transaksi tidak ditemukan.');
      return res.redirect('/pembayaran');
    }

    const transaksi = rows[0];

    if (transaksi.status_pembayaran === 'Lunas') {
      req.flash('error_msg', 'Transaksi ini sudah LUNAS.');
      return res.redirect(`/transaksi/detail/${transaksi.id}`);
    }

    res.render('pembayaran/bayar', {
      title: `Pembayaran ${transaksi.kode_transaksi} - Sistem Informasi Laundry`,
      currentPath: '/pembayaran',
      transaksi
    });
  } catch (error) {
    console.error('Error saat memuat form pembayaran:', error);
    req.flash('error_msg', 'Gagal memuat form pembayaran.');
    res.redirect('/pembayaran');
  }
};

// Memproses dan menyimpan transaksi pembayaran
exports.processPayment = async (req, res) => {
  const { id } = req.params;
  const { total_bayar } = req.body;

  const bayarNum = parseFloat(total_bayar);

  if (isNaN(bayarNum) || bayarNum <= 0) {
    req.flash('error_msg', 'Masukkan jumlah pembayaran yang valid!');
    return res.redirect(`/pembayaran/bayar/${id}`);
  }

  try {
    const [rows] = await db.query('SELECT total_harga, kode_transaksi, status_pembayaran FROM transaksi WHERE id = ?', [id]);

    if (rows.length === 0) {
      req.flash('error_msg', 'Data transaksi tidak ditemukan.');
      return res.redirect('/pembayaran');
    }

    const transaksi = rows[0];

    if (transaksi.status_pembayaran === 'Lunas') {
      req.flash('error_msg', 'Transaksi ini sudah lunas sebelumnya.');
      return res.redirect(`/transaksi/detail/${id}`);
    }

    const totalTagihan = parseFloat(transaksi.total_harga);

    if (bayarNum < totalTagihan) {
      req.flash(
        'error_msg',
        `Nominal bayar (Rp ${bayarNum.toLocaleString('id-ID')}) kurang dari total tagihan (Rp ${totalTagihan.toLocaleString('id-ID')}).`
      );
      return res.redirect(`/pembayaran/bayar/${id}`);
    }

    const kembalian = bayarNum - totalTagihan;

    // Simpan pembayaran
    await db.query(
      'INSERT INTO pembayaran (transaksi_id, total_bayar, kembalian, tanggal_bayar) VALUES (?, ?, ?, NOW())',
      [id, bayarNum, kembalian]
    );

    // Update status transaksi menjadi Lunas
    await db.query("UPDATE transaksi SET status_pembayaran = 'Lunas' WHERE id = ?", [id]);

    req.flash(
      'success_msg',
      `Pembayaran transaksi ${transaksi.kode_transaksi} berhasil diproses! Kembalian: Rp ${kembalian.toLocaleString('id-ID')}`
    );
    res.redirect(`/transaksi/detail/${id}`);
  } catch (error) {
    console.error('Error saat menyimpan pembayaran:', error);
    req.flash('error_msg', 'Terjadi kesalahan sistem saat memproses pembayaran.');
    res.redirect(`/pembayaran/bayar/${id}`);
  }
};

