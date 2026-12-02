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
   * Jenjang SD/MI dijuri oleh 3 orang juri (maks. 300 poin), jenjang SMP/MTs dijuri oleh 2 orang juri (maks. 200 poin).
   * Total bobot aspek per juri = 100.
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
        { key: 'penghayatan', label: 'Penghayatan & Penjiwaan', max: 35 },
        { key: 'vokal_artikulasi', label: 'Vokal, Artikulasi & Intonasi', max: 30 },
        { key: 'ekspresi_mimik', label: 'Ekspresi, Mimik & Gestur', max: 20 },
        { key: 'penampilan', label: 'Sikap & Penampilan', max: 15 }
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
        { key: 'penguasaan_cerita', label: 'Penguasaan Materi & Alur Cerita', max: 30 },
        { key: 'vokal_karakter', label: 'Intonasi & Penokohan Suara', max: 30 },
        { key: 'ekspresi_gerak', label: 'Ekspresi, Mimik & Bahasa Tubuh', max: 25 },
        { key: 'kreativitas_properti', label: 'Kreativitas & Properti Pendukung', max: 15 }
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
        { key: 'kesesuaian_tema', label: 'Kesesuaian Tema & Pesan', max: 30 },
        { key: 'bahasa_penyampaian', label: 'Penggunaan Bahasa Indonesia & Komunikasi', max: 25 },
        { key: 'kreativitas_konten', label: 'Kreativitas & Orisinalitas Ide', max: 25 },
        { key: 'visual_editing', label: 'Kualitas Audio, Visual & Editing', max: 20 }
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
        { key: 'kesesuaian_orisinalitas', label: 'Kesesuaian Tema & Orisinalitas Gagasan', max: 30 },
        { key: 'struktur_argumentasi', label: 'Struktur & Kekuatan Argumentasi', max: 30 },
        { key: 'kaidah_kebahasaan', label: 'Ketepatan Bahasa & EYD V', max: 25 },
        { key: 'kedalaman_simpul', label: 'Kedalaman Analisis & Simpulan', max: 15 }
      ]
    },
    {
      id: 'smp-cipta-puisi',
      jenjang: 'SMP/MTs',
      name: 'Lomba Cipta & Baca Puisi',
      kelas: 'Kelas 7–9',
      juryCount: 2,
      sheetName: 'Rekap_SMP_CiptaBacaPuisi',
      criteria: [
        { key: 'cipta_diksi', label: 'Cipta: Kesesuaian Tema, Diksi & Gaya Bahasa', max: 35 },
        { key: 'cipta_amanat', label: 'Cipta: Orisinalitas & Kedalaman Makna', max: 20 },
        { key: 'baca_penghayatan', label: 'Baca: Penghayatan & Ekspresi', max: 25 },
        { key: 'baca_vokal', label: 'Baca: Vokal, Artikulasi & Penampilan', max: 20 }
      ]
    },
    {
      id: 'smp-berita',
      jenjang: 'SMP/MTs',
      name: 'Lomba Membaca Berita',
      kelas: 'Kelas 7–9',
      juryCount: 2,
      sheetName: 'Rekap_SMP_MembacaBerita',
      criteria: [
        { key: 'artikulasi_pelafalan', label: 'Artikulasi, Pelafalan & Ketepatan Kata', max: 30 },
        { key: 'intonasi_tempo', label: 'Intonasi, Jeda & Tempo Membaca', max: 30 },
        { key: 'ekspresi_kontak', label: 'Ekspresi, Mimik & Kontak Mata', max: 25 },
        { key: 'sikap_penampilan', label: 'Sikap Jurnalistik & Penampilan', max: 15 }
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

/**
 * Mengambil URL Google Apps Script aktif dari konfigurasi.
 */
function getActiveApiUrl() {
  return (APP_CONFIG.APPS_SCRIPT_URL || 'https://script.google.com/macros/s/AKfycbw9XQrP49cCpgxmv4WAzWWr1hWd1St3h39e_u74VOJolptzUPBow-NWut38xQxu7Ltz/exec').trim();
}
