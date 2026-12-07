/**
 * Logika Halaman Input Penilaian Juri (juri.html)
 */

(function initJuriPage() {
  const user = Auth.requireAuth();
  if (!user) return;
  if (user.role === 'juri' && Number(user.juriSlot) > getCategoryJuryCount(user.categoryId)) {
    Auth.logout();
    return;
  }
  Auth.setupNavbar(user);

  const state = {
    categoryId: user.role === 'admin' ? APP_CONFIG.CATEGORIES[0].id : user.categoryId,
    juriSlot: user.role === 'admin' ? 1 : Number(user.juriSlot),
    participants: [],
    scores: [],
    selectedParticipantId: null
  };

  // Elemen DOM
  const categoryHeaderEl = document.getElementById('juriCategoryHeader');
  const statRoleEl = document.getElementById('statRole');
  const statTotalEl = document.getElementById('statTotalPeserta');
  const statSudahEl = document.getElementById('statSudahDinilai');
  const statBelumEl = document.getElementById('statBelumDinilai');
  const participantListEl = document.getElementById('participantList');
  const searchInput = document.getElementById('searchParticipant');
  const pageAlert = document.getElementById('pageAlert');

  const selectedTitleEl = document.getElementById('selectedParticipantTitle');
  const selectedMetaEl = document.getElementById('selectedParticipantMeta');
  const selectedStatusEl = document.getElementById('selectedScoreStatus');
  const scoringForm = document.getElementById('scoringForm');
  const emptyPlaceholder = document.getElementById('emptyFormPlaceholder');
  const criteriaContainer = document.getElementById('criteriaContainer');
  const liveTotalEl = document.getElementById('liveTotalScore');
  const maxScorePerJuriEl = document.getElementById('maxScorePerJuri');
  const maxScorePerJuriTotalEl = document.getElementById('maxScorePerJuriTotal');
  const bannerSlotEl = document.getElementById('bannerSlotLabel');
  const juryNotesEl = document.getElementById('juryNotes');
  const lastSavedInfoEl = document.getElementById('lastSavedInfo');
  const saveScoreBtn = document.getElementById('saveScoreBtn');

  function showAlert(message, type = 'info') {
    pageAlert.className = `alert alert-${type}`;
    pageAlert.textContent = message;
    pageAlert.style.display = 'block';
    setTimeout(() => {
      pageAlert.style.display = 'none';
    }, 5000);
  }

  // Setup selector kategori jika login sebagai Admin/Panitia
  if (user.role === 'admin') {
    const adminBox = document.getElementById('adminOverrideBox');
    const adminCatSelect = document.getElementById('adminCategorySelect');
    const adminSlotSelect = document.getElementById('adminSlotSelect');
    adminBox.style.display = 'block';

    APP_CONFIG.CATEGORIES.forEach(cat => {
      const opt = document.createElement('option');
      opt.value = cat.id;
      opt.textContent = `[${cat.jenjang}] ${cat.name} (${cat.kelas})`;
      adminCatSelect.appendChild(opt);
    });

    function syncAdminSlotOptions() {
      const juryCount = getCategoryJuryCount(state.categoryId);
      if (state.juriSlot > juryCount) {
        state.juriSlot = 1;
      }
      adminSlotSelect.innerHTML = '';
      for (let i = 1; i <= juryCount; i++) {
        const opt = document.createElement('option');
        opt.value = String(i);
        opt.textContent = `Sebagai Juri ${i}`;
        adminSlotSelect.appendChild(opt);
      }
      adminSlotSelect.value = String(state.juriSlot);
    }

    adminCatSelect.value = state.categoryId;
    syncAdminSlotOptions();

    adminCatSelect.addEventListener('change', () => {
      state.categoryId = adminCatSelect.value;
      state.selectedParticipantId = null;
      syncAdminSlotOptions();
      loadData();
    });

    adminSlotSelect.addEventListener('change', () => {
      state.juriSlot = Number(adminSlotSelect.value);
      renderAll();
      if (state.selectedParticipantId) {
        selectParticipant(state.selectedParticipantId);
      }
    });
  }

  function getMyScoreFor(participantId) {
    return state.scores.find(
      s => s.participantId === participantId && Number(s.juriSlot) === Number(state.juriSlot)
    ) || null;
  }

  function renderHeaderAndStats() {
    const cat = getCategoryById(state.categoryId);
    if (!cat) return;

    categoryHeaderEl.textContent = `${cat.jenjang} — ${cat.name} (${cat.kelas}) • Slot Juri ${state.juriSlot}`;
    statRoleEl.textContent = `Juri ${state.juriSlot} • ${cat.jenjang}`;
    bannerSlotEl.textContent = `Juri ${state.juriSlot}`;
    const maxScore = getCategoryMaxScore(cat);
    maxScorePerJuriEl.textContent = maxScore;
    maxScorePerJuriTotalEl.textContent = maxScore;

    const total = state.participants.length;
    const dinilai = state.participants.filter(p => Boolean(getMyScoreFor(p.id))).length;
    statTotalEl.textContent = total;
    statSudahEl.textContent = dinilai;
    statBelumEl.textContent = Math.max(0, total - dinilai);
  }

  function renderParticipantList() {
    const query = searchInput.value.trim().toLowerCase();
    const filtered = state.participants.filter(p => {
      const hay = `${p.number} ${p.name} ${p.school} ${p.kelas}`.toLowerCase();
      return hay.includes(query);
    });

    if (filtered.length === 0) {
      participantListEl.innerHTML = `<p style="color: var(--text-muted); font-size: 0.875rem;">Tidak ada peserta yang cocok.</p>`;
      return;
    }

    participantListEl.innerHTML = '';
    filtered.forEach(p => {
      const myScore = getMyScoreFor(p.id);
      const item = document.createElement('div');
      item.className = `participant-item ${state.selectedParticipantId === p.id ? 'active' : ''}`;
      item.innerHTML = `
        <div>
          <div style="font-weight: 700; font-size: 0.9rem;">${escapeHtml(p.number)} — ${escapeHtml(p.name)}</div>
          <div class="participant-meta">${escapeHtml(p.school)} • ${escapeHtml(p.kelas)}</div>
        </div>
        <div>
          ${myScore
          ? `<span class="badge badge-success">Skor: ${myScore.totalScore}</span>`
          : `<span class="badge badge-warning">Belum</span>`
        }
        </div>
      `;
      item.addEventListener('click', () => selectParticipant(p.id));
      participantListEl.appendChild(item);
    });
  }

  function updateLiveTotal() {
    let sum = 0;
    criteriaContainer.querySelectorAll('.assessment-section').forEach(section => {
      let sectionTotal = 0;
      section.querySelectorAll('input[data-criteria-key]').forEach(inp => {
        const val = parseFloat(inp.value);
        if (!Number.isNaN(val)) sectionTotal += val;
      });
      const sectionTotalEl = section.querySelector('[data-assessment-total]');
      if (sectionTotalEl) sectionTotalEl.textContent = Math.round(sectionTotal * 100) / 100;
      sum += sectionTotal;
    });
    liveTotalEl.textContent = Math.round(sum * 100) / 100;
  }

  function selectParticipant(participantId) {
    state.selectedParticipantId = participantId;
    const participant = state.participants.find(p => p.id === participantId);
    const cat = getCategoryById(state.categoryId);
    if (!participant || !cat) return;

    renderParticipantList();

    selectedTitleEl.textContent = `${participant.number} — ${participant.name}`;
    selectedMetaEl.textContent = `${participant.school} (${participant.kelas}) • ${cat.jenjang} - ${cat.name}`;

    const existing = getMyScoreFor(participantId);
    if (existing) {
      selectedStatusEl.className = 'badge badge-success';
      selectedStatusEl.textContent = `Sudah Dinilai (${existing.totalScore})`;
      lastSavedInfoEl.textContent = `Terakhir disimpan: ${new Date(existing.updatedAt).toLocaleString('id-ID')}`;
    } else {
      selectedStatusEl.className = 'badge badge-warning';
      selectedStatusEl.textContent = 'Belum Dinilai';
      lastSavedInfoEl.textContent = 'Belum ada nilai tersimpan untuk peserta ini.';
    }

    criteriaContainer.innerHTML = '';
    getCategoryAssessmentSections(cat).forEach(section => {
      const sectionEl = document.createElement('section');
      sectionEl.className = 'assessment-section';
      sectionEl.dataset.assessmentKey = section.key;
      sectionEl.dataset.assessmentMax = section.criteria.reduce((total, criterion) => total + criterion.max, 0);

      if (section.label) {
        const heading = document.createElement('h3');
        heading.className = 'assessment-heading';
        heading.textContent = section.label;
        sectionEl.appendChild(heading);
      }

      section.criteria.forEach(c => {
        const prevVal = existing && existing.breakdown
          ? existing.breakdown[c.key] ?? (c.key === 'total_nilai' ? existing.totalScore : '')
          : '';
        const row = document.createElement('div');
        row.className = 'criteria-row';
        row.innerHTML = `
          <div>
            <label class="form-label" for="crit_${c.key}" style="margin-bottom: 0.1rem;">${escapeHtml(c.label)}</label>
            ${c.description ? `<div class="criteria-description">${escapeHtml(c.description)}</div>` : ''}
            <div style="font-size: 0.78rem; color: var(--text-muted);">Rentang nilai: 0 – ${c.max}</div>
          </div>
          <div class="criteria-score-wrap">
            <input
              type="number"
              id="crit_${c.key}"
              data-criteria-key="${c.key}"
              data-max="${c.max}"
              class="form-control"
              min="0"
              max="${c.max}"
              step="${c.step || 0.5}"
              value="${prevVal}"
              placeholder="0"
              required
            />
            <span class="criteria-max">/ ${c.max}</span>
          </div>
        `;
        row.querySelector('input').addEventListener('input', updateLiveTotal);
        sectionEl.appendChild(row);
      });

      if (section.label) {
        const subtotal = document.createElement('div');
        subtotal.className = 'assessment-subtotal';
        subtotal.innerHTML = `Subtotal bagian: <strong data-assessment-total>0</strong> / ${sectionEl.dataset.assessmentMax} poin`;
        sectionEl.appendChild(subtotal);
      }
      criteriaContainer.appendChild(sectionEl);
    });

    juryNotesEl.value = existing ? (existing.notes || '') : '';
    updateLiveTotal();

    emptyPlaceholder.style.display = 'none';
    scoringForm.style.display = 'block';
  }

  function clearFormView() {
    state.selectedParticipantId = null;
    selectedTitleEl.textContent = 'Pilih Peserta untuk Dinilai';
    selectedMetaEl.textContent = 'Klik salah satu nama peserta di sebelah kiri untuk mulai mengisi skor dan catatan.';
    selectedStatusEl.className = 'badge badge-neutral';
    selectedStatusEl.textContent = 'Belum Dipilih';
    scoringForm.style.display = 'none';
    emptyPlaceholder.style.display = 'block';
  }

  function renderAll() {
    renderHeaderAndStats();
    renderParticipantList();
  }

  async function loadData() {
    participantListEl.innerHTML = `<p style="color: var(--text-muted); font-size: 0.875rem;">Memuat data peserta...</p>`;
    clearFormView();

    try {
      const bundle = await API.getCategoryBundle(state.categoryId);
      state.participants = bundle.participants || [];
      state.scores = bundle.scores || [];
      renderAll();
    } catch (err) {
      showAlert(`Gagal memuat data: ${err.message}`, 'danger');
    }
  }

  searchInput.addEventListener('input', renderParticipantList);
  document.getElementById('refreshBtn').addEventListener('click', loadData);

  document.getElementById('resetFormBtn').addEventListener('click', () => {
    criteriaContainer.querySelectorAll('input[data-criteria-key]').forEach(inp => {
      inp.value = '';
    });
    juryNotesEl.value = '';
    updateLiveTotal();
  });

  scoringForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (!state.selectedParticipantId) return;

    const cat = getCategoryById(state.categoryId);
    const breakdown = {};
    let totalScore = 0;

    const criteria = getCategoryAssessmentSections(cat).flatMap(section => section.criteria);
    for (const c of criteria) {
      const inp = document.getElementById(`crit_${c.key}`);
      const val = parseFloat(inp.value);
      if (Number.isNaN(val) || val < 0 || val > c.max) {
        showAlert(`Nilai "${c.label}" harus antara 0 sampai ${c.max}.`, 'danger');
        inp.focus();
        return;
      }
      breakdown[c.key] = val;
      totalScore += val;
    }

    totalScore = Math.round(totalScore * 100) / 100;

    saveScoreBtn.disabled = true;
    saveScoreBtn.textContent = 'Menyimpan...';

    try {
      const payload = {
        categoryId: state.categoryId,
        participantId: state.selectedParticipantId,
        juriSlot: state.juriSlot,
        juriUsername: user.username,
        juriName: user.role === 'admin' ? `${user.name} (Input Juri ${state.juriSlot})` : user.name,
        breakdown,
        totalScore,
        notes: juryNotesEl.value.trim()
      };

      const saved = await API.saveScore(payload);
      const idx = state.scores.findIndex(
        s => s.participantId === saved.participantId && Number(s.juriSlot) === Number(saved.juriSlot)
      );
      if (idx >= 0) {
        state.scores[idx] = saved;
      } else {
        state.scores.push(saved);
      }

      renderAll();
      selectParticipant(state.selectedParticipantId);
      showAlert(`Nilai berhasil disimpan! Total Juri ${state.juriSlot}: ${totalScore}`, 'success');
    } catch (err) {
      showAlert(`Gagal menyimpan nilai: ${err.message}`, 'danger');
    } finally {
      saveScoreBtn.disabled = false;
      saveScoreBtn.textContent = 'Simpan Nilai ke Rekap & Spreadsheet';
    }
  });

  loadData();
})();

