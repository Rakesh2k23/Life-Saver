import { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { authAPI } from '../services/api';
import './PageStyles.css';

export default function Profile() {
  const { user, setUser } = useAuth();
  const [name, setName] = useState(user?.name || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [age, setAge] = useState(user?.age || '');
  const [gender, setGender] = useState(user?.gender || 'Female');
  const [bloodGroup, setBloodGroup] = useState(user?.bloodGroup || '');
  const [allergiesText, setAllergiesText] = useState((user?.allergies || []).join(', '));
  const [conditionsText, setConditionsText] = useState(
    (user?.medicalConditions || []).join(', ')
  );
  const [contacts, setContacts] = useState(user?.emergencyContacts || []);
  const [newContact, setNewContact] = useState({ name: '', phone: '', relation: '' });
  const [saving, setSaving] = useState(false);
  const [savedMsg, setSavedMsg] = useState('');

  const handleAddContact = () => {
    if (!newContact.name.trim() || !newContact.phone.trim()) return;
    setContacts((prev) => [...prev, { ...newContact }]);
    setNewContact({ name: '', phone: '', relation: '' });
  };

  const handleRemoveContact = (idx) => {
    setContacts((prev) => prev.filter((_, i) => i !== idx));
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    setSavedMsg('');
    try {
      const res = await authAPI.updateProfile({
        name,
        phone,
        age: Number(age),
        gender,
        bloodGroup,
        allergies: allergiesText
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean),
        medicalConditions: conditionsText
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean),
        emergencyContacts: contacts,
      });
      setUser(res.data);
      setSavedMsg('Profile updated successfully.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="page-container" style={{ maxWidth: '720px', margin: '0 auto' }}>
      <div className="page-header-bar">
        <h1>👤 My Profile</h1>
      </div>

      {savedMsg && <div className="toast-banner success">{savedMsg}</div>}

      <form className="form-panel" onSubmit={handleSave}>
        <h2>Personal Information</h2>
        <div className="form-grid" style={{ marginBottom: '20px' }}>
          <div className="form-group">
            <label>Full Name</label>
            <input type="text" value={name} onChange={(e) => setName(e.target.value)} required />
          </div>
          <div className="form-group">
            <label>Phone</label>
            <input type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} required />
          </div>
          <div className="form-group">
            <label>Age</label>
            <input type="number" value={age} onChange={(e) => setAge(e.target.value)} required />
          </div>
          <div className="form-group">
            <label>Gender</label>
            <select value={gender} onChange={(e) => setGender(e.target.value)}>
              <option value="Female">Female</option>
              <option value="Male">Male</option>
              <option value="Other">Other</option>
            </select>
          </div>
        </div>

        <h2>Medical Information</h2>
        <div className="form-grid" style={{ marginBottom: '20px' }}>
          <div className="form-group full-width">
            <label>Blood Group</label>
            <select value={bloodGroup} onChange={(e) => setBloodGroup(e.target.value)}>
              <option value="">Select Blood Group</option>
              {['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'].map((bg) => (
                <option key={bg} value={bg}>
                  {bg}
                </option>
              ))}
            </select>
          </div>
          <div className="form-group full-width">
            <label>Allergies (comma-separated)</label>
            <input
              type="text"
              value={allergiesText}
              onChange={(e) => setAllergiesText(e.target.value)}
            />
          </div>
          <div className="form-group full-width">
            <label>Medical Conditions (comma-separated)</label>
            <input
              type="text"
              value={conditionsText}
              onChange={(e) => setConditionsText(e.target.value)}
            />
          </div>
        </div>

        <h2>Emergency Contacts</h2>
        <div className="form-grid" style={{ marginBottom: '12px' }}>
          <div className="form-group">
            <label>Name</label>
            <input
              type="text"
              placeholder="Contact name"
              value={newContact.name}
              onChange={(e) => setNewContact({ ...newContact, name: e.target.value })}
            />
          </div>
          <div className="form-group">
            <label>Phone</label>
            <input
              type="tel"
              placeholder="Contact phone"
              value={newContact.phone}
              onChange={(e) => setNewContact({ ...newContact, phone: e.target.value })}
            />
          </div>
          <div className="form-group">
            <label>Relation</label>
            <input
              type="text"
              placeholder="e.g., Spouse, Parent"
              value={newContact.relation}
              onChange={(e) => setNewContact({ ...newContact, relation: e.target.value })}
            />
          </div>
          <div className="form-group" style={{ justifyContent: 'flex-end' }}>
            <button type="button" className="btn-secondary" onClick={handleAddContact}>
              Add Contact
            </button>
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginBottom: '18px' }}>
          {contacts.map((c, idx) => (
            <div
              key={idx}
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                padding: '10px 12px',
                background: '#f8f9fa',
                borderRadius: '6px',
              }}
            >
              <div>
                <strong>{c.name}</strong>
                <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>
                  {c.relation} • {c.phone}
                </div>
              </div>
              <button
                type="button"
                className="btn-danger"
                onClick={() => handleRemoveContact(idx)}
              >
                Remove
              </button>
            </div>
          ))}
        </div>

        <button type="submit" className="btn-primary" style={{ width: '100%' }} disabled={saving}>
          {saving ? 'Saving...' : 'Save Profile'}
        </button>
      </form>
    </div>
  );
}
