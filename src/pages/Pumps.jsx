import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { db } from '../services/db';

export default function Pumps() {
  const [pumps, setPumps] = useState([]);
  const [stockParts, setStockParts] = useState([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingPump, setEditingPump] = useState(null);

  // Form state
  const [itemName, setItemName] = useState('');
  const [itemType, setItemType] = useState('p');
  const [itemCost, setItemCost] = useState('');
  const [selectedParts, setSelectedParts] = useState({});

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    await fetchPumps();
    await fetchStockParts();
  };

  const fetchPumps = async () => {
    try {
      const rows = await db.query('SELECT * FROM items ORDER BY id DESC', []);
      setPumps(rows);
    } catch (err) { console.error(err); }
  };

  const fetchStockParts = async () => {
    try {
      const rows = await db.query('SELECT * FROM total_stock ORDER BY parts_name ASC', []);
      setStockParts(rows);
    } catch (err) { console.error(err); }
  };

  const openAddModal = () => {
    setEditingPump(null);
    setItemName(''); setItemType('p'); setItemCost(''); setSelectedParts({});
    setIsModalOpen(true);
  };

  const openEditModal = (pump) => {
    setEditingPump(pump);
    setItemName(pump.name);
    setItemType(pump.type);
    setItemCost(pump.rate);
    
    let partsObj = {};
    if (pump.parts) {
      try {
        partsObj = typeof pump.parts === 'string' ? JSON.parse(pump.parts) : pump.parts;
      } catch (e) {
        console.error("Error parsing parts", e);
      }
    }
    setSelectedParts(partsObj);
    setIsModalOpen(true);
  };

  const handlePartToggle = (partId) => {
    const newParts = { ...selectedParts };
    if (newParts[partId] !== undefined) {
      delete newParts[partId];
    } else {
      newParts[partId] = 1;
    }
    setSelectedParts(newParts);
  };

  const handlePartQtyChange = (partId, qty) => {
    setSelectedParts({ ...selectedParts, [partId]: Number(qty) });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await db.pumpSave({
        id: editingPump ? editingPump.id : 0,
        name: itemName,
        type: itemType,
        rate: Number(itemCost),
        parts: selectedParts
      });
      setIsModalOpen(false);
      await fetchPumps();
    } catch (err) {
      console.error(err);
      alert('Error saving item: ' + err.message);
    }
  };

  const deletePump = async (id) => {
    if (!window.confirm('Are you sure you want to delete this item?')) return;
    await db.pumpDelete(id);
    loadData();
  };

  const inputStyle = { padding: '0.75rem', borderRadius: '8px', background: 'rgba(0,0,0,0.3)', color: 'white', border: '1px solid var(--border)', width: '100%' };

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '2rem' }}>
        <div>
          <p style={{ color: 'var(--text-muted)' }}>Manage pumps, motors, and their associated parts.</p>
        </div>
        <button className="btn btn-primary" onClick={openAddModal}>+ Add Pump/Motor</button>
      </div>

      <div className="data-table-wrapper" style={{ marginTop: 0 }}>
        <table className="data-table">
          <thead>
            <tr>
              <th style={{ width: '50px' }}>#</th>
              <th>Name</th>
              <th>Type</th>
              <th>Rate (Rs.)</th>
              <th style={{ textAlign: 'right' }}>Action</th>
            </tr>
          </thead>
          <tbody>
            {pumps.map((pump, idx) => (
              <tr key={pump.id}>
                <td style={{ color: 'var(--text-muted)' }}>{idx + 1}</td>
                <td style={{ fontWeight: 'bold' }}>{pump.name}</td>
                <td>
                  <span style={{ background: pump.type === 'p' ? 'rgba(59, 130, 246, 0.15)' : 'rgba(139, 92, 246, 0.15)', color: pump.type === 'p' ? '#3b82f6' : '#8b5cf6', padding: '4px 10px', borderRadius: '6px', fontWeight: 600, fontSize: '0.85rem' }}>
                    {pump.type === 'p' ? 'Pump' : 'Motor'}
                  </span>
                </td>
                <td style={{ fontWeight: 600 }}>Rs. {Number(pump.rate).toLocaleString('en-IN', { minimumFractionDigits: 2 })}</td>
                <td style={{ textAlign: 'right' }}>
                  <button onClick={() => openEditModal(pump)} style={{ background: 'rgba(59, 130, 246, 0.2)', color: 'var(--primary)', border: 'none', padding: '0.5rem', borderRadius: '6px', cursor: 'pointer', marginRight: '0.5rem' }}>Edit</button>
                  <button onClick={() => deletePump(pump.id)} style={{ background: 'rgba(239, 68, 68, 0.2)', color: '#ef4444', border: 'none', padding: '0.5rem', borderRadius: '6px', cursor: 'pointer' }}>Delete</button>
                </td>
              </tr>
            ))}
            {pumps.length === 0 && (
              <tr><td colSpan="5" style={{ textAlign: 'center', color: 'var(--text-muted)', padding: '2rem' }}>No pumps or motors found.</td></tr>
            )}
          </tbody>
        </table>
      </div>

      {isModalOpen && createPortal(
        <div className="modal-backdrop">
          <div className="modal-content" style={{ width: '700px', maxWidth: '90%', maxHeight: '90vh', overflowY: 'auto', display: 'flex', flexDirection: 'column' }}>
            <div style={{ padding: '1.5rem', borderBottom: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <h2 style={{ margin: 0 }}>{editingPump ? 'Edit Item' : 'Add New Pump/Motor'}</h2>
              <button onClick={() => setIsModalOpen(false)} style={{ background: 'transparent', color: 'var(--text-muted)', border: 'none', fontSize: '1.5rem', cursor: 'pointer' }}>&times;</button>
            </div>

            <form onSubmit={handleSubmit} style={{ padding: '1.5rem', display: 'flex', gap: '2rem' }}>
              <div style={{ flex: 1 }}>
                <div style={{ marginBottom: '1rem' }}>
                  <label style={{ display: 'block', marginBottom: '0.5rem', color: 'var(--text-muted)' }}>Item Name</label>
                  <input type="text" required value={itemName} onChange={e => setItemName(e.target.value)} className="form-input" />
                </div>
                <div style={{ marginBottom: '1rem' }}>
                  <label style={{ display: 'block', marginBottom: '0.5rem', color: 'var(--text-muted)' }}>Type</label>
                  <div style={{ display: 'flex', gap: '1.5rem' }}>
                    <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer' }}>
                      <input type="radio" name="type" value="p" checked={itemType === 'p'} onChange={e => setItemType(e.target.value)} /> Pump
                    </label>
                    <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer' }}>
                      <input type="radio" name="type" value="m" checked={itemType === 'm'} onChange={e => setItemType(e.target.value)} /> Motor
                    </label>
                  </div>
                </div>
                <div style={{ marginBottom: '1rem' }}>
                  <label style={{ display: 'block', marginBottom: '0.5rem', color: 'var(--text-muted)' }}>Rate (Rs.)</label>
                  <input type="number" required value={itemCost} onChange={e => setItemCost(e.target.value)} className="form-input" />
                </div>
              </div>

              <div style={{ flex: 1, borderLeft: '1px solid var(--border)', paddingLeft: '2rem' }}>
                <h3 style={{ color: 'var(--primary)', marginBottom: '1rem', fontSize: '0.9rem', textTransform: 'uppercase' }}>Used Parts</h3>
                <div style={{ maxHeight: '250px', overflowY: 'auto' }}>
                  {stockParts.map(part => (
                    <div key={part.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0.5rem', background: 'rgba(255,255,255,0.02)', border: '1px solid var(--border)', borderRadius: '6px', marginBottom: '0.5rem' }}>
                      <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer' }}>
                        <input type="checkbox" checked={selectedParts[part.id] !== undefined} onChange={() => handlePartToggle(part.id)} />
                        <span style={{ fontWeight: 600, fontSize: '0.9rem' }}>{part.parts_name}</span>
                      </label>
                      {selectedParts[part.id] !== undefined && (
                        <input type="number" placeholder="Qty" value={selectedParts[part.id] || ''} onChange={e => handlePartQtyChange(part.id, e.target.value)} className="form-input" style={{ width: '70px', padding: '0.35rem', textAlign: 'right' }} />
                      )}
                    </div>
                  ))}
                </div>
              </div>
              <input type="submit" style={{ display: 'none' }} />
            </form>

            <div style={{ padding: '1.5rem', borderTop: '1px solid var(--border)', display: 'flex', justifyContent: 'flex-end', gap: '1rem' }}>
              <button onClick={() => setIsModalOpen(false)} style={{ background: 'transparent', color: 'var(--text-main)', border: 'none', padding: '0.75rem 1.5rem', cursor: 'pointer' }}>Cancel</button>
              <button onClick={handleSubmit} className="btn btn-primary">Save Item</button>
            </div>
          </div>
        </div>,
        document.body
      )}
    </div>
  );
}
