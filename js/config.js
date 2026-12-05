/**
 * Konfigurasi Utama Website Penjurian
 * Festival Bulan Bahasa dan Sastra Indonesia 2026
 * MGMP Bahasa Indonesia Kabupaten Gresik
 */

const APP_CONFIG = {
  eventTitle: 'Festival Bulan Bahasa dan Sastra Indonesia 2026',
  organizer: 'MGMP Bahasa Indonesia Kabupaten Gresik',
  theme: 'Semangat Satu, Bahasa Indonesia',
  subtitle: 'Memperingati Bulan Bahasa & Sastra serta Menyambut Hari Pahlawan 2026',

  /**
   * Kuota peserta babak final per kategori lomba.
   */
  FINAL_QUOTA_PER_CATEGORY: 10,

  /**
   * URL Web App Google Apps Script (hasil Deploy Code.gs).
   * Tempelkan URL Web App (/exec) di bawah ini agar seluruh data login, peserta,
   * input nilai, dan rekap otomatis terintegrasi langsung ke Google Spreadsheet.
   */
  APPS_SCRIPT_URL: 'https://script.google.com/macros/s/AKfycbw9XQrP49cCpgxmv4WAzWWr1hWd1St3h39e_u74VOJolptzUPBow-NWut38xQxu7Ltz/exec',

  /**
   * Daftar 8 Kategori Lomba (4 SD/MI, 4 SMP/MTs)
   * SD/MI dinilai 3 juri dan SMP/MTs 2 juri. Tiap bagian penilaian berbobot 100 poin.
   */
  CATEGORIES: [
    {
      id: 'sd-obi',
      jenjang: 'SD/MI',
      name: 'Olimpiade Bahasa Indonesia (OBI)',
      kelas: 'Kelas 5 & 6',
      juryCount: 3,
      sheetName: 'Rekap_SD_OBI',
      criteria: [
        { key: 'pemahaman_bacaan', label: 'Pemahaman Bacaan & Literasi', max: 30 },
        { key: 'kaidah_kebahasaan', label: 'Kaidah Kebahasaan & EYD V', max: 30 },
        { key: 'kosakata_semantik', label: 'Penguasaan Kosakata & Makna', max: 20 },
        { key: 'penalaran_bahasa', label: 'Penalaran & Ketepatan Jawaban', max: 20 }
      ]
    },
    {
      id: 'sd-puisi',
      jenjang: 'SD/MI',
      name: 'Lomba Baca Puisi',
      kelas: 'Kelas 1–3',
      juryCount: 3,
      sheetName: 'Rekap_SD_BacaPuisi',
      criteria: [
        { key: 'pelafalan_artikulasi', label: 'Pelafalan / Artikulasi', max: 20, description: 'Kejelasan pengucapan kata dan artikulasi vokal.' },
        { key: 'intonasi', label: 'Intonasi', max: 20, description: 'Tinggi rendah suara dan aksentuasi kata penting.' },
        { key: 'ekspresi_penghayatan', label: 'Ekspresi & Penghayatan', max: 30, description: 'Kesesuaian raut wajah dan penjiwaan isi puisi.' },
        { key: 'gestur_gerak_tubuh', label: 'Gestur / Gerak Tubuh', max: 15, description: 'Sikap tubuh dan gerakan wajar yang mendukung.' },
        { key: 'kelancaran_percaya_diri', label: 'Kelancaran & Percaya Diri', max: 15, description: 'Kelancaran pembacaan dan kontak mata.' }
      ]
    },
    {
      id: 'sd-dongeng',
      jenjang: 'SD/MI',
      name: 'Lomba Mendongeng',
      kelas: 'Kelas 1–3',
      juryCount: 3,
      sheetName: 'Rekap_SD_Mendongeng',
      criteria: [
        { key: 'penguasaan_cerita_alur', label: 'Penguasaan Cerita & Alur', max: 20, description: 'Kelancaran, pemahaman alur dongeng, dan ketepatan penyampaian pesan/moral.' },
        { key: 'vokal_artikulasi', label: 'Vokal & Artikulasi', max: 20, description: 'Kejelasan pelafalan, pemenggalan kata, ketepatan intonasi, dan variasi karakter suara.' },
        { key: 'ekspresi_penjiwaan', label: 'Ekspresi & Penjiwaan', max: 30, description: 'Kesesuaian mimik wajah, penghayatan karakter tokoh, serta daya pikat bercerita.' },
        { key: 'gestur_penguasaan_panggung', label: 'Gestur & Penguasaan Panggung', max: 15, description: 'Bahasa tubuh, gerakan wajar penunjang cerita, serta keberanian dan kontak mata.' },
        { key: 'kreativitas_properti', label: 'Kreativitas & Properti', max: 15, description: 'Keserasian kostum/properti serta daya tarik kreativitas keseluruhan penyajian.' }
      ]
    },
    {
      id: 'sd-vlog',
      jenjang: 'SD/MI',
      name: 'Lomba Vlog',
      kelas: 'Kelas 4–6',
      juryCount: 3,
      sheetName: 'Rekap_SD_Vlog',
      criteria: [
        { key: 'kesesuaian_tema_isi_pesan', label: 'Kesesuaian dengan Tema & Isi Pesan', max: 40, description: 'Relevansi ide/konten dengan tema utama, kejelasan penyampaian pesan, dan nilai edukasi/inspirasi.' },
        { key: 'kreativitas_orisinalitas', label: 'Kreativitas & Orisinalitas', max: 40, description: 'Keunikan ide, cara bercerita (storytelling) yang menarik, konsep yang segar, dan orisinalitas karya.' },
        { key: 'kualitas_teknis_produksi', label: 'Kualitas Teknis Produksi', max: 20, description: 'Kualitas visual (gambar/pencahayaan), kualitas audio/suara, teknik pengambilan gambar (cinematography), dan proses penyuntingan (editing).' }
      ]
    },
    {
      id: 'smp-obi',
      jenjang: 'SMP/MTs',
      name: 'Olimpiade Bahasa Indonesia (OBI)',
      kelas: 'Kelas 7, 8, dan 9',
      juryCount: 2,
      sheetName: 'Rekap_SMP_OBI',
      criteria: [
        { key: 'literasi_kritis', label: 'Literasi Membaca & Pemahaman Kritis', max: 30 },
        { key: 'tata_bahasa', label: 'Tata Bahasa, Morfologi & Sintaksis', max: 30 },
        { key: 'sastra_apresiasi', label: 'Apresiasi Sastra & Semantik', max: 20 },
        { key: 'penalaran_analisis', label: 'Ketepatan Analisis & Uraian', max: 20 }
      ]
    },
    {
      id: 'smp-esai',
      jenjang: 'SMP/MTs',
      name: 'Lomba Menulis Esai',
      kelas: 'Kelas 7–9',
      juryCount: 2,
      sheetName: 'Rekap_SMP_Esai',
      criteria: [
        { key: 'ketepatan_memahami_topik', label: 'Ketepatan memahami ide/topik yang diberikan', max: 20, description: 'Ketepatan memahami ide atau topik yang menjadi dasar penulisan esai.' },
        { key: 'orisinalitas_kreativitas_gagasan', label: 'Orisinalitas dan kreativitas gagasan', max: 25, description: 'Keaslian dan kreativitas gagasan yang dikembangkan dalam esai.' },
        { key: 'kedalaman_argumentasi', label: 'Kedalaman argumentasi', max: 20, description: 'Kedalaman argumentasi dalam mengembangkan gagasan.' },
        { key: 'struktur_keterpaduan_esai', label: 'Struktur dan keterpaduan esai', max: 15, description: 'Keteraturan struktur dan keterpaduan antarbagian esai.' },
        { key: 'ketepatan_efektivitas_bahasa', label: 'Ketepatan dan efektivitas bahasa', max: 15, description: 'Ketepatan penggunaan bahasa dan efektivitas penyampaian gagasan.' },
        { key: 'kekuatan_judul_penutup', label: 'Kekuatan judul dan penutup', max: 5, description: 'Daya tarik judul dan kekuatan bagian penutup esai.' }
      ]
    },
    {
      id: 'smp-cipta-puisi',
      jenjang: 'SMP/MTs',
      name: 'Lomba Cipta & Baca Puisi',
      kelas: 'Kelas 7–9',
      juryCount: 2,
      sheetName: 'Rekap_SMP_CiptaBacaPuisi',
      assessments: [
        {
          key: 'cipta_puisi',
          label: 'A. Aspek yang Dinilai dalam Cipta Puisi',
          criteria: [
            { key: 'cipta_kesesuaian_tema', label: 'Kesesuaian tema', max: 20 },
            { key: 'cipta_diksi', label: 'Diksi/pilihan kata', max: 20 },
            { key: 'cipta_pengimajian_citraan', label: 'Pengimajian/Citraan', max: 20 },
            { key: 'cipta_majas_rima', label: 'Majas atau Rima', max: 20 },
            { key: 'cipta_amanat_rasa', label: 'Amanat/rasa', max: 20 }
          ]
        },
        {
          key: 'baca_puisi',
          label: 'B. Aspek yang Dinilai dalam Baca Puisi',
          criteria: [
            { key: 'baca_penghayatan_ekspresi', label: 'Penghayatan / Ekspresi', max: 30, description: 'Kedalaman emosi, penjiwaan karakter puisi, ketepatan mimik wajah, dan konsistensi suasana rasa.' },
            { key: 'baca_vokal_teknik_suara', label: 'Vokal / Teknik Suara', max: 30, description: 'Kejelasan artikulasi, ketepatan intonasi (tinggi-rendah nada), kontrol volume, dan pengaturan napas.' },
            { key: 'baca_interpretasi_penafsiran', label: 'Interpretasi Penafsiran', max: 20, description: 'Pemahaman makna puisi yang tersirat melalui penekanan kata (aksen) dan pemenggalan kalimat (phrasing).' },
            { key: 'baca_penampilan_gestur', label: 'Penampilan / Gestur', max: 20, description: 'Penguasaan panggung, ketepatan bahasa tubuh (gerak tangan/posisi), keserasian kostum, dan kesiapan mental.' }
          ]
        }
      ]
    },
    {
      id: 'smp-berita',
      jenjang: 'SMP/MTs',
      name: 'Lomba Membaca Berita',
      kelas: 'Kelas 7–9',
      juryCount: 2,
      sheetName: 'Rekap_SMP_MembacaBerita',
      assessments: [
        {
          key: 'penulisan_naskah_berita',
          label: 'A. Penilaian Penulisan Naskah Berita (Babak Final)',
          criteria: [
            { key: 'berita_kesesuaian_stimulus', label: 'Kesesuaian dengan Stimulus & Kelengkapan Unsur (5W+1H)', max: 40, description: 'Ketepatan menangkap inti stimulus serta kelengkapan informasi berita.' },
            { key: 'berita_struktur_kebahasaan', label: 'Struktur & Kebahasaan Teks Berita', max: 30, description: 'Kejelasan struktur berita (Judul, Teras Berita, Perangkai) dan keefektifan bahasa.' },
            { key: 'berita_orisinalitas_sudut_pandang', label: 'Orisinalitas & Sudut Pandang (Angle)', max: 30, description: 'Keunikan penyajian berita dan ketajaman sudut pandang penulisan.' }
          ]
        },
        {
          key: 'pembacaan_berita',
          label: 'B. Penilaian Pembacaan Berita (Babak Final)',
          criteria: [
            { key: 'baca_berita_vokal_artikulasi', label: 'Vokal & Artikulasi', max: 30, description: 'Kejelasan pelafalan, artikulasi vokal, dan kelancaran pengucapan.' },
            { key: 'baca_berita_intonasi_aksentuasi', label: 'Intonasi & Aksentuasi', max: 25, description: 'Dinamika pada suara, pemenggalan kata, dan penekanan kata kunci berita.' },
            { key: 'baca_berita_penampilan_bahasa_tubuh', label: 'Penampilan & Bahasa Tubuh', max: 25, description: 'Kepercayaan diri, kontak mata (eye contact), gestur, dan wibawa news anchor.' },
            { key: 'baca_berita_ketepatan_waktu_sikap', label: 'Ketepatan Waktu & Sikap', max: 20, description: 'Kepatuhan durasi 3–5 menit serta etika pembacaan berita dari pembuka hingga penutup.' }
          ]
        }
      ]
    }
  ]
};

/**
 * Helper global untuk mencari detail kategori berdasarkan ID.
 */
function getCategoryById(categoryId) {
  return APP_CONFIG.CATEGORIES.find(c => c.id === categoryId) || null;
}

/**
 * Mengembalikan jumlah juri untuk kategori tertentu (SD/MI = 3, SMP/MTs = 2).
 */
function getCategoryJuryCount(categoryOrId) {
  const cat = typeof categoryOrId === 'string' ? getCategoryById(categoryOrId) : categoryOrId;
  return cat && cat.juryCount ? Number(cat.juryCount) : 2;
}

function getCategoryAssessmentSections(category) {
  if (category.assessments) return category.assessments;
  return [{ key: 'overall', label: '', criteria: category.criteria }];
}

function getCategoryMaxScore(category) {
  return getCategoryAssessmentSections(category).reduce(
    (total, section) => total + section.criteria.reduce((sectionTotal, criterion) => sectionTotal + criterion.max, 0),
    0
  );
}

/**
 * Mengambil URL Google Apps Script aktif dari konfigurasi.
 */
function getActiveApiUrl() {
  return (APP_CONFIG.APPS_SCRIPT_URL || 'https://script.google.com/macros/s/AKfycbw9XQrP49cCpgxmv4WAzWWr1hWd1St3h39e_u74VOJolptzUPBow-NWut38xQxu7Ltz/exec').trim();
}
