const { app, BrowserWindow, ipcMain, dialog } = require('electron');
const path = require('path');
const fs = require('fs');
const isDev = process.env.NODE_ENV === 'development';
const mysql = require('mysql2/promise');

let dbPool = null;

async function createWindow() {
  const mainWindow = new BrowserWindow({
    width: 1280,
    height: 860,
    minWidth: 900,
    minHeight: 600,
    webPreferences: {
      preload: path.join(__dirname, 'preload.cjs'),
      nodeIntegration: false,
      contextIsolation: true,
    },
    autoHideMenuBar: true,
    title: 'Shivam - Stock Management',
  });

  if (isDev) {
    mainWindow.loadURL('http://localhost:5173');
    // mainWindow.webContents.openDevTools();
  } else {
    mainWindow.loadFile(path.join(__dirname, '../dist/index.html'));
  }
}

async function connectDB() {
  try {
    dbPool = mysql.createPool({
      host: 'localhost',
      user: 'root',
      password: '',
      database: 'faster',
      waitForConnections: true,
      connectionLimit: 10,
    });
    // Test connection
    const conn = await dbPool.getConnection();
    console.log('Connected to MySQL database "faster"');
    conn.release();
  } catch (error) {
    console.error('Failed to connect to database:', error.message);
  }
}

app.whenReady().then(() => {
  connectDB();
  createWindow();

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow();
    }
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    if (dbPool) dbPool.end();
    app.quit();
  }
});

// ─── Generic DB Query Handler ──────────────────────────────────────────
ipcMain.handle('db-query', async (event, query, params) => {
  if (!dbPool) throw new Error('Database not connected');
  try {
    const [rows] = await dbPool.execute(query, params || []);
    return rows;
  } catch (error) {
    console.error('DB query error:', error.message);
    throw error;
  }
});

// ─── Clients: Save (Insert/Update) ────────────────────────────────────
ipcMain.handle('client-save', async (event, data) => {
  if (!dbPool) throw new Error('Database not connected');
  const { id, name, city, contact, margins } = data;
  const serializedMargins = JSON.stringify(margins || {});

  if (id && id > 0) {
    await dbPool.execute(
      'UPDATE clients SET name=?, city=?, contact=?, margin=? WHERE id=?',
      [name, city, contact, serializedMargins, id]
    );
  } else {
    await dbPool.execute(
      'INSERT INTO clients (name, city, contact, margin) VALUES (?, ?, ?, ?)',
      [name, city, contact, serializedMargins]
    );
  }
  return { status: 'ok' };
});

// ─── Clients: Get one (for edit) ──────────────────────────────────────
ipcMain.handle('client-get', async (event, id) => {
  if (!dbPool) throw new Error('Database not connected');
  const [rows] = await dbPool.execute('SELECT * FROM clients WHERE id=?', [id]);
  if (rows.length === 0) return null;
  const row = rows[0];
  let margins = {};
  try { margins = JSON.parse(row.margin || '{}'); } catch { try { margins = unserializePHP(row.margin); } catch { margins = {}; } }
  return { ...row, margins };
});

// ─── Clients: Delete ──────────────────────────────────────────────────
ipcMain.handle('client-delete', async (event, id) => {
  if (!dbPool) throw new Error('Database not connected');
  await dbPool.execute('DELETE FROM clients WHERE id=?', [id]);
  return { status: 'ok' };
});

// ─── Categories ───────────────────────────────────────────────────────
ipcMain.handle('category-save', async (event, data) => {
  if (!dbPool) throw new Error('Database not connected');
  if (data.id && data.id > 0) {
    await dbPool.execute('UPDATE stock_category SET cat_name=? WHERE id=?', [data.name, data.id]);
  } else {
    await dbPool.execute('INSERT INTO stock_category (cat_name) VALUES (?)', [data.name]);
  }
  return { status: 'ok' };
});

ipcMain.handle('category-delete', async (event, id) => {
  if (!dbPool) throw new Error('Database not connected');
  // Check if category is used
  const [used] = await dbPool.execute('SELECT id FROM total_stock WHERE cat_id=? LIMIT 1', [id]);
  if (used.length > 0) {
    return { status: 'error', message: 'Category is already used by stock items.' };
  }
  await dbPool.execute('DELETE FROM stock_category WHERE id=?', [id]);
  return { status: 'ok' };
});

// ─── Stocks: Add new quantity ─────────────────────────────────────────
ipcMain.handle('stock-add-qty', async (event, id, qty) => {
  if (!dbPool) throw new Error('Database not connected');
  await dbPool.execute(
    'INSERT INTO stock_in (parts_id, stock, add_date) VALUES (?, ?, NOW())',
    [id, qty]
  );
  // Recalculate total
  const [added] = await dbPool.execute('SELECT SUM(stock) as total FROM stock_in WHERE parts_id=?', [id]);
  const [used]  = await dbPool.execute('SELECT SUM(stock) as total FROM stock_out WHERE parts_id=?', [id]);
  const totalQty = (added[0].total || 0) - (used[0].total || 0);
  await dbPool.execute('UPDATE total_stock SET stock=? WHERE id=?', [totalQty, id]);
  return { status: 'ok', totalQty };
});

// ─── Stocks: Inline edit name ─────────────────────────────────────────
ipcMain.handle('stock-edit-name', async (event, id, name) => {
  if (!dbPool) throw new Error('Database not connected');
  await dbPool.execute('UPDATE total_stock SET parts_name=? WHERE id=?', [name, id]);
  return { status: 'ok' };
});

// ─── Stocks: Inline edit alert limit ──────────────────────────────────
ipcMain.handle('stock-edit-limit', async (event, id, limit) => {
  if (!dbPool) throw new Error('Database not connected');
  await dbPool.execute('UPDATE total_stock SET alert_limit=? WHERE id=?', [limit, id]);
  return { status: 'ok' };
});

// ─── Stocks: Delete ───────────────────────────────────────────────────
ipcMain.handle('stock-delete', async (event, id) => {
  if (!dbPool) throw new Error('Database not connected');
  await dbPool.execute('DELETE FROM total_stock WHERE id=?', [id]);
  return { status: 'ok' };
});

// ─── Stocks: Add new part ─────────────────────────────────────────────
ipcMain.handle('stock-add-part', async (event, data) => {
  if (!dbPool) throw new Error('Database not connected');
  const { parts_name, cat_id, stock, alert_limit } = data;
  const [result] = await dbPool.execute(
    'INSERT INTO total_stock (parts_name, cat_id, stock, alert_limit, is_peta_item) VALUES (?, ?, ?, ?, ?)',
    [parts_name, cat_id, stock, alert_limit, '1']
  );
  // Also record in stock_in
  await dbPool.execute(
    'INSERT INTO stock_in (parts_id, stock, add_date) VALUES (?, ?, NOW())',
    [result.insertId, stock]
  );
  return { status: 'ok', id: result.insertId };
});

// ─── Pumps: Save ──────────────────────────────────────────────────────
ipcMain.handle('pump-save', async (event, data) => {
  if (!dbPool) throw new Error('Database not connected');
  const { id, name, type, rate, parts } = data;
  const serializedParts = JSON.stringify(parts || {});
  if (id && id > 0) {
    await dbPool.execute(
      'UPDATE items SET name=?, type=?, rate=?, parts=? WHERE id=?',
      [name, type, rate, serializedParts, id]
    );
  } else {
    await dbPool.execute(
      'INSERT INTO items (name, type, rate, parts) VALUES (?, ?, ?, ?)',
      [name, type, rate, serializedParts]
    );
  }
  return { status: 'ok' };
});

// ─── Pumps: Delete ────────────────────────────────────────────────────
ipcMain.handle('pump-delete', async (event, id) => {
  if (!dbPool) throw new Error('Database not connected');
  await dbPool.execute('DELETE FROM items WHERE id=?', [id]);
  return { status: 'ok' };
});

// ─── Complete Items: Add ──────────────────────────────────────────────
ipcMain.handle('complete-item-add', async (event, data) => {
  if (!dbPool) throw new Error('Database not connected');
  const { item_id, qty } = data;

  // Get item parts
  const [itemRows] = await dbPool.execute('SELECT * FROM items WHERE id=?', [item_id]);
  if (itemRows.length === 0) return { status: 'error', message: 'Item not found' };

  let parts = {};
  try { parts = JSON.parse(itemRows[0].parts || '{}'); } catch { parts = {}; }

  // Check stock availability
  const outOfStock = [];
  for (const [partId, usedPerUnit] of Object.entries(parts)) {
    const [stockRows] = await dbPool.execute('SELECT stock, parts_name FROM total_stock WHERE id=?', [partId]);
    if (stockRows.length > 0 && stockRows[0].stock < usedPerUnit * qty) {
      outOfStock.push(stockRows[0].parts_name);
    }
  }

  if (outOfStock.length > 0) {
    return { status: 'error', message: `Out of stock: ${outOfStock.join(', ')}` };
  }

  // Insert complete item
  const [result] = await dbPool.execute(
    'INSERT INTO complete_items (item_id, qty, add_date) VALUES (?, ?, NOW())',
    [item_id, qty]
  );
  const comItemId = result.insertId;

  // Deduct parts from stock
  for (const [partId, usedPerUnit] of Object.entries(parts)) {
    const usedQty = usedPerUnit * qty;
    await dbPool.execute(
      'INSERT INTO stock_out (parts_id, stock, used_date, com_item_id) VALUES (?, ?, NOW(), ?)',
      [partId, usedQty, comItemId]
    );
    // Recalc
    const [added] = await dbPool.execute('SELECT SUM(stock) as t FROM stock_in WHERE parts_id=?', [partId]);
    const [used]  = await dbPool.execute('SELECT SUM(stock) as t FROM stock_out WHERE parts_id=?', [partId]);
    const total = (added[0].t || 0) - (used[0].t || 0);
    await dbPool.execute('UPDATE total_stock SET stock=? WHERE id=?', [total, partId]);
  }

  // Update pump qty
  const [compRows] = await dbPool.execute('SELECT SUM(qty) as t FROM complete_items WHERE item_id=?', [item_id]);
  const [saleRows] = await dbPool.execute('SELECT SUM(qty) as t FROM sale_items WHERE item_id=?', [item_id]);
  const pumpQty = (compRows[0].t || 0) - (saleRows[0].t || 0);
  await dbPool.execute(
    'INSERT INTO total_items (item_id, qty) VALUES (?, ?) ON DUPLICATE KEY UPDATE qty=?',
    [item_id, pumpQty, pumpQty]
  );

  return { status: 'ok' };
});

// ─── Complete Items: Delete ───────────────────────────────────────────
ipcMain.handle('complete-item-delete', async (event, id) => {
  if (!dbPool) throw new Error('Database not connected');
  await dbPool.execute('DELETE FROM complete_items WHERE id=?', [id]);
  return { status: 'ok' };
});

// ─── Auth: Login ──────────────────────────────────────────────────────
ipcMain.handle('login', async (event, username, password) => {
  if (!dbPool) throw new Error('Database not connected');
  const [rows] = await dbPool.execute('SELECT * FROM auth WHERE username=? AND password=MD5(?)', [username, password]);
  if (rows.length > 0) {
    return { status: 'ok', user: { username: rows[0].username } };
  }
  return { status: 'error', message: 'Invalid credentials' };
});

// ─── PDF Generation ───────────────────────────────────────────────────
ipcMain.handle('generate-pdf', async (event, htmlContent) => {
  const printWindow = new BrowserWindow({
    show: false,
    webPreferences: { nodeIntegration: false, contextIsolation: true }
  });

  try {
    await printWindow.loadURL(`data:text/html;charset=utf-8,${encodeURIComponent(htmlContent)}`);
    const { filePath } = await dialog.showSaveDialog({
      title: 'Save Invoice PDF',
      defaultPath: `Invoice_${Date.now()}.pdf`,
      filters: [{ name: 'PDFs', extensions: ['pdf'] }]
    });

    if (filePath) {
      const pdfData = await printWindow.webContents.printToPDF({
        marginsType: 0,
        pageSize: 'A4',
        printBackground: true,
      });
      fs.writeFileSync(filePath, pdfData);
      return { status: 'ok', filePath };
    }
    return { status: 'cancelled' };
  } catch (err) {
    console.error('PDF generation error:', err);
    throw err;
  } finally {
    if (!printWindow.isDestroyed()) printWindow.close();
  }
});

// ─── Settings: Save ───────────────────────────────────────────────────
ipcMain.handle('settings-save', async (event, key, value) => {
  if (!dbPool) throw new Error('Database not connected');
  const [existing] = await dbPool.execute('SELECT * FROM options WHERE parameter=?', [key]);
  if (existing.length > 0) {
    await dbPool.execute('UPDATE options SET value=? WHERE id=?', [value, existing[0].id]);
  } else {
    await dbPool.execute('INSERT INTO options (parameter, value) VALUES (?, ?)', [key, value]);
  }
  return { status: 'ok' };
});

// ─── Helper: PHP unserialize (basic) ──────────────────────────────────
function unserializePHP(str) {
  if (!str || typeof str !== 'string') return {};
  try {
    // Very basic PHP serialized array parser for a:{...} format
    const obj = {};
    const regex = /(?:i|s):(\d+)(?::"([^"]*)")?;(?:i|s|d):(\d+(?:\.\d+)?)(?::"([^"]*)")?;/g;
    let match;
    while ((match = regex.exec(str)) !== null) {
      const key = match[2] || match[1];
      const val = match[4] || match[3];
      obj[key] = val;
    }
    return obj;
  } catch { return {}; }
}
