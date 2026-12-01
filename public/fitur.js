/* Sekolah UMKM Kreova · fitur Desember 2026
   Onboarding 3 langkah, Kas Sekolah (Lynk), Kelas 01 modular + kuis diagnosa, misi bata (dicatat server),
   Top 3 murid teladan, progress Gedung Kelas 02, kartu pelajar (canvas), Kotak Kejutan Bu Naya.
   Dimuat setelah game.js dan memakai fungsi globalnya. */
(function () {
  'use strict';
  var LINK_KAS = 'https://lynk.id/heykreova/s/g6peqxg4k04x';
  var LINK_SEKOLAH = 'https://sekolah-umkm-kreova.hello-kreova99.workers.dev';
  var BATA = { absen:5, streak7:30, vote:10, kuis:15, ajak:25 };
  STATUS.bataSaya = 0; STATUS.kuis = false; STATUS.bataMurid = null; STATUS.bataTarget = 2000; STATUS.topBata = [];

  /* ---------- tanggal WIB ---------- */
  function hariWIB() { return new Date(Date.now() + 7 * 3600e3).toISOString().slice(0, 10); }

  /* ---------- sambungan ke data server ---------- */
  var asliSaya = terapkanSaya;
  terapkanSaya = function (s) { asliSaya(s); s = s || {}; if (s.bata != null) STATUS.bataSaya = s.bata; STATUS.kuis = !!s.kuis; perbaruiChip(); kirimKuisTertunda(); };
  var asliDunia = terapkanDunia;
  terapkanDunia = function (d) { d = d || {}; if (d.bataMurid != null) STATUS.bataMurid = d.bataMurid; if (d.bataTarget) STATUS.bataTarget = d.bataTarget; if (d.topBata) STATUS.topBata = d.topBata; asliDunia(d); };
  window.Fitur = {
    pesan: function (m) {
      if (m.t === 'bataSaya') { STATUS.bataSaya = m.n; perbaruiChip(); toast('+' + m.tambah + ' bata · ' + m.alasan); segarkan(); return true; }
      if (m.t === 'bataMurid') { STATUS.bataMurid = m.n; STATUS.topBata = m.top || []; gambarBata(); segarkan(); return true; }
      if (m.t === 'kuis') { STATUS.kuis = true; segarkan(); return true; }
      if (m.t === 'bata' && m.murid != null) STATUS.bataMurid = m.murid;
      return false;
    }
  };
  function segarkan() { if (panelAktif && (panelAktif.nama === 'misi' || panelAktif.nama === 'kelas')) segarkanPanel(); }
  function online() { return jaringan.mode === 'server' && STATUS.online && !!aku; }
  function totalBata02() { return (STATUS.bata || 0) + (STATUS.bataMurid || 0); }

  /* ---------- HUD: chip bata + tombol bantuan ---------- */
  var chip = document.getElementById('chip-bata'), tanya = document.getElementById('btn-tanya');
  function perbaruiChip() { if (!chip) return; chip.textContent = '🧱 ' + angka(STATUS.bataSaya || 0) + ' bata'; chip.hidden = false; }
  if (chip) chip.onclick = function () { tampilPanel('misi'); };
  if (tanya) tanya.onclick = function () { bukaOnboarding(); };
  perbaruiChip();

  /* ---------- Progress Gedung Kelas 02 di peta ---------- */
  gambarBata = function () {
    var el = document.getElementById('bata-02');
    if (!el) { el = document.createElement('div'); el.id = 'bata-02'; el.className = 'pill bata progres'; el.style.cssText = 'left:' + kelasPos[1][0] + 'px;top:' + (kelasPos[1][1] + 70) + 'px'; wadahKelas.appendChild(el); }
    if (STATUS.bata == null && STATUS.bataMurid == null) { el.hidden = true; return; }
    var n = totalBata02(), t = STATUS.bataTarget || 2000;
    el.hidden = false;
    el.innerHTML = '<span>Kelas 02: ' + angka(n) + ' / ' + angka(t) + ' bata</span><i><b style="width:' + Math.min(100, Math.round(n / t * 100)) + '%"></b></i>';
  };

  /* ---------- Titik baru di peta ---------- */
  TITIK.kas = [690, 1745]; TITIK.kejutan = [905, 2470];
  var kelas1 = document.querySelector('[data-spot="kelas"][data-i="0"] .buka-badge');
  if (kelas1) kelas1.textContent = 'BUKA · 3 MODUL + KUIS';

  /* ---------- Onboarding ---------- */
  function bukaOnboarding() {
    bukaPanel('<p class="p-label">SELAMAT DATANG</p><h2 class="p-judul" id="p-judul">Selamat Datang di Sekolah UMKM Kreova! 🏫</h2>'
      + '<div class="kepala-naya">' + KEPALA_NAYA + '</div><p class="p-teks">Sekolah virtual gratis, tanpa SPP, untuk penjual online dan UMKM. Mulai dari 3 misi ini:</p>'
      + '<ol class="misi-awal" style="clear:both"><li><b>Ukir namamu di Dinding Angkatan I</b><span>Daftar jadi murid, gratis tanpa SPP.</span></li>'
      + '<li><b>Pelajari 3 tambalan di Kelas 01: Untung Bocor</b><span>Ikut kuis diagnosa 1 menit, lalu tonton modulnya.</span></li>'
      + '<li><b>Vote materi Kelas 02 &amp; kumpulkan bata</b><span>Setiap misi menambah bata untuk membangun Gedung Kelas 02.</span></li></ol>'
      + '<button class="tombol kuning" data-fitur="mulai">Mulai Masuk Sekolah →</button>', { nama:'onboarding' });
  }
  setTimeout(function () {
    if (bacaLokal('kreova_onboard') || /[?&]main=1/.test(location.search)) return;
    if (document.getElementById('daftar').classList.contains('on') || panel.classList.contains('on')) return;
    simpanLokal('kreova_onboard', 1); bukaOnboarding();
  }, 2200);

  /* ---------- Kas Sekolah ---------- */
  PANEL.kas = function () {
    return '<p class="p-label">🧱 KAS SEKOLAH · PATUNGAN BATA</p><h2 class="p-judul" id="p-judul">Ikut jaga sekolah tetap menyala</h2>'
      + '<p class="p-teks">Sekolah UMKM Kreova 100% gratis tanpa SPP, dan akan tetap gratis. Kalau mau, yuk patungan 1 bata (mulai Rp3.000, nominal bebas) untuk membantu biaya membuat pelajaran dan menjalankan sekolah.</p>'
      + '<div class="kartu"><small>Sukarela</small><b>Tidak wajib dan tidak memengaruhi apa pun</b><p class="rak-isi">Kelas, vote, lapak, dan bata misimu sama saja, ikut patungan atau tidak. Kelas berikutnya tetap ditentukan lewat Kotak Usulan.</p></div>'
      + '<a class="tombol kuning" data-fitur="kas" href="' + LINK_KAS + '" target="_blank" rel="noopener noreferrer">Patungan Bata Sekarang 🧱</a>'
      + '<p class="catatan">Pembayaran lewat halaman resmi KREOVA di Lynk.id.</p>';
  };

  /* ---------- Kelas 01: modular + kuis diagnosa ---------- */
  var KUIS = [
    { t:'Uang usaha dan uang dapur masih di satu dompet atau rekening?', m:0 },
    { t:'Harga jualmu belum memasukkan potongan admin aplikasi, kemasan, dan ongkir?', m:1 },
    { t:'Pengeluaran kecil seperti parkir, lakban, dan plastik jarang kamu catat?', m:2 }
  ];
  var MODUL = [
    { judul:'Modul 1: Pisah Uang Dapur & Usaha', link:function (k) { return k.episode; } },
    { judul:'Modul 2: Rumus Harga Aman dari Potongan Admin', link:function (k) { return k.episode2; } },
    { judul:'Modul 3: Catat Recehan Parkir & Lakban', link:function (k) { return k.episode3; } }
  ];
  var jawab = bacaLokal('kreova_kuis') || null; // {j:[true,false,...], tgl}
  var jalan = [];
  function kirimKuisTertunda() { if (jawab && jawab.j && !STATUS.kuis && online() && !jawab.terkirim) { jawab.terkirim = true; simpanLokal('kreova_kuis', jawab); jaringan.kirim({ t:'kuis', skor:jawab.j.filter(Boolean).length }); } }
  function hasilKuis(j) {
    var n = j.filter(Boolean).length, lv = ['Rendah', 'Ringan', 'Sedang', 'Tinggi'][n];
    var saran = j.map(function (v, i) { return v ? MODUL[i].judul : null; }).filter(Boolean);
    return '<div class="kartu kuis-hasil tingkat-' + n + '"><small>Tingkat kebocoran usahamu</small><b>' + lv + ' · ' + n + ' dari 3 lubang</b>'
      + '<div class="hasil"><div class="baris"><span class="bar"><i style="width:' + Math.round(n / 3 * 100) + '%"></i></span></div></div>'
      + '<p class="rak-isi">' + (n ? 'Mulai dari: <b>' + saran.map(esc).join('</b>, <b>') + '</b>.' : 'Mantap, tiga lubang utama sudah kamu tambal. Tetap tonton modulnya untuk cek ulang.') + '</p>'
      + '<button class="tombol putih kecil" data-fitur="ulangkuis">Ulangi kuis</button></div>';
  }
  function bagianKuis() {
    if (jawab && jawab.j) return '<p class="p-label" style="margin-top:6px">KUIS DIAGNOSA CEPAT</p>' + hasilKuis(jawab.j);
    var i = jalan.length;
    return '<p class="p-label" style="margin-top:6px">KUIS DIAGNOSA CEPAT · ' + (i + 1) + '/3</p><div class="kartu kuis"><b>' + esc(KUIS[i].t) + '</b>'
      + '<div class="dua"><button class="tombol putih kecil" data-kuis="1">Ya</button><button class="tombol putih kecil" data-kuis="0">Tidak</button></div>'
      + (STATUS.kuis ? '' : '<p class="catatan" style="margin:8px 0 0">Selesaikan kuis: +' + BATA.kuis + ' bata' + (aku ? '' : ' (setelah daftar)') + '.</p>') + '</div>';
  }
  var asliKelas = PANEL.kelas;
  PANEL.kelas = function (i) {
    if (i !== 0) return asliKelas(i);
    var k = SEKOLAH.kelas[0];
    return '<p class="p-label">KELAS 01 · BUKA (3 MODUL + KUIS)</p><h2 class="p-judul" id="p-judul">' + esc(k.judul) + '</h2><p class="p-teks"><b>Masalahnya:</b> ' + esc(k.masalah) + '</p>'
      + bagianKuis()
      + '<p class="p-label" style="margin-top:16px">MATERI MODULAR</p>'
      + MODUL.map(function (m) { var u = m.link(k); return u ? '<a class="modul" href="' + esc(u) + '" target="_blank" rel="noopener"><span>' + esc(m.judul) + '</span><small>Terbuka · tonton</small></a>' : '<span class="modul">' + esc(m.judul) + '<small>segera</small></span>'; }).join('')
      + '<span class="modul segera">+ Modul Studi Kasus Baru<small>Segera hadir</small></span>'
      + (k.pr ? '<div class="kartu" style="margin-top:12px"><small>PR</small>' + esc(k.pr) + '</div>' : '')
      + '<button class="tombol putih" data-ke="koperasi">Butuh alat bantu hitung? Cek Koperasi Buku 📚</button>';
  };

  /* ---------- Misi bata ---------- */
  function barisMisi(ikon, judul, bata, selesai, ket, tombol) {
    return '<div class="misi' + (selesai ? ' selesai' : '') + '"><span class="ik">' + (selesai ? '✓' : ikon) + '</span><div><b>' + judul + '</b><small>' + ket + '</small>' + (tombol || '') + '</div><em>+' + bata + '</em></div>';
  }
  PANEL.misi = function () {
    var a = STATUS.absen || {}, u = STATUS.undangan || { sah:0, masuk:0 }, st = a.beruntun || 0, sisa = 7 - (st % 7);
    var n02 = totalBata02(), t02 = STATUS.bataTarget || 2000;
    var h = '<p class="p-label">MISI PENGUMPUL BATA</p><h2 class="p-judul" id="p-judul">' + (aku ? 'Bata kamu: ' + angka(STATUS.bataSaya || 0) : 'Kumpulkan bata') + '</h2>'
      + '<div class="kartu"><small>Gotong royong Gedung Kelas 02</small><b>' + angka(n02) + ' / ' + angka(t02) + ' bata</b>'
      + '<div class="hasil"><div class="baris"><span class="bar"><i style="width:' + Math.min(100, Math.round(n02 / t02 * 100)) + '%"></i></span></div></div>'
      + '<p class="rak-isi">Dari kiriman video Sekolah UMKM Kreova di Instagram (' + angka(STATUS.bata || 0) + ') + bata misi murid (' + angka(STATUS.bataMurid || 0) + '). Bata misi dicatat server, jadi angkanya asli.</p></div>';
    if (!aku) return h + '<p class="p-teks">Daftar gratis dulu supaya bata dari misimu tercatat.</p><button class="tombol kuning" data-aksi="daftar">Daftar jadi murid (gratis)</button>' + papanTeladan();
    h += '<p class="p-label" style="margin-top:14px">MISI</p>'
      + barisMisi('📅', 'Absen harian', BATA.absen, !!a.sudahHariIni, a.sudahHariIni ? 'Sudah absen hari ini.' : 'Tekan Absen sekali sehari.', a.sudahHariIni ? '' : '<button class="tombol kuning kecil" data-aksi="absen">Absen sekarang</button>')
      + barisMisi('🔥', 'Streak ' + st + ' hari', BATA.streak7, false, 'Bonus setiap 7 hari absen beruntun. ' + (st ? 'Kurang ' + sisa + ' hari lagi.' : 'Mulai absen hari ini.'))
      + barisMisi('🧠', 'Kuis & materi Kelas 01', BATA.kuis, !!STATUS.kuis, STATUS.kuis ? 'Kuis diagnosa selesai.' : 'Jawab 3 pertanyaan di Kelas 01.', STATUS.kuis ? '' : '<button class="tombol putih kecil" data-fitur="kekelas1">Ke Kelas 01</button>')
      + barisMisi('🗳️', 'Vote Kotak Usulan Kelas 02', BATA.vote, STATUS.vote != null, STATUS.vote != null ? 'Suaramu sudah tercatat.' : 'Pilih materi Kelas 02.', STATUS.vote != null ? '' : '<button class="tombol putih kecil" data-ke="usulan">Ke Kotak Usulan</button>')
      + barisMisi('🤝', 'Ajak 1 teman UMKM', BATA.ajak, false, 'Per teman yang daftar lewat linkmu dan absen 2 hari. Sah: ' + angka(u.sah) + (u.masuk > u.sah ? ', menunggu absen: ' + angka(u.masuk - u.sah) : '') + '.',
          STATUS.kode ? '<button class="tombol kuning kecil" data-fitur="salinajak">Salin Link Undangan</button>' : '');
    return h + papanTeladan()
      + '<button class="tombol utama" data-fitur="kartupelajar">Cetak Kartu Pelajar 🪪</button>'
      + '<button class="tombol putih" data-fitur="kekas">🧱 Kas Sekolah (patungan sukarela)</button>';
  };
  function papanTeladan() {
    var t = STATUS.topBata || [];
    return '<p class="p-label" style="margin-top:14px">TOP 3 MURID TELADAN</p>' + (t.length ? '<ol class="papan-skor">' + t.map(function (x) { return '<li><span>' + esc(x.nama) + '</span><b>' + angka(x.n) + ' bata</b></li>'; }).join('') + '</ol>' : '<p class="catatan">Belum ada. Jadilah yang pertama!</p>');
  }
  function teksAjak() { return 'Aku belajar jualan gratis di Sekolah UMKM Kreova, sekolah virtual UMKM tanpa SPP. Daftar lewat link ini ya: ' + linkUndangan(); }
  function salin(t) {
    function ok() { toast('Link berhasil disalin!'); }
    function cadangan() { var i = document.createElement('textarea'); i.value = t; i.style.position = 'fixed'; i.style.opacity = '0'; document.body.appendChild(i); i.select(); try { document.execCommand('copy'); ok(); } catch (e) { toast('Gagal menyalin. Coba tombol Bagikan.'); } i.remove(); }
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(t).then(ok, cadangan); else cadangan();
  }

  /* ---------- Kartu pelajar (canvas, tanpa library) ---------- */
  PANEL.kartuPelajar = function () {
    return '<p class="p-label">KARTU PELAJAR</p><h2 class="p-judul" id="p-judul">Kartu Pelajar Sekolah UMKM Kreova 🪪</h2>'
      + '<div id="kp-wadah" class="kp-wadah"><p class="catatan">Menyiapkan kartu…</p></div>'
      + '<button class="tombol kuning" data-fitur="unduhkartu">Download Gambar Kartu</button>'
      + '<p class="catatan">Kalau tombol download tidak jalan di browser Instagram, tekan lama gambarnya lalu pilih Simpan, atau buka sekolah di Chrome/Safari.</p>';
  };
  function muatGambar(src) { return new Promise(function (ok) { var i = new Image(); i.onload = function () { ok(i); }; i.onerror = function () { ok(null); }; i.src = src; }); }
  function bungkus(ctx, teks, x, y, lebar, tinggiBaris) { var kata = teks.split(' '), baris = ''; for (var i = 0; i < kata.length; i++) { var c = baris ? baris + ' ' + kata[i] : kata[i]; if (ctx.measureText(c).width > lebar && baris) { ctx.fillText(baris, x, y); baris = kata[i]; y += tinggiBaris; } else baris = c; } if (baris) ctx.fillText(baris, x, y); return y; }
  function bulat(ctx, x, y, w, h, r) { ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath(); }
  var kartuURL = null;
  function buatKartu() {
    var c = document.createElement('canvas'); c.width = 1080; c.height = 1350; var x = c.getContext('2d');
    var F = '"Plus Jakarta Sans", Montserrat, Arial, sans-serif';
    var avatar = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(avatarSVG(saya.look).replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" width="320" height="480" '));
    var font = document.fonts && document.fonts.load ? Promise.all([document.fonts.load('800 60px "Plus Jakarta Sans"'), document.fonts.load('700 30px "Plus Jakarta Sans"')]).catch(function () {}) : Promise.resolve();
    return Promise.all([muatGambar('/lambang.svg'), muatGambar(avatar), font]).then(function (g) {
      x.fillStyle = '#14204F'; x.fillRect(0, 0, 1080, 1350);
      x.fillStyle = '#1D2B63'; for (var i = 0; i < 1080; i += 44) for (var j = 0; j < 1350; j += 44) { x.beginPath(); x.arc(i + 22, j + 22, 3, 0, 7); x.fill(); }
      x.save(); x.translate(540, 60); x.rotate(-0.06); x.fillStyle = '#F5C518'; x.fillRect(-700, -22, 1400, 30); x.restore();
      x.save(); x.translate(540, 1300); x.rotate(-0.06); x.fillStyle = '#F5C518'; x.fillRect(-700, -22, 1400, 30); x.restore();
      if (g[0]) x.drawImage(g[0], 80, 120, 110, 163);
      x.fillStyle = '#fff'; x.font = '800 40px ' + F; x.fillText('SEKOLAH UMKM KREOVA', 215, 185);
      x.fillStyle = '#F5C518'; x.font = '800 30px ' + F; x.fillText('KARTU PELAJAR · ' + (STATUS.no && STATUS.no > 1000 ? 'ANGKATAN II' : 'ANGKATAN I'), 215, 235);
      // kartu putih
      bulat(x, 70, 330, 940, 600, 36); x.fillStyle = '#FFF8EC'; x.fill();
      bulat(x, 110, 380, 280, 380, 28); x.fillStyle = '#E8EEFB'; x.fill();
      if (g[1]) x.drawImage(g[1], 130, 395, 240, 360);
      x.fillStyle = '#5A6487'; x.font = '700 26px ' + F; x.fillText('NAMA MURID', 430, 420);
      x.fillStyle = '#14204F'; x.font = '800 60px ' + F; bungkus(x, saya.nama || 'Murid', 430, 485, 540, 62);
      x.fillStyle = '#5A6487'; x.font = '700 26px ' + F; x.fillText('USAHA / LAPAK', 430, 565);
      var usaha = (STATUS.lapakSaya && STATUS.lapakSaya.usaha) || saya.jualan || '-';
      x.fillStyle = '#14204F'; x.font = '800 40px ' + F; bungkus(x, usaha, 430, 615, 540, 44);
      x.fillStyle = '#5A6487'; x.font = '700 26px ' + F; x.fillText('NO. MURID', 430, 700); x.fillText('BATA', 700, 700);
      x.fillStyle = '#14204F'; x.font = '800 44px ' + F; x.fillText(STATUS.no ? '#' + angka(STATUS.no) : '-', 430, 750); x.fillText('🧱 ' + angka(STATUS.bataSaya || 0), 700, 750);
      // lencana
      var lenc = ['Kelas 01 · Untung Bocor'];
      if (STATUS.kuis) lenc.push('✓ Kuis Diagnosa');
      if (STATUS.absen && STATUS.absen.beruntun > 1) lenc.push('🔥 Absen ' + STATUS.absen.beruntun + ' hari');
      var lx = 110; x.font = '800 28px ' + F;
      lenc.forEach(function (t) { var w = x.measureText(t).width + 44; if (lx + w > 1000) return; bulat(x, lx, 810, w, 62, 31); x.fillStyle = '#14204F'; x.fill(); x.fillStyle = '#F5C518'; x.fillText(t, lx + 22, 851); lx += w + 14; });
      // ajakan
      x.fillStyle = '#fff'; x.font = '800 46px ' + F; bungkus(x, 'Saya sudah terdaftar di Sekolah Virtual UMKM Gratis!', 80, 1030, 920, 56);
      x.fillStyle = '#F5C518'; x.font = '700 30px ' + F; x.fillText('Daftar juga, tanpa SPP:', 80, 1160);
      x.fillStyle = '#fff'; x.font = '700 29px ' + F; x.fillText(LINK_SEKOLAH.replace('https://', ''), 80, 1205);
      return c;
    });
  }
  function tampilKartu() {
    if (!aku || !saya) { mintaDaftar('Daftar dulu (gratis) supaya punya kartu pelajar.'); return; }
    tampilPanel('kartuPelajar'); jejak('kartupelajar');
    buatKartu().then(function (c) {
      kartuURL = c.toDataURL('image/png');
      var w = document.getElementById('kp-wadah'); if (w) w.innerHTML = '<img src="' + kartuURL + '" alt="Kartu pelajar ' + esc(saya.nama) + '">';
    }).catch(function () { var w = document.getElementById('kp-wadah'); if (w) w.innerHTML = '<p class="catatan">Kartu gagal dibuat di browser ini. Coba buka di Chrome atau Safari.</p>'; });
  }
  function unduhKartu() {
    if (!kartuURL) { toast('Kartu masih disiapkan…'); return; }
    var a = document.createElement('a'); a.href = kartuURL; a.download = 'Kartu-Pelajar-Sekolah-UMKM-Kreova.png'; document.body.appendChild(a); a.click(); a.remove();
    toast('Kartu disimpan. Bagikan ke Story atau status WA!');
  }

  /* ---------- Kotak Kejutan Bu Naya ---------- */
  var TIPS = [
    'Jawab harga sambil bertanya balik: "Rp45 ribu, kak. Mau warna apa?" Chat jadi tetap jalan.',
    'Beri 2 pilihan, bukan 1: "Mau yang hitam atau navy, kak?" Pembeli lebih mudah memutuskan.',
    'Sebut langkah berikutnya: "Kalau jadi, kirim alamat ya kak, aku hitungkan ongkirnya."',
    'Ganti "ready kak" dengan "Ready kak, ada M dan L. Biasa pakai ukuran apa?"',
    'Saat pembeli ragu, kirim foto atau video asli dari dekat, bukan cuma "bagus kok, kak".',
    'Follow up sekali saja, sehari kemudian, dengan sopan: "Kak, kemarin jadi lihat yang hitam?"'
  ];
  PANEL.kejutan = function () {
    var k = bacaLokal('kreova_kejutan'), sudah = k && k.tgl === hariWIB();
    var h = '<p class="p-label">🎁 KOTAK KEJUTAN BU NAYA</p><h2 class="p-judul" id="p-judul">Kejutan jam istirahat</h2>';
    if (!sudah) return h + '<p class="p-teks">Satu kotak per hari. Isinya bisa tips kalimat sakti closing chat atau info Koperasi Buku.</p><button class="kado" data-fitur="bukakado" aria-label="Buka kotak kejutan">🎁</button><button class="tombol kuning" data-fitur="bukakado">Buka kotaknya</button>';
    return h + isiKado(k) + '<p class="catatan">Kotak berikutnya bisa dibuka besok.</p>';
  };
  function isiKado(k) {
    if (k.jenis === 'tips') return '<div class="kartu kado-isi"><small>Kalimat sakti closing chat</small><b>' + esc(TIPS[k.i % TIPS.length]) + '</b></div><button class="tombol putih" data-ke="koperasi">Lihat 30 script balasan di Koperasi</button>';
    var rak = (SEKOLAH.koperasi && SEKOLAH.koperasi.rak) || [], b = rak[k.i % (rak.length || 1)];
    if (!b) return '<div class="kartu kado-isi"><b>' + esc(TIPS[0]) + '</b></div>';
    return '<div class="kartu kado-isi"><small>Info Koperasi Buku</small><b>' + esc(b.nama) + '</b><p class="rak-isi">' + esc(b.isi) + '</p><span class="rak-harga' + (b.harga ? '' : ' gratis') + '">' + (b.harga ? 'Rp' + angka(b.harga) : 'Gratis') + '</span></div><a class="tombol utama" href="' + esc(b.link) + '" target="_blank" rel="noopener">' + (b.harga ? 'Lihat di Koperasi' : 'Ambil gratis') + '</a>';
  }
  function bukaKado() {
    var k = bacaLokal('kreova_kejutan'); if (k && k.tgl === hariWIB()) { segarkanPanel(); return; }
    var kd = isi.querySelector('.kado'); if (kd) kd.classList.add('buka');
    k = { tgl:hariWIB(), jenis:Math.random() < 0.7 ? 'tips' : 'koperasi', i:Math.floor(Math.random() * 1000) };
    simpanLokal('kreova_kejutan', k); jejak('kejutan');
    setTimeout(function () { if (panelAktif && panelAktif.nama === 'kejutan') { isi.innerHTML = PANEL.kejutan(); } gambarKado(); }, 700);
  }
  function gambarKado() { var b = document.querySelector('[data-spot="kejutan"]'); if (!b) return; var k = bacaLokal('kreova_kejutan'); b.classList.toggle('sudah', !!(k && k.tgl === hariWIB())); }
  gambarKado();

  /* ---------- klik di panel ---------- */
  isi.addEventListener('click', function (e) {
    var t = e.target.closest('[data-kuis]');
    if (t) { jalan.push(t.dataset.kuis === '1'); if (jalan.length >= 3) { jawab = { j:jalan.slice(), tgl:hariWIB() }; jalan = []; simpanLokal('kreova_kuis', jawab); jejak('kuis'); if (!STATUS.kuis && online()) { jawab.terkirim = true; simpanLokal('kreova_kuis', jawab); jaringan.kirim({ t:'kuis', skor:jawab.j.filter(Boolean).length }); } else if (!aku) toast('Daftar gratis supaya bata kuismu tercatat.'); } segarkanPanel(); return; }
    t = e.target.closest('[data-fitur]'); if (!t) return;
    var f = t.dataset.fitur;
    if (f === 'mulai') { tutupPanel(); if (!aku) bukaDaftar(false); }
    else if (f === 'ulangkuis') { jawab = null; jalan = []; simpanLokal('kreova_kuis', null); segarkanPanel(); }
    else if (f === 'kekelas1') { tutupPanel(); setTimeout(function () { pergi(kelasPos[0][0], kelasPos[0][1] + 70, function () { tampilPanel('kelas', 0); }); }, 250); }
    else if (f === 'kekas') { tutupPanel(); setTimeout(function () { pergi(TITIK.kas[0], TITIK.kas[1], function () { tampilPanel('kas'); }); }, 250); }
    else if (f === 'salinajak') { salin(teksAjak()); }
    else if (f === 'kartupelajar') { tampilKartu(); }
    else if (f === 'unduhkartu') { unduhKartu(); }
    else if (f === 'bukakado') { bukaKado(); }
    else if (f === 'kas') { jejak('kas'); }
    else if (f === 'misi') { tampilPanel('misi'); }
  });
  // panel kelas & misi ikut diperbarui saat data server datang
  var asliSegar = segarkanPanel;
  segarkanPanel = function () {
    if (panel.classList.contains('on') && panelAktif && ['misi', 'kelas', 'kas', 'kejutan'].indexOf(panelAktif.nama) >= 0 && panelAktif.nama !== 'kelas') {
      var ae = document.activeElement; if (ae && (ae.tagName === 'INPUT') && isi.contains(ae)) return;
      var g = panel.scrollTop; isi.innerHTML = PANEL[panelAktif.nama](panelAktif.arg); panel.scrollTop = g; return;
    }
    asliSegar();
  };
})();
