// server.js
const express = require('express');
const cors = require('cors');
const admin = require('firebase-admin');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());

// Initialize Firebase Admin SDK
// Download your service account key from Firebase Console
// Go to Project Settings > Service Accounts > Generate New Private Key
const serviceAccount = require('./serviceAccountKey.json');

admin.initializeApp({
  credential: admin.credential.cert(serviceAccount)
});

const db = admin.firestore();
const acronymsCollection = db.collection('acronyms');

// Routes

// GET all acronyms
app.get('/api/acronyms', async (req, res) => {
  try {
    const snapshot = await acronymsCollection.get();
    const acronyms = [];
    
    snapshot.forEach((doc, index) => {
      acronyms.push({
        id: index + 1,
        docId: doc.id,
        acronym: doc.data().acronym,
        fullform: doc.data().fullform
      });
    });
    
    res.json({ success: true, data: acronyms });
  } catch (error) {
    console.error('Error fetching acronyms:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

// GET single acronym by name
app.get('/api/acronym/:name', async (req, res) => {
  try {
    const acronymName = req.params.name.toUpperCase();
    const snapshot = await acronymsCollection
      .where('acronym', '==', acronymName)
      .get();
    
    if (snapshot.empty) {
      return res.status(404).json({ 
        success: false, 
        message: 'Acronym not found in database' 
      });
    }
    
    const doc = snapshot.docs[0];
    res.json({
      success: true,
      data: {
        acronym: doc.data().acronym,
        fullform: doc.data().fullform
      }
    });
  } catch (error) {
    console.error('Error fetching acronym:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

// POST new acronym
app.post('/api/acronym', async (req, res) => {
  try {
    const { acronym, fullform } = req.body;
    
    if (!acronym || !fullform) {
      return res.status(400).json({ 
        success: false, 
        message: 'Acronym and fullform are required' 
      });
    }
    
    // Check if acronym already exists
    const existing = await acronymsCollection
      .where('acronym', '==', acronym.toUpperCase())
      .get();
    
    if (!existing.empty) {
      return res.status(409).json({ 
        success: false, 
        message: 'Acronym already exists' 
      });
    }
    
    const docRef = await acronymsCollection.add({
      acronym: acronym.toUpperCase(),
      fullform: fullform,
      createdAt: admin.firestore.FieldValue.serverTimestamp()
    });
    
    res.status(201).json({
      success: true,
      message: 'Acronym added successfully',
      data: { id: docRef.id, acronym: acronym.toUpperCase(), fullform }
    });
  } catch (error) {
    console.error('Error adding acronym:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

// PUT update acronym
app.put('/api/acronym/:id', async (req, res) => {
  try {
    const { fullform } = req.body;
    const docId = req.params.id;
    
    if (!fullform) {
      return res.status(400).json({ 
        success: false, 
        message: 'Fullform is required' 
      });
    }
    
    await acronymsCollection.doc(docId).update({
      fullform: fullform,
      updatedAt: admin.firestore.FieldValue.serverTimestamp()
    });
    
    res.json({
      success: true,
      message: 'Acronym updated successfully'
    });
  } catch (error) {
    console.error('Error updating acronym:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

// DELETE acronym
app.delete('/api/acronym/:id', async (req, res) => {
  try {
    const docId = req.params.id;
    await acronymsCollection.doc(docId).delete();
    
    res.json({
      success: true,
      message: 'Acronym deleted successfully'
    });
  } catch (error) {
    console.error('Error deleting acronym:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

// POST add sample data
app.post('/api/seed', async (req, res) => {
  try {
    const sampleData = [
      { acronym: 'RAM', fullform: 'Random Access Memory' },
      { acronym: 'CPU', fullform: 'Central Processing Unit' },
      { acronym: 'GPU', fullform: 'Graphics Processing Unit' },
      { acronym: 'SSD', fullform: 'Solid State Drive' },
      { acronym: 'HDD', fullform: 'Hard Disk Drive' },
      { acronym: 'USB', fullform: 'Universal Serial Bus' },
      { acronym: 'HTML', fullform: 'HyperText Markup Language' },
      { acronym: 'CSS', fullform: 'Cascading Style Sheets' },
      { acronym: 'API', fullform: 'Application Programming Interface' },
      { acronym: 'URL', fullform: 'Uniform Resource Locator' }
    ];
    
    const batch = db.batch();
    
    for (const item of sampleData) {
      const docRef = acronymsCollection.doc();
      batch.set(docRef, {
        ...item,
        createdAt: admin.firestore.FieldValue.serverTimestamp()
      });
    }
    
    await batch.commit();
    
    res.json({
      success: true,
      message: 'Sample data added successfully',
      count: sampleData.length
    });
  } catch (error) {
    console.error('Error seeding data:', error);
    res.status(500).json({ success: false, error: error.message });
  }
});

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'OK', timestamp: new Date().toISOString() });
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});