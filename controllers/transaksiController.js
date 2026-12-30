const db = require('../config/database');
const fallback = require('../config/vercelFallback');

// Menampilkan daftar transaksi
exports.index = async (req, res) => {
  const search = req.query.search ? req.query.search.trim() : '';
  const statusLaundry = req.query.status_laundry || '';
  const statusPembayaran = req.query.status_pembayaran || '';

  try {
    if (fallback.isVercelWithoutDb()) {
      let transaksiList = fallback.transaksi;
      if (search) {
        const s = search.toLowerCase();
        transaksiList = transaksiList.filter(
          (t) =>
            t.kode_transaksi.toLowerCase().includes(s) ||
            t.nama_pelanggan.toLowerCase().includes(s) ||
            t.no_hp.toLowerCase().includes(s)
        );
      }
      if (statusLaundry) transaksiList = transaksiList.filter((t) => t.status_laundry === statusLaundry);
      if (statusPembayaran) transaksiList = transaksiList.filter((t) => t.status_pembayaran === statusPembayaran);
      return res.render('transaksi/index', {
        title: 'Transaksi Laundry - Sistem Informasi Laundry',
        currentPath: '/transaksi',
        transaksiList,
        search,
        statusLaundry,
        statusPembayaran
      });
    }
    let query = `
      SELECT 
        t.*,
        p.nama AS nama_pelanggan,
        p.no_hp,
        l.nama_layanan,
        l.harga_per_kg
      FROM transaksi t
      JOIN pelanggan p ON t.pelanggan_id = p.id
      JOIN layanan l ON t.layanan_id = l.id
      WHERE 1=1
    `;
    const params = [];

    if (search) {
      query += ' AND (t.kode_transaksi LIKE ? OR p.nama LIKE ? OR p.no_hp LIKE ?)';
      const s = `%${search}%`;
      params.push(s, s, s);
    }

    if (statusLaundry) {
      query += ' AND t.status_laundry = ?';
      params.push(statusLaundry);
    }

    if (statusPembayaran) {
      query += ' AND t.status_pembayaran = ?';
      params.push(statusPembayaran);
    }

    query += ' ORDER BY t.created_at DESC';

    const [transaksiList] = await db.query(query, params);

    res.render('transaksi/index', {
      title: 'Transaksi Laundry - Sistem Informasi Laundry',
      currentPath: '/transaksi',
      transaksiList,
      search,
      statusLaundry,
      statusPembayaran
    });
  } catch (error) {
    console.error('Error saat mengambil daftar transaksi:', error);
    req.flash('error_msg', 'Gagal memuat daftar transaksi.');
    res.redirect('/dashboard');
  }
};

// Form buat transaksi baru
exports.createForm = async (req, res) => {
  try {
    const [pelangganList] = await db.query('SELECT * FROM pelanggan ORDER BY nama ASC');
    const [layananList] = await db.query('SELECT * FROM layanan ORDER BY nama_layanan ASC');

    // Generate kode transaksi otomatis
    const today = new Date();
    const y = today.getFullYear();
    const m = String(today.getMonth() + 1).padStart(2, '0');
    const d = String(today.getDate()).padStart(2, '0');
    const prefix = `TRX-${y}${m}${d}`;

    const [latest] = await db.query(
      'SELECT kode_transaksi FROM transaksi WHERE kode_transaksi LIKE ? ORDER BY id DESC LIMIT 1',
      [`${prefix}-%`]
    );

    let nextSeq = 1;
    if (latest.length > 0) {
      const parts = latest[0].kode_transaksi.split('-');
      if (parts[2]) {
        const parsed = parseInt(parts[2], 10);
        if (!isNaN(parsed)) nextSeq = parsed + 1;
      }
    }
    const kodeOtomatis = `${prefix}-${String(nextSeq).padStart(4, '0')}`;

    // Format tanggal hari ini (YYYY-MM-DD)
    const tanggalHariIni = `${y}-${m}-${d}`;

    res.render('transaksi/tambah', {
      title: 'Tambah Transaksi Laundry - Sistem Informasi Laundry',
      currentPath: '/transaksi',
      pelangganList,
      layananList,
      kodeOtomatis,
      tanggalHariIni
    });
  } catch (error) {
    console.error('Error saat memuat form transaksi:', error);
    req.flash('error_msg', 'Gagal memuat form transaksi.');
    res.redirect('/transaksi');
  }
};

// Simpan transaksi baru
exports.store = async (req, res) => {
  const {
    kode_transaksi,
    pelanggan_id,
    layanan_id,
    berat,
    tanggal_masuk,
    tanggal_estimasi,
    status_laundry,
    bayar_sekarang,
    total_bayar
  } = req.body;

  if (!pelanggan_id || !layanan_id || !berat || !tanggal_masuk || !tanggal_estimasi) {
    req.flash('error_msg', 'Harap lengkapi seluruh isian form transaksi!');
    return res.redirect('/transaksi/tambah');
  }

  const beratNum = parseFloat(berat);
  if (isNaN(beratNum) || beratNum <= 0) {
    req.flash('error_msg', 'Berat cucian harus berupa angka lebih dari 0 kg!');
    return res.redirect('/transaksi/tambah');
  }

  try {
    // Ambil data harga layanan
    const [layananRows] = await db.query('SELECT harga_per_kg FROM layanan WHERE id = ?', [layanan_id]);
    if (layananRows.length === 0) {
      req.flash('error_msg', 'Layanan tidak valid.');
      return res.redirect('/transaksi/tambah');
    }

    const hargaPerKg = parseFloat(layananRows[0].harga_per_kg);
    const totalHarga = Math.round(beratNum * hargaPerKg);

    let statusBayar = 'Belum Lunas';
    let bayarNum = 0;
    let kembalian = 0;

    // Cek jika pembayaran langsung dilakukan di awal
    if (bayar_sekarang === '1' || bayar_sekarang === 'on') {
      bayarNum = parseFloat(total_bayar || 0);
      if (bayarNum < totalHarga) {
        req.flash('error_msg', `Pembayaran tunai kurang! Total tagihan adalah Rp ${totalHarga.toLocaleString('id-ID')}`);
        return res.redirect('/transaksi/tambah');
      }
      statusBayar = 'Lunas';
      kembalian = bayarNum - totalHarga;
    }

    // Insert transaksi
    const [insertResult] = await db.query(
      `INSERT INTO transaksi 
        (kode_transaksi, pelanggan_id, layanan_id, berat, total_harga, tanggal_masuk, tanggal_estimasi, status_laundry, status_pembayaran)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        kode_transaksi,
        pelanggan_id,
        layanan_id,
        beratNum,
        totalHarga,
        tanggal_masuk,
        tanggal_estimasi,
        status_laundry || 'Menunggu',
        statusBayar
      ]
    );

    const transaksiId = insertResult.insertId;

    // Jika bayar sekarang, simpan ke tabel pembayaran
    if (statusBayar === 'Lunas') {
      await db.query(
        'INSERT INTO pembayaran (transaksi_id, total_bayar, kembalian, tanggal_bayar) VALUES (?, ?, ?, NOW())',
        [transaksiId, bayarNum, kembalian]
      );
    }

    req.flash('success_msg', `Transaksi ${kode_transaksi} berhasil disimpan!`);
    res.redirect(`/transaksi/detail/${transaksiId}`);
  } catch (error) {
    console.error('Error saat menyimpan transaksi:', error);
    req.flash('error_msg', 'Gagal menyimpan transaksi. Pastikan kode transaksi unik.');
    res.redirect('/transaksi/tambah');
  }
};

// Detail transaksi
exports.detail = async (req, res) => {
  const { id } = req.params;

  try {
    const [rows] = await db.query(`
      SELECT 
        t.*,
        p.nama AS nama_pelanggan,
        p.no_hp,
        p.alamat,
        l.nama_layanan,
        l.harga_per_kg,
        l.estimasi_hari
      FROM transaksi t
      JOIN pelanggan p ON t.pelanggan_id = p.id
      JOIN layanan l ON t.layanan_id = l.id
      WHERE t.id = ?
    `, [id]);

    if (rows.length === 0) {
      req.flash('error_msg', 'Data transaksi tidak ditemukan.');
      return res.redirect('/transaksi');
    }

    const transaksi = rows[0];

    // Ambil data pembayaran jika ada
    const [pembayaranList] = await db.query(
      'SELECT * FROM pembayaran WHERE transaksi_id = ? ORDER BY tanggal_bayar DESC',
      [id]
    );

    res.render('transaksi/detail', {
      title: `Detail Transaksi ${transaksi.kode_transaksi} - Sistem Informasi Laundry`,
      currentPath: '/transaksi',
      transaksi,
      pembayaran: pembayaranList.length > 0 ? pembayaranList[0] : null
    });
  } catch (error) {
    console.error('Error saat memuat detail transaksi:', error);
    req.flash('error_msg', 'Gagal memuat detail transaksi.');
    res.redirect('/transaksi');
  }
};

// Invoice cetak / Struk Laundry
exports.invoice = async (req, res) => {
  const { id } = req.params;

  try {
    const [rows] = await db.query(`
      SELECT 
        t.*,
        p.nama AS nama_pelanggan,
        p.no_hp,
        p.alamat,
        l.nama_layanan,
        l.harga_per_kg,
        l.estimasi_hari
      FROM transaksi t
      JOIN pelanggan p ON t.pelanggan_id = p.id
      JOIN layanan l ON t.layanan_id = l.id
      WHERE t.id = ?
    `, [id]);

    if (rows.length === 0) {
      req.flash('error_msg', 'Data transaksi tidak ditemukan.');
      return res.redirect('/transaksi');
    }

    const transaksi = rows[0];

    const [pembayaranList] = await db.query(
      'SELECT * FROM pembayaran WHERE transaksi_id = ? ORDER BY tanggal_bayar DESC LIMIT 1',
      [id]
    );

    res.render('transaksi/invoice', {
      layout: false, // Clean printable view
      title: `Nota / Invoice ${transaksi.kode_transaksi}`,
      transaksi,
      pembayaran: pembayaranList.length > 0 ? pembayaranList[0] : null
    });
  } catch (error) {
    console.error('Error saat memuat invoice:', error);
    req.flash('error_msg', 'Gagal memuat invoice.');
    res.redirect('/transaksi');
  }
};

// Update status pengerjaan laundry (Menunggu, Diproses, Selesai, Sudah Diambil)
exports.updateStatus = async (req, res) => {
  const { id } = req.params;
  const { status_laundry, redirect_to } = req.body;

  const validStatuses = ['Menunggu', 'Diproses', 'Selesai', 'Sudah Diambil'];
  if (!validStatuses.includes(status_laundry)) {
    req.flash('error_msg', 'Status laundry tidak valid.');
    return res.redirect('/transaksi');
  }

  try {
    await db.query('UPDATE transaksi SET status_laundry = ? WHERE id = ?', [status_laundry, id]);
    req.flash('success_msg', `Status laundry berhasil diubah menjadi "${status_laundry}"!`);
    
    if (redirect_to === 'detail') {
      return res.redirect(`/transaksi/detail/${id}`);
    }
    res.redirect('/transaksi');
  } catch (error) {
    console.error('Error saat update status laundry:', error);
    req.flash('error_msg', 'Gagal mengubah status laundry.');
    res.redirect('/transaksi');
  }
};

// Hapus transaksi
exports.destroy = async (req, res) => {
  const { id } = req.params;

  try {
    await db.query('DELETE FROM transaksi WHERE id = ?', [id]);
    req.flash('success_msg', 'Data transaksi berhasil dihapus!');
    res.redirect('/transaksi');
  } catch (error) {
    console.error('Error saat menghapus transaksi:', error);
    req.flash('error_msg', 'Gagal menghapus data transaksi.');
    res.redirect('/transaksi');
  }
};

