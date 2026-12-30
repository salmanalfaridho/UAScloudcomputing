const db = require('../config/database');
const fallback = require('../config/vercelFallback');

exports.getDashboard = async (req, res) => {
  try {
    if (fallback.isVercelWithoutDb()) {
      const trx = fallback.transaksi;
      return res.render('dashboard/index', {
        title: 'Dashboard - Sistem Informasi Laundry',
        currentPath: '/dashboard',
        stats: {
          totalPelanggan: fallback.pelanggan.length,
          totalTransaksi: trx.length,
          transaksiMenunggu: trx.filter((t) => t.status_laundry === 'Menunggu').length,
          transaksiDiproses: trx.filter((t) => t.status_laundry === 'Diproses').length,
          transaksiSelesai: trx.filter((t) => t.status_laundry === 'Selesai').length,
          transaksiDiambil: trx.filter((t) => t.status_laundry === 'Sudah Diambil').length,
          totalPendapatan: trx
            .filter((t) => t.status_pembayaran === 'Lunas')
            .reduce((sum, t) => sum + t.total_harga, 0)
        },
        transaksiTerbaru: trx.slice(0, 5)
      });
    }
    // 1. Total Pelanggan
    const [[{ totalPelanggan }]] = await db.query('SELECT COUNT(*) AS totalPelanggan FROM pelanggan');

    // 2. Total Transaksi
    const [[{ totalTransaksi }]] = await db.query('SELECT COUNT(*) AS totalTransaksi FROM transaksi');

    // 3. Transaksi Menunggu
    const [[{ transaksiMenunggu }]] = await db.query(
      "SELECT COUNT(*) AS transaksiMenunggu FROM transaksi WHERE status_laundry = 'Menunggu'"
    );

    // 4. Transaksi Sedang Diproses
    const [[{ transaksiDiproses }]] = await db.query(
      "SELECT COUNT(*) AS transaksiDiproses FROM transaksi WHERE status_laundry = 'Diproses'"
    );

    // 5. Transaksi Selesai
    const [[{ transaksiSelesai }]] = await db.query(
      "SELECT COUNT(*) AS transaksiSelesai FROM transaksi WHERE status_laundry = 'Selesai'"
    );

    // 6. Transaksi Sudah Diambil
    const [[{ transaksiDiambil }]] = await db.query(
      "SELECT COUNT(*) AS transaksiDiambil FROM transaksi WHERE status_laundry = 'Sudah Diambil'"
    );

    // 7. Total Pendapatan (dari tabel pembayaran)
    const [[{ totalPendapatan }]] = await db.query(
      'SELECT COALESCE(SUM(total_bayar - kembalian), 0) AS totalPendapatan FROM pembayaran'
    );

    // 8. Transaksi Terbaru (5 transaksi terakhir)
    const [transaksiTerbaru] = await db.query(`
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
        l.nama_layanan
      FROM transaksi t
      JOIN pelanggan p ON t.pelanggan_id = p.id
      JOIN layanan l ON t.layanan_id = l.id
      ORDER BY t.created_at DESC
      LIMIT 5
    `);

    res.render('dashboard/index', {
      title: 'Dashboard - Sistem Informasi Laundry',
      currentPath: '/dashboard',
      stats: {
        totalPelanggan,
        totalTransaksi,
        transaksiMenunggu,
        transaksiDiproses,
        transaksiSelesai,
        transaksiDiambil,
        totalPendapatan
      },
      transaksiTerbaru
    });
  } catch (error) {
    console.error('Error saat memuat dashboard:', error);
    req.flash('error_msg', 'Gagal memuat data statistik dashboard.');
    res.render('dashboard/index', {
      title: 'Dashboard - Sistem Informasi Laundry',
      currentPath: '/dashboard',
      stats: {
        totalPelanggan: 0,
        totalTransaksi: 0,
        transaksiMenunggu: 0,
        transaksiDiproses: 0,
        transaksiSelesai: 0,
        transaksiDiambil: 0,
        totalPendapatan: 0
      },
      transaksiTerbaru: []
    });
  }
};

