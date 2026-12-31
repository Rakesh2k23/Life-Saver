import { useEffect, useState } from 'react';
import { emergencyAPI } from '../services/api';
import './PageStyles.css';

export default function SOSAlert() {
  const [alerts, setAlerts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [triggering, setTriggering] = useState(false);
  const [confirmation, setConfirmation] = useState('');

  const loadAlerts = async () => {
    try {
      const res = await emergencyAPI.getAlerts();
      setAlerts(res.data);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAlerts();
  }, []);

  const captureLocation = () =>
    new Promise((resolve) => {
      if (!navigator.geolocation) {
        resolve('User Location');
        return;
      }
      navigator.geolocation.getCurrentPosition(
        (pos) => resolve(`${pos.coords.latitude.toFixed(4)}, ${pos.coords.longitude.toFixed(4)}`),
        () => resolve('User Location'),
        { timeout: 3000 }
      );
    });

  const handleTriggerSOS = async () => {
    setTriggering(true);
    setConfirmation('');
    try {
      const location = await captureLocation();
      const res = await emergencyAPI.triggerSOS({ location });
      setConfirmation(res.data.message);
      await loadAlerts();
    } finally {
      setTriggering(false);
    }
  };

  const handleStatusChange = async (id, status) => {
    await emergencyAPI.updateAlertStatus(id, status);
    await loadAlerts();
  };

  return (
    <div className="page-container">
      <div className="page-header-bar">
        <h1>🚨 Emergency SOS Alert</h1>
      </div>

      <div className="form-panel" style={{ textAlign: 'center' }}>
        <p style={{ color: 'var(--text-muted)', marginBottom: '16px' }}>
          Press the button below to record an emergency SOS alert. In this demo, it logs which
          emergency contacts <em>would</em> be notified (no real SMS or email is sent).
        </p>
        <button
          type="button"
          className="btn-primary"
          style={{ padding: '14px 32px', fontSize: '1.05rem' }}
          onClick={handleTriggerSOS}
          disabled={triggering}
        >
          {triggering ? 'Triggering SOS...' : '🚨 TRIGGER SOS'}
        </button>
      </div>

      {confirmation && <div className="toast-banner critical">{confirmation}</div>}

      <h2 style={{ fontSize: '1.1rem', fontWeight: 700 }}>Alert History</h2>

      {loading ? (
        <div className="page-loading">Loading alert history...</div>
      ) : (
        alerts.map((a) => (
          <div key={a.id} className="record-card">
            <div className="record-card-header">
              <div>
                <div className="record-card-title">{a.title}</div>
                <div className="record-card-subtitle">
                  {new Date(a.createdAt).toLocaleString()}
                </div>
              </div>
              <span
                className={`badge ${
                  a.status === 'Active'
                    ? 'badge-critical'
                    : a.status === 'Acknowledged'
                      ? 'badge-warning'
                      : 'badge-resolved'
                }`}
              >
                {a.status}
              </span>
            </div>

            <div className="record-card-body">
              <div>
                <span className="record-field-label">Type:</span>
                {a.type}
              </div>
              <div>
                <span className="record-field-label">Severity:</span>
                {a.severity}
              </div>
              <div>
                <span className="record-field-label">Description:</span>
                {a.description}
              </div>
              <div>
                <span className="record-field-label">Location:</span>
                {a.location}
              </div>
            </div>

            {a.status !== 'Resolved' && (
              <div className="record-card-footer">
                {a.status === 'Active' && (
                  <button
                    type="button"
                    className="btn-secondary"
                    onClick={() => handleStatusChange(a.id, 'Acknowledged')}
                  >
                    Acknowledge
                  </button>
                )}
                <button
                  type="button"
                  className="btn-success"
                  onClick={() => handleStatusChange(a.id, 'Resolved')}
                >
                  Resolved
                </button>
              </div>
            )}
          </div>
        ))
      )}
    </div>
  );
}
