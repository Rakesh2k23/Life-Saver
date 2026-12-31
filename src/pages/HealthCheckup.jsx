import { useEffect, useState } from 'react';
import { healthAPI } from '../services/api';
import './PageStyles.css';

export default function HealthCheckup() {
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [lastResult, setLastResult] = useState(null);
  const [form, setForm] = useState({
    temperature: '36.8',
    heartRate: '74',
    bloodPressure: '120/80',
    spO2: '98',
    symptoms: '',
    notes: '',
  });

  const loadRecords = async () => {
    try {
      const res = await healthAPI.getHealthTimeline(30);
      setRecords(res.data);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadRecords();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const symptomsList = form.symptoms
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean);
      const res = await healthAPI.createHealthRecord({
        temperature: Number(form.temperature),
        heartRate: Number(form.heartRate),
        bloodPressure: form.bloodPressure,
        spO2: Number(form.spO2),
        symptoms: symptomsList,
        notes: form.notes,
      });
      setLastResult(res.data);
      setShowForm(false);
      await loadRecords();
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="page-container">
      <div className="page-header-bar">
        <h1>❤️ Daily Health Checkup</h1>
        <button type="button" className="btn-primary" onClick={() => setShowForm((s) => !s)}>
          {showForm ? 'Cancel' : 'Record Vital Signs'}
        </button>
      </div>

      {lastResult && (
        <div className={`toast-banner ${lastResult.status.toLowerCase()}`}>
          Vitals recorded! Auto-computed status: <strong>{lastResult.status}</strong>
          {lastResult.status !== 'Normal' &&
            ' — An emergency health alert was automatically created.'}
        </div>
      )}

      {showForm && (
        <form className="form-panel" onSubmit={handleSubmit}>
          <h2>Record Vital Signs</h2>
          <div className="form-grid">
            <div className="form-group">
              <label>Temperature (°C)</label>
              <input
                type="number"
                step="0.1"
                value={form.temperature}
                onChange={(e) => setForm({ ...form, temperature: e.target.value })}
                required
              />
            </div>
            <div className="form-group">
              <label>Heart Rate (bpm)</label>
              <input
                type="number"
                value={form.heartRate}
                onChange={(e) => setForm({ ...form, heartRate: e.target.value })}
                required
              />
            </div>
            <div className="form-group">
              <label>Blood Pressure (sys/dia)</label>
              <input
                type="text"
                placeholder="120/80"
                value={form.bloodPressure}
                onChange={(e) => setForm({ ...form, bloodPressure: e.target.value })}
                required
              />
            </div>
            <div className="form-group">
              <label>SpO₂ (%)</label>
              <input
                type="number"
                min="50"
                max="100"
                value={form.spO2}
                onChange={(e) => setForm({ ...form, spO2: e.target.value })}
                required
              />
            </div>
            <div className="form-group full-width">
              <label>Symptoms (comma-separated)</label>
              <input
                type="text"
                placeholder="e.g. Fever, Headache, Shortness of breath"
                value={form.symptoms}
                onChange={(e) => setForm({ ...form, symptoms: e.target.value })}
              />
            </div>
            <div className="form-group full-width">
              <label>Notes</label>
              <textarea
                rows="2"
                value={form.notes}
                onChange={(e) => setForm({ ...form, notes: e.target.value })}
              />
            </div>
          </div>
          <div className="form-actions">
            <button type="submit" className="btn-primary" disabled={submitting}>
              {submitting ? 'Submitting...' : 'Submit Vitals'}
            </button>
          </div>
        </form>
      )}

      {loading ? (
        <div className="page-loading">Loading health timeline...</div>
      ) : (
        records.map((rec) => {
          const d = new Date(rec.createdAt);
          return (
            <div key={rec.id} className="record-card">
              <div className="record-card-header">
                <div>
                  <div className="record-card-title">{d.toLocaleDateString()}</div>
                  <div className="record-card-subtitle">{d.toLocaleTimeString()}</div>
                </div>
                <span className={`badge badge-${rec.status.toLowerCase()}`}>{rec.status}</span>
              </div>
              <div className="record-card-body">
                <div className="form-grid">
                  <div>
                    <span className="record-field-label">Temperature:</span>
                    {rec.temperature}°C
                  </div>
                  <div>
                    <span className="record-field-label">Heart Rate:</span>
                    {rec.heartRate} bpm
                  </div>
                  <div>
                    <span className="record-field-label">Blood Pressure:</span>
                    {rec.bloodPressure}
                  </div>
                  <div>
                    <span className="record-field-label">SpO₂:</span>
                    {rec.spO2}%
                  </div>
                </div>
                {rec.symptoms?.length > 0 && (
                  <div>
                    <span className="record-field-label">Symptoms:</span>
                    {rec.symptoms.join(', ')}
                  </div>
                )}
                {rec.notes && (
                  <div>
                    <span className="record-field-label">Notes:</span>
                    {rec.notes}
                  </div>
                )}
              </div>
            </div>
          );
        })
      )}
    </div>
  );
}
