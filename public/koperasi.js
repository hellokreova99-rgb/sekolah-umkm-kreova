/* Koperasi Buku: produk tambahan (14 Des 2026).
   Dimuat setelah game.js. Menyisipkan produk Kelas Harga ke rak Koperasi
   tepat setelah Seller Tools. Semua link menuju halaman produk di Lynk. */
(function () {
  if (typeof SEKOLAH === 'undefined' || !SEKOLAH.koperasi || !Array.isArray(SEKOLAH.koperasi.rak)) return;
  var rak = SEKOLAH.koperasi.rak;
  var baru = [
    {
      nama: 'Paket Anti Boncos Lengkap',
      jenis: 'Bundel · Aplikasi Cek Harga Aman + Buku Paket Jilid 1 & 2',
      harga: 49000,
      isi: 'Cek harga jual aman sebelum posting, plus cara membaca pembeli dan 30 script balasan chat.',
      link: 'https://lynk.id/heykreova/w9xp5kqpwnop',
      cover: 'https://cdn.lynkid.my.id/products/07-12-2026/1796609482555_1584044.webp'
    },
    {
      nama: 'Cek Harga Aman',
      jenis: 'Aplikasi · pendamping Kelas Harga',
      harga: 29000,
      isi: 'Hitung harga jual yang tetap untung setelah potongan marketplace, ongkir, dan kemasan.',
      link: 'https://lynk.id/heykreova/rm6v96n53l6q',
      cover: 'https://cdn.lynkid.my.id/products/03-12-2026/1796283684747_8172676.webp'
    }
  ];
  var ada = {};
  rak.forEach(function (b) { ada[b.link] = true; });
  var posisi = 0;
  rak.forEach(function (b, i) { if (b.harga === 0) posisi = i + 1; });
  baru.filter(function (b) { return !ada[b.link]; }).reverse().forEach(function (b) { rak.splice(posisi, 0, b); });
})();
