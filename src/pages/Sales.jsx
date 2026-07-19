import React, { useState, useEffect } from 'react';
import { db } from '../services/db';

export default function Sales() {
  const [sales, setSales] = useState([]);
  const [filterItem, setFilterItem] = useState('');
  const [filterMonth, setFilterMonth] = useState('');
  const [filterYear, setFilterYear] = useState('');
  const [items, setItems] = useState([]);
  const [search, setSearch] = useState('');
  
  // Modal state
  const [selectedInvoice, setSelectedInvoice] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const months = Array.from({length: 12}, (_, i) => String(i + 1).padStart(2, '0'));
  const currentYear = new Date().getFullYear();
  const years = Array.from({length: currentYear - 2020}, (_, i) => currentYear - i);

  useEffect(() => { loadData(); }, []);

  const loadData = async () => {
    try {
      const itemRows = await db.query('SELECT * FROM items', []);
      setItems(itemRows);
      await fetchSales();
    } catch (err) { console.error(err); }
  };

  const fetchSales = async () => {
    try {
      let query = 'SELECT p.*, c.name FROM parties p LEFT JOIN clients c ON c.id = p.party_name WHERE 1';
      const params = [];
      if (filterItem) { query += ' AND p.items LIKE ?'; params.push('%' + filterItem + '%'); }
      if (filterMonth) { query += ' AND MONTH(p.invoice_date)=?'; params.push(filterMonth); }
      if (filterYear) { query += ' AND YEAR(p.invoice_date)=?'; params.push(filterYear); }
      query += ' ORDER BY p.id DESC';
      const rows = await db.query(query, params);
      setSales(rows);
    } catch (err) { console.error(err); }
  };

  const openInvoice = (sale) => {
    setSelectedInvoice(sale);
    setIsModalOpen(true);
  };

  const filteredSales = sales.filter(s => {
    const hay = `${s.invoice_number} ${s.name || ''} ${s.total}`.toLowerCase();
    return hay.includes(search.toLowerCase());
  });

  const getInvoiceItems = (itemsString) => {
    if (!itemsString) return [];
    try {
      return typeof itemsString === 'string' ? JSON.parse(itemsString) : itemsString;
    } catch (e) {
      console.error("Error parsing items", e);
      return [];
    }
  };

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '2rem', flexWrap: 'wrap', gap: '1rem' }}>
        <div><p style={{ color: 'var(--text-muted)' }}>Filter and view invoice details by item, month, and year.</p></div>
        <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center', background: 'var(--bg-card)', padding: '0.75rem 1rem', borderRadius: '12px', border: '1px solid var(--border)', flexWrap: 'wrap' }}>
          <select value={filterItem} onChange={e => setFilterItem(e.target.value)} style={{ padding: '0.5rem', borderRadius: '8px', background: 'rgba(0,0,0,0.3)', color: 'white', border: '1px solid var(--border)' }}>
            <option value="">All Items</option>
            {items.map(i => <option key={i.id} value={i.name}>{i.name}</option>)}
          </select>
          <select value={filterMonth} onChange={e => setFilterMonth(e.target.value)} style={{ padding: '0.5rem', borderRadius: '8px', background: 'rgba(0,0,0,0.3)', color: 'white', border: '1px solid var(--border)' }}>
            <option value="">Month</option>
            {months.map(m => <option key={m} value={m}>{m}</option>)}
          </select>
          <select value={filterYear} onChange={e => setFilterYear(e.target.value)} style={{ padding: '0.5rem', borderRadius: '8px', background: 'rgba(0,0,0,0.3)', color: 'white', border: '1px solid var(--border)' }}>
            <option value="">Year</option>
            {years.map(y => <option key={y} value={y}>{y}</option>)}
          </select>
          <button className="btn btn-primary" onClick={fetchSales} style={{ padding: '0.5rem 1rem' }}>Search</button>
        </div>
      </div>
      
      <div style={{ marginBottom: '1rem' }}>
        <input type="text" placeholder="Search invoices..." value={search} onChange={e => setSearch(e.target.value)}
          style={{ padding: '0.75rem', borderRadius: '8px', background: 'rgba(0,0,0,0.3)', color: 'white', border: '1px solid var(--border)', width: '300px' }} />
      </div>
      
      <div className="data-table-wrapper" style={{ marginTop: 0 }}>
        <table className="data-table">
          <thead><tr><th>Invoice #</th><th>Party Name</th><th>Invoice Date</th><th>Total</th><th style={{ textAlign: 'right' }}>Action</th></tr></thead>
          <tbody>
            {filteredSales.map((sale, idx) => (
              <tr key={sale.id || idx}>
                <td style={{ fontWeight: 'bold', color: 'var(--primary)' }}>{sale.invoice_number}</td>
                <td style={{ fontWeight: 600 }}>{sale.name}</td>
                <td style={{ color: 'var(--text-muted)' }}>{sale.invoice_date ? new Date(sale.invoice_date).toLocaleDateString('en-GB') : ''}</td>
                <td><span style={{ background: 'rgba(56,189,248,0.1)', padding: '4px 10px', borderRadius: '6px', fontWeight: 'bold' }}>Rs. {Number(sale.total).toLocaleString('en-IN', { minimumFractionDigits: 2 })}</span></td>
                <td style={{ textAlign: 'right' }}>
                  <button onClick={() => openInvoice(sale)} className="btn btn-primary" style={{ padding: '0.35rem 0.75rem', fontSize: '0.85rem' }}>View</button>
                </td>
              </tr>
            ))}
            {filteredSales.length === 0 && (<tr><td colSpan="5" style={{ textAlign: 'center', color: 'var(--text-muted)', padding: '2rem' }}>No sales records found.</td></tr>)}
          </tbody>
        </table>
      </div>

      {isModalOpen && selectedInvoice && (
        <div style={{ position: 'fixed', top: 0, left: 0, width: '100%', height: '100%', backgroundColor: 'rgba(0,0,0,0.7)', zIndex: 1000, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <div style={{ background: 'var(--bg-dark)', border: '1px solid var(--border)', borderRadius: '16px', width: '800px', maxWidth: '90%', maxHeight: '90vh', display: 'flex', flexDirection: 'column' }}>
            <div style={{ padding: '1.5rem', borderBottom: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <h2 style={{ margin: 0 }}>Invoice Preview</h2>
              <button onClick={() => setIsModalOpen(false)} style={{ background: 'transparent', color: 'var(--text-muted)', border: 'none', fontSize: '1.5rem', cursor: 'pointer' }}>&times;</button>
            </div>
            
            <div style={{ padding: '2rem', overflowY: 'auto' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '2rem', paddingBottom: '1rem', borderBottom: '1px solid var(--border)' }}>
                <div>
                  <p style={{ color: 'var(--text-muted)', margin: 0, fontSize: '0.85rem', textTransform: 'uppercase' }}>Party Name</p>
                  <p style={{ fontSize: '1.25rem', fontWeight: 'bold', margin: '4px 0 0' }}>{selectedInvoice.name}</p>
                </div>
                <div style={{ textAlign: 'center' }}>
                  <p style={{ color: 'var(--text-muted)', margin: 0, fontSize: '0.85rem', textTransform: 'uppercase' }}>Invoice Number</p>
                  <p style={{ fontSize: '1.5rem', fontWeight: 'bold', color: 'var(--primary)', margin: '4px 0 0' }}>{selectedInvoice.invoice_number}</p>
                </div>
                <div style={{ textAlign: 'right' }}>
                  <p style={{ color: 'var(--text-muted)', margin: 0, fontSize: '0.85rem', textTransform: 'uppercase' }}>Date</p>
                  <p style={{ fontSize: '1.1rem', margin: '4px 0 0' }}>{selectedInvoice.invoice_date ? new Date(selectedInvoice.invoice_date).toLocaleDateString('en-GB') : ''}</p>
                </div>
              </div>

              <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                <thead>
                  <tr style={{ background: 'rgba(255,255,255,0.05)' }}>
                    <th style={{ padding: '12px', textAlign: 'left', borderBottom: '1px solid var(--border)' }}>#</th>
                    <th style={{ padding: '12px', textAlign: 'left', borderBottom: '1px solid var(--border)' }}>Item Name</th>
                    <th style={{ padding: '12px', textAlign: 'right', borderBottom: '1px solid var(--border)' }}>Rate (Rs.)</th>
                    <th style={{ padding: '12px', textAlign: 'center', borderBottom: '1px solid var(--border)' }}>Qty</th>
                    <th style={{ padding: '12px', textAlign: 'right', borderBottom: '1px solid var(--border)' }}>Amount (Rs.)</th>
                  </tr>
                </thead>
                <tbody>
                  {getInvoiceItems(selectedInvoice.items).map((item, idx) => (
                    <tr key={idx}>
                      <td style={{ padding: '12px', borderBottom: '1px solid var(--border-light)', color: 'var(--text-muted)' }}>{idx + 1}</td>
                      <td style={{ padding: '12px', borderBottom: '1px solid var(--border-light)', fontWeight: 600 }}>{item.name}</td>
                      <td style={{ padding: '12px', borderBottom: '1px solid var(--border-light)', textAlign: 'right' }}>{Number(item.rate).toLocaleString('en-IN', { minimumFractionDigits: 2 })}</td>
                      <td style={{ padding: '12px', borderBottom: '1px solid var(--border-light)', textAlign: 'center' }}>{item.qty}</td>
                      <td style={{ padding: '12px', borderBottom: '1px solid var(--border-light)', textAlign: 'right', fontWeight: 'bold' }}>{(item.qty * item.rate).toLocaleString('en-IN', { minimumFractionDigits: 2 })}</td>
                    </tr>
                  ))}
                </tbody>
              </table>

              <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '1.5rem' }}>
                <div style={{ background: 'rgba(56, 189, 248, 0.1)', padding: '1rem 2rem', borderRadius: '12px', display: 'flex', gap: '2rem', alignItems: 'center' }}>
                  <span style={{ fontSize: '1.2rem', fontWeight: 'bold' }}>Total</span>
                  <span style={{ fontSize: '1.5rem', fontWeight: '900', color: 'var(--primary)' }}>
                    Rs. {Number(selectedInvoice.total).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                  </span>
                </div>
              </div>
            </div>
            
            <div style={{ padding: '1.5rem', borderTop: '1px solid var(--border)', display: 'flex', justifyContent: 'flex-end' }}>
              <button onClick={() => setIsModalOpen(false)} className="btn btn-primary" style={{ padding: '0.75rem 2rem' }}>Close</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
