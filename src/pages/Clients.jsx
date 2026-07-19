import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { db } from '../services/db';

export default function Clients() {
  const [clients, setClients] = useState([]);
  const [search, setSearch] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingClient, setEditingClient] = useState(null);
  const [name, setName] = useState('');
  const [city, setCity] = useState('');
  const [contact, setContact] = useState('');
  const [items, setItems] = useState([]);
  const [margins, setMargins] = useState({});

  useEffect(() => { loadData(); }, []);

  const loadData = async () => {
    const clientRows = await db.query('SELECT * FROM clients ORDER BY id DESC', []);
    setClients(clientRows);
    const itemRows = await db.query('SELECT * FROM items ORDER BY name ASC', []);
    setItems(itemRows);
  };

  const openAddModal = () => {
    setEditingClient(null);
    setName(''); setCity(''); setContact(''); setMargins({});
    setIsModalOpen(true);
  };

  const openEditModal = async (client) => {
    setEditingClient(client);
    setName(client.name);
    setCity(client.city);
    setContact(client.contact);
    // Fetch margins
    const data = await db.clientGet(client.id);
    setMargins(data?.margins || {});
    setIsModalOpen(true);
  };

  const deleteClient = async (id) => {
    if (!window.confirm('Are you sure you want to delete this client?')) return;
    await db.clientDelete(id);
    setClients(clients.filter(c => c.id !== id));
  };

  const handleMarginChange = (itemId, value) => {
    setMargins({ ...margins, [itemId]: value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    await db.clientSave({
      id: editingClient ? editingClient.id : 0,
      name, city, contact, margins
    });
    setIsModalOpen(false);
    await loadData();
  };

  const filteredClients = clients.filter(c =>
    (c.name || '').toLowerCase().includes(search.toLowerCase()) ||
    (c.city || '').toLowerCase().includes(search.toLowerCase()) ||
    (c.contact || '').toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '2rem' }}>
        <div><p style={{ color: 'var(--text-muted)' }}>Manage client profiles, contact details, and per-item margins.</p></div>
        <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
          <div style={{ background: 'var(--bg-card)', padding: '0.5rem 1rem', borderRadius: '8px', border: '1px solid var(--border)' }}>
            Total: <strong style={{ color: 'var(--primary)' }}>{clients.length}</strong>
          </div>
          <input type="text" placeholder="Search..." value={search} onChange={e => setSearch(e.target.value)}
            style={{ padding: '0.75rem', borderRadius: '8px', background: 'rgba(0,0,0,0.3)', color: 'white', border: '1px solid var(--border)', width: '220px' }} />
          <button className="btn btn-primary" onClick={openAddModal}>+ Add Client</button>
        </div>
      </div>

      <div className="data-table-wrapper" style={{ marginTop: 0 }}>
        <table className="data-table">
          <thead><tr><th>#</th><th>Name</th><th>City</th><th>Contact</th><th style={{ textAlign: 'right' }}>Action</th></tr></thead>
          <tbody>
            {filteredClients.map((client, idx) => (
              <tr key={client.id}>
                <td style={{ color: 'var(--text-muted)' }}>{idx + 1}</td>
                <td style={{ fontWeight: 'bold' }}>{client.name}</td>
                <td>{client.city}</td>
                <td>{client.contact}</td>
                <td style={{ textAlign: 'right' }}>
                  <button onClick={() => openEditModal(client)} style={{ background: 'rgba(59,130,246,0.2)', color: 'var(--primary)', border: 'none', padding: '0.5rem', borderRadius: '6px', cursor: 'pointer', marginRight: '0.5rem' }}>Edit</button>
                  <button onClick={() => deleteClient(client.id)} style={{ background: 'rgba(239,68,68,0.2)', color: '#ef4444', border: 'none', padding: '0.5rem', borderRadius: '6px', cursor: 'pointer' }}>Delete</button>
                </td>
              </tr>
            ))}
            {filteredClients.length === 0 && (<tr><td colSpan="5" style={{ textAlign: 'center', color: 'var(--text-muted)', padding: '2rem' }}>No clients found.</td></tr>)}
          </tbody>
        </table>
      </div>

      {isModalOpen && createPortal(
        <div className="modal-backdrop">
          <div className="modal-content" style={{ width: '800px', maxWidth: '90%', maxHeight: '90vh', overflowY: 'auto', display: 'flex', flexDirection: 'column' }}>
            <div style={{ padding: '1.5rem', borderBottom: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <h2 style={{ margin: 0 }}>{editingClient ? 'Edit Client' : 'Add Client'}</h2>
              <button onClick={() => setIsModalOpen(false)} style={{ background: 'transparent', color: 'var(--text-muted)', border: 'none', fontSize: '1.5rem', cursor: 'pointer' }}>&times;</button>
            </div>
            <form onSubmit={handleSubmit} style={{ padding: '1.5rem', flex: 1, display: 'flex', gap: '2rem' }}>
              <div style={{ flex: 1 }}>
                <h3 style={{ color: 'var(--primary)', marginBottom: '1rem', fontSize: '1rem', textTransform: 'uppercase' }}>Basic Details</h3>
                <div style={{ marginBottom: '1rem' }}>
                  <label style={{ display: 'block', marginBottom: '0.5rem', color: 'var(--text-muted)' }}>Client Name</label>
                  <input type="text" required value={name} onChange={e => setName(e.target.value)} className="form-input" />
                </div>
                <div style={{ marginBottom: '1rem' }}>
                  <label style={{ display: 'block', marginBottom: '0.5rem', color: 'var(--text-muted)' }}>City</label>
                  <input type="text" required value={city} onChange={e => setCity(e.target.value)} className="form-input" />
                </div>
                <div style={{ marginBottom: '1rem' }}>
                  <label style={{ display: 'block', marginBottom: '0.5rem', color: 'var(--text-muted)' }}>Contact</label>
                  <input type="text" required value={contact} onChange={e => setContact(e.target.value)} className="form-input" />
                </div>
              </div>
              <div style={{ flex: 1, borderLeft: '1px solid var(--border)', paddingLeft: '2rem' }}>
                <h3 style={{ color: 'var(--primary)', marginBottom: '1rem', fontSize: '1rem', textTransform: 'uppercase' }}>Item Margins</h3>
                <div style={{ maxHeight: '300px', overflowY: 'auto', paddingRight: '1rem' }}>
                  {items.map(item => (
                    <div key={item.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '0.75rem', background: 'rgba(255,255,255,0.02)', border: '1px solid var(--border)', borderRadius: '8px', marginBottom: '0.5rem' }}>
                      <span style={{ fontWeight: 'bold' }}>{item.name}</span>
                      <input type="number" step="any" placeholder="0.00" value={margins[item.id] || ''} onChange={e => handleMarginChange(item.id, e.target.value)}
                        className="form-input" style={{ width: '90px', padding: '0.5rem', textAlign: 'right' }} />
                    </div>
                  ))}
                </div>
              </div>
              <input type="submit" style={{ display: 'none' }} />
            </form>
            <div style={{ padding: '1.5rem', borderTop: '1px solid var(--border)', display: 'flex', justifyContent: 'flex-end', gap: '1rem' }}>
              <button onClick={() => setIsModalOpen(false)} style={{ background: 'transparent', color: 'var(--text-main)', border: 'none', padding: '0.75rem 1.5rem', cursor: 'pointer' }}>Cancel</button>
              <button onClick={handleSubmit} className="btn btn-primary">Save Client</button>
            </div>
          </div>
        </div>,
        document.body
      )}
    </div>
  );
}
