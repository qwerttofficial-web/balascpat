(function () {
  'use strict';

  if ('serviceWorker' in navigator) {
    window.addEventListener('load', function () {
      navigator.serviceWorker.register('./sw.js').catch(function () {});
    });
  }

  var FAQ = [
    { k: ['harga', 'biaya', 'tarif', 'paket'], a: 'Paket mulai Rp750rb untuk setup. Tersedia pilot 7 hari dengan DP 50% di awal.' },
    { k: ['jam', 'buka', 'tutup', 'masih buka'], a: 'Bot aktif 24 jam. Admin manusia siap membantu di jam kerja.' },
    { k: ['order', 'pesan', 'beli', 'cara'], a: 'Isi form di bagian bawah halaman ini, nanti kami bantu setup dalam 3–7 hari kerja.' },
    { k: ['aman', 'blokir', 'api', 'resmi'], a: 'Kami memakai WhatsApp Business Cloud API resmi Meta dan API AI resmi. Kunci API disimpan aman di server.' }
  ];

  function balasOffline(t) {
    var s = t.toLowerCase();
    for (var i = 0; i < FAQ.length; i++) {
      for (var j = 0; j < FAQ[i].k.length; j++) {
        if (s.indexOf(FAQ[i].k[j]) !== -1) return FAQ[i].a;
      }
    }
    return 'Terima kasih, saya sambungkan ke admin kami. Silakan isi form di bawah agar kami bisa menghubungi Anda.';
  }

  function appendMsg(role, text) {
    var c = document.getElementById('chat');
    if (!c) return;
    var div = document.createElement('div');
    div.className = 'bubble ' + (role === 'user' ? 'user' : 'bot');
    div.textContent = text;
    c.appendChild(div);
    c.scrollTop = c.scrollHeight;
  }

  async function balasAI(t) {
    try {
      var res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: t })
      });
      if (!res.ok) return balasOffline(t);
      var data = await res.json();
      if (data && typeof data.reply === 'string' && data.reply.trim()) {
        return data.reply.trim().slice(0, 500);
      }
      return balasOffline(t);
    } catch (e) {
      return balasOffline(t);
    }
  }

  var btnKirim = document.getElementById('btnKirim');
  var inputQ = document.getElementById('q');

  async function kirimTeks(teks) {
    var t = String(teks || '').trim().slice(0, 200);
    if (!t) return;
    appendMsg('user', t);
    if (inputQ) inputQ.value = '';
    if (btnKirim) btnKirim.disabled = true;
    var r = await balasAI(t);
    appendMsg('bot', r);
    if (btnKirim) btnKirim.disabled = false;
  }

  if (btnKirim && inputQ) {
    btnKirim.addEventListener('click', function () { kirimTeks(inputQ.value); });
    inputQ.addEventListener('keydown', function (e) {
      if (e.key === 'Enter') { e.preventDefault(); kirimTeks(inputQ.value); }
    });
  }

  // Tombol contoh pertanyaan
  var chips = document.querySelectorAll('.chip[data-q]');
  for (var i = 0; i < chips.length; i++) {
    chips[i].addEventListener('click', function () {
      kirimTeks(this.getAttribute('data-q'));
    });
  }

  function normalisasiWA(raw) {
    var d = String(raw || '').replace(/[^0-9]/g, '');
    if (!d) return '';
    if (d.charAt(0) === '0') d = '62' + d.slice(1);
    if (d.charAt(0) === '8') d = '62' + d;
    if (d.length < 10 || d.length > 15) return '';
    return d;
  }

  var form = document.getElementById('leadForm');
  if (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var n = (document.getElementById('nama').value || '').trim().slice(0, 60);
      var w = normalisasiWA(document.getElementById('wa').value);
      var x = (document.getElementById('note').value || '').trim().slice(0, 200);
      if (!n || !w) {
        alert('Isi nama bisnis dan nomor WA yang valid (08xxx / 628xxx).');
        return;
      }
      // NOMOR WA PEMILIK / ADMIN (format 62xxx)
      var nomorKamu = '6288287200697';
      var pesan = 'Halo BalasCepat, saya ' + n + '. WA: ' + w + '. Kebutuhan: ' + (x || '-');
      window.open('https://wa.me/' + nomorKamu + '?text=' + encodeURIComponent(pesan), '_blank', 'noopener,noreferrer');
    });
  }
})();
