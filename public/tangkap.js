/* Tangkap Untung — mini game 30 detik Sekolah UMKM Kreova.
   Tangkap koin untung, hindari biaya yang bocor. Skor = untung bersih (Rp).
   Memakai fungsi dari game.js: toast, angka, esc, jaringan, STATUS, aku, bukaDaftar, jejak, tampilPanel, linkUndangan. */
(function () {
  var DURASI = 30, TARGET_NAYA = 50000;
  var BOCOR = [
    { label:'Potongan app', nilai:-3000 }, { label:'Gratis ongkir', nilai:-2000 }, { label:'Kemasan', nilai:-1500 },
    { label:'Iklan', nilai:-1000 }, { label:'Diskon dadakan', nilai:-4000 }
  ];
  var el, cv, cx, w, h, dpr, main = false, item = [], teks = [], skor = 0, sisa = DURASI, tMulai = 0, tAkhir = 0, tSpawn = 0;
  var bocorKena = 0, bocorRp = 0, koinKena = 0, keranjang = { x:0, tx:0, lebar:96 }, goyang = 0, skorTertunda = null, terakhir = null, audio = null;

  function buatLayar() {
    if (el) return;
    el = document.createElement('div'); el.id = 'arena'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-modal', 'true'); el.setAttribute('aria-label', 'Game Tangkap Untung');
    el.innerHTML = '<canvas id="arena-kanvas"></canvas>'
      + '<div class="arena-atas"><div><small>UNTUNG</small><b id="arena-skor">Rp0</b></div><div><small>WAKTU</small><b id="arena-waktu">30</b></div><button class="arena-tutup" id="arena-tutup" aria-label="Tutup game">×</button></div>'
      + '<div class="arena-layar" id="arena-layar"></div>';
    document.body.appendChild(el);
    cv = el.querySelector('canvas'); cx = cv.getContext('2d');
    el.querySelector('#arena-tutup').onclick = tutup;
    el.addEventListener('pointerdown', gerakJari); el.addEventListener('pointermove', gerakJari);
    addEventListener('keydown', function (e) { if (!main) return; if (e.key === 'ArrowLeft') keranjang.tx -= 70; if (e.key === 'ArrowRight') keranjang.tx += 70; if (e.key === 'Escape') tutup(); });
    addEventListener('resize', ukur);
    el.querySelector('#arena-layar').addEventListener('click', klikLayar);
  }
  function ukur() { if (!cv) return; dpr = Math.min(2, window.devicePixelRatio || 1); w = innerWidth; h = innerHeight; cv.width = w * dpr; cv.height = h * dpr; cv.style.width = w + 'px'; cv.style.height = h + 'px'; cx.setTransform(dpr, 0, 0, dpr, 0, 0); keranjang.lebar = Math.max(84, Math.min(120, w * 0.24)); }
  function gerakJari(e) { if (!main) return; if (e.target.closest && e.target.closest('button')) return; keranjang.tx = e.clientX; }

  function bunyi(jenis) {
    try {
      audio = audio || new (window.AudioContext || window.webkitAudioContext)();
      var o = audio.createOscillator(), g = audio.createGain(), t = audio.currentTime;
      o.connect(g); g.connect(audio.destination);
      if (jenis === 'koin') { o.type = 'triangle'; o.frequency.setValueAtTime(988, t); o.frequency.setValueAtTime(1319, t + 0.06); g.gain.setValueAtTime(0.12, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.22); o.start(t); o.stop(t + 0.23); }
      else if (jenis === 'bocor') { o.type = 'sawtooth'; o.frequency.setValueAtTime(220, t); o.frequency.exponentialRampToValueAtTime(90, t + 0.25); g.gain.setValueAtTime(0.10, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.28); o.start(t); o.stop(t + 0.3); }
      else { o.type = 'sine'; o.frequency.setValueAtTime(660, t); o.frequency.setValueAtTime(880, t + 0.12); o.frequency.setValueAtTime(1175, t + 0.24); g.gain.setValueAtTime(0.11, t); g.gain.exponentialRampToValueAtTime(0.001, t + 0.5); o.start(t); o.stop(t + 0.52); }
    } catch (e) {}
  }

  function mulai() {
    buatLayar(); ukur(); el.classList.add('on'); document.body.classList.add('arena-on');
    keranjang.x = keranjang.tx = w / 2;
    layarAwal();
    if (typeof jejak === 'function') jejak('main');
  }
  function layarAwal() {
    main = false; item = []; teks = []; gambar();
    tampilLayar('<p class="arena-label">ARENA UNTUNG</p><h2>Tangkap Untung</h2>'
      + '<div class="arena-cara"><div><span class="ikon-koin">Rp</span><p>Tangkap <b>koin untung</b></p></div><div><span class="ikon-bocor">−</span><p>Hindari <b>biaya bocor</b>: potongan app, gratis ongkir, kemasan, iklan</p></div></div>'
      + '<p class="arena-kecil">Geser jari (atau panah kiri/kanan) untuk menggerakkan keranjang. 30 detik. Target Bu Naya: <b>Rp' + angka(TARGET_NAYA) + '</b>.</p>'
      + '<button class="tombol kuning" data-arena="mulai">Mulai!</button>');
  }
  function tampilLayar(html) { var l = el.querySelector('#arena-layar'); l.innerHTML = '<div class="arena-kartu">' + html + '</div>'; l.hidden = false; }
  function sembunyiLayar() { el.querySelector('#arena-layar').hidden = true; }
  function hitungMundur(n) {
    tampilLayar('<div class="arena-mundur">' + n + '</div>');
    if (n > 1) setTimeout(function () { hitungMundur(n - 1); }, 650); else setTimeout(mainkan, 650);
  }
  function mainkan() {
    sembunyiLayar(); main = true; skor = 0; sisa = DURASI; item = []; teks = []; bocorKena = 0; bocorRp = 0; koinKena = 0;
    tMulai = performance.now(); tAkhir = tMulai; tSpawn = 0; perbaruiAtas(); requestAnimationFrame(langkah);
  }
  function spawn(k) {
    var bocor = Math.random() < 0.34 + k * 0.12, r = 26;
    var o = { x:r + Math.random() * (w - 2 * r), y:-40, vy:(170 + k * 230) * (0.85 + Math.random() * 0.3), r:r, putar:Math.random() * 6 };
    if (bocor) { var b = BOCOR[Math.floor(Math.random() * BOCOR.length)]; o.jenis = 'bocor'; o.nilai = b.nilai; o.label = b.label; o.lebar = Math.max(92, 12 + b.label.length * 8.2); }
    else { var a = Math.random(); o.jenis = 'koin'; o.nilai = a < 0.15 ? 5000 : a < 0.5 ? 2000 : 1000; o.r = o.nilai === 5000 ? 30 : o.nilai === 2000 ? 26 : 22; }
    item.push(o);
  }
  function langkah(t) {
    if (!main) return;
    var dt = Math.min(0.05, (t - tAkhir) / 1000); tAkhir = t;
    var lewat = (t - tMulai) / 1000, k = Math.min(1, lewat / DURASI);
    sisa = Math.max(0, DURASI - lewat);
    tSpawn -= dt; if (tSpawn <= 0) { spawn(k); tSpawn = 0.58 - k * 0.28; }
    keranjang.tx = Math.max(keranjang.lebar / 2, Math.min(w - keranjang.lebar / 2, keranjang.tx));
    keranjang.x += (keranjang.tx - keranjang.x) * Math.min(1, dt * 14);
    var ky = h - 96;
    for (var i = item.length - 1; i >= 0; i--) {
      var o = item[i]; o.y += o.vy * dt; o.putar += dt * 3;
      var setengah = o.jenis === 'bocor' ? o.lebar / 2 : o.r;
      if (o.y + 14 >= ky && o.y - 14 <= ky + 30 && Math.abs(o.x - keranjang.x) < keranjang.lebar / 2 + setengah * 0.6) {
        skor += o.nilai; item.splice(i, 1);
        teks.push({ x:o.x, y:ky - 20, t:0, isi:(o.nilai > 0 ? '+Rp' : '−Rp') + angka(Math.abs(o.nilai)), baik:o.nilai > 0 });
        if (o.nilai > 0) { koinKena++; bunyi('koin'); } else { bocorKena++; bocorRp += -o.nilai; goyang = 0.25; bunyi('bocor'); if (navigator.vibrate) try { navigator.vibrate(40); } catch (e) {} }
        perbaruiAtas(); continue;
      }
      if (o.y > h + 60) item.splice(i, 1);
    }
    for (var j = teks.length - 1; j >= 0; j--) { teks[j].t += dt; teks[j].y -= 60 * dt; if (teks[j].t > 0.9) teks.splice(j, 1); }
    goyang = Math.max(0, goyang - dt);
    if (Math.floor(sisa) !== Math.floor(sisa + dt)) perbaruiAtas();
    gambar();
    if (sisa <= 0) { selesai(); return; }
    requestAnimationFrame(langkah);
  }
  function perbaruiAtas() {
    var s = el.querySelector('#arena-skor'); s.textContent = (skor < 0 ? '−Rp' : 'Rp') + angka(Math.abs(skor)); s.classList.toggle('rugi', skor < 0);
    el.querySelector('#arena-waktu').textContent = Math.ceil(sisa);
  }
  function rrect(x, y, ww, hh, r) { cx.beginPath(); cx.moveTo(x + r, y); cx.arcTo(x + ww, y, x + ww, y + hh, r); cx.arcTo(x + ww, y + hh, x, y + hh, r); cx.arcTo(x, y + hh, x, y, r); cx.arcTo(x, y, x + ww, y, r); cx.closePath(); }
  function gambar() {
    if (!cx) return;
    var gx = goyang > 0 ? (Math.random() - 0.5) * 10 * goyang * 4 : 0;
    cx.save(); cx.clearRect(0, 0, w, h); cx.translate(gx, 0);
    var g = cx.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#1D2B63'); g.addColorStop(1, '#14204F'); cx.fillStyle = g; cx.fillRect(-20, 0, w + 40, h);
    cx.fillStyle = 'rgba(245,197,24,.08)'; for (var s = 0; s < 6; s++) { cx.fillRect((s * 97) % w, 0, 2, h); }
    // tanah & lapak
    cx.fillStyle = '#D8AE79'; cx.fillRect(-20, h - 56, w + 40, 56);
    // item
    item.forEach(function (o) {
      if (o.jenis === 'koin') {
        cx.fillStyle = '#C99E0A'; cx.beginPath(); cx.arc(o.x, o.y + 3, o.r, 0, 7); cx.fill();
        cx.fillStyle = '#F5C518'; cx.beginPath(); cx.arc(o.x, o.y, o.r, 0, 7); cx.fill();
        cx.strokeStyle = '#FFF3B8'; cx.lineWidth = 2; cx.beginPath(); cx.arc(o.x, o.y, o.r - 5, 0, 7); cx.stroke();
        cx.fillStyle = '#14204F'; cx.font = '800 ' + Math.round(o.r * 0.62) + 'px "Plus Jakarta Sans",system-ui,sans-serif'; cx.textAlign = 'center'; cx.textBaseline = 'middle';
        cx.fillText(o.nilai === 5000 ? '5rb' : o.nilai === 2000 ? '2rb' : '1rb', o.x, o.y + 1);
      } else {
        var lw = o.lebar, lh = 36;
        cx.fillStyle = '#8E1F18'; rrect(o.x - lw / 2, o.y - lh / 2 + 3, lw, lh, 12); cx.fill();
        cx.fillStyle = '#E4572E'; rrect(o.x - lw / 2, o.y - lh / 2, lw, lh, 12); cx.fill();
        cx.fillStyle = '#fff'; cx.font = '800 12.5px "Plus Jakarta Sans",system-ui,sans-serif'; cx.textAlign = 'center'; cx.textBaseline = 'middle';
        cx.fillText(o.label, o.x, o.y - 6); cx.font = '700 11px "Plus Jakarta Sans",system-ui,sans-serif'; cx.fillText('−Rp' + angka(-o.nilai), o.x, o.y + 9);
      }
    });
    // keranjang
    var kx = keranjang.x, ky = h - 96, kl = keranjang.lebar;
    cx.fillStyle = 'rgba(0,0,0,.25)'; cx.beginPath(); cx.ellipse(kx, h - 50, kl / 2, 7, 0, 0, 7); cx.fill();
    cx.fillStyle = '#A86E3E'; cx.beginPath(); cx.moveTo(kx - kl / 2, ky); cx.lineTo(kx + kl / 2, ky); cx.lineTo(kx + kl / 2 - 12, ky + 44); cx.lineTo(kx - kl / 2 + 12, ky + 44); cx.closePath(); cx.fill();
    cx.strokeStyle = '#7A4A26'; cx.lineWidth = 2; for (var r = 1; r < 4; r++) { cx.beginPath(); cx.moveTo(kx - kl / 2 + r * 3, ky + r * 11); cx.lineTo(kx + kl / 2 - r * 3, ky + r * 11); cx.stroke(); }
    cx.fillStyle = '#F5C518'; rrect(kx - kl / 2 - 4, ky - 6, kl + 8, 10, 5); cx.fill();
    cx.fillStyle = '#14204F'; cx.font = '800 11px "Plus Jakarta Sans",system-ui,sans-serif'; cx.textAlign = 'center'; cx.fillText('LAPAKKU', kx, ky + 26);
    // teks melayang
    teks.forEach(function (x) { cx.globalAlpha = Math.max(0, 1 - x.t / 0.9); cx.fillStyle = x.baik ? '#F5C518' : '#FF8A73'; cx.font = '800 18px "Plus Jakarta Sans",system-ui,sans-serif'; cx.textAlign = 'center'; cx.fillText(x.isi, x.x, x.y); });
    cx.globalAlpha = 1; cx.restore();
  }

  function selesai() {
    main = false; item = []; sisa = 0; perbaruiAtas(); gambar(); bunyi('selesai');
    var bersih = Math.max(0, skor), menang = skor >= TARGET_NAYA;
    terakhir = { n:bersih, durasi:DURASI };
    var vonis = menang ? 'Kamu mengalahkan target Bu Naya!' : skor <= 0 ? 'Untungmu habis dimakan biaya bocor.' : 'Kurang Rp' + angka(TARGET_NAYA - skor) + ' lagi untuk mengalahkan Bu Naya.';
    tampilLayar('<p class="arena-label">WAKTU HABIS</p><h2>' + vonis + '</h2>'
      + '<div class="arena-skor-besar' + (skor < 0 ? ' rugi' : '') + '">' + (skor < 0 ? '−Rp' : 'Rp') + angka(Math.abs(skor)) + '</div>'
      + '<p class="arena-kecil">' + koinKena + ' koin tertangkap · <b>' + bocorKena + ' biaya bocor ikut masuk (−Rp' + angka(bocorRp) + ')</b>. Di jualan sungguhan, biaya seperti ini sering lupa dihitung.</p>'
      + '<div id="arena-simpan">' + tombolSimpan() + '</div>'
      + '<div class="arena-dua"><button class="tombol putih" data-arena="ulang">Main lagi</button><button class="tombol putih" data-arena="tantang">Tantang teman</button></div>'
      + '<button class="tombol utama" data-arena="hitung">Hitung untung aslimu</button>');
  }
  function tombolSimpan() {
    if (!terakhir) return '';
    if (typeof aku !== 'undefined' && aku && STATUS.online) return '<button class="tombol kuning" data-arena="simpan">Simpan ke papan skor</button>';
    return '<button class="tombol kuning" data-arena="daftar">Daftar gratis & simpan skor</button>';
  }
  function simpan() {
    if (!terakhir) return;
    if (jaringan.kirim({ t:'skor', n:terakhir.n, durasi:terakhir.durasi })) { var w2 = el.querySelector('#arena-simpan'); if (w2) w2.innerHTML = '<p class="arena-kecil">Menyimpan skor…</p>'; }
    else toast('Belum tersambung ke sekolah. Coba lagi sebentar.');
  }
  function klikLayar(e) {
    var b = e.target.closest('[data-arena]'); if (!b) return;
    var a = b.dataset.arena;
    if (a === 'mulai' || a === 'ulang') { bunyi('koin'); hitungMundur(3); }
    else if (a === 'simpan') simpan();
    else if (a === 'daftar') { skorTertunda = terakhir; tutup(); bukaDaftar(false); }
    else if (a === 'tantang') tantang();
    else if (a === 'hitung') { tutup(); tampilPanel('kaskelas'); }
  }
  function tantang() {
    var n = terakhir ? terakhir.n : 0, url = (STATUS.kode ? location.origin + '/?ajak=' + STATUS.kode + '&main=1' : location.origin + '/?main=1');
    var data = { title:'Tangkap Untung', text:'Untungku Rp' + angka(n) + ' di game Tangkap Untung Sekolah UMKM Kreova. Kamu bisa lebih? Hati-hati biaya bocor!', url:url };
    if (typeof jejak === 'function') jejak('bagi');
    if (navigator.share) navigator.share(data).catch(function () {});
    else if (typeof salinTeks === 'function') salinTeks(data.text + ' ' + data.url);
  }
  function tutup() { main = false; if (el) el.classList.remove('on'); document.body.classList.remove('arena-on'); }

  window.TangkapUntung = {
    mulai: mulai,
    keadaan: function () { return { main:main, skor:skor, sisa:Math.ceil(sisa), koin:koinKena, bocor:bocorKena, terdekat:item.filter(function (o) { return o.jenis === 'koin'; }).sort(function (a, b) { return b.y - a.y; }).map(function (o) { return o.x; })[0] }; },
    // dipanggil game.js setelah murid baru selesai masuk: simpan skor yang tertunda
    setelahMasuk: function () { if (skorTertunda) { var s = skorTertunda; skorTertunda = null; setTimeout(function () { if (jaringan.kirim({ t:'skor', n:s.n, durasi:s.durasi })) toast('Skor Tangkap Untung-mu sedang disimpan'); }, 1200); } },
    hasilSimpan: function (m) {
      var teksP = m.peringkat ? 'Peringkat ke-' + m.peringkat + ' minggu ini' : 'Tersimpan. Belum masuk 10 besar minggu ini.';
      var w2 = el && el.querySelector('#arena-simpan'); if (w2) w2.innerHTML = '<p class="arena-kecil"><b>' + teksP + '</b></p><button class="tombol putih" data-arena="hitung">Lihat papan skor</button>';
      else toast(teksP);
    }
  };
})();
