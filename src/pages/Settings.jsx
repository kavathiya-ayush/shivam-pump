import React, { useState, useEffect } from 'react';
import { db } from '../services/db';

export default function Settings() {
  const [invoiceStartNo, setInvoiceStartNo] = useState('');
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    fetchSettings();
  }, []);

  const fetchSettings = async () => {
    try {
      const rows = await db.query(
        "SELECT * FROM options WHERE parameter = 'start_inv_no'", []
      );
      if (rows.length > 0) {
        setInvoiceStartNo(rows[0].value || '');
      } else {
        setInvoiceStartNo('1001');
      }
    } catch (err) { console.error(err); }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await db.settingsSave('start_inv_no', invoiceStartNo);
      setSaved(true);
      setTimeout(() => setSaved(false), 3000);
    } catch (err) {
      console.error(err);
      alert('Error saving settings: ' + err.message);
    }
  };

  return (
    <div>
      <div style={{ marginBottom: '2rem' }}>
        <p style={{ color: 'var(--text-muted)' }}>Configure system-wide preferences and sequencing.</p>
      </div>

      <div>
        <div className="stat-card" style={{ padding: '2rem' }}>
          <form onSubmit={handleSubmit}>
            <div style={{ marginBottom: '1.5rem' }}>
              <label style={{ display: 'block', marginBottom: '0.5rem', color: 'var(--text-muted)', textTransform: 'uppercase', fontSize: '0.8rem', fontWeight: 700, letterSpacing: '0.5px' }}>
                Invoice Start Number
              </label>
              <input
                type="text"
                value={invoiceStartNo}
                onChange={e => setInvoiceStartNo(e.target.value)}
                required
                className="form-input"
                style={{ fontSize: '1.1rem', fontWeight: 600, padding: '1rem' }}
              />
            </div>

            <button type="submit" className="btn btn-primary" style={{ width: '100%', padding: '1rem', fontSize: '1rem' }}>
              Save Settings
            </button>

            {saved && (
              <div style={{ marginTop: '1rem', padding: '0.75rem', background: 'rgba(16, 185, 129, 0.15)', color: '#10b981', borderRadius: '8px', textAlign: 'center', fontWeight: 600 }}>
                Settings saved successfully!
              </div>
            )}
          </form>
        </div>
      </div>
    </div>
  );
}
