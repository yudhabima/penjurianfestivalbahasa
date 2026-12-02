/**
 * Layer Komunikasi Data — Terintegrasi Langsung ke Google Spreadsheet (Google Apps Script)
 */

const API = {
  async requestRemote(action, payload = {}) {
    const url = getActiveApiUrl();
    if (!url) {
      throw new Error('Integrasi Google Spreadsheet belum dikonfigurasi pada js/config.js.');
    }

    // Menggunakan text/plain agar terhindar dari CORS preflight (OPTIONS) saat memanggil Apps Script
    const response = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify({ action, ...payload })
    });

    if (!response.ok) {
      throw new Error(`Gagal menghubungi server Spreadsheet (HTTP ${response.status}).`);
    }

    const result = await response.json();
    if (!result.ok) {
      throw new Error(result.error || 'Terjadi kesalahan pada server Spreadsheet.');
    }
    return result.data;
  },

  async login(username, password) {
    return await this.requestRemote('login', { username, password });
  },

  async getCategoryBundle(categoryId) {
    return await this.requestRemote('getCategoryBundle', { categoryId });
  },

  async getAllOverview() {
    return await this.requestRemote('getAllOverview', {});
  },

  async saveScore(scorePayload) {
    return await this.requestRemote('saveScore', scorePayload);
  },

  async addParticipant(participant) {
    return await this.requestRemote('addParticipant', participant);
  },

  async deleteParticipant(participantId) {
    return await this.requestRemote('deleteParticipant', { participantId });
  }
};
