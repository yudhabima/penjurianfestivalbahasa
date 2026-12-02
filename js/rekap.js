/**
 * Logika Halaman Rekapitulasi Nilai & Urutan Juara (rekap.html)
 * Menggabungkan nilai Juri 1 + Juri 2 dan catatan masing-masing juri per kategori.
 */

(function initRekapPage() {
  const user = Auth.requireAuth();
  if (!user) return;
  Auth.setupNavbar(user);

  const filterJenjang = document.getElementById('filterJenjang');
  const filterCategory = document.getElementById('filterCategory');
  const tableBody = document.getElementById('rekapTableBody');
  const rekapAlert = document.getElementById('rekapAlert');

  const statCatTitle = document.getElementById('rekapCatTitle');
  const statTotalPeserta = document.getElementById('rekapTotalPeserta');
  const statLengkap = document.getElementById('rekapLengkap');
  const statTopScore = document.getElementById('rekapTopScore');
  const tableHeading = document.getElementById('tableCategoryHeading');
  const tableSub = document.getElementById('tableCategorySub');

  let currentRows = [];

  function populateCategories(preferredId) {
    const jenjang = filterJenjang.value;
    const filtered = APP_CONFIG.CATEGORIES.filter(c => jenjang === 'ALL' || c.jenjang === jenjang);

    filterCategory.innerHTML = '';
    filtered.forEach(cat => {
      const opt = document.createElement('option');
      opt.value = cat.id;
      opt.textContent = `[${cat.jenjang}] ${cat.name} (${cat.kelas})`;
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

  function buildRankedRows(participants, scores) {
    const merged = participants.map(p => {
      const j1 = scores.find(s => s.participantId === p.id && Number(s.juriSlot) === 1) || null;
      const j2 = scores.find(s => s.participantId === p.id && Number(s.juriSlot) === 2) || null;

      const s1 = j1 ? Number(j1.totalScore) : null;
      const s2 = j2 ? Number(j2.totalScore) : null;
      const hasAny = s1 !== null || s2 !== null;
      const isComplete = s1 !== null && s2 !== null;

      const totalOverall = (s1 ?? 0) + (s2 ?? 0);
      const countJuri = (s1 !== null ? 1 : 0) + (s2 !== null ? 1 : 0);
      const average = countJuri > 0 ? Math.round((totalOverall / countJuri) * 100) / 100 : 0;

      return {
        participant: p,
        j1Score: s1,
        j1Notes: j1 ? (j1.notes || '-') : '-',
        j2Score: s2,
        j2Notes: j2 ? (j2.notes || '-') : '-',
        totalOverall: Math.round(totalOverall * 100) / 100,
        average,
        hasAny,
        isComplete,
        rank: null
      };
    });

    // Urutkan: yang sudah dinilai di atas, lalu Jumlah Keseluruhan terbesar, lalu Juri 1 terbesar, lalu No. Peserta
    merged.sort((a, b) => {
      if (a.hasAny !== b.hasAny) return a.hasAny ? -1 : 1;
      if (b.totalOverall !== a.totalOverall) return b.totalOverall - a.totalOverall;
      if ((b.j1Score ?? 0) !== (a.j1Score ?? 0)) return (b.j1Score ?? 0) - (a.j1Score ?? 0);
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

  function renderTable(category, rows) {
    statCatTitle.textContent = `${category.jenjang} • ${category.name}`;
    statTotalPeserta.textContent = rows.length;
    statLengkap.textContent = rows.filter(r => r.isComplete).length;
    const top = rows.find(r => r.hasAny);
    statTopScore.textContent = top ? top.totalOverall : 0;

    tableHeading.textContent = `Rekapitulasi: ${category.name} (${category.jenjang})`;
    tableSub.textContent = `${category.kelas} • Babak Final (10 Peserta) • Maksimal 200 Poin (Juri 1 + Juri 2)`;

    if (rows.length === 0) {
      tableBody.innerHTML = `
        <tr>
          <td colspan="10" class="text-center" style="padding: 2rem; color: var(--text-muted);">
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
      if (row.isComplete) statusBadge = '<span class="badge badge-success">Lengkap (2/2)</span>';
      else if (row.j1Score !== null) statusBadge = '<span class="badge badge-warning">Menunggu Juri 2</span>';
      else if (row.j2Score !== null) statusBadge = '<span class="badge badge-warning">Menunggu Juri 1</span>';

      tr.innerHTML = `
        <td>${getJuaraLabel(row.rank, row.hasAny)}</td>
        <td><strong>${escapeHtml(row.participant.number)}</strong></td>
        <td>
          <div style="font-weight: 700;">${escapeHtml(row.participant.name)}</div>
          <div style="font-size: 0.78rem; color: var(--text-muted);">${escapeHtml(row.participant.school)} (${escapeHtml(row.participant.kelas)})</div>
        </td>
        <td class="text-right"><strong>${row.j1Score !== null ? row.j1Score : '-'}</strong></td>
        <td><div class="note-preview">${escapeHtml(row.j1Notes)}</div></td>
        <td class="text-right"><strong>${row.j2Score !== null ? row.j2Score : '-'}</strong></td>
        <td><div class="note-preview">${escapeHtml(row.j2Notes)}</div></td>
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

    rekapAlert.style.display = 'none';
    tableBody.innerHTML = `
      <tr>
        <td colspan="10" class="text-center" style="padding: 2rem; color: var(--text-muted);">
          Memuat data rekapitulasi...
        </td>
      </tr>
    `;

    try {
      const bundle = await API.getCategoryBundle(categoryId);
      currentRows = buildRankedRows(bundle.participants || [], bundle.scores || []);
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

    const headers = [
      'Peringkat',
      'No Peserta',
      'Nama Peserta',
      'Asal Sekolah',
      'Kelas',
      'Total Juri 1',
      'Catatan Juri 1',
      'Total Juri 2',
      'Catatan Juri 2',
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

      lines.push([
        rankLabel,
        r.participant.number,
        r.participant.name,
        r.participant.school,
        r.participant.kelas,
        r.j1Score ?? '',
        r.j1Notes,
        r.j2Score ?? '',
        r.j2Notes,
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

