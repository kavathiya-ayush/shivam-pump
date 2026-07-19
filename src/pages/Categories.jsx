import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { db } from '../services/db';

export default function Categories() {
  const [categories, setCategories] = useState([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState(null);
  const [categoryName, setCategoryName] = useState('');

  useEffect(() => { loadData(); }, []);

  const loadData = async () => {
    const rows = await db.query('SELECT * FROM stock_category', []);
    setCategories(rows);
  };

  const openAddModal = () => {
    setEditingCategory(null);
    setCategoryName('');
    setIsModalOpen(true);
  };

  const openEditModal = (cat) => {
    setEditingCategory(cat);
    setCategoryName(cat.cat_name);
    setIsModalOpen(true);
  };

  const deleteCategory = async (id) => {
    if (!window.confirm('Are you sure you want to delete this category?')) return;
    const result = await db.categoryDelete(id);
    if (result.status === 'error') {
      alert(result.message);
      return;
    }
    setCategories(categories.filter(c => c.id !== id));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    await db.categorySave({
      id: editingCategory ? editingCategory.id : 0,
      name: categoryName
    });
    setIsModalOpen(false);
    await loadData();
  };

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '2rem' }}>
        <div><p style={{ color: 'var(--text-muted)' }}>Organize your inventory parts into logical categories.</p></div>
        <button className="btn btn-primary" onClick={openAddModal}>+ Add Category</button>
      </div>

      <div className="data-table-wrapper" style={{ marginTop: 0 }}>
        <table className="data-table">
          <thead><tr><th style={{ width: '60px' }}>#</th><th>Category Name</th><th style={{ textAlign: 'right', width: '180px' }}>Action</th></tr></thead>
          <tbody>
            {categories.map((cat, idx) => (
              <tr key={cat.id}>
                <td style={{ color: 'var(--text-muted)' }}>{idx + 1}</td>
                <td style={{ fontWeight: 'bold' }}>{cat.cat_name}</td>
                <td style={{ textAlign: 'right' }}>
                  <button onClick={() => openEditModal(cat)} style={{ background: 'rgba(59,130,246,0.2)', color: 'var(--primary)', border: 'none', padding: '0.5rem', borderRadius: '6px', cursor: 'pointer', marginRight: '0.5rem' }}>Edit</button>
                  <button onClick={() => deleteCategory(cat.id)} style={{ background: 'rgba(239,68,68,0.2)', color: '#ef4444', border: 'none', padding: '0.5rem', borderRadius: '6px', cursor: 'pointer' }}>Delete</button>
                </td>
              </tr>
            ))}
            {categories.length === 0 && (<tr><td colSpan="3" style={{ textAlign: 'center', color: 'var(--text-muted)', padding: '2rem' }}>No categories found.</td></tr>)}
          </tbody>
        </table>
      </div>

      {isModalOpen && createPortal(
        <div className="modal-backdrop">
          <div className="modal-content" style={{ width: '500px', maxWidth: '90%' }}>
            <div style={{ padding: '1.5rem', borderBottom: '1px solid var(--border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <h2 style={{ margin: 0 }}>{editingCategory ? 'Edit Category' : 'Add Category'}</h2>
              <button onClick={() => setIsModalOpen(false)} style={{ background: 'transparent', color: 'var(--text-muted)', border: 'none', fontSize: '1.5rem', cursor: 'pointer' }}>&times;</button>
            </div>
            <form onSubmit={handleSubmit} style={{ padding: '1.5rem' }}>
              <div style={{ marginBottom: '1rem' }}>
                <label style={{ display: 'block', marginBottom: '0.5rem', color: 'var(--text-muted)' }}>Category Name</label>
                <input type="text" required value={categoryName} onChange={e => setCategoryName(e.target.value)} className="form-input" />
              </div>
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '1rem', marginTop: '2rem' }}>
                <button type="button" onClick={() => setIsModalOpen(false)} style={{ background: 'transparent', color: 'var(--text-main)', border: 'none', padding: '0.75rem 1.5rem', cursor: 'pointer' }}>Cancel</button>
                <button type="submit" className="btn btn-primary">Save Category</button>
              </div>
            </form>
          </div>
        </div>,
        document.body
      )}
    </div>
  );
}
