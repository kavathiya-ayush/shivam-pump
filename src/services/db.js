// Database service helper
// Wraps window.electronAPI calls with fallback for browser dev mode

const isElectron = () => typeof window !== 'undefined' && window.electronAPI;

export const db = {
  query: async (sql, params = []) => {
    if (!isElectron()) {
      console.warn('[DB] Not in Electron, skipping query:', sql);
      return [];
    }
    return await window.electronAPI.queryDB(sql, params);
  },

  // Clients
  clientSave: async (data) => isElectron() ? window.electronAPI.clientSave(data) : { status: 'ok' },
  clientGet: async (id) => isElectron() ? window.electronAPI.clientGet(id) : null,
  clientDelete: async (id) => isElectron() ? window.electronAPI.clientDelete(id) : { status: 'ok' },

  // Categories
  categorySave: async (data) => isElectron() ? window.electronAPI.categorySave(data) : { status: 'ok' },
  categoryDelete: async (id) => isElectron() ? window.electronAPI.categoryDelete(id) : { status: 'ok' },

  // Stocks
  stockAddQty: async (id, qty) => isElectron() ? window.electronAPI.stockAddQty(id, qty) : { status: 'ok', totalQty: 0 },
  stockEditName: async (id, name) => isElectron() ? window.electronAPI.stockEditName(id, name) : { status: 'ok' },
  stockEditLimit: async (id, limit) => isElectron() ? window.electronAPI.stockEditLimit(id, limit) : { status: 'ok' },
  stockDelete: async (id) => isElectron() ? window.electronAPI.stockDelete(id) : { status: 'ok' },
  stockAddPart: async (data) => isElectron() ? window.electronAPI.stockAddPart(data) : { status: 'ok', id: 0 },

  // Pumps
  pumpSave: async (data) => isElectron() ? window.electronAPI.pumpSave(data) : { status: 'ok' },
  pumpDelete: async (id) => isElectron() ? window.electronAPI.pumpDelete(id) : { status: 'ok' },

  // Complete Items
  completeItemAdd: async (data) => isElectron() ? window.electronAPI.completeItemAdd(data) : { status: 'ok' },
  completeItemDelete: async (id) => isElectron() ? window.electronAPI.completeItemDelete(id) : { status: 'ok' },

  // Settings
  settingsSave: async (key, value) => isElectron() ? window.electronAPI.settingsSave(key, value) : { status: 'ok' },

  // Auth & PDF
  login: async (username, password) => isElectron() ? window.electronAPI.login(username, password) : { status: 'ok', user: { username } },
  generatePdf: async (htmlContent) => isElectron() ? window.electronAPI.generatePdf(htmlContent) : { status: 'ok', filePath: 'mock.pdf' },
};
