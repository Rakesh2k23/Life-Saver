import { useEffect, useState } from 'react';
import { woundAPI } from '../services/api';
import { useAuth } from '../contexts/AuthContext';
import './PageStyles.css';

const STATUS_NEXT = { Fresh: 'Healing', Healing: 'Healed' };

export default function WoundTracker() {
  const { user } = useAuth();
  const [wounds, setWounds] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [form, setForm] = useState({
    patientName: user?.name || '',
    woundType: 'Laceration',
    location: '',
    severity: 'Minor',
    status: 'Fresh',
    description: '',
    treatment: '',
  });

  const loadWounds = async () => {
    try {
      const res = await woundAPI.getWounds();
      setWounds(res.data);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadWounds();
  }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await woundAPI.createWound(form);
      setShowForm(false);
      setForm({
        patientName: user?.name || '',
        woundType: 'Laceration',
        location: '',
        severity: 'Minor',
        status: 'Fresh',
        description: '',
        treatment: '',
      });
      await loadWounds();
    } finally {
      setSubmitting(false);
    }
  };

  const handleProgressStatus = async (wound) => {
    const next = STATUS_NEXT[wound.status];
    if (!next) return;
    await woundAPI.updateWound(wound.id, { status: next });
    await loadWounds();
  };

  const handleDelete = async (id) => {
    await woundAPI.deleteWound(id);
    await loadWounds();
  };

  return (
    <div className="page-container">
      <div className="page-header-bar">
        <h1>🩹 Wound Tracker</h1>
        <button type="button" className="btn-primary" onClick={() => setShowForm((s) => !s)}>
          {showForm ? 'Cancel' : 'Add New Wound'}
        </button>
      </div>

      {showForm && (
        <form className="form-panel" onSubmit={handleCreate}>
          <h2>Log New Wound Record</h2>
          <div className="form-grid">
            <div className="form-group">
              <label>Patient Name</label>
              <input
                type="text"
                value={form.patientName}
                onChange={(e) => setForm({ ...form, patientName: e.target.value })}
                required
              />
            </div>
            <div className="form-group">
              <label>Wound Type</label>
              <input
                type="text"
                placeholder="e.g. Laceration, Burn, Abrasion"
                value={form.woundType}
                onChange={(e) => setForm({ ...form, woundType: e.target.value })}
                required
              />
            </div>
            <div className="form-group">
              <label>Location</label>
              <input
                type="text"
                placeholder="e.g. Left forearm"
                value={form.location}
                onChange={(e) => setForm({ ...form, location: e.target.value })}
                required
              />
            </div>
            <div className="form-group">
              <label>Severity</label>
              <select
                value={form.severity}
                onChange={(e) => setForm({ ...form, severity: e.target.value })}
              >
                <option value="Minor">Minor</option>
                <option value="Moderate">Moderate</option>
                <option value="Severe">Severe</option>
              </select>
            </div>
            <div className="form-group full-width">
              <label>Description</label>
              <textarea
                rows="2"
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                required
              />
            </div>
            <div className="form-group full-width">
              <label>Treatment</label>
              <textarea
                rows="2"
                value={form.treatment}
                onChange={(e) => setForm({ ...form, treatment: e.target.value })}
              />
            </div>
          </div>
          <div className="form-actions">
            <button type="submit" className="btn-primary" disabled={submitting}>
              {submitting ? 'Saving...' : 'Save Wound Record'}
            </button>
          </div>
        </form>
      )}

      {loading ? (
        <div className="page-loading">Loading wound records...</div>
      ) : wounds.length === 0 ? (
        <div className="form-panel">No wound records found.</div>
      ) : (
        wounds.map((w) => (
          <div key={w.id} className="record-card">
            <div className="record-card-header">
              <div>
                <div className="record-card-title">{w.woundType}</div>
                <div className="record-card-subtitle">
                  {w.patientName} • {w.patientId}
                </div>
              </div>
              <span className={`badge badge-${w.severity.toLowerCase()}`}>{w.severity}</span>
            </div>

            <div className="record-card-body">
              <div>
                <span className="record-field-label">Location:</span>
                {w.location}
              </div>
              <div>
                <span className="record-field-label">Status:</span>
                {w.status}
              </div>
              <div>
                <span className="record-field-label">Description:</span>
                {w.description}
              </div>
              {w.treatment && (
                <div>
                  <span className="record-field-label">Treatment:</span>
                  {w.treatment}
                </div>
              )}
            </div>

            <div className="record-card-footer">
              <span>Created: {new Date(w.createdAt).toLocaleDateString()}</span>
              <div style={{ display: 'flex', gap: '8px' }}>
                {STATUS_NEXT[w.status] && (
                  <button
                    type="button"
                    className="btn-secondary"
                    onClick={() => handleProgressStatus(w)}
                  >
                    Mark as {STATUS_NEXT[w.status]}
                  </button>
                )}
                <button type="button" className="btn-danger" onClick={() => handleDelete(w.id)}>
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
