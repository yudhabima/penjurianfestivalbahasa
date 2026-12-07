/**
 * Logika Panel Panitia / Admin (admin.html)
 */

(function initAdminPage() {
  const user = Auth.requireAuth({ adminOnly: true });
  if (!user) return;
  Auth.setupNavbar(user);

  const adminAlert = document.getElementById('adminAlert');
  const pCategorySelect = document.getElementById('pCategory');
  const filterAdminCat = document.getElementById('filterAdminCat');
  const progressBody = document.getElementById('progressTableBody');
  const participantsBody = document.getElementById('adminParticipantsBody');
  const totalFinalistsEl = document.getElementById('adminTotalFinalists');
  const totalCompletedEl = document.getElementById('adminTotalCompleted');

  const FINAL_QUOTA = APP_CONFIG.FINAL_QUOTA_PER_CATEGORY || 10;
  let overviewCache = { participants: [], scores: [] };

  function showAlert(msg, type = 'info') {
    adminAlert.className = `alert alert-${type}`;
    adminAlert.textContent = msg;
    adminAlert.style.display = 'block';
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  // Isi dropdown kategori
  APP_CONFIG.CATEGORIES.forEach(cat => {
    const opt1 = document.createElement('option');
    opt1.value = cat.id;
    opt1.textContent = `[${cat.jenjang}] ${cat.name} (${cat.kelas})`;
    pCategorySelect.appendChild(opt1);

    const opt2 = opt1.cloneNode(true);
    filterAdminCat.appendChild(opt2);
  });

  function renderGlobalStats() {
    totalFinalistsEl.textContent = overviewCache.participants.length;
    let completedCount = 0;
    overviewCache.participants.forEach(p => {
      const juryCount = getCategoryJuryCount(p.categoryId);
      const pScores = overviewCache.scores.filter(s => s.participantId === p.id);
      let allFilled = true;
      for (let slot = 1; slot <= juryCount; slot++) {
        if (!pScores.some(s => Number(s.juriSlot) === slot)) {
          allFilled = false;
          break;
        }
      }
      if (allFilled) completedCount++;
    });
    totalCompletedEl.textContent = completedCount;
  }

  function renderProgressTable() {
    progressBody.innerHTML = '';
    APP_CONFIG.CATEGORIES.forEach(cat => {
      const juryCount = getCategoryJuryCount(cat);
      const catParticipants = overviewCache.participants.filter(p => p.categoryId === cat.id);
      const catScores = overviewCache.scores.filter(s => s.categoryId === cat.id);
      const j1Count = new Set(catScores.filter(s => Number(s.juriSlot) === 1).map(s => s.participantId)).size;
      const j2Count = new Set(catScores.filter(s => Number(s.juriSlot) === 2).map(s => s.participantId)).size;
      const j3Count = new Set(catScores.filter(s => Number(s.juriSlot) === 3).map(s => s.participantId)).size;
      const total = catParticipants.length;

      const scoreCountsBySlot = [j1Count, j2Count, j3Count].slice(0, juryCount);
      const allComplete = scoreCountsBySlot.every(count => count >= total);
      const anyProgress = scoreCountsBySlot.some(count => count > 0);

      let statusHtml = '<span class="badge badge-neutral">Belum Ada Peserta</span>';
      if (total > 0) {
        if (allComplete) {
          statusHtml = '<span class="badge badge-success">Selesai 100%</span>';
        } else if (anyProgress) {
          statusHtml = '<span class="badge badge-warning">Sedang Berjalan</span>';
        } else {
          statusHtml = '<span class="badge badge-danger">Belum Dinilai</span>';
        }
      }

      const tr = document.createElement('tr');
      tr.innerHTML = `
        <td><strong>${escapeHtml(cat.jenjang)}</strong></td>
        <td>${escapeHtml(cat.name)} <span style="color: var(--text-muted); font-size: 0.78rem;">(${escapeHtml(cat.kelas)})</span></td>
        <td class="text-right">${total} / ${FINAL_QUOTA}</td>
        <td class="text-right">${j1Count} / ${total}</td>
        <td class="text-right">${j2Count} / ${total}</td>
        <td class="text-right">${juryCount >= 3 ? `${j3Count} / ${total}` : '-'}</td>
        <td>${statusHtml}</td>
      `;
      progressBody.appendChild(tr);
    });
  }

  function renderParticipantsTable() {
    const catId = filterAdminCat.value;
    const cat = getCategoryById(catId);
    const list = overviewCache.participants.filter(p => p.categoryId === catId);

    if (list.length === 0) {
      participantsBody.innerHTML = `
        <tr>
          <td colspan="6" class="text-center" style="padding: 1.5rem; color: var(--text-muted);">
            Belum ada peserta pada kategori ini.
          </td>
        </tr>
      `;
      return;
    }

    participantsBody.innerHTML = '';
    list.forEach(p => {
      const tr = document.createElement('tr');
      tr.innerHTML = `
        <td>${cat ? escapeHtml(`${cat.jenjang} - ${cat.name}`) : escapeHtml(p.categoryId)}</td>
        <td><strong>${escapeHtml(p.number)}</strong></td>
        <td>${escapeHtml(p.name)}</td>
        <td>${escapeHtml(p.school)}</td>
        <td>${escapeHtml(p.kelas)}</td>
        <td>
          <button type="button" class="btn btn-danger-outline btn-sm" data-del-id="${escapeHtml(p.id)}">Hapus</button>
        </td>
      `;
      tr.querySelector('[data-del-id]').addEventListener('click', async () => {
        if (!confirm(`Hapus peserta "${p.name}" beserta nilainya?`)) return;
        try {
          await API.deleteParticipant(p.id);
          showAlert(`Peserta ${p.name} berhasil dihapus.`, 'success');
          await loadOverview();
        } catch (err) {
          showAlert(`Gagal menghapus peserta: ${err.message}`, 'danger');
        }
      });
      participantsBody.appendChild(tr);
    });
  }

  async function loadOverview() {
    try {
      overviewCache = await API.getAllOverview();
      renderGlobalStats();
      renderProgressTable();
      renderParticipantsTable();
    } catch (err) {
      showAlert(`Gagal memuat data panitia: ${err.message}`, 'danger');
    }
  }

  document.getElementById('addParticipantForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const selectedCatId = pCategorySelect.value;
    const existingCount = overviewCache.participants.filter(p => p.categoryId === selectedCatId).length;
    if (existingCount >= FINAL_QUOTA) {
      if (!confirm(`Kategori ini sudah memiliki ${existingCount} peserta (kuota final ${FINAL_QUOTA} peserta). Tetap tambahkan?`)) {
        return;
      }
    }

    const btn = document.getElementById('addParticipantBtn');
    btn.disabled = true;
    btn.textContent = 'Menyimpan...';

    try {
      const payload = {
        categoryId: selectedCatId,
        number: document.getElementById('pNumber').value.trim(),
        kelas: document.getElementById('pKelas').value.trim(),
        name: document.getElementById('pName').value.trim(),
        school: document.getElementById('pSchool').value.trim()
      };
      await API.addParticipant(payload);
      filterAdminCat.value = payload.categoryId;
      e.target.reset();
      pCategorySelect.value = payload.categoryId;
      showAlert(`Peserta "${payload.name}" berhasil ditambahkan ke Spreadsheet.`, 'success');
      await loadOverview();
    } catch (err) {
      showAlert(`Gagal menambah peserta: ${err.message}`, 'danger');
    } finally {
      btn.disabled = false;
      btn.textContent = '+ Tambahkan Peserta';
    }
  });

  filterAdminCat.addEventListener('change', renderParticipantsTable);
  document.getElementById('refreshAdminBtn').addEventListener('click', loadOverview);

  loadOverview();
})();
