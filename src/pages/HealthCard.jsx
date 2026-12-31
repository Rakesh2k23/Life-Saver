import { useState } from 'react';
import QRCode from 'qrcode';
import { useAuth } from '../contexts/AuthContext';
import './HealthCard.css';
import './PageStyles.css';

export default function HealthCard() {
  const { user } = useAuth();
  const [qrDataUrl, setQrDataUrl] = useState('');

  const generateQR = async () => {
    const payload = {
      name: user?.name,
      bloodGroup: user?.bloodGroup || 'Not set',
      allergies: user?.allergies || [],
      medicalConditions: user?.medicalConditions || [],
      emergencyContacts: user?.emergencyContacts || [],
    };
    const url = await QRCode.toDataURL(JSON.stringify(payload), { width: 280, margin: 2 });
    setQrDataUrl(url);
  };

  const downloadPNG = () => {
    if (!qrDataUrl) return;
    const a = document.createElement('a');
    a.href = qrDataUrl;
    a.download = `${(user?.name || 'lifesaver').replace(/\s+/g, '_')}_health_qr.png`;
    a.click();
  };

  return (
    <div className="health-card-wrapper">
      <div className="health-card-shell">
        <div className="health-card-header">
          <h1>🪪 Digital Health Card</h1>
          <button type="button" className="btn-primary" onClick={generateQR}>
            {qrDataUrl ? 'Regenerate QR Code' : 'Generate QR Code'}
          </button>
        </div>

        <div className="health-card-body">
          <section>
            <div className="hc-section-title">Personal Information</div>
            <div className="hc-personal-grid">
              <div className="hc-info-box">
                <div className="hc-info-label">Name</div>
                <div className="hc-info-value">{user?.name}</div>
              </div>
              <div className="hc-info-box">
                <div className="hc-info-label">Email</div>
                <div className="hc-info-value">{user?.email}</div>
              </div>
              <div className="hc-info-box">
                <div className="hc-info-label">Phone</div>
                <div className="hc-info-value">{user?.phone}</div>
              </div>
              <div className="hc-info-box">
                <div className="hc-info-label">Age</div>
                <div className="hc-info-value">{user?.age}</div>
              </div>
            </div>
          </section>

          <section>
            <div className="hc-section-title">🩸 Medical Information</div>
            <div className="hc-medical-stack">
              <div className="hc-medical-banner">
                <div className="hc-medical-banner-label">Blood Group</div>
                <div className="hc-medical-banner-value blood">
                  {user?.bloodGroup || 'Not specified'}
                </div>
              </div>
              <div className="hc-medical-banner">
                <div className="hc-medical-banner-label">Allergies</div>
                <div className="hc-medical-banner-value">
                  {user?.allergies?.length ? user.allergies.join(', ') : 'None listed'}
                </div>
              </div>
              <div className="hc-medical-banner">
                <div className="hc-medical-banner-label">Medical Conditions</div>
                <div className="hc-medical-banner-value">
                  {user?.medicalConditions?.length
                    ? user.medicalConditions.join(', ')
                    : 'None listed'}
                </div>
              </div>
            </div>
          </section>

          <section>
            <div className="hc-section-title">📞 Emergency Contacts</div>
            {user?.emergencyContacts?.length > 0 ? (
              <div className="hc-contacts-list">
                {user.emergencyContacts.map((c, idx) => (
                  <div key={idx} className="hc-contact-row">
                    <div>
                      <strong>{c.name}</strong>
                      <div className="hc-info-label">{c.relation}</div>
                    </div>
                    <span className="hc-contact-phone">{c.phone}</span>
                  </div>
                ))}
              </div>
            ) : (
              <p className="hc-info-label">No emergency contacts added yet.</p>
            )}
          </section>

          {qrDataUrl && (
            <section className="hc-qr-section">
              <div className="hc-section-title">Emergency QR Code</div>
              <img src={qrDataUrl} alt="Digital Health Card QR Code" />
              <button type="button" className="btn-secondary" onClick={downloadPNG}>
                Download as PNG
              </button>
            </section>
          )}
        </div>
      </div>
    </div>
  );
}
