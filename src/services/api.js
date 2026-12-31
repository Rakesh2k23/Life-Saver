import { mockData } from './mockData';

const DB_KEY = 'lifesaver_db';
const TOKEN_KEY = 'authToken';
const USER_KEY = 'authUser';

const delay = (ms = 150) => new Promise((resolve) => setTimeout(resolve, ms));

const deepClone = (obj) => JSON.parse(JSON.stringify(obj));

const createApiError = (status, message) => {
  const err = new Error(message);
  err.response = { status, data: { message } };
  return err;
};

const getDB = () => {
  const raw = localStorage.getItem(DB_KEY);
  if (!raw) {
    const seeded = deepClone(mockData);
    localStorage.setItem(DB_KEY, JSON.stringify(seeded));
    return seeded;
  }
  return JSON.parse(raw);
};

const saveDB = (db) => {
  localStorage.setItem(DB_KEY, JSON.stringify(db));
};

const toPublicUser = (user) => {
  if (!user) return null;
  const {
    id,
    name,
    email,
    phone,
    age,
    gender,
    bloodGroup,
    allergies,
    medicalConditions,
    emergencyContacts,
  } = user;
  return {
    id,
    name,
    email,
    phone,
    age,
    gender,
    bloodGroup: bloodGroup || '',
    allergies: allergies || [],
    medicalConditions: medicalConditions || [],
    emergencyContacts: emergencyContacts || [],
  };
};

const getCurrentUserFromToken = (db) => {
  const token = localStorage.getItem(TOKEN_KEY);
  if (!token || !token.startsWith('demo-token.')) {
    throw createApiError(401, 'Authentication required. Please log in.');
  }
  const userId = token.slice('demo-token.'.length);
  const user = db.users.find((u) => u.id === userId);
  if (!user) {
    throw createApiError(401, 'Session expired or invalid token.');
  }
  return user;
};

const generateId = (prefix) => `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;

const haversineKm = (lat1, lon1, lat2, lon2) => {
  const toRad = (deg) => (deg * Math.PI) / 180;
  const R = 6371;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) * Math.sin(dLon / 2);
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
};

export function resetDemoData() {
  const seeded = deepClone(mockData);
  localStorage.setItem(DB_KEY, JSON.stringify(seeded));
  localStorage.removeItem(TOKEN_KEY);
  localStorage.removeItem(USER_KEY);
  return { data: { message: 'Demo data reset to defaults.' }, status: 200 };
}

export const authAPI = {
  async register({ name, email, phone, password, age, gender }) {
    await delay();
    if (!name || !email || !phone || !password || !age || !gender) {
      throw createApiError(400, 'All fields are required.');
    }
    const db = getDB();
    const exists = db.users.some((u) => u.email.toLowerCase() === email.trim().toLowerCase());
    if (exists) {
      throw createApiError(409, 'An account with this email already exists.');
    }
    const newUser = {
      id: generateId('usr'),
      name: name.trim(),
      email: email.trim().toLowerCase(),
      phone: phone.trim(),
      password,
      age: Number(age),
      gender,
      bloodGroup: '',
      allergies: [],
      medicalConditions: [],
      emergencyContacts: [],
      createdAt: new Date().toISOString(),
    };
    db.users.push(newUser);
    saveDB(db);
    const token = `demo-token.${newUser.id}`;
    const publicUser = toPublicUser(newUser);
    localStorage.setItem(TOKEN_KEY, token);
    localStorage.setItem(USER_KEY, JSON.stringify(publicUser));
    return { data: { token, user: publicUser }, status: 200 };
  },

  async login({ email, password }) {
    await delay();
    if (!email || !password) {
      throw createApiError(400, 'Email and password are required.');
    }
    const db = getDB();
    const user = db.users.find((u) => u.email.toLowerCase() === email.trim().toLowerCase());
    if (!user || user.password !== password) {
      throw createApiError(401, 'Invalid email or password.');
    }
    const token = `demo-token.${user.id}`;
    const publicUser = toPublicUser(user);
    localStorage.setItem(TOKEN_KEY, token);
    localStorage.setItem(USER_KEY, JSON.stringify(publicUser));
    return { data: { token, user: publicUser }, status: 200 };
  },

  async getProfile() {
    await delay();
    const db = getDB();
    const user = getCurrentUserFromToken(db);
    const publicUser = toPublicUser(user);
    localStorage.setItem(USER_KEY, JSON.stringify(publicUser));
    return { data: publicUser, status: 200 };
  },

  async updateProfile(payload) {
    await delay();
    const db = getDB();
    const user = getCurrentUserFromToken(db);
    const allowed = [
      'name',
      'phone',
      'age',
      'gender',
      'bloodGroup',
      'allergies',
      'medicalConditions',
      'emergencyContacts',
    ];
    for (const key of allowed) {
      if (payload[key] !== undefined) {
        user[key] = key === 'age' ? Number(payload[key]) : payload[key];
      }
    }
    saveDB(db);
    const publicUser = toPublicUser(user);
    localStorage.setItem(USER_KEY, JSON.stringify(publicUser));
    return { data: publicUser, status: 200 };
  },
};

export const woundAPI = {
  async createWound(payload) {
    await delay();
    const db = getDB();
    const user = getCurrentUserFromToken(db);
    const now = new Date().toISOString();
    const record = {
      id: generateId('wnd'),
      userId: user.id,
      patientName: payload.patientName || user.name,
      patientId: payload.patientId || `PT-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`,
      woundType: payload.woundType || 'Laceration',
      location: payload.location || '',
      description: payload.description || '',
      severity: payload.severity || 'Minor',
      status: payload.status || 'Fresh',
      medicalHistory: payload.medicalHistory || [],
      treatment: payload.treatment || '',
      medications: payload.medications || [],
      notes: payload.notes || '',
      images: payload.images || [],
      createdAt: now,
      updatedAt: now,
      lastCheckup: now,
    };
    db.woundRecords.unshift(record);
    saveDB(db);
    return { data: record, status: 200 };
  },

  async getWounds() {
    await delay();
    const db = getDB();
    const user = getCurrentUserFromToken(db);
    const wounds = db.woundRecords
      .filter((w) => w.userId === user.id)
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    return { data: wounds, status: 200 };
  },

  async getWoundById(id) {
    await delay();
    const db = getDB();
    const user = getCurrentUserFromToken(db);
    const wound = db.woundRecords.find((w) => w.id === id && w.userId === user.id);
    if (!wound) throw createApiError(404, 'Wound record not found.');
    return { data: wound, status: 200 };
  },

  async updateWound(id, payload) {
    await delay();
    const db = getDB();
    const user = getCurrentUserFromToken(db);
    const idx = db.woundRecords.findIndex((w) => w.id === id && w.userId === user.id);
    if (idx === -1) throw createApiError(404, 'Wound record not found.');
    db.woundRecords[idx] = {
      ...db.woundRecords[idx],
      ...payload,
      updatedAt: new Date().toISOString(),
    };
    saveDB(db);
    return { data: db.woundRecords[idx], status: 200 };
  },

  async deleteWound(id) {
    await delay();
    const db = getDB();
    const user = getCurrentUserFromToken(db);
    const before = db.woundRecords.length;
    db.woundRecords = db.woundRecords.filter((w) => !(w.id === id && w.userId === user.id));
    if (db.woundRecords.length === before) throw createApiError(404, 'Wound record not found.');
    saveDB(db);
    return { data: { message: 'Wound record deleted.' }, status: 200 };
  },
};

const classifyVitals = ({ temperature, heartRate, spO2 }) => {
  const temp = Number(temperature);
  const hr = Number(heartRate);
  const o2 = Number(spO2);
  if (temp > 39.5 || hr > 120 || o2 < 90) return 'Critical';
  if (temp > 38.5 || hr > 100 || o2 < 95) return 'Warning';
  return 'Normal';
};

export const healthAPI = {
  async createHealthRecord(payload) {
    await delay();
    const db = getDB();
    const user = getCurrentUserFromToken(db);
    const status = classifyVitals(payload);
    const now = new Date().toISOString();
    const record = {
      id: generateId('hlt'),
      userId: user.id,
      temperature: Number(payload.temperature),
      heartRate: Number(payload.heartRate),
      bloodPressure: payload.bloodPressure || '120/80',
      spO2: Number(payload.spO2),
      symptoms: payload.symptoms || [],
      notes: payload.notes || '',
      status,
      createdAt: now,
    };
    db.healthRecords.unshift(record);

    if (status !== 'Normal') {
      const alert = {
        id: generateId('alt'),
        userId: user.id,
        type: 'HealthAlert',
        severity: status === 'Critical' ? 'Critical' : 'High',
        title: `${status} vitals detected`,
        description: `Temperature ${record.temperature}°C, Heart Rate ${record.heartRate} bpm, SpO₂ ${record.spO2}%. Emergency contacts were notified automatically.`,
        location: 'Recorded from Health Checkup',
        recipientContacts: deepClone(user.emergencyContacts || []),
        status: 'Active',
        createdAt: now,
      };
      db.emergencyAlerts.unshift(alert);
    }

    saveDB(db);
    return { data: record, status: 200 };
  },

  async getHealthRecords() {
    await delay();
    const db = getDB();
    const user = getCurrentUserFromToken(db);
    const records = db.healthRecords
      .filter((r) => r.userId === user.id)
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
      .slice(0, 30);
    return { data: records, status: 200 };
  },

  async getHealthTimeline(days = 30) {
    await delay();
    const db = getDB();
    const user = getCurrentUserFromToken(db);
    const cutoff = new Date();
    cutoff.setDate(cutoff.getDate() - days);
    const records = db.healthRecords
      .filter((r) => r.userId === user.id && new Date(r.createdAt) >= cutoff)
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    return { data: records, status: 200 };
  },

  async deleteHealthRecord(id) {
    await delay();
    const db = getDB();
    const user = getCurrentUserFromToken(db);
    db.healthRecords = db.healthRecords.filter((r) => !(r.id === id && r.userId === user.id));
    saveDB(db);
    return { data: { message: 'Health record deleted.' }, status: 200 };
  },
};

export const medicationAPI = {
  async addMedication(payload) {
    await delay();
    const db = getDB();
    const user = getCurrentUserFromToken(db);
    const med = {
      id: generateId('med'),
      userId: user.id,
      medicineName: payload.medicineName,
      dosage: payload.dosage,
      frequency: payload.frequency || 'Once daily',
      times: payload.times || [],
      startDate: payload.startDate || new Date().toISOString().slice(0, 10),
      endDate: payload.endDate || '',
      prescribedBy: payload.prescribedBy || '',
      reason: payload.reason || '',
      sideEffects: payload.sideEffects || [],
      instructions: payload.instructions || '',
      remindersEnabled: payload.remindersEnabled ?? true,
      status: payload.status || 'Active',
      createdAt: new Date().toISOString(),
    };
    db.medications.unshift(med);
    saveDB(db);
    return { data: med, status: 200 };
  },

  async getMedications() {
    await delay();
    const db = getDB();
    const user = getCurrentUserFromToken(db);
    const meds = db.medications
      .filter((m) => m.userId === user.id)
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    return { data: meds, status: 200 };
  },

  async getActiveMedications() {
    await delay();
    const db = getDB();
    const user = getCurrentUserFromToken(db);
    const meds = db.medications.filter((m) => m.userId === user.id && m.status === 'Active');
    return { data: meds, status: 200 };
  },

  async updateMedication(id, payload) {
    await delay();
    const db = getDB();
    const user = getCurrentUserFromToken(db);
    const idx = db.medications.findIndex((m) => m.id === id && m.userId === user.id);
    if (idx === -1) throw createApiError(404, 'Medication not found.');
    db.medications[idx] = { ...db.medications[idx], ...payload };
    saveDB(db);
    return { data: db.medications[idx], status: 200 };
  },

  async deleteMedication(id) {
    await delay();
    const db = getDB();
    const user = getCurrentUserFromToken(db);
    db.medications = db.medications.filter((m) => !(m.id === id && m.userId === user.id));
    saveDB(db);
    return { data: { message: 'Medication deleted.' }, status: 200 };
  },

  async sendReminder(id) {
    await delay();
    const db = getDB();
    const user = getCurrentUserFromToken(db);
    const med = db.medications.find((m) => m.id === id && m.userId === user.id);
    if (!med) throw createApiError(404, 'Medication not found.');
    return {
      data: {
        message: `Simulated reminder sent for ${med.medicineName} (${med.dosage}) to ${user.phone}.`,
      },
      status: 200,
    };
  },
};

export const emergencyAPI = {
  async triggerSOS(payload = {}) {
    await delay(400);
    const db = getDB();
    const user = getCurrentUserFromToken(db);
    const contacts = user.emergencyContacts || [];
    const now = new Date().toISOString();
    const alert = {
      id: generateId('alt'),
      userId: user.id,
      type: 'SOS',
      severity: 'Critical',
      title: payload.title || 'SOS Emergency!',
      description: payload.description || 'Emergency SOS has been triggered!',
      location: payload.location || 'User Location',
      recipientContacts: deepClone(contacts),
      status: 'Active',
      createdAt: now,
    };
    db.emergencyAlerts.unshift(alert);
    saveDB(db);
    const message =
      contacts.length > 0
        ? `SOS recorded! ${contacts.length} emergency contact(s) would be notified (${contacts.map((c) => c.name).join(', ')}).`
        : 'SOS recorded! No emergency contacts configured — please add contacts in your Profile.';
    return { data: { alert, message, notifiedCount: contacts.length }, status: 200 };
  },

  async getAlerts() {
    await delay();
    const db = getDB();
    const user = getCurrentUserFromToken(db);
    const alerts = db.emergencyAlerts
      .filter((a) => a.userId === user.id)
      .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    return { data: alerts, status: 200 };
  },

  async updateAlertStatus(id, status) {
    await delay();
    const db = getDB();
    const user = getCurrentUserFromToken(db);
    const idx = db.emergencyAlerts.findIndex((a) => a.id === id && a.userId === user.id);
    if (idx === -1) throw createApiError(404, 'Alert not found.');
    db.emergencyAlerts[idx].status = status;
    if (status === 'Resolved') {
      db.emergencyAlerts[idx].resolvedAt = new Date().toISOString();
    }
    saveDB(db);
    return { data: db.emergencyAlerts[idx], status: 200 };
  },

  async createHealthAlert(payload) {
    await delay();
    const db = getDB();
    const user = getCurrentUserFromToken(db);
    const alert = {
      id: generateId('alt'),
      userId: user.id,
      type: 'HealthAlert',
      severity: payload.severity || 'High',
      title: payload.title || 'Health Alert',
      description: payload.description || '',
      location: payload.location || 'User Location',
      recipientContacts: deepClone(user.emergencyContacts || []),
      status: 'Active',
      createdAt: new Date().toISOString(),
    };
    db.emergencyAlerts.unshift(alert);
    saveDB(db);
    return { data: alert, status: 200 };
  },
};

export const hospitalAPI = {
  async getAllHospitals() {
    await delay();
    const db = getDB();
    const list = [...db.hospitals].sort((a, b) => b.rating - a.rating);
    return { data: list, status: 200 };
  },

  async searchHospitals(query = '', type = '', city = '') {
    await delay();
    const db = getDB();
    const q = query.trim().toLowerCase();
    const c = city.trim().toLowerCase();
    const filtered = db.hospitals
      .filter((h) => {
        if (type && h.type !== type) return false;
        if (c && !h.city.toLowerCase().includes(c)) return false;
        if (!q) return true;
        const haystack = [
          h.name,
          h.address,
          ...(h.services || []),
          ...(h.specialties || []),
        ]
          .join(' ')
          .toLowerCase();
        return haystack.includes(q);
      })
      .sort((a, b) => b.rating - a.rating);
    return { data: filtered, status: 200 };
  },

  async getNearbyHospitals(lat, lng, radiusKm = 10) {
    await delay();
    const db = getDB();
    const nearby = db.hospitals
      .map((h) => ({
        ...h,
        distanceKm: Number(haversineKm(lat, lng, h.location.lat, h.location.lng).toFixed(2)),
      }))
      .filter((h) => h.distanceKm <= radiusKm)
      .sort((a, b) => a.distanceKm - b.distanceKm);
    return { data: nearby, status: 200 };
  },

  async getHospitalById(id) {
    await delay();
    const db = getDB();
    const hospital = db.hospitals.find((h) => h.id === id);
    if (!hospital) throw createApiError(404, 'Hospital not found.');
    return { data: hospital, status: 200 };
  },

  async addReview(hospitalId, { rating, comment }) {
    await delay();
    const db = getDB();
    const user = getCurrentUserFromToken(db);
    const hospital = db.hospitals.find((h) => h.id === hospitalId);
    if (!hospital) throw createApiError(404, 'Hospital not found.');
    hospital.reviews.unshift({
      id: generateId('rev'),
      userName: user.name,
      rating: Number(rating),
      comment,
      createdAt: new Date().toISOString(),
    });
    const total = hospital.reviews.reduce((sum, r) => sum + r.rating, 0);
    hospital.rating = Number((total / hospital.reviews.length).toFixed(1));
    saveDB(db);
    return { data: hospital, status: 200 };
  },
};
