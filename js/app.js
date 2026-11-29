/* Belajar Inggris dari Nol: router dan tampilan.
   Alamat memakai # (contoh: #/bab-1/4) supaya jalan di hosting statis mana pun. */
(function () {
  'use strict';
  var TOC = window.TOC, KOSA = window.KOSAKATA, KAL = window.KALIMAT, SOAL = window.SOAL;
  var app = document.getElementById('app');
  var mbtn = document.getElementById('mbtn');
  var Q = null;          // sesi latihan yang sedang berjalan (hanya di memori)
  var first = true;

  /* ---------- alat bantu ---------- */
  function h(tag, attr, kids) {
    var e = document.createElement(tag);
    for (var k in (attr || {})) {
      if (k === 'class') e.className = attr[k];
      else if (k.slice(0, 2) === 'on') e.addEventListener(k.slice(2), attr[k]);
      else e.setAttribute(k, attr[k]);
    }
    (kids || []).forEach(function (c) {
      if (c == null) return;
      e.appendChild(typeof c === 'string' ? document.createTextNode(c) : c);
    });
    return e;
  }
  function norm(s) { return s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, ''); }
  function shuffle(a) {
    a = a.slice();
    for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; }
    return a;
  }
  var store = {
    get: function (k) { try { return JSON.parse(localStorage.getItem('bidn:v1:' + k)); } catch (e) { return null; } },
    set: function (k, v) { try { localStorage.setItem('bidn:v1:' + k, JSON.stringify(v)); return true; } catch (e) { return false; } }
  };
  function bab(id) { return TOC.filter(function (b) { return b.id === id; })[0]; }
  var FLAT = [];
  TOC.forEach(function (b) { b.p.forEach(function (p, i) { FLAT.push({ b: b.id, i: i + 1 }); }); });
  function href(x) { return '#/bab-' + x.b + '/' + x.i; }
  function lbl(x) { return (x.i) + '. ' + bab(x.b).p[x.i - 1].t; }
  function closeAll() {
    document.body.classList.remove('mo', 'do');
    mbtn.setAttribute('aria-expanded', 'false');
    mbtn.setAttribute('aria-label', 'Buka menu');
    var p = app.querySelector('.ddpanel'); if (p) p.hidden = true;
    var b = app.querySelector('.ddbar'); if (b) b.setAttribute('aria-expanded', 'false');
  }

  /* ---------- Beranda = halaman belajar ---------- */
  function tocList(bid, pg) {
    var box = h('div', { class: 'tocl' });
    TOC.forEach(function (b) {
      var open = b.id === bid;
      var ul = h('ul', { class: 'pgs' });
      ul.hidden = !open;
      b.p.forEach(function (p, i) {
        var on = open && i + 1 === pg;
        var a = h('a', { href: '#/bab-' + b.id + '/' + (i + 1), class: on ? 'on' : '' }, [h('span', { class: 'dot' }), h('span', {}, [(i + 1) + '. ' + p.t])]);
        if (on) a.setAttribute('aria-current', 'page');
        ul.appendChild(h('li', {}, [a]));
      });
      var btn = h('button', { type: 'button', class: 'bab', 'aria-expanded': String(open) }, [h('span', {}, ['Bab ' + b.id + ' · ' + b.t]), h('i', { class: 'chev' })]);
      btn.addEventListener('click', function () {
        var x = btn.getAttribute('aria-expanded') === 'true';
        btn.setAttribute('aria-expanded', String(!x)); ul.hidden = x;
      });
      box.appendChild(btn); box.appendChild(ul);
    });
    return box;
  }

  function pageView(bid, pg) {
    var b = bab(bid), p = b.p[pg - 1];
    var idx = FLAT.findIndex(function (x) { return x.b === bid && x.i === pg; });
    var prev = FLAT[idx - 1], next = FLAT[idx + 1];
    var kids = [h('p', { class: 'crumb' }, ['Bab ' + b.id + ' · ' + b.t + ' · Halaman ' + pg + ' dari ' + b.p.length]), h('h1', {}, [p.t])];
    if (p.emas) kids.push(h('div', { class: 'emas' }, [h('b', {}, ['Aturan Emas']), h('div', {}, [p.emas])]));
    (p.p || []).forEach(function (t) { kids.push(h('p', {}, [t])); });
    if (p.tabel) {
      kids.push(h('h2', { style: 'font-size:22px;margin:28px 0 0' }, ['Tiga to be dan pasangannya']));
      kids.push(h('table', {}, [
        h('thead', {}, [h('tr', {}, p.tabel.h.map(function (x) { return h('th', { scope: 'col' }, [x]); }))]),
        h('tbody', {}, p.tabel.r.map(function (r) { return h('tr', {}, r.map(function (x) { return h('td', {}, [x]); })); }))
      ]));
    }
    if (p.sb) kids.push(h('div', { class: 'sb' }, [
      h('div', { class: 'salah' }, [h('b', {}, ['Salah']), h('div', {}, [p.sb[0]])]),
      h('div', { class: 'benar' }, [h('b', {}, ['Benar']), h('div', {}, [p.sb[1]])])
    ]));
    if (p.tip) kids.push(h('div', { class: 'tip' }, [h('img', { src: 'favicon.svg', alt: '', width: '56', height: '56' }), h('div', { class: 'bubble' }, [p.tip])]));
    kids.push(h('div', { class: 'pn' }, [
      prev ? h('a', { class: 'bo', href: href(prev), rel: 'prev' }, ['Sebelumnya']) : h('span', { class: 'bo off', 'aria-disabled': 'true' }, ['Sebelumnya']),
      next ? h('a', { class: 'bp', href: href(next), rel: 'next' }, ['Berikutnya', h('span', { class: 'lg' }, [': ' + lbl(next)])]) : h('span', { class: 'bp off', 'aria-disabled': 'true' }, ['Berikutnya'])
    ]));
    var panel = h('div', { class: 'ddpanel card' }, [tocList(bid, pg)]); panel.hidden = true;
    var bar = h('button', { type: 'button', class: 'ddbar', 'aria-expanded': 'false', 'aria-label': 'Daftar isi' }, [
      h('span', {}, [h('small', {}, ['Bab ' + b.id + ' · Halaman ' + pg + ' dari ' + b.p.length]), h('b', {}, [p.t])]), h('i', { class: 'chev' })]);
    bar.addEventListener('click', function () {
      var o = panel.hidden; panel.hidden = !o; bar.setAttribute('aria-expanded', String(o)); document.body.classList.toggle('do', o);
    });
    var node = h('div', { class: 'wrap' }, [
      h('aside', { class: 'toc card', 'aria-label': 'Daftar isi' }, [h('h2', {}, ['Daftar isi']), tocList(bid, pg)]),
      h('div', { class: 'col' }, [h('div', { class: 'dd' }, [bar, panel]), h('main', { class: 'page card' }, kids)])
    ]);
    return { title: p.t, node: node };
  }

  /* ---------- Kosa Kata dan Kalimat (pola sama) ---------- */
  function dictView(c) {
    var q = '', g = '', btns = [];
    var list = h('ul', { class: 'rows' });
    var cnt = h('p', { class: 'cnt mut', 'aria-live': 'polite' });
    var tgl = h('button', { type: 'button', class: 'bo' });
    function allOpen() { return btns.length > 0 && btns.every(function (b) { return b.classList.contains('open'); }); }
    function setRow(b, on) { b.classList.toggle('open', on); b.setAttribute('aria-expanded', String(on)); b.lastChild.textContent = on ? 'Tutup' : 'Lihat'; }
    function refresh() { tgl.textContent = allOpen() ? 'Sembunyikan semua' : 'Tampilkan semua'; }
    tgl.addEventListener('click', function () { var on = !allOpen(); btns.forEach(function (b) { setRow(b, on); }); refresh(); });
    function draw() {
      var vis = c.data.filter(function (d) {
        return (!g || d.g === g) && (!q || norm(d.en).indexOf(norm(q)) > -1 || norm(d.ar).indexOf(norm(q)) > -1);
      });
      list.replaceChildren(); btns = [];
      vis.forEach(function (d) {
        var b = h('button', { type: 'button', class: 'row', 'aria-expanded': 'false' }, [
          h('span', { class: 'en' }, [d.en]), h('span', { class: 'cb' }, [d.cb]), h('span', { class: 'ar' }, [d.ar]),
          h('span', { class: 'bars', 'aria-hidden': 'true' }, [h('i'), h('i')]), h('span', { class: 'tg', 'aria-hidden': 'true' }, ['Lihat'])]);
        b.addEventListener('click', function () { setRow(b, !b.classList.contains('open')); refresh(); });
        btns.push(b); list.appendChild(h('li', {}, [b]));
      });
      if (!vis.length) list.appendChild(h('li', { class: 'empty' }, ['Tidak ada hasil. Coba kata lain atau pilih Semua.']));
      cnt.textContent = 'Menampilkan ' + vis.length + ' dari ' + c.data.length + ' ' + c.unit;
      refresh();
    }
    var inp = h('input', { type: 'search', placeholder: c.ph, 'aria-label': c.ph });
    inp.addEventListener('input', function () { q = inp.value; draw(); });
    var ctl = h('div', { class: 'ctl' }, [inp]);
    var chips = null;
    if (c.mode === 'select') {
      var sel = h('select', { 'aria-label': 'Pilih tema' }, [h('option', { value: '' }, ['Semua tema'])].concat(c.groups.map(function (x) { return h('option', { value: x }, [x]); })));
      sel.addEventListener('change', function () { g = sel.value; draw(); });
      ctl.appendChild(sel);
    } else {
      var cb = [];
      chips = h('div', { class: 'chips', role: 'group', 'aria-label': 'Pilih situasi' }, [''].concat(c.groups).map(function (x) {
        var b = h('button', { type: 'button', class: 'ch', 'aria-pressed': String(x === '') }, [x || 'Semua']);
        b.addEventListener('click', function () { g = x; cb.forEach(function (y) { y.setAttribute('aria-pressed', String(y === b)); }); draw(); });
        cb.push(b); return b;
      }));
    }
    ctl.appendChild(tgl);
    draw();
    var node = h('div', { class: 'wrap single' }, [h('main', {}, [
      h('h1', {}, [c.title]), h('p', { class: 'mut', style: 'margin:0' }, [c.hint]), ctl, chips,
      h('div', { class: 'dict card' }, [h('div', { class: 'thead', 'aria-hidden': 'true' }, [h('span', {}, [c.cols[0]]), h('span', {}, ['Cara baca']), h('span', {}, ['Arti']), h('span')]), list, cnt])
    ])]);
    return { title: c.title, node: node };
  }
  function uniq(a) { return a.map(function (d) { return d.g; }).filter(function (x, i, s) { return s.indexOf(x) === i; }); }

  /* ---------- Latihan (terpisah dari bab) ---------- */
  var LV = [['mudah', 'Mudah', 'Pilih jawaban. Cocok untuk mengingat.'], ['sedang', 'Sedang', 'Pilih kalimat yang benar.'], ['sulit', 'Sulit', 'Soal yang lebih menantang.']];
  function begin(qs, cfg, retry) {
    Q = { qs: qs, i: 0, ans: [], cfg: cfg, retry: !!retry };
    location.hash = '#/latihan/soal';
  }
  function pool(cfg) { return SOAL.filter(function (s) { return cfg.b[s.b] && s.l === cfg.l; }); }
  function tile(type, name, val, checked, title, sub, onchange) {
    var i = h('input', { type: type, name: name, value: String(val) });
    i.checked = checked;
    i.addEventListener('change', onchange);
    return h('label', { class: 'tile' }, [i, h('span', { class: 'tx' }, [h('span', {}, [h('b', {}, [title]), sub ? h('small', {}, [sub]) : null])])]);
  }
  function latihanView() {
    var cfg = { b: { 1: true }, l: 'sedang', n: 5 };
    var sum = h('p', { class: 'mut', 'aria-live': 'polite' });
    var rows = h('div', { class: 'srows' });
    var start = h('button', { type: 'button', class: 'bp' }, ['Mulai latihan']);
    function upd() {
      var p = pool(cfg), n = Math.min(cfg.n, p.length);
      var bs = Object.keys(cfg.b).filter(function (k) { return cfg.b[k]; }).join(' dan ') || '-';
      rows.replaceChildren(h('p', {}, [h('b', {}, ['Bab: ']), bs]), h('p', {}, [h('b', {}, ['Kesulitan: ']), cfg.l]), h('p', {}, [h('b', {}, ['Jumlah soal: ']), String(n)]));
      sum.textContent = p.length ? 'Soal tersedia: ' + p.length + '.' : 'Belum ada soal untuk pilihan ini. Pilih bab atau kesulitan lain.';
      start.disabled = !p.length;
    }
    start.addEventListener('click', function () { begin(shuffle(pool(cfg)).slice(0, cfg.n), { b: Object.assign({}, cfg.b), l: cfg.l, n: cfg.n }); });
    var babs = h('div', { class: 'tiles' }, TOC.map(function (b) {
      return tile('checkbox', 'bab', b.id, !!cfg.b[b.id], 'Bab ' + b.id, b.t, function (e) { cfg.b[b.id] = e.target.checked; upd(); });
    }));
    var lv = h('div', { class: 'tiles t3' }, LV.map(function (x) {
      return tile('radio', 'lv', x[0], cfg.l === x[0], x[1], x[2], function () { cfg.l = x[0]; upd(); });
    }));
    var jm = h('div', { class: 'tiles', style: 'grid-template-columns:1fr 1fr' }, [3, 5].map(function (n) {
      return tile('radio', 'jm', n, cfg.n === n, n + ' soal', '', function () { cfg.n = n; upd(); });
    }));
    function sec(n, t, s, body) { return h('section', { class: 'sec card' }, [h('h2', {}, [n + '. ' + t]), h('p', { class: 'mut' }, [s]), body]); }
    upd();
    var node = h('div', { class: 'wrap single' }, [h('main', {}, [
      h('h1', {}, ['Latihan']),
      h('p', { class: 'mut', style: 'margin:0 0 20px' }, ['Soal di sini terpisah dari halaman bab. Pilih bab dan tingkat kesulitan, lalu mulai.']),
      h('div', { class: 'steps' }, [
        h('div', {}, [sec(1, 'Pilih bab', 'Boleh lebih dari satu.', babs), sec(2, 'Tingkat kesulitan', 'Pilih satu.', lv), sec(3, 'Jumlah soal', 'Tidak ada batas waktu.', jm)]),
        h('aside', { class: 'sumbox card', 'aria-label': 'Ringkasan' }, [h('h2', { style: 'font-size:20px;margin-bottom:8px' }, ['Ringkasan']), rows, sum, start])
      ])
    ])]);
    return { title: 'Latihan', node: node };
  }
  function soalView() {
    if (!Q || Q.i >= Q.qs.length) return redirect('#/latihan');
    var s = Q.qs[Q.i];
    var opts = s.o.map(function (t, i) {
      return h('button', { type: 'button', class: 'opt', onclick: function () {
        Q.ans.push(i); Q.i++;
        if (Q.i >= Q.qs.length) location.hash = '#/latihan/hasil'; else go();
      } }, [t]);
    });
    var node = h('div', { class: 'wrap single' }, [h('main', { class: 'card sec' }, [
      h('p', { class: 'mut', style: 'margin:0' }, ['Soal ' + (Q.i + 1) + ' dari ' + Q.qs.length]),
      h('h1', { class: 'q' }, [s.q]), h('div', {}, opts),
      h('p', { class: 'mut', style: 'font-size:14px' }, ['Jawaban benar baru tampil setelah semua soal selesai.']),
      h('a', { class: 'bo', href: '#/latihan' }, ['Batalkan latihan'])
    ])]);
    return { title: 'Soal ' + (Q.i + 1), node: node };
  }
  function hasilView() {
    if (!Q || Q.ans.length < Q.qs.length) return redirect('#/latihan');
    var total = Q.qs.length, wrong = [], score = 0;
    Q.qs.forEach(function (s, i) { if (Q.ans[i] === s.a) score++; else wrong.push(s); });
    var key = 'skor:' + Object.keys(Q.cfg.b).filter(function (k) { return Q.cfg.b[k]; }).join('-') + ':' + Q.cfg.l;
    var note = '';
    if (!Q.retry) {
      var best = store.get(key);
      if (!best || score / total >= best.s / best.t) best = { s: score, t: total };
      note = store.set(key, best) ? 'Skor terbaik kamu: ' + best.s + '/' + best.t : 'Penyimpanan browser tidak tersedia, skor tidak disimpan.';
    } else note = 'Latihan tambahan ini tidak mengubah skor tersimpan.';
    var msg = !wrong.length ? 'Sempurna!' : (score / total >= .75 ? 'Hampir sempurna. ' : 'Terus berlatih. ') + wrong.length + ' jawaban perlu diperbaiki.';
    var acts = [h('button', { type: 'button', class: 'bp', onclick: function () { begin(shuffle(pool(Q.cfg)).slice(0, Q.cfg.n), Q.cfg); } }, ['Ulangi latihan'])];
    if (wrong.length) acts.push(h('button', { type: 'button', class: 'bo', onclick: function () { begin(shuffle(wrong), Q.cfg, true); } }, ['Kerjakan ulang yang salah']));
    acts.push(h('a', { class: 'bo', href: '#/latihan' }, ['Ganti pilihan']));
    var kor = Q.qs.map(function (s, i) {
      var ok = Q.ans[i] === s.a;
      var d = [h('div', {}, [(i + 1) + '. ' + s.q])];
      if (ok) d.push(h('div', { class: 'ac', style: 'color:var(--ac);font-weight:600' }, [s.o[s.a]]));
      else { d.push(h('div', { class: 'mut' }, ['Jawabanmu: ', h('s', {}, [s.o[Q.ans[i]]]), ' Jawaban benar: ', h('b', { style: 'color:var(--ac)' }, [s.o[s.a]])])); d.push(h('div', { class: 'mut' }, [s.e])); }
      return h('li', {}, [h('span', { class: 'lb ' + (ok ? 'b' : 's') }, [ok ? 'BENAR' : 'SALAH']), h('div', {}, d)]);
    });
    var node = h('div', { class: 'wrap single' }, [h('main', { class: 'card sec' }, [
      h('h1', {}, ['Hasil latihan']),
      h('div', { class: 'score' }, [h('b', {}, [score + '/' + total]), h('div', {}, [h('div', { style: 'font-weight:600;font-size:18px' }, [msg]), h('div', { class: 'mut' }, [note])])]),
      h('div', { class: 'acts' }, acts), h('h2', { style: 'font-size:22px' }, ['Koreksi']), h('ul', { class: 'kor' }, kor)
    ])]);
    return { title: 'Hasil latihan', node: node };
  }

  /* ---------- router ---------- */
  function redirect(hash) { location.replace(hash); return null; }
  function notFound() {
    return { title: 'Halaman tidak ditemukan', node: h('div', { class: 'wrap single' }, [h('main', { class: 'card nf' }, [
      h('h1', {}, ['Halaman tidak ditemukan']), h('p', { class: 'mut' }, ['Alamat ini tidak ada. Kembali ke halaman belajar.']), h('a', { class: 'bp', href: '#/' }, ['Ke Beranda'])])]) };
  }
  function go() {
    var seg = location.hash.replace(/^#\/?/, '').split('/');
    var m = /^bab-(\d+)$/.exec(seg[0]), view, cur = '';
    if (seg[0] === '') { view = pageView(1, 1); cur = ''; }
    else if (m) {
      var b = bab(+m[1]), pg = +seg[1] || 1;
      view = (b && b.p[pg - 1]) ? pageView(b.id, pg) : notFound(); cur = '';
    }
    else if (seg[0] === 'kosa-kata') { view = dictView({ title: 'Kosa Kata', hint: 'Klik kata untuk melihat cara baca dan artinya. Cara baca hanya perkiraan.', ph: 'Cari kata Inggris atau arti', data: KOSA, mode: 'select', groups: uniq(KOSA).sort(function (a, b) { return parseInt(a, 10) - parseInt(b, 10); }), cols: ['English'], unit: 'kata' }); cur = 'kosa-kata'; }
    else if (seg[0] === 'kalimat') { view = dictView({ title: 'Kalimat', hint: 'Klik kalimat untuk melihat cara baca dan artinya.', ph: 'Cari kalimat atau arti', data: KAL, mode: 'chips', groups: uniq(KAL), cols: ['Kalimat'], unit: 'kalimat' }); cur = 'kalimat'; }
    else if (seg[0] === 'latihan') {
      view = seg[1] === 'soal' ? soalView() : seg[1] === 'hasil' ? hasilView() : latihanView(); cur = 'latihan';
      if (!seg[1]) Q = null;
    }
    else view = notFound();
    if (!view) return;
    app.replaceChildren(view.node);
    document.title = view.title + ' · Belajar Inggris dari Nol';
    document.querySelectorAll('#nav a').forEach(function (a) {
      var on = a.getAttribute('data-r') === cur && (cur !== '' || seg[0] === '' || m);
      if (on) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
    });
    closeAll();
    window.scrollTo(0, 0);
    var t = app.querySelector('h1');
    if (t && !first) { t.setAttribute('tabindex', '-1'); t.focus({ preventScroll: true }); }
    first = false;
  }

  mbtn.addEventListener('click', function () {
    var o = !document.body.classList.contains('mo');
    closeAll();
    if (o) { document.body.classList.add('mo'); mbtn.setAttribute('aria-expanded', 'true'); mbtn.setAttribute('aria-label', 'Tutup menu'); }
  });
  document.getElementById('scrim').addEventListener('click', closeAll);
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') { closeAll(); return; }
    if ((e.key === 'ArrowLeft' || e.key === 'ArrowRight') && !e.altKey && !e.ctrlKey && !e.metaKey && !e.shiftKey && !/INPUT|SELECT|TEXTAREA/.test(document.activeElement.tagName)) {
      var a = app.querySelector(e.key === 'ArrowLeft' ? 'a[rel=prev]' : 'a[rel=next]'); if (a) a.click();
    }
  });
  window.addEventListener('hashchange', go);
  go();
})();
