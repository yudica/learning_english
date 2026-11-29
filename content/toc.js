// Daftar bab dan halaman. Ini hanya isi TES. Isi asli ditulis nanti.
(function () {
  function T(t) { return { t: t, p: ['Ini halaman contoh untuk tes. Isi pelajaran akan ditulis nanti.'] }; }
  window.TOC = [
    { id: 1, t: 'Perkenalan Diri', p: [
      T('Pembuka'), T('Kosakata'), T('Dialog'),
      { t: 'To Be: am, is, are',
        emas: 'Di bahasa Inggris, setiap kalimat harus punya verb (kata kerja). Di bahasa Indonesia boleh tanpa kata kerja, di bahasa Inggris tidak.',
        tabel: { h: ['Pasangan', 'To be', 'Contoh'], r: [['I (saya)', 'am', 'I am from Jakarta.'], ['you (kamu)', 'are', 'You are from Seoul.'], ['nama / he / she', 'is', 'My name is Paula.']] },
        sb: ['I is from Chicago.', 'I am from Chicago.'],
        tip: 'Cara mengingat: I selalu berpasangan dengan am. Pasangan ini tidak boleh ditukar.' },
      T('Rangkuman 1 Menit')
    ] },
    { id: 2, t: 'Bertemu Orang', p: [T('Pembuka'), T('Pola kalimat'), T('Rangkuman 1 Menit')] },
    { id: 3, t: 'Dunia Kerja', p: [T('Pembuka'), T('Rangkuman 1 Menit')] },
    { id: 4, t: 'Kegiatan Sehari-hari', p: [T('Pembuka'), T('Rangkuman 1 Menit')] }
  ];
})();
