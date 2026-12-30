const db = require('../config/database');
const fallback = require('../config/vercelFallback');

// Menampilkan halaman laporan transaksi dengan filter
exports.index = async (req, res) => {
  const today = new Date();
  const y = today.getFullYear();
  const m = String(today.getMonth() + 1).padStart(2, '0');
  const d = String(today.getDate()).padStart(2, '0');

  // Default tanggal mulai: awal bulan ini
  const defaultMulai = `${y}-${m}-01`;
  const defaultAkhir = `${y}-${m}-${d}`;

  const tanggalMulai = req.query.tanggal_mulai || defaultMulai;
  const tanggalAkhir = req.query.tanggal_akhir || defaultAkhir;
  const statusLaundry = req.query.status_laundry || 'Semua';
  const statusPembayaran = req.query.status_pembayaran || 'Semua';

  try {
    if (fallback.isVercelWithoutDb()) {
      let transaksiList = fallback.transaksi;
      if (statusLaundry !== 'Semua' && statusLaundry !== '') {
        transaksiList = transaksiList.filter((t) => t.status_laundry === statusLaundry);
      }
      if (statusPembayaran !== 'Semua' && statusPembayaran !== '') {
        transaksiList = transaksiList.filter((t) => t.status_pembayaran === statusPembayaran);
      }
      const totalBerat = transaksiList.reduce((s, t) => s + t.berat, 0);
      const totalPendapatan = transaksiList
        .filter((t) => t.status_pembayaran === 'Lunas')
        .reduce((s, t) => s + t.total_harga, 0);
      const totalBelumLunas = transaksiList
        .filter((t) => t.status_pembayaran !== 'Lunas')
        .reduce((s, t) => s + t.total_harga, 0);
      return res.render('laporan/index', {
        title: 'Laporan Transaksi - Sistem Informasi Laundry',
        currentPath: '/laporan',
        transaksiList,
        tanggalMulai,
        tanggalAkhir,
        statusLaundry,
        statusPembayaran,
        summary: {
          totalTransaksi: transaksiList.length,
          totalBerat: totalBerat.toFixed(2),
          totalPendapatan,
          totalBelumLunas
        }
      });
    }

    let query = `
      SELECT 
        t.id,
        t.kode_transaksi,
        t.berat,
        t.total_harga,
        t.tanggal_masuk,
        t.tanggal_estimasi,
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
      WHERE t.tanggal_masuk BETWEEN ? AND ?
    `;

    const params = [tanggalMulai, tanggalAkhir];

    if (statusLaundry !== 'Semua' && statusLaundry !== '') {
      query += ' AND t.status_laundry = ?';
      params.push(statusLaundry);
    }

    if (statusPembayaran !== 'Semua' && statusPembayaran !== '') {
      query += ' AND t.status_pembayaran = ?';
      params.push(statusPembayaran);
    }

    query += ' ORDER BY t.tanggal_masuk DESC, t.id DESC';

    const [transaksiList] = await db.query(query, params);

    // Hitung ringkasan statistik
    let totalTransaksi = transaksiList.length;
    let totalBerat = 0;
    let totalPendapatan = 0;
    let totalBelumLunas = 0;

    transaksiList.forEach((t) => {
      totalBerat += parseFloat(t.berat) || 0;
      if (t.status_pembayaran === 'Lunas') {
        totalPendapatan += parseFloat(t.total_harga) || 0;
      } else {
        totalBelumLunas += parseFloat(t.total_harga) || 0;
      }
    });

    res.render('laporan/index', {
      title: 'Laporan Transaksi - Sistem Informasi Laundry',
      currentPath: '/laporan',
      transaksiList,
      tanggalMulai,
      tanggalAkhir,
      statusLaundry,
      statusPembayaran,
      summary: {
        totalTransaksi,
        totalBerat: totalBerat.toFixed(2),
        totalPendapatan,
        totalBelumLunas
      }
    });
  } catch (error) {
    console.error('Error saat memuat laporan:', error);
    req.flash('error_msg', 'Gagal memuat laporan transaksi.');
    res.redirect('/dashboard');
  }
};

// Halaman cetak laporan (Clean print view)
exports.cetak = async (req, res) => {
  const { tanggal_mulai, tanggal_akhir, status_laundry, status_pembayaran } = req.query;

  const today = new Date();
  const y = today.getFullYear();
  const m = String(today.getMonth() + 1).padStart(2, '0');
  const d = String(today.getDate()).padStart(2, '0');

  const tanggalMulai = tanggal_mulai || `${y}-${m}-01`;
  const tanggalAkhir = tanggal_akhir || `${y}-${m}-${d}`;
  const statusLaundry = status_laundry || 'Semua';
  const statusPembayaran = status_pembayaran || 'Semua';

  try {
    if (fallback.isVercelWithoutDb()) {
      let transaksiList = fallback.transaksi;
      if (statusLaundry !== 'Semua' && statusLaundry !== '') {
        transaksiList = transaksiList.filter((t) => t.status_laundry === statusLaundry);
      }
      if (statusPembayaran !== 'Semua' && statusPembayaran !== '') {
        transaksiList = transaksiList.filter((t) => t.status_pembayaran === statusPembayaran);
      }
      const totalBerat = transaksiList.reduce((s, t) => s + t.berat, 0);
      const totalPendapatan = transaksiList
        .filter((t) => t.status_pembayaran === 'Lunas')
        .reduce((s, t) => s + t.total_harga, 0);
      const totalBelumLunas = transaksiList
        .filter((t) => t.status_pembayaran !== 'Lunas')
        .reduce((s, t) => s + t.total_harga, 0);
      return res.render('laporan/index', {
        title: 'Laporan Transaksi - Sistem Informasi Laundry',
        currentPath: '/laporan',
        transaksiList,
        tanggalMulai,
        tanggalAkhir,
        statusLaundry,
        statusPembayaran,
        summary: {
          totalTransaksi: transaksiList.length,
          totalBerat: totalBerat.toFixed(2),
          totalPendapatan,
          totalBelumLunas
        }
      });
    }

    let query = `
      SELECT 
        t.id,
        t.kode_transaksi,
        t.berat,
        t.total_harga,
        t.tanggal_masuk,
        t.tanggal_estimasi,
        t.status_laundry,
        t.status_pembayaran,
        p.nama AS nama_pelanggan,
        l.nama_layanan,
        pem.tanggal_bayar
      FROM transaksi t
      JOIN pelanggan p ON t.pelanggan_id = p.id
      JOIN layanan l ON t.layanan_id = l.id
      LEFT JOIN pembayaran pem ON pem.transaksi_id = t.id
      WHERE t.tanggal_masuk BETWEEN ? AND ?
    `;

    const params = [tanggalMulai, tanggalAkhir];

    if (statusLaundry !== 'Semua' && statusLaundry !== '') {
      query += ' AND t.status_laundry = ?';
      params.push(statusLaundry);
    }

    if (statusPembayaran !== 'Semua' && statusPembayaran !== '') {
      query += ' AND t.status_pembayaran = ?';
      params.push(statusPembayaran);
    }

    query += ' ORDER BY t.tanggal_masuk ASC, t.id ASC';

    const [transaksiList] = await db.query(query, params);

    let totalTransaksi = transaksiList.length;
    let totalBerat = 0;
    let totalPendapatan = 0;

    transaksiList.forEach((t) => {
      totalBerat += parseFloat(t.berat) || 0;
      if (t.status_pembayaran === 'Lunas') {
        totalPendapatan += parseFloat(t.total_harga) || 0;
      }
    });

    res.render('laporan/cetak', {
      layout: false,
      title: `Laporan Transaksi Laundry (${tanggalMulai} s.d ${tanggalAkhir})`,
      transaksiList,
      tanggalMulai,
      tanggalAkhir,
      statusLaundry,
      statusPembayaran,
      summary: {
        totalTransaksi,
        totalBerat: totalBerat.toFixed(2),
        totalPendapatan
      },
      tanggalCetak: `${d}/${m}/${y}`
    });
  } catch (error) {
    console.error('Error saat membuat cetakan laporan:', error);
    req.flash('error_msg', 'Gagal memuat cetakan laporan.');
    res.redirect('/laporan');
  }
};

