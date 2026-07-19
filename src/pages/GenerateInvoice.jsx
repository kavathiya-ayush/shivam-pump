import React, { useState, useEffect } from 'react';
import { db } from '../services/db';

export default function GenerateInvoice() {
  const [clients, setClients] = useState([]);
  const [items, setItems] = useState([]);
  const [selectedClient, setSelectedClient] = useState('');
  const [invoiceDate, setInvoiceDate] = useState(new Date().toLocaleDateString('en-GB'));
  const [invoiceItems, setInvoiceItems] = useState([]);
  const [margins, setMargins] = useState({});
  const [error, setError] = useState('');

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const clientRows = await db.query('SELECT * FROM clients ORDER BY name', []);
      setClients(clientRows);
      const itemRows = await db.query('SELECT * FROM items', []);
      setItems(itemRows);
    } catch (err) { console.error(err); }
  };

  const handleClientChange = async (clientId) => {
    setSelectedClient(clientId);
    if (!clientId) { setMargins({}); return; }
    try {
      const clientData = await db.clientGet(clientId);
      if (clientData && clientData.margins) {
        const m = {};
        Object.entries(clientData.margins).forEach(([k, v]) => { m[k] = parseFloat(v) || 0; });
        setMargins(m);
      } else {
        setMargins({});
      }
      // Recalculate existing rows with new margins
      setInvoiceItems(prev => prev.map(item => {
        const selectedPart = items.find(i => i.id.toString() === item.itemId);
        const baseRate = selectedPart ? parseFloat(selectedPart.rate) : 0;
        const margin = (clientData?.margins?.[item.itemId]) ? parseFloat(clientData.margins[item.itemId]) : 0;
        const newRate = baseRate + margin;
        return { ...item, rate: newRate, amount: newRate * item.qty };
      }));
    } catch (err) { console.error(err); }
  };

  const addItemRow = () => {
    if (!selectedClient) { setError('Please select a client first!'); setTimeout(() => setError(''), 3000); return; }
    setInvoiceItems([...invoiceItems, { itemId: '', rate: 0, qty: 1, amount: 0 }]);
  };

  const removeItemRow = (index) => {
    setInvoiceItems(invoiceItems.filter((_, i) => i !== index));
  };

  const handleItemChange = (index, field, value) => {
    const newItems = [...invoiceItems];
    const item = newItems[index];
    if (field === 'itemId') {
      item.itemId = value;
      const selectedPart = items.find(i => i.id.toString() === value);
      const baseRate = selectedPart ? parseFloat(selectedPart.rate) : 0;
      const margin = margins[value] || 0;
      item.rate = baseRate + margin;
    } else if (field === 'qty') {
      item.qty = Math.max(1, Number(value));
    }
    item.amount = item.rate * item.qty;
    newItems[index] = item;
    setInvoiceItems(newItems);
  };

  const totalQty = invoiceItems.reduce((acc, curr) => acc + curr.qty, 0);
  const grandTotal = invoiceItems.reduce((acc, curr) => acc + curr.amount, 0);

  const handleGeneratePDF = async () => {
    if (!selectedClient) { setError('Please select a client.'); return; }
    if (invoiceItems.length === 0) { setError('Add at least 1 item.'); return; }
    const hasEmpty = invoiceItems.some(i => !i.itemId);
    if (hasEmpty) { setError('Please select an item for all rows.'); return; }

    try {
      // Get next invoice number
      let invoiceNumber = 0;
      const lastInv = await db.query('SELECT invoice_number FROM parties ORDER BY id DESC LIMIT 1', []);
      if (lastInv.length > 0 && lastInv[0].invoice_number) {
        invoiceNumber = parseInt(lastInv[0].invoice_number) + 1;
      } else {
        const startNo = await db.query("SELECT value FROM options WHERE parameter='start_inv_no'", []);
        invoiceNumber = startNo.length > 0 ? parseInt(startNo[0].value) || 0 : 0;
      }

      // Insert sale_items and build items array
      const itemsData = [];
      for (const item of invoiceItems) {
        const selectedPart = items.find(i => i.id.toString() === item.itemId);
        await db.query(
          'INSERT INTO sale_items (item_id, client_id, inv_id, qty, sale_date) VALUES (?, ?, ?, ?, NOW())',
          [item.itemId, selectedClient, invoiceNumber, item.qty]
        );
        itemsData.push({ name: selectedPart?.name || '', rate: item.rate, qty: item.qty });
      }

      // Insert into parties
      await db.query(
        'INSERT INTO parties (party_name, invoice_number, items, total) VALUES (?, ?, ?, ?)',
        [selectedClient, invoiceNumber, JSON.stringify(itemsData), grandTotal]
      );

      // Reset form
      setInvoiceItems([]);
      setSelectedClient('');
      setError('');
      alert(`Invoice #${invoiceNumber} generated successfully! Saving PDF...`);

      // Generate PDF HTML
      const clientName = clients.find(c => c.id.toString() === selectedClient)?.name || '';
      const htmlContent = `
        <!DOCTYPE html>
        <html>
        <head>
          <style>
            body { font-family: Arial, sans-serif; color: #000; padding: 20px; }
            .header { text-align: center; margin-bottom: 30px; }
            .header h1 { margin: 0; font-size: 28px; text-decoration: underline; color: #333; }
            .header p { margin: 5px 0; font-size: 14px; }
            .invoice-title { font-size: 24px; font-weight: bold; margin-bottom: 20px; text-transform: uppercase; }
            .info-table { width: 100%; margin-bottom: 30px; }
            .info-table td { vertical-align: top; }
            .items-table { width: 100%; border-collapse: collapse; margin-bottom: 30px; }
            .items-table th, .items-table td { border: 1px solid #ddd; padding: 10px; text-align: left; }
            .items-table th { background-color: #f8f9fa; font-weight: bold; }
            .items-table .right { text-align: right; }
            .items-table .center { text-align: center; }
            .total-row td { font-weight: bold; background-color: #f8f9fa; }
          </style>
        </head>
        <body>
          <div class="header">
            <h1>SHIVAM MANUFACTURE</h1>
            <p>Samrat Industries Area 22/30 Corner, B/h S.T. Workshop, Rajkot. (GUJ). INDIA.</p>
            <p>Mobile: 75671 98500, 99094 80230</p>
          </div>
          
          <div class="invoice-title">INVOICE</div>
          
          <table class="info-table">
            <tr>
              <td style="width: 60%">
                <strong>Attention:</strong> ${clientName}
              </td>
              <td style="width: 40%">
                <table style="width: 100%">
                  <tr><td style="text-align: right; padding-right: 15px;"><strong>Invoice Number:</strong></td><td>${invoiceNumber}</td></tr>
                  <tr><td style="text-align: right; padding-right: 15px;"><strong>Date:</strong></td><td>${invoiceDate}</td></tr>
                </table>
              </td>
            </tr>
          </table>

          <table class="items-table">
            <thead>
              <tr>
                <th style="width: 5%">#</th>
                <th style="width: 45%">Description</th>
                <th class="right" style="width: 15%">Rate (Rs.)</th>
                <th class="center" style="width: 15%">Qty</th>
                <th class="right" style="width: 20%">Amount (Rs.)</th>
              </tr>
            </thead>
            <tbody>
              ${itemsData.map((item, index) => `
                <tr>
                  <td>${index + 1}</td>
                  <td>${item.name}</td>
                  <td class="right">${Number(item.rate).toFixed(2)}</td>
                  <td class="center">${item.qty}</td>
                  <td class="right">${(item.qty * item.rate).toFixed(2)}</td>
                </tr>
              `).join('')}
              <tr class="total-row">
                <td colspan="4" class="right">Total</td>
                <td class="right">${Number(grandTotal).toFixed(2)}</td>
              </tr>
            </tbody>
          </table>
        </body>
        </html>
      `;

      await db.generatePdf(htmlContent);

    } catch (err) {
      console.error(err);
      setError('Error generating invoice: ' + err.message);
    }
  };

  const numberWithCommas = (x) => {
    const parts = x.toString().split('.');
    parts[0] = parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, ',');
    return parts.join('.');
  };

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '2rem' }}>
        <div>
          <p style={{ color: 'var(--text-muted)' }}>Build a new invoice by selecting a client and adding parts.</p>
        </div>
        <div style={{ display: 'flex', gap: '1rem' }}>
          <button className="btn btn-primary" onClick={addItemRow}>+ Add Item Row</button>
          <button className="btn" style={{ background: '#ef4444', color: 'white' }} onClick={handleGeneratePDF}>Generate PDF</button>
        </div>
      </div>

      {error && (
        <div style={{ padding: '0.75rem 1rem', background: 'rgba(239, 68, 68, 0.15)', color: '#fca5a5', borderRadius: '8px', marginBottom: '1rem' }}>{error}</div>
      )}

      <div className="stat-card" style={{ padding: '1.5rem' }}>
        <div style={{ display: 'flex', gap: '1rem', marginBottom: '2rem' }}>
          <div style={{ flex: 1 }}>
            <label style={{ display: 'block', marginBottom: '0.5rem', color: 'var(--text-muted)' }}>Select Client</label>
            <select
              style={{ width: '100%', padding: '0.75rem', borderRadius: '8px', background: 'rgba(0,0,0,0.3)', color: 'white', border: '1px solid var(--border)' }}
              value={selectedClient}
              onChange={(e) => handleClientChange(e.target.value)}
            >
              <option value="">-- Select Client --</option>
              {clients.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
          </div>
          <div style={{ flex: 1 }}>
            <label style={{ display: 'block', marginBottom: '0.5rem', color: 'var(--text-muted)' }}>Invoice Date</label>
            <input type="text" value={invoiceDate} onChange={(e) => setInvoiceDate(e.target.value)}
              style={{ width: '100%', padding: '0.75rem', borderRadius: '8px', background: 'rgba(0,0,0,0.3)', color: 'white', border: '1px solid var(--border)' }} />
          </div>
        </div>

        <div className="data-table-wrapper" style={{ marginTop: 0 }}>
          <table className="data-table">
            <thead>
              <tr><th>#</th><th>Item Description</th><th>Rate (Rs.)</th><th>Quantity</th><th>Amount (Rs.)</th><th>Action</th></tr>
            </thead>
            <tbody>
              {invoiceItems.map((item, idx) => (
                <tr key={idx}>
                  <td>{idx + 1}</td>
                  <td>
                    <select style={{ width: '100%', padding: '0.5rem', borderRadius: '6px', background: 'rgba(0,0,0,0.3)', color: 'white', border: '1px solid var(--border)' }}
                      value={item.itemId} onChange={(e) => handleItemChange(idx, 'itemId', e.target.value)}>
                      <option value="">-- Select an Item --</option>
                      {items.map(i => <option key={i.id} value={i.id}>{i.name}</option>)}
                    </select>
                  </td>
                  <td>{numberWithCommas(item.rate.toFixed(2))}</td>
                  <td>
                    <input type="number" min="1" value={item.qty} onChange={(e) => handleItemChange(idx, 'qty', e.target.value)}
                      style={{ width: '80px', padding: '0.5rem', borderRadius: '6px', background: 'rgba(0,0,0,0.3)', color: 'white', border: '1px solid var(--border)' }} />
                  </td>
                  <td style={{ color: 'var(--accent)', fontWeight: 'bold' }}>{numberWithCommas(item.amount.toFixed(2))}</td>
                  <td>
                    <button onClick={() => removeItemRow(idx)}
                      style={{ background: 'rgba(239, 68, 68, 0.2)', color: '#ef4444', border: 'none', padding: '0.5rem', borderRadius: '6px', cursor: 'pointer' }}>Delete</button>
                  </td>
                </tr>
              ))}
              {invoiceItems.length === 0 && (
                <tr><td colSpan="6" style={{ textAlign: 'center', color: 'var(--text-muted)', padding: '2rem' }}>No items added yet. Click "Add Item Row" to begin.</td></tr>
              )}
            </tbody>
          </table>
        </div>

        <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '2rem', padding: '1rem', background: 'rgba(56, 189, 248, 0.05)', borderRadius: '12px', border: '1px solid var(--border)' }}>
          <div style={{ width: '300px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', padding: '0.5rem 0', borderBottom: '1px solid var(--border)' }}>
              <span>Total Quantity:</span><span>{totalQty}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', padding: '1rem 0 0.5rem', fontSize: '1.25rem', fontWeight: 'bold', color: 'var(--primary)' }}>
              <span>Grand Total:</span><span>Rs. {numberWithCommas(grandTotal.toFixed(2))}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
