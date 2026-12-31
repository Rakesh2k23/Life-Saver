import { useEffect, useState } from 'react';
import { hospitalAPI } from '../services/api';
import './PageStyles.css';

export default function HospitalFinder() {
  const [hospitals, setHospitals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState('');
  const [type, setType] = useState('');
  const [city, setCity] = useState('');
  const [geoMessage, setGeoMessage] = useState('');

  const loadAll = async () => {
    setLoading(true);
    try {
      const res = await hospitalAPI.getAllHospitals();
      setHospitals(res.data);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAll();
  }, []);

  const handleSearch = async (e) => {
    e.preventDefault();
    setGeoMessage('');
    setLoading(true);
    try {
      const res = await hospitalAPI.searchHospitals(query, type, city);
      setHospitals(res.data);
    } finally {
      setLoading(false);
    }
  };

  const handleFindNearby = () => {
    if (!navigator.geolocation) {
      setGeoMessage('Geolocation is not supported by your browser.');
      return;
    }
    setGeoMessage('Locating you...');
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const { latitude, longitude } = pos.coords;
        const res = await hospitalAPI.getNearbyHospitals(latitude, longitude, 20);
        setHospitals(res.data);
        setGeoMessage(
          `Showing hospitals within 20 km of your location (${latitude.toFixed(3)}, ${longitude.toFixed(3)}).`
        );
      },
      () => {
        setGeoMessage('Location access denied. Showing all hospitals.');
        loadAll();
      }
    );
  };

  return (
    <div className="page-container">
      <div className="page-header-bar">
        <h1>🏥 Find Hospitals</h1>
        <button type="button" className="btn-secondary" onClick={handleFindNearby}>
          📍 Find Nearby
        </button>
      </div>

      <form className="form-panel" onSubmit={handleSearch}>
        <h2>Search Hospitals</h2>
        <div className="form-grid">
          <div className="form-group">
            <label>Search</label>
            <input
              type="text"
              placeholder="Hospital name or service..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </div>
          <div className="form-group">
            <label>Type</label>
            <select value={type} onChange={(e) => setType(e.target.value)}>
              <option value="">All Types</option>
              <option value="Government">Government</option>
              <option value="Private">Private</option>
              <option value="Ambulance">Ambulance</option>
            </select>
          </div>
          <div className="form-group">
            <label>City</label>
            <input
              type="text"
              placeholder="City name..."
              value={city}
              onChange={(e) => setCity(e.target.value)}
            />
          </div>
        </div>
        <div className="form-actions">
          <button type="submit" className="btn-primary">
            Search
          </button>
        </div>
      </form>

      {geoMessage && <div className="toast-banner success">{geoMessage}</div>}

      {loading ? (
        <div className="page-loading">Loading hospitals...</div>
      ) : hospitals.length === 0 ? (
        <div className="form-panel">No hospitals matched your search.</div>
      ) : (
        hospitals.map((h) => (
          <div key={h.id} className="record-card">
            <div className="record-card-header">
              <div>
                <div className="record-card-title">{h.name}</div>
                <div className="record-card-subtitle">
                  {h.address} • {h.city}
                  {h.distanceKm !== undefined ? ` • ${h.distanceKm} km away` : ''}
                </div>
              </div>
              <span className="badge badge-rating">⭐ {h.rating}</span>
            </div>

            <div className="record-card-body">
              <div>
                <span className="record-field-label">Phone:</span>
                {h.phone}
              </div>
              <div>
                <span className="record-field-label">Email:</span>
                {h.email}
              </div>
              <div>
                <span className="record-field-label">Website:</span>
                {h.website}
              </div>
              <div>
                <span className="record-field-label">Type:</span>
                {h.type}
              </div>
              <div>
                <span className="record-field-label">Specialties:</span>
                {h.specialties?.join(', ')}
              </div>
              <div>
                <span className="record-field-label">Services:</span>
                {h.services?.join(', ')}
              </div>
            </div>
          </div>
        ))
      )}
    </div>
  );
}
