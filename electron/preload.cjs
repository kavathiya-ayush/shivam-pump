const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('electronAPI', {
  // Generic query
  queryDB: (query, params) => ipcRenderer.invoke('db-query', query, params),

  // Clients
  clientSave: (data) => ipcRenderer.invoke('client-save', data),
  clientGet: (id) => ipcRenderer.invoke('client-get', id),
  clientDelete: (id) => ipcRenderer.invoke('client-delete', id),

  // Categories
  categorySave: (data) => ipcRenderer.invoke('category-save', data),
  categoryDelete: (id) => ipcRenderer.invoke('category-delete', id),

  // Stocks
  stockAddQty: (id, qty) => ipcRenderer.invoke('stock-add-qty', id, qty),
  stockEditName: (id, name) => ipcRenderer.invoke('stock-edit-name', id, name),
  stockEditLimit: (id, limit) => ipcRenderer.invoke('stock-edit-limit', id, limit),
  stockDelete: (id) => ipcRenderer.invoke('stock-delete', id),
  stockAddPart: (data) => ipcRenderer.invoke('stock-add-part', data),

  // Pumps
  pumpSave: (data) => ipcRenderer.invoke('pump-save', data),
  pumpDelete: (id) => ipcRenderer.invoke('pump-delete', id),

  // Complete Items
  completeItemAdd: (data) => ipcRenderer.invoke('complete-item-add', data),
  completeItemDelete: (id) => ipcRenderer.invoke('complete-item-delete', id),

  // Settings
  settingsSave: (key, value) => ipcRenderer.invoke('settings-save', key, value),

  // Auth & PDF
  login: (username, password) => ipcRenderer.invoke('login', username, password),
  generatePdf: (htmlContent) => ipcRenderer.invoke('generate-pdf', htmlContent),
});
