import { useEffect, useState } from 'react';
import { medicationAPI } from '../services/api';
import './PageStyles.css';

export default function MedicineReminder() {
  const [meds, setMeds] = useState([]);
  const [filter, setFilter] = useState('All');
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [toast, setToast] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [form, setForm] = useState({
    medicineName: '',
    dosage: '',
    frequency: 'Once daily',
    times: '08:00',
    prescribedBy: '',
    reason: '',
    instructions: '',
  });

  const loadMeds = async () => {
    try {
      const res = await medicationAPI.getMedications();
      setMeds(res.data);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadMeds();
  }, []);

  const handleAdd = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await medicationAPI.addMedication({
        ...form,
        times: form.times
          .split(',')
          .map((t) => t.trim())
          .filter(Boolean),
      });
      setShowForm(false);
      setForm({
        medicineName: '',
        dosage: '',
        frequency: 'Once daily',
        times: '08:00',
        prescribedBy: '',
        reason: '',
        instructions: '',
      });
      await loadMeds();
    } finally {
      setSubmitting(false);
    }
  };

  const handleSendReminder = async (id) => {
    const res = await medicationAPI.sendReminder(id);
    setToast(res.data.message);
    setTimeout(() => setToast(''), 4000);
  };

  const handleDelete = async (id) => {
    await medicationAPI.deleteMedication(id);
    await loadMeds();
  };

  const filtered = filter === 'All' ? meds : meds.filter((m) => m.status === filter);

  return (
    <div className="page-container">
      <div className="page-header-bar">
        <h1>💊 Medicine Reminder</h1>
        <button type="button" className="btn-primary" onClick={() => setShowForm((s) => !s)}>
          {showForm ? 'Cancel' : 'Add Medicine'}
        </button>
      </div>

      {toast && <div className="toast-banner success">{toast}</div>}

      <div className="filter-tabs">
        {['All', 'Active', 'Completed', 'Paused'].map((tab) => (
          <button
            key={tab}
            type="button"
            className={`filter-tab ${filter === tab ? 'active' : ''}`}
            onClick={() => setFilter(tab)}
          >
            {tab}
          </button>
        ))}
      </div>

      {showForm && (
        <form className="form-panel" onSubmit={handleAdd}>
          <h2>Add Medication</h2>
          <div className="form-grid">
            <div className="form-group">
              <label>Medicine Name</label>
              <input
                type="text"
                value={form.medicineName}
                onChange={(e) => setForm({ ...form, medicineName: e.target.value })}
                required
              />
            </div>
            <div className="form-group">
              <label>Dosage</label>
              <input
                type="text"
                placeholder="e.g. 500 mg"
                value={form.dosage}
                onChange={(e) => setForm({ ...form, dosage: e.target.value })}
                required
              />
            </div>
            <div className="form-group">
              <label>Frequency</label>
              <input
                type="text"
                value={form.frequency}
                onChange={(e) => setForm({ ...form, frequency: e.target.value })}
              />
            </div>
            <div className="form-group">
              <label>Reminder Times (comma-separated)</label>
              <input
                type="text"
                placeholder="08:00, 20:00"
                value={form.times}
                onChange={(e) => setForm({ ...form, times: e.target.value })}
              />
            </div>
            <div className="form-group">
              <label>Prescribed By</label>
              <input
                type="text"
                value={form.prescribedBy}
                onChange={(e) => setForm({ ...form, prescribedBy: e.target.value })}
              />
            </div>
            <div className="form-group">
              <label>Reason</label>
              <input
                type="text"
                value={form.reason}
                onChange={(e) => setForm({ ...form, reason: e.target.value })}
              />
            </div>
            <div className="form-group full-width">
              <label>Instructions</label>
              <input
                type="text"
                value={form.instructions}
                onChange={(e) => setForm({ ...form, instructions: e.target.value })}
              />
            </div>
          </div>
          <div className="form-actions">
            <button type="submit" className="btn-primary" disabled={submitting}>
              {submitting ? 'Saving...' : 'Save Medicine'}
            </button>
          </div>
        </form>
      )}

      {loading ? (
        <div className="page-loading">Loading medications...</div>
      ) : (
        filtered.map((med) => (
          <div key={med.id} className="record-card">
            <div className="record-card-header">
              <div>
                <div className="record-card-title">{med.medicineName}</div>
                <div className="record-card-subtitle">
                  {med.dosage} • {med.frequency}
                </div>
              </div>
              <span className={`badge badge-${med.status.toLowerCase()}`}>{med.status}</span>
            </div>

            <div className="record-card-body">
              {med.times?.length > 0 && (
                <div>
                  <span className="record-field-label">Times:</span>
                  {med.times.join(', ')}
                </div>
              )}
              {med.startDate && (
                <div>
                  <span className="record-field-label">Start Date:</span>
                  {new Date(med.startDate).toLocaleDateString()}
                </div>
              )}
              {med.endDate && (
                <div>
                  <span className="record-field-label">End Date:</span>
                  {new Date(med.endDate).toLocaleDateString()}
                </div>
              )}
              {med.prescribedBy && (
                <div>
                  <span className="record-field-label">Prescribed By:</span>
                  {med.prescribedBy}
                </div>
              )}
              {med.reason && (
                <div>
                  <span className="record-field-label">Reason:</span>
                  {med.reason}
                </div>
              )}
              {med.instructions && (
                <div>
                  <span className="record-field-label">Instructions:</span>
                  {med.instructions}
                </div>
              )}
            </div>

            <div className="record-card-footer">
              <div style={{ display: 'flex', gap: '8px' }}>
                <button
                  type="button"
                  className="btn-secondary"
                  onClick={() => handleSendReminder(med.id)}
                >
                  Send Reminder
                </button>
                <button
                  type="button"
                  className="btn-danger"
                  onClick={() => handleDelete(med.id)}
                >
                  Delete
                </button>
              </div>
            </div>
          </div>
        ))
      )}
    </div>
  );
}
