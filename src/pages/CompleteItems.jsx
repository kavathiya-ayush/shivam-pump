import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { db } from '../services/db';

export default function CompleteItems() {
  const [completeItems, setCompleteItems] = useState([]);
  const [items, setItems] = useState([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedItem, setSelectedItem] = useState('');
  const [itemQty, setItemQty] = useState('');

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    await fetchItems();
    await fetchCompleteItems();
  };

  const fetchItems = async () => {
    try {
      const rows = await db.query('SELECT * FROM items ORDER BY name ASC', []);
      setItems(rows);
    } catch (err) { console.error(err); }
  };

  const fetchCompleteItems = async () => {
    try {
      const rows = await db.query(
        'SELECT c.*, i.name FROM complete_items c LEFT JOIN items i ON c.item_id = i.id ORDER BY c.id DESC', []
      );
      setCompleteItems(rows);
    } catch (err) { console.error(err); }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!selectedItem || !itemQty) return;

    try {
      const result = await db.completeItemAdd({
        item_id: selectedItem,
        qty: Number(itemQty)
      });
      
      if (result.status === 'error') {
        alert(result.message);
        return;
      }
      
      setIsModalOpen(false);
      setSelectedItem(''); setItemQty('');
      await fetchCompleteItems();
    } catch (err) {
      console.error(err);
      alert('Error adding complete item: ' + err.message);
    }
  };

  const deleteCompleteItem = async (id) => {
    if (!window.confirm('Are you sure you want to delete this record?')) return;
    await db.completeItemDelete(id);
    loadData();
  };

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '2rem' }}>
        <div>
          <p style={{ color: 'var(--text-muted)' }}>Record completed items (pumps/motors assembled from parts).</p>
        </div>
        <button className="btn btn-primary" onClick={() => setIsModalOpen(true)}>+ Add Complete Item</button>
      </div>

      <div className="data-table-wrapper" style={{ marginTop: 0 }}>
        <table className="data-table">
          <thead>
            <tr>
              <th style={{ width: '50px' }}>#</th>
              <th>Item Name</th>
              <th>Quantity</th>
              <th>Date</th>
              <th style={{ textAlign: 'right' }}>Action</th>
            </tr>
          </thead>
          <tbody>
            {completeItems.map((item, idx) => (
              <tr key={item.id}>
                <td style={{ color: 'var(--text-muted)' }}>{idx + 1}</td>
                <td style={{ fontWeight: 'bold' }}>{item.name}</td>
                <td>
                  <span style={{ background: 'rgba(56, 189, 248, 0.1)', padding: '4px 10px', borderRadius: '6px', fontWeight: 'bold' }}>
                    {item.qty}
                  </span>
                </td>
                <td style={{ color: 'var(--text-muted)' }}>
                  {item.add_date ? new Date(item.add_date).toLocaleDateString('en-GB') : ''}
                </td>
                <td style={{ textAlign: 'right' }}>
                  <button onClick={() => deleteCompleteItem(item.id)} style={{ background: 'rgba(239, 68, 68, 0.2)', color: '#ef4444', border: 'none', padding: '0.5rem', borderRadius: '6px', cursor: 'pointer' }}>Delete</button>
                </td>
              </tr>
            ))}
            {completeItems.length === 0 && (
              <tr><td colSpan="5" style={{ textAlign: 'center', color: 'var(--text-muted)', padding: '2rem' }}>No completed items found.</td></tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Modal */}
      {isModalOpen && createPortal(
        <div className="modal-backdrop">
          <div className="modal-content" style={{ width: '500px', maxWidth: '90%' }}>
            <div style={{ padding: '1.5rem', borderBottom: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <h2 style={{ margin: 0 }}>Add Complete Item</h2>
              <button onClick={() => setIsModalOpen(false)} style={{ background: 'transparent', color: 'var(--text-muted)', border: 'none', fontSize: '1.5rem', cursor: 'pointer' }}>&times;</button>
            </div>
            <form onSubmit={handleSubmit} style={{ padding: '1.5rem' }}>
              <div style={{ marginBottom: '1rem' }}>
                <label style={{ display: 'block', marginBottom: '0.5rem', color: 'var(--text-muted)' }}>Select Item</label>
                <select required value={selectedItem} onChange={e => setSelectedItem(e.target.value)} className="form-input">
                  <option value="">-- Select Pump/Motor --</option>
                  {items.map(i => <option key={i.id} value={i.id}>{i.name}</option>)}
                </select>
              </div>
              <div style={{ marginBottom: '1rem' }}>
                <label style={{ display: 'block', marginBottom: '0.5rem', color: 'var(--text-muted)' }}>Quantity</label>
                <input type="number" required min="1" value={itemQty} onChange={e => setItemQty(e.target.value)} className="form-input" />
              </div>
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '1rem', marginTop: '2rem' }}>
                <button type="button" onClick={() => setIsModalOpen(false)} style={{ background: 'transparent', color: 'var(--text-main)', border: 'none', padding: '0.75rem 1.5rem', cursor: 'pointer' }}>Cancel</button>
                <button type="submit" className="btn btn-primary">Save</button>
              </div>
            </form>
          </div>
        </div>,
        document.body
      )}
    </div>
  );
}
