import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { db } from '../services/db';

export default function Inventory() {
  const [stocks, setStocks] = useState([]);
  const [categories, setCategories] = useState([]);
  const [filterCategory, setFilterCategory] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);

  const [partsName, setPartsName] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [partsQty, setPartsQty] = useState('');
  const [alertLimit, setAlertLimit] = useState('');

  const [editingNameId, setEditingNameId] = useState(null);
  const [editNameValue, setEditNameValue] = useState('');
  const [editingLimitId, setEditingLimitId] = useState(null);
  const [editLimitValue, setEditLimitValue] = useState('');
  const [addQtyValues, setAddQtyValues] = useState({});

  useEffect(() => { loadData(); }, []);

  const loadData = async () => {
    const catRows = await db.query('SELECT * FROM stock_category', []);
    setCategories(catRows);
    await fetchStocks();
  };

  const fetchStocks = async () => {
    let query = 'SELECT * FROM total_stock WHERE 1';
    const params = [];
    if (filterCategory) { query += ' AND cat_id=?'; params.push(filterCategory); }
    const rows = await db.query(query, params);
    setStocks(rows);
  };

  const handleAddPart = async (e) => {
    e.preventDefault();
    try {
      const result = await db.stockAddPart({
        parts_name: partsName,
        cat_id: categoryId,
        stock: Number(partsQty),
        alert_limit: Number(alertLimit),
      });
      setIsModalOpen(false);
      setPartsName(''); setCategoryId(''); setPartsQty(''); setAlertLimit('');
      await fetchStocks();
    } catch (err) { console.error(err); alert('Error adding part: ' + err.message); }
  };

  const saveEditName = async (id) => {
    await db.stockEditName(id, editNameValue);
    setStocks(stocks.map(s => s.id === id ? { ...s, parts_name: editNameValue } : s));
    setEditingNameId(null);
  };

  const saveEditLimit = async (id) => {
    await db.stockEditLimit(id, Number(editLimitValue));
    setStocks(stocks.map(s => s.id === id ? { ...s, alert_limit: Number(editLimitValue) } : s));
    setEditingLimitId(null);
  };

  const addStock = async (id) => {
    const qty = Number(addQtyValues[id] || 0);
    if (qty <= 0) return;
    const result = await db.stockAddQty(id, qty);
    if (result.status === 'ok') {
      setStocks(stocks.map(s => s.id === id ? { ...s, stock: result.totalQty } : s));
      setAddQtyValues({ ...addQtyValues, [id]: '' });
    }
  };

  const deletePart = async (id) => {
    if (!window.confirm('Are you sure you want to delete this part?')) return;
    await db.stockDelete(id);
    loadData();
  };
  const miniBtn = (color) => ({ background: `rgba(${color}, 0.2)`, color: `rgb(${color})`, border: 'none', padding: '0.35rem 0.5rem', borderRadius: '6px', cursor: 'pointer', fontSize: '0.85rem' });

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '2rem', flexWrap: 'wrap', gap: '1rem' }}>
        <div><p style={{ color: 'var(--text-muted)' }}>Track, update, and manage inventory limits and parts.</p></div>
        <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center', background: 'var(--bg-card)', padding: '0.75rem 1rem', borderRadius: '12px', border: '1px solid var(--border)' }}>
          <select value={filterCategory} onChange={e => setFilterCategory(e.target.value)} className="form-input" style={{ minWidth: '150px', padding: '0.5rem' }}>
            <option value="">All Categories</option>
            {categories.map(c => <option key={c.id} value={c.id}>{c.cat_name}</option>)}
          </select>
          <button className="btn btn-primary" onClick={fetchStocks} style={{ padding: '0.5rem 1rem' }}>Search</button>
          <button className="btn btn-primary" onClick={() => setIsModalOpen(true)}>+ Add Part</button>
        </div>
      </div>

      <div className="data-table-wrapper" style={{ marginTop: 0 }}>
        <table className="data-table">
          <thead><tr>
            <th style={{ width: '50px' }}>#</th>
            <th style={{ minWidth: '200px' }}>Parts Name</th>
            <th style={{ minWidth: '130px' }}>Alert Limit</th>
            <th style={{ width: '80px' }}>Qty</th>
            <th style={{ minWidth: '160px' }}>Add Qty</th>
            <th style={{ textAlign: 'right', minWidth: '100px' }}>Action</th>
          </tr></thead>
          <tbody>
            {stocks.map((part, idx) => (
              <tr key={part.id}>
                <td style={{ color: 'var(--text-muted)' }}>{idx + 1}</td>
                <td>
                  {editingNameId === part.id ? (
                    <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                      <input type="text" value={editNameValue} onChange={e => setEditNameValue(e.target.value)} className="form-input" style={{ width: '150px', padding: '0.5rem' }} />
                      <button style={miniBtn('16, 185, 129')} onClick={() => saveEditName(part.id)}>✓</button>
                      <button style={miniBtn('239, 68, 68')} onClick={() => setEditingNameId(null)}>✕</button>
                    </div>
                  ) : (
                    <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                      <span style={{ fontWeight: 600 }}>{part.parts_name}</span>
                      <button style={{ ...miniBtn('148, 163, 184'), fontSize: '0.75rem' }} onClick={() => { setEditingNameId(part.id); setEditNameValue(part.parts_name); }}>✎</button>
                    </div>
                  )}
                </td>
                <td>
                  {editingLimitId === part.id ? (
                    <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                      <input type="number" value={editLimitValue} onChange={e => setEditLimitValue(e.target.value)} className="form-input" style={{ width: '80px', padding: '0.5rem' }} />
                      <button style={miniBtn('16, 185, 129')} onClick={() => saveEditLimit(part.id)}>✓</button>
                      <button style={miniBtn('239, 68, 68')} onClick={() => setEditingLimitId(null)}>✕</button>
                    </div>
                  ) : (
                    <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                      <span style={{ color: 'var(--text-muted)' }}>{part.alert_limit}</span>
                      <button style={{ ...miniBtn('148, 163, 184'), fontSize: '0.75rem' }} onClick={() => { setEditingLimitId(part.id); setEditLimitValue(part.alert_limit); }}>✎</button>
                    </div>
                  )}
                </td>
                <td>
                  <span style={{ background: 'rgba(56,189,248,0.1)', padding: '4px 12px', borderRadius: '8px', fontWeight: 'bold', color: Number(part.stock) <= Number(part.alert_limit) ? '#ef4444' : 'var(--primary)' }}>
                    {part.stock}
                  </span>
                </td>
                <td>
                  <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                    <input type="number" placeholder="Qty" value={addQtyValues[part.id] || ''} onChange={e => setAddQtyValues({ ...addQtyValues, [part.id]: e.target.value })} className="form-input" style={{ width: '70px', padding: '0.5rem' }} />
                    <button className="btn btn-primary" style={{ padding: '0.35rem 0.75rem', fontSize: '0.85rem' }} onClick={() => addStock(part.id)}>+ Add</button>
                  </div>
                </td>
                <td style={{ textAlign: 'right' }}>
                  <button onClick={() => deletePart(part.id)} style={{ background: 'rgba(239, 68, 68, 0.2)', color: '#ef4444', border: 'none', padding: '0.5rem', borderRadius: '6px', cursor: 'pointer' }}>Delete</button>
                </td>
              </tr>
            ))}
            {stocks.length === 0 && (<tr><td colSpan="6" style={{ textAlign: 'center', color: 'var(--text-muted)', padding: '2rem' }}>No parts found in inventory.</td></tr>)}
          </tbody>
        </table>
      </div>

      {isModalOpen && createPortal(
        <div className="modal-backdrop">
          <div className="modal-content" style={{ width: '600px', maxWidth: '90%', display: 'flex', flexDirection: 'column' }}>
            <div style={{ padding: '1.5rem', borderBottom: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <h2 style={{ margin: 0 }}>Add New Part</h2>
              <button onClick={() => setIsModalOpen(false)} style={{ background: 'transparent', color: 'var(--text-muted)', border: 'none', fontSize: '1.5rem', cursor: 'pointer' }}>&times;</button>
            </div>
            <form onSubmit={handleAddPart} style={{ padding: '1.5rem' }}>
              <div style={{ marginBottom: '1rem' }}>
                <label style={{ display: 'block', marginBottom: '0.5rem', color: 'var(--text-muted)' }}>Parts Name</label>
                <input type="text" required value={partsName} onChange={e => setPartsName(e.target.value)} className="form-input" />
              </div>
              <div style={{ marginBottom: '1rem' }}>
                <label style={{ display: 'block', marginBottom: '0.5rem', color: 'var(--text-muted)' }}>Category</label>
                <select required value={categoryId} onChange={e => setCategoryId(e.target.value)} className="form-input">
                  <option value="">-- Select Category --</option>
                  {categories.map(c => <option key={c.id} value={c.id}>{c.cat_name}</option>)}
                </select>
              </div>
              <div style={{ display: 'flex', gap: '1rem' }}>
                <div style={{ flex: 1 }}>
                  <label style={{ display: 'block', marginBottom: '0.5rem', color: 'var(--text-muted)' }}>Initial Qty</label>
                  <input type="number" required value={partsQty} onChange={e => setPartsQty(e.target.value)} className="form-input" />
                </div>
                <div style={{ flex: 1 }}>
                  <label style={{ display: 'block', marginBottom: '0.5rem', color: 'var(--text-muted)' }}>Alert Limit</label>
                  <input type="number" required value={alertLimit} onChange={e => setAlertLimit(e.target.value)} className="form-input" />
                </div>
              </div>
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '1rem', marginTop: '2rem' }}>
                <button type="button" onClick={() => setIsModalOpen(false)} style={{ background: 'transparent', color: 'var(--text-main)', border: 'none', padding: '0.75rem 1.5rem', cursor: 'pointer' }}>Cancel</button>
                <button type="submit" className="btn btn-primary">Save Part</button>
              </div>
            </form>
          </div>
        </div>,
        document.body
      )}
    </div>
  );
}
