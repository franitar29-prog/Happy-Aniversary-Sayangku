/**
 * ============================================================================
 * KONFIGURASI WEBSITE ANNIVERSARY
 * ============================================================================
 * Anda dapat mengubah foto, kata-kata, dan lagu di file ini secara langsung,
 * ATAU klik tombol "Edit Konten" di pojok kanan atas website untuk mengubahnya
 * langsung dari browser lalu mengekspor hasilnya.
 *
 * Tips mengganti foto atau lagu lewat file lokal:
 * 1. Simpan foto/lagu Anda di dalam folder "assets/", misalnya:
 *    - assets/foto-cover.jpg
 *    - assets/foto-kenangan.jpg
 *    - assets/foto-penutup.jpg
 *    - assets/lagu-kita.mp3
 * 2. Ubah path di bawah ini sesuai nama file Anda.
 * ============================================================================
 */

window.ANNIVERSARY_CONFIG = {
  // Pengaturan Lagu / Musik Latar
  music: {
    title: "Instrumen Ndoro Ayu",
    // Isi dengan path file MP3 jika punya file rekaman asli (contoh: "assets/ndoro-ayu.mp3")
    // atau biarkan kosong ("") untuk memutar instrumen piano Ndoro Ayu bawaan.
    src: ""
  },

  // HALAMAN 1: Tampilan Awal / Cover
  page1: {
    badge: "Happy Anniversary",
    title: "Satu Tahun Penuh Cinta",
    coupleNames: "Kamu & Aku",
    dateText: "01 Desember 2026",
    subtitle: "Terima kasih telah menjadi rumah paling hangat di setiap langkah perjalananku.",
    photo: "assets/cover.svg",
    buttonText: "Buka Surat Cinta"
  },

  // HALAMAN 2: Kata-Kata / Surat Cinta + Foto di Akhir
  page2: {
    eyebrow: "Catatan Dari Hati",
    heading: "Untuk Seseorang yang Selalu Kusayang,",
    // Pisahkan paragraf dengan baris baru (\n\n)
    message:
      "Tidak terasa waktu berjalan begitu cepat sejak hari pertama kita memutuskan untuk melangkah bersama. Di setiap tawa yang kita bagi, dan di setiap lelah yang kita lewati, kamu selalu menjadi alasan mengapa hari-hariku terasa begitu berarti.\n\nTerima kasih sudah sabar mendengar ceritaku, menggenggam tanganku saat keadaan tidak mudah, dan tetap memilihku setiap harinya. Aku tidak berharap kisah kita selalu sempurna, aku hanya ingin kita terus bertumbuh dan saling menjaga, hari ini dan seterusnya.",
    signature: "Dengan seluruh cintaku, Selamanya milikmu.",
    photo: "assets/kenangan.svg",
    photoCaption: "Salah satu momen terbaik yang selalu kusimpan di hati."
  },

  // HALAMAN 3: Full Foto + Kata-Kata Romantis
  page3: {
    eyebrow: "Selamanya Kita",
    quote:
      "“Di antara jutaan kemungkinan di dunia ini, bertemu dan mencintaimu adalah takdir terindah yang pernah terjadi dalam hidupku.”",
    subQuote: "Selamat hari jadi, sayang. Mari kita tulis ribuan bab indah berikutnya bersama.",
    photo: "assets/penutup.svg"
  }
};
