(function () {
  'use strict';

  if ('serviceWorker' in navigator) {
    window.addEventListener('load', function () {
      navigator.serviceWorker.register('./sw.js').catch(function () {});
    });
  }

  var FAQ = [
    { k: ['harga', 'biaya', 'tarif'], a: 'Paket mulai Rp750rb setup. Bisa pilot 7 hari dulu.' },
    { k: ['jam', 'buka', 'tutup'], a: 'Bot aktif 24 jam. Admin manusia di jam kerja.' },
    { k: ['order', 'pesan', 'beli', 'cara'], a: 'Isi form di bawah, kami bantu setup 3-7 hari kerja.' }
  ];

  function balasOffline(t) {
    var s = t.toLowerCase();
    for (var i = 0; i < FAQ.length; i++) {
      for (var j = 0; j < FAQ[i].k.length; j++) {
        if (s.indexOf(FAQ[i].k[j]) !== -1) return FAQ[i].a;
      }
    }
    return 'Terima kasih, saya sambungkan ke admin. Silakan isi form di bawah.';
  }

  function appendMsg(role, text) {
    var c = document.getElementById('chat');
    if (!c) return;
    var div = document.createElement('div');
    div.className = role === 'user' ? 'u' : 'b';
    div.textContent = (role === 'user' ? 'Anda: ' : 'Bot: ') + text;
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
  if (btnKirim && inputQ) {
    var kirim = async function () {
      var t = (inputQ.value || '').trim().slice(0, 200);
      if (!t) return;
      appendMsg('user', t);
      inputQ.value = '';
      btnKirim.disabled = true;
      var r = await balasAI(t);
      appendMsg('bot', r);
      btnKirim.disabled = false;
    };
    btnKirim.addEventListener('click', kirim);
    inputQ.addEventListener('keydown', function (e) {
      if (e.key === 'Enter') { e.preventDefault(); kirim(); }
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

  var btnWA = document.getElementById('btnWA');
  if (btnWA) {
    btnWA.addEventListener('click', function () {
      var n = (document.getElementById('nama').value || '').trim().slice(0, 60);
      var w = normalisasiWA(document.getElementById('wa').value);
      var x = (document.getElementById('note').value || '').trim().slice(0, 200);
      if (!n || !w) {
        alert('Isi nama bisnis dan nomor WA yang valid (08xxx / 628xxx).');
        return;
      }
      // GANTI NOMOR INI KE NOMOR WA KAMU (format 62xxx)
      var nomorKamu = '6282132289507';
      var pesan = 'Halo BalasCepat, saya ' + n + '. WA: ' + w + '. Kebutuhan: ' + (x || '-');
      window.open('https://wa.me/' + nomorKamu + '?text=' + encodeURIComponent(pesan), '_blank', 'noopener,noreferrer');
    });
  }
})();
