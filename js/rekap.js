/**
 * Logika Halaman Rekapitulasi Nilai & Urutan Juara (rekap.html)
 * Menggabungkan nilai seluruh juri (SD/MI: 3 Juri, SMP/MTs: 2 Juri) dan catatan masing-masing juri.
 */

(function initRekapPage() {
  const user = Auth.requireAuth();
  if (!user) return;
  Auth.setupNavbar(user);

  const filterJenjang = document.getElementById('filterJenjang');
  const filterCategory = document.getElementById('filterCategory');
  const tableHead = document.getElementById('rekapTableHead');
  const tableBody = document.getElementById('rekapTableBody');
  const rekapAlert = document.getElementById('rekapAlert');
  const printSignGrid = document.getElementById('printSignGrid');

  const statCatTitle = document.getElementById('rekapCatTitle');
  const statTotalPeserta = document.getElementById('rekapTotalPeserta');
  const statLengkapLabel = document.getElementById('rekapLengkapLabel');
  const statLengkap = document.getElementById('rekapLengkap');
  const statTopScore = document.getElementById('rekapTopScore');
  const tableHeading = document.getElementById('tableCategoryHeading');
  const tableSub = document.getElementById('tableCategorySub');

  const juryNamesByCategory = {
    'sd-puisi': ['Estri Novita, S.Pd., M.Pd.', 'Samrotul Fuadah, S. Pd.', 'Kariyati, S.Pd.'],
    'sd-vlog': ['Sholihatun Nazilah, S.Pd.', 'Hana Pertiwi, S. Pd.', 'Syaifuddin Zuhri, S. Pd.'],
    'sd-dongeng': ['Siti Ummu Kulsum, S. Pd.', 'Lya Werdyaningsih, S. Pd.', 'Yusuf Ali Putro, S.Pd., S.Pd.I.'],
    'smp-esai': ['Yanita Intan Sari, M.Pd.', 'Nabila Eka Agustin, STr.Kes.'],
    'smp-cipta-puisi': ['Khusnul Khuluq, M.Pd.', 'Dewi Musdalifah, S.Pd.'],
    'smp-berita': ['Yudha Bima Herlambang, S.Pd.', 'Hafidz Zaki']
  };
  const chairpersonName = 'Yusuf Ali Putro, S.Pd., S.Pd.I.';

  let currentRows = [];

  function populateCategories(preferredId) {
    const jenjang = filterJenjang.value;
    const filtered = APP_CONFIG.CATEGORIES.filter(c => jenjang === 'ALL' || c.jenjang === jenjang);

    filterCategory.innerHTML = '';
    filtered.forEach(cat => {
      const juryCount = getCategoryJuryCount(cat);
      const opt = document.createElement('option');
      opt.value = cat.id;
      opt.textContent = `[${cat.jenjang}] ${cat.name} (${cat.kelas}) • ${juryCount} Juri`;
      filterCategory.appendChild(opt);
    });

    if (preferredId && filtered.some(c => c.id === preferredId)) {
      filterCategory.value = preferredId;
    }
  }

  function getJuaraLabel(rank, hasScore) {
    if (!hasScore) return '<span class="badge badge-neutral">Belum Dinilai</span>';
    if (rank === 1) return '<span class="badge badge-gold">🏆 Juara 1</span>';
    if (rank === 2) return '<span class="badge badge-info">🥈 Juara 2</span>';
    if (rank === 3) return '<span class="badge badge-warning">🥉 Juara 3</span>';
    if (rank <= 6) return `<span class="badge badge-neutral">Harapan ${rank - 3}</span>`;
    return `<span class="badge badge-neutral">Peringkat ${rank}</span>`;
  }

  function buildRankedRows(participants, scores, juryCount) {
    const merged = participants.map(p => {
      const juriData = [];
      let totalOverall = 0;
      let filledCount = 0;
      const missingSlots = [];

      for (let slot = 1; slot <= juryCount; slot++) {
        const rec = scores.find(s => s.participantId === p.id && Number(s.juriSlot) === slot) || null;
        const val = rec ? Number(rec.totalScore) : null;
        if (val !== null) {
          totalOverall += val;
          filledCount++;
        } else {
          missingSlots.push(slot);
        }
        juriData.push({
          slot,
          score: val,
          notes: rec ? (rec.notes || '-') : '-'
        });
      }

      const hasAny = filledCount > 0;
      const isComplete = filledCount === juryCount;
      const average = filledCount > 0 ? Math.round((totalOverall / filledCount) * 100) / 100 : 0;

      return {
        participant: p,
        juriData,
        filledCount,
        missingSlots,
        totalOverall: Math.round(totalOverall * 100) / 100,
        average,
        hasAny,
        isComplete,
        rank: null
      };
    });

    // Urutkan: yang sudah dinilai di atas, lalu Jumlah Keseluruhan terbesar, lalu Juri 1, Juri 2, dst., lalu No. Peserta
    merged.sort((a, b) => {
      if (a.hasAny !== b.hasAny) return a.hasAny ? -1 : 1;
      if (b.totalOverall !== a.totalOverall) return b.totalOverall - a.totalOverall;
      for (let i = 0; i < juryCount; i++) {
        const diff = (b.juriData[i].score ?? 0) - (a.juriData[i].score ?? 0);
        if (diff !== 0) return diff;
      }
      return String(a.participant.number).localeCompare(String(b.participant.number));
    });

    // Penentuan peringkat (mengakomodasi nilai sama / tie)
    let lastScore = null;
    let currentRank = 0;
    merged.forEach((row, idx) => {
      if (!row.hasAny) {
        row.rank = null;
        return;
      }
      if (lastScore === null || row.totalOverall < lastScore) {
        currentRank = idx + 1;
        lastScore = row.totalOverall;
      }
      row.rank = currentRank;
    });

    return merged;
  }

  function renderTableStructure(category) {
    const juryCount = getCategoryJuryCount(category);
    const scoreMaxPerJury = getCategoryMaxScore(category);
    const juryHeaders = [];
    for (let i = 1; i <= juryCount; i++) {
      juryHeaders.push(`<th class="text-right">Total Juri ${i} (maks. ${scoreMaxPerJury})</th>`);
      juryHeaders.push(`<th>Catatan Juri ${i}</th>`);
    }

    tableHead.innerHTML = `
      <tr>
        <th style="width: 90px;">Peringkat</th>
        <th>No. Peserta</th>
        <th>Nama Peserta &amp; Sekolah</th>
        ${juryHeaders.join('')}
        <th class="text-right">Jumlah Keseluruhan</th>
        <th class="text-right">Rata-rata</th>
        <th class="no-print">Status</th>
      </tr>
    `;

    if (printSignGrid) {
      const cols = juryCount + 1;
      const juryNames = juryNamesByCategory[category.id] || [];
      const jurySignBoxes = [];
      for (let i = 1; i <= juryCount; i++) {
        const name = juryNames[i - 1];
        jurySignBoxes.push(`
          <div class="signature-block">
            <p class="signature-role">Juri ${i},</p>
            <div class="signature-space"></div>
            <p class="signature-name">${name ? escapeHtml(name) : '<span class="signature-blank">________________________</span>'}</p>
          </div>
        `);
      }
      printSignGrid.style.gridTemplateColumns = `repeat(${cols}, minmax(0, 1fr))`;
      printSignGrid.innerHTML = `
        <div class="signature-block">
          <p class="signature-role">Mengetahui,<br />Ketua MGMP Bahasa Indonesia Kabupaten Gresik</p>
          <div class="signature-space"></div>
          <p class="signature-name">${escapeHtml(chairpersonName)}</p>
        </div>
        ${jurySignBoxes.join('')}
      `;
    }
  }

  function renderTable(category, rows) {
    const juryCount = getCategoryJuryCount(category);
    const scoreMaxPerJury = getCategoryMaxScore(category);
    const maxTotal = juryCount * scoreMaxPerJury;
    const totalColumns = 6 + juryCount * 2;

    renderTableStructure(category);

    statCatTitle.textContent = `${category.jenjang} • ${category.name}`;
    statTotalPeserta.textContent = rows.length;
    statLengkapLabel.textContent = `Penilaian Lengkap (${juryCount} Juri)`;
    statLengkap.textContent = rows.filter(r => r.isComplete).length;
    const top = rows.find(r => r.hasAny);
    statTopScore.textContent = top ? top.totalOverall : 0;

    tableHeading.textContent = `Rekapitulasi: ${category.name} (${category.jenjang})`;
    tableSub.textContent = `${category.kelas} • Babak Final (${APP_CONFIG.FINAL_QUOTA_PER_CATEGORY} Peserta) • ${juryCount} Juri • Maksimal ${maxTotal} Poin`;

    if (rows.length === 0) {
      tableBody.innerHTML = `
        <tr>
          <td colspan="${totalColumns}" class="text-center" style="padding: 2rem; color: var(--text-muted);">
            Belum ada peserta terdaftar pada kategori ini.
          </td>
        </tr>
      `;
      return;
    }

    tableBody.innerHTML = '';
    rows.forEach(row => {
      const tr = document.createElement('tr');
      if (row.rank === 1) tr.className = 'rank-1';
      else if (row.rank === 2) tr.className = 'rank-2';
      else if (row.rank === 3) tr.className = 'rank-3';

      let statusBadge = '<span class="badge badge-neutral">Belum Dinilai</span>';
      if (row.isComplete) {
        statusBadge = `<span class="badge badge-success">Lengkap (${juryCount}/${juryCount})</span>`;
      } else if (row.hasAny) {
        statusBadge = `<span class="badge badge-warning">Menunggu Juri ${row.missingSlots.join(', ')}</span>`;
      }

      const juryCells = row.juriData.map(jd => `
        <td class="text-right"><strong>${jd.score !== null ? jd.score : '-'}</strong></td>
        <td><div class="note-preview">${escapeHtml(jd.notes)}</div></td>
      `).join('');

      tr.innerHTML = `
        <td>${getJuaraLabel(row.rank, row.hasAny)}</td>
        <td><strong>${escapeHtml(row.participant.number)}</strong></td>
        <td>
          <div style="font-weight: 700;">${escapeHtml(row.participant.name)}</div>
          <div style="font-size: 0.78rem; color: var(--text-muted);">${escapeHtml(row.participant.school)} (${escapeHtml(row.participant.kelas)})</div>
        </td>
        ${juryCells}
        <td class="text-right"><strong style="font-size: 1rem; color: var(--navy);">${row.hasAny ? row.totalOverall : '-'}</strong></td>
        <td class="text-right">${row.hasAny ? row.average : '-'}</td>
        <td class="no-print">${statusBadge}</td>
      `;
      tableBody.appendChild(tr);
    });
  }

  async function loadRekap() {
    const categoryId = filterCategory.value;
    const category = getCategoryById(categoryId);
    if (!category) return;

    const juryCount = getCategoryJuryCount(category);
    const totalColumns = 6 + juryCount * 2;
    renderTableStructure(category);

    rekapAlert.style.display = 'none';
    tableBody.innerHTML = `
      <tr>
        <td colspan="${totalColumns}" class="text-center" style="padding: 2rem; color: var(--text-muted);">
          Memuat data rekapitulasi...
        </td>
      </tr>
    `;

    try {
      const bundle = await API.getCategoryBundle(categoryId);
      currentRows = buildRankedRows(bundle.participants || [], bundle.scores || [], juryCount);
      renderTable(category, currentRows);
    } catch (err) {
      rekapAlert.className = 'alert alert-danger no-print';
      rekapAlert.textContent = `Gagal memuat rekap: ${err.message}`;
      rekapAlert.style.display = 'block';
    }
  }

  function exportToCsv() {
    const category = getCategoryById(filterCategory.value);
    if (!category || currentRows.length === 0) return;

    const juryCount = getCategoryJuryCount(category);
    const juryHeaders = [];
    for (let i = 1; i <= juryCount; i++) {
      juryHeaders.push(`Total Juri ${i} (maks. ${getCategoryMaxScore(category)})`, `Catatan Juri ${i}`);
    }

    const headers = [
      'Peringkat',
      'No Peserta',
      'Nama Peserta',
      'Asal Sekolah',
      'Kelas',
      ...juryHeaders,
      'Jumlah Keseluruhan',
      'Rata-rata'
    ];

    const csvEscape = (val) => {
      const s = String(val ?? '').replace(/"/g, '""');
      return `"${s}"`;
    };

    const lines = [headers.map(csvEscape).join(',')];
    currentRows.forEach(r => {
      const rankLabel = !r.hasAny
        ? 'Belum Dinilai'
        : r.rank <= 3
          ? `Juara ${r.rank}`
          : r.rank <= 6
            ? `Harapan ${r.rank - 3}`
            : `Peringkat ${r.rank}`;

      const juryCols = [];
      r.juriData.forEach(jd => {
        juryCols.push(jd.score ?? '', jd.notes);
      });

      lines.push([
        rankLabel,
        r.participant.number,
        r.participant.name,
        r.participant.school,
        r.participant.kelas,
        ...juryCols,
        r.hasAny ? r.totalOverall : '',
        r.hasAny ? r.average : ''
      ].map(csvEscape).join(','));
    });

    const bom = '\uFEFF';
    const blob = new Blob([bom + lines.join('\r\n')], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `${category.sheetName}_2026.csv`;
    link.click();
    URL.revokeObjectURL(link.href);
  }

  // Inisialisasi pilihan kategori awal (jika juri, arahkan ke kategorinya)
  const initialCatId = user.role === 'juri' ? user.categoryId : APP_CONFIG.CATEGORIES[0].id;
  populateCategories(initialCatId);

  filterJenjang.addEventListener('change', () => {
    populateCategories();
    loadRekap();
  });
  filterCategory.addEventListener('change', loadRekap);
  document.getElementById('refreshRekapBtn').addEventListener('click', loadRekap);
  document.getElementById('exportCsvBtn').addEventListener('click', exportToCsv);
  document.getElementById('printRekapBtn').addEventListener('click', () => window.print());

  loadRekap();
})();
