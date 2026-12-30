/**
 * Fallback data untuk mode demo Vercel ketika MySQL cloud (DB_HOST) belum dikonfigurasi.
 * Secara lokal atau jika DB_HOST diset, aplikasi tetap menggunakan MySQL sepenuhnya.
 */

const isVercelWithoutDb = () => Boolean(process.env.VERCEL && !process.env.DB_HOST);

const today = new Date();
const fmtDate = (offsetDays = 0) => {
  const d = new Date(today);
  d.setDate(d.getDate() + offsetDays);
  return d.toISOString().split('T')[0];
};

const pelanggan = [
  { id: 1, nama: 'Budi Santoso', no_hp: '081234567890', alamat: 'Jl. Merdeka No. 12, Jakarta Selatan', created_at: fmtDate(-5) },
  { id: 2, nama: 'Siti Nurhaliza', no_hp: '082198765432', alamat: 'Jl. Melati Blok C4, Jakarta Timur', created_at: fmtDate(-3) },
  { id: 3, nama: 'Ahmad Fauzi', no_hp: '085711223344', alamat: 'Jl. Diponegoro No. 45, Jakarta Pusat', created_at: fmtDate(-1) },
  { id: 4, nama: 'Dewi Lestari', no_hp: '087855667788', alamat: 'Komplek Griya Indah No. 8, Jakarta Barat', created_at: fmtDate(0) }
];

const layanan = [
  { id: 1, nama_layanan: 'Cuci Kering', harga_per_kg: 6000, estimasi_hari: 2 },
  { id: 2, nama_layanan: 'Cuci Setrika', harga_per_kg: 8000, estimasi_hari: 3 },
  { id: 3, nama_layanan: 'Setrika Saja', harga_per_kg: 5000, estimasi_hari: 1 },
  { id: 4, nama_layanan: 'Cuci Express', harga_per_kg: 12000, estimasi_hari: 1 }
];

const transaksi = [
  {
    id: 4, kode_transaksi: 'TRX-20261104-0004', pelanggan_id: 4, layanan_id: 3,
    nama_pelanggan: 'Dewi Lestari', no_hp: '087855667788', alamat: 'Komplek Griya Indah No. 8, Jakarta Barat',
    nama_layanan: 'Setrika Saja', harga_per_kg: 5000, estimasi_hari: 1,
    berat: 5.0, total_harga: 25000, tanggal_masuk: fmtDate(0), tanggal_estimasi: fmtDate(1),
    status_laundry: 'Menunggu', status_pembayaran: 'Belum Lunas',
    total_bayar: null, kembalian: null, tanggal_bayar: null, created_at: fmtDate(0)
  },
  {
    id: 3, kode_transaksi: 'TRX-20261103-0003', pelanggan_id: 3, layanan_id: 4,
    nama_pelanggan: 'Ahmad Fauzi', no_hp: '085711223344', alamat: 'Jl. Diponegoro No. 45, Jakarta Pusat',
    nama_layanan: 'Cuci Express', harga_per_kg: 12000, estimasi_hari: 1,
    berat: 2.5, total_harga: 30000, tanggal_masuk: fmtDate(-1), tanggal_estimasi: fmtDate(0),
    status_laundry: 'Diproses', status_pembayaran: 'Lunas',
    total_bayar: 30000, kembalian: 0, tanggal_bayar: fmtDate(-1), created_at: fmtDate(-1)
  },
  {
    id: 2, kode_transaksi: 'TRX-20261102-0002', pelanggan_id: 2, layanan_id: 1,
    nama_pelanggan: 'Siti Nurhaliza', no_hp: '082198765432', alamat: 'Jl. Melati Blok C4, Jakarta Timur',
    nama_layanan: 'Cuci Kering', harga_per_kg: 6000, estimasi_hari: 2,
    berat: 3.0, total_harga: 18000, tanggal_masuk: fmtDate(-3), tanggal_estimasi: fmtDate(-1),
    status_laundry: 'Selesai', status_pembayaran: 'Lunas',
    total_bayar: 20000, kembalian: 2000, tanggal_bayar: fmtDate(-3), created_at: fmtDate(-3)
  },
  {
    id: 1, kode_transaksi: 'TRX-20261101-0001', pelanggan_id: 1, layanan_id: 2,
    nama_pelanggan: 'Budi Santoso', no_hp: '081234567890', alamat: 'Jl. Merdeka No. 12, Jakarta Selatan',
    nama_layanan: 'Cuci Setrika', harga_per_kg: 8000, estimasi_hari: 3,
    berat: 4.5, total_harga: 36000, tanggal_masuk: fmtDate(-5), tanggal_estimasi: fmtDate(-2),
    status_laundry: 'Sudah Diambil', status_pembayaran: 'Lunas',
    total_bayar: 50000, kembalian: 14000, tanggal_bayar: fmtDate(-5), created_at: fmtDate(-5)
  }
];

module.exports = {
  isVercelWithoutDb,
  pelanggan,
  layanan,
  transaksi
};
