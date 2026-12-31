import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { woundAPI, healthAPI, medicationAPI, emergencyAPI } from '../services/api';
import './Dashboard.css';

export default function Dashboard() {
  const { user } = useAuth();
  const [wounds, setWounds] = useState([]);
  const [latestVitals, setLatestVitals] = useState(null);
  const [activeMeds, setActiveMeds] = useState([]);
  const [recentAlerts, setRecentAlerts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadDashboard = async () => {
      try {
        const [wRes, hRes, mRes, aRes] = await Promise.all([
          woundAPI.getWounds(),
          healthAPI.getHealthRecords(),
          medicationAPI.getActiveMedications(),
          emergencyAPI.getAlerts(),
        ]);
        setWounds(wRes.data);
        setLatestVitals(hRes.data[0] || null);
        setActiveMeds(mRes.data);
        setRecentAlerts(aRes.data.slice(0, 3));
      } finally {
        setLoading(false);
      }
    };
    loadDashboard();
  }, []);

  const activeWoundCount = wounds.filter((w) => w.status !== 'Healed').length;
  const upcomingReminders = activeMeds.filter((m) => m.remindersEnabled && m.times?.length > 0);

  if (loading) {
    return <div className="page-loading">Loading dashboard...</div>;
  }

  return (
    <div className="dashboard">
      <div className="dash-hero">
        <h1>Welcome, {user?.name}!</h1>
        <p>Your comprehensive health management platform</p>
      </div>

      <div className="dash-summary-grid">
        <div className="summary-stat-card">
          <div className="summary-stat-label">Active Wounds</div>
          <div className="summary-stat-value">{activeWoundCount}</div>
        </div>
        <div className="summary-stat-card">
          <div className="summary-stat-label">Latest Vitals</div>
          <div className="summary-stat-value">{latestVitals ? latestVitals.status : 'No data'}</div>
        </div>
        <div className="summary-stat-card">
          <div className="summary-stat-label">Active Medicines</div>
          <div className="summary-stat-value">{activeMeds.length}</div>
        </div>
        <div className="summary-stat-card">
          <div className="summary-stat-label">Upcoming Reminders</div>
          <div className="summary-stat-value">{upcomingReminders.length}</div>
        </div>
      </div>

      <section className="dash-section">
        <h2 className="dash-section-title">Latest Health Record</h2>
        {latestVitals ? (
          <>
            <div className="vitals-grid">
              <div className="vital-tile">
                <div className="vital-tile-label">Temperature</div>
                <div className="vital-tile-value">{latestVitals.temperature}°C</div>
              </div>
              <div className="vital-tile">
                <div className="vital-tile-label">Heart Rate</div>
                <div className="vital-tile-value">{latestVitals.heartRate} bpm</div>
              </div>
              <div className="vital-tile">
                <div className="vital-tile-label">Blood Pressure</div>
                <div className="vital-tile-value">{latestVitals.bloodPressure}</div>
              </div>
              <div className="vital-tile">
                <div className="vital-tile-label">SpO₂</div>
                <div className="vital-tile-value">{latestVitals.spO2}%</div>
              </div>
            </div>
            <div className="vital-status-row">
              <span className={`status-pill ${latestVitals.status.toLowerCase()}`}>
                Status: {latestVitals.status}
              </span>
            </div>
          </>
        ) : (
          <p className="med-row-meta">No health records logged yet.</p>
        )}
      </section>

      <section className="dash-section">
        <h2 className="dash-section-title">Active Medicines</h2>
        {activeMeds.length > 0 ? (
          <div className="meds-list">
            {activeMeds.map((med) => (
              <div key={med.id} className="med-row">
                <div>
                  <div className="med-row-name">{med.medicineName}</div>
                  <div className="med-row-meta">
                    {med.dosage} • {med.frequency}
                    {med.times?.length > 0 ? ` • ${med.times.join(', ')}` : ''}
                  </div>
                </div>
                <span className="med-active-badge">Active</span>
              </div>
            ))}
          </div>
        ) : (
          <p className="med-row-meta">No active medications.</p>
        )}
      </section>

      {recentAlerts.length > 0 && (
        <section className="dash-section">
          <h2 className="dash-section-title">Recent Alerts</h2>
          <div className="meds-list">
            {recentAlerts.map((alert) => (
              <div key={alert.id} className="med-row">
                <div>
                  <div className="med-row-name">{alert.title}</div>
                  <div className="med-row-meta">
                    {alert.type} • {alert.severity} • {new Date(alert.createdAt).toLocaleDateString()}
                  </div>
                </div>
                <span className={`status-pill ${alert.status === 'Active' ? 'critical' : 'normal'}`}>
                  {alert.status}
                </span>
              </div>
            ))}
          </div>
        </section>
      )}

      <section>
        <h2 className="quick-access-heading">Quick Access Features</h2>
        <div className="quick-access-grid">
          <Link to="/wound-tracker" className="quick-card">
            <span className="quick-card-icon">🩹</span>
            <span className="quick-card-title">Wound Tracker</span>
            <span className="quick-card-desc">Track and manage wounds</span>
          </Link>
          <Link to="/health-checkup" className="quick-card">
            <span className="quick-card-icon">❤️</span>
            <span className="quick-card-title">Health Checkup</span>
            <span className="quick-card-desc">Record daily vitals</span>
          </Link>
          <Link to="/medicines" className="quick-card">
            <span className="quick-card-icon">⏰</span>
            <span className="quick-card-title">Medicines</span>
            <span className="quick-card-desc">Manage medications &amp; reminders</span>
          </Link>
          <Link to="/hospitals" className="quick-card">
            <span className="quick-card-icon">🗺️</span>
            <span className="quick-card-title">Hospitals</span>
            <span className="quick-card-desc">Find nearby hospitals</span>
          </Link>
          <Link to="/health-card" className="quick-card">
            <span className="quick-card-icon">🪪</span>
            <span className="quick-card-title">Health Card</span>
            <span className="quick-card-desc">View medical info</span>
          </Link>
          <Link to="/sos" className="quick-card">
            <span className="quick-card-icon">🚨</span>
            <span className="quick-card-title">SOS Alert</span>
            <span className="quick-card-desc">Emergency alert system</span>
          </Link>
        </div>
      </section>
    </div>
  );
}
