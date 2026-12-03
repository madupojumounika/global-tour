import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import User from './models/User.js';
import Booking from './models/Booking.js';
import Wishlist from './models/Wishlist.js';
import { requireAuth, resolveOwner, signAuthToken } from './middleware/auth.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const distDir = path.resolve(__dirname, '../dist');

let connectionPromise = null;

export async function connectDatabase() {
  if (mongoose.connection.readyState === 1) {
    return true;
  }

  const uri = process.env.MONGODB_URI;
  if (!uri) {
    console.warn('[GlobalTour API] MONGODB_URI not set in .env — running in API-offline fallback mode.');
    return false;
  }

  if (!connectionPromise) {
    connectionPromise = mongoose
      .connect(uri, { serverSelectionTimeoutMS: 5000 })
      .then(() => {
        console.log('[GlobalTour API] Connected to MongoDB.');
        return true;
      })
      .catch((err) => {
        connectionPromise = null;
        console.warn('[GlobalTour API] MongoDB connection failed:', err.message);
        return false;
      });
  }

  return connectionPromise;
}

export function createApp() {
  const app = express();

  app.use(cors());
  app.use(express.json({ limit: '1mb' }));

  const requireDatabase = async (req, res, next) => {
    if (mongoose.connection.readyState !== 1) {
      await connectDatabase();
    }
    if (mongoose.connection.readyState !== 1) {
      return res.status(503).json({
        error: 'MongoDB is not connected. Set MONGODB_URI in environment variables.'
      });
    }
    return next();
  };

  app.get('/api/health', async (req, res) => {
    await connectDatabase();
    const connected = mongoose.connection.readyState === 1;
    res.json({
      ok: true,
      backend: 'express',
      database: connected ? 'connected' : 'disconnected'
    });
  });

  // Auth: Register
  app.post('/api/auth/register', requireDatabase, async (req, res) => {
    try {
      const { name, email, password } = req.body || {};
      if (!name || !email || !password || password.length < 6) {
        return res.status(400).json({
          error: 'Name, valid email, and password (minimum 6 characters) are required.'
        });
      }

      const normalizedEmail = String(email).toLowerCase().trim();
      const existing = await User.findOne({ email: normalizedEmail });
      if (existing) {
        return res.status(409).json({ error: 'An account with this email already exists.' });
      }

      const passwordHash = await bcrypt.hash(password, 10);
      const user = await User.create({
        name: String(name).trim(),
        email: normalizedEmail,
        passwordHash
      });

      const token = signAuthToken(user);
      return res.status(201).json({
        token,
        user: {
          uid: user._id.toString(),
          displayName: user.name,
          email: user.email,
          isGuest: false,
          provider: 'mongodb'
        }
      });
    } catch (err) {
      return res.status(500).json({ error: err.message || 'Registration failed.' });
    }
  });

  // Auth: Login
  app.post('/api/auth/login', requireDatabase, async (req, res) => {
    try {
      const { email, password } = req.body || {};
      if (!email || !password) {
        return res.status(400).json({ error: 'Email and password are required.' });
      }

      const normalizedEmail = String(email).toLowerCase().trim();
      const user = await User.findOne({ email: normalizedEmail });
      if (!user) {
        return res.status(401).json({ error: 'Invalid email or password.' });
      }

      const valid = await bcrypt.compare(password, user.passwordHash);
      if (!valid) {
        return res.status(401).json({ error: 'Invalid email or password.' });
      }

      const token = signAuthToken(user);
      return res.json({
        token,
        user: {
          uid: user._id.toString(),
          displayName: user.name,
          email: user.email,
          isGuest: false,
          provider: 'mongodb'
        }
      });
    } catch (err) {
      return res.status(500).json({ error: err.message || 'Sign in failed.' });
    }
  });

  // Auth: Current user
  app.get('/api/auth/me', requireDatabase, requireAuth, async (req, res) => {
    try {
      const user = await User.findById(req.userId).select('-passwordHash');
      if (!user) {
        return res.status(404).json({ error: 'Account not found.' });
      }
      return res.json({
        user: {
          uid: user._id.toString(),
          displayName: user.name,
          email: user.email,
          isGuest: false,
          provider: 'mongodb'
        }
      });
    } catch (err) {
      return res.status(500).json({ error: err.message || 'Could not load profile.' });
    }
  });

  // Bookings: List (Authenticated users only)
  app.get('/api/bookings', requireDatabase, requireAuth, async (req, res) => {
    try {
      const ownerId = `user:${req.userId}`;
      const docs = await Booking.find({ ownerId }).sort({ bookedAt: -1 }).lean();
      const bookings = docs.map((d) => ({ ...d, id: d._id.toString() }));
      return res.json({ bookings });
    } catch (err) {
      return res.status(500).json({ error: err.message || 'Failed to load bookings.' });
    }
  });

  // Bookings: Create (Authenticated users only)
  app.post('/api/bookings', requireDatabase, requireAuth, async (req, res) => {
    try {
      const payload = req.body || {};
      if (!payload.title || !payload.travelDate || !payload.travelerName || !payload.travelerEmail) {
        return res.status(400).json({ error: 'Missing required booking fields.' });
      }

      const ownerId = `user:${req.userId}`;
      const bookingRef = `GT-${new Date().getFullYear()}-${Math.random()
        .toString(36)
        .substring(2, 6)
        .toUpperCase()}`;

      const created = await Booking.create({
        ...payload,
        ownerId,
        bookingRef,
        status: 'Confirmed',
        bookedAt: Date.now()
      });

      const obj = created.toObject();
      return res.status(201).json({
        booking: { ...obj, id: created._id.toString() }
      });
    } catch (err) {
      return res.status(500).json({ error: err.message || 'Failed to save booking.' });
    }
  });

  // Bookings: Delete (Authenticated users only)
  app.delete('/api/bookings/:id', requireDatabase, requireAuth, async (req, res) => {
    try {
      const ownerId = `user:${req.userId}`;
      const deleted = await Booking.findOneAndDelete({
        _id: req.params.id,
        ownerId
      });
      if (!deleted) {
        return res.status(404).json({ error: 'Booking not found.' });
      }
      return res.json({ ok: true, id: req.params.id });
    } catch (err) {
      return res.status(500).json({ error: err.message || 'Failed to delete booking.' });
    }
  });

  // Wishlist: Get
  app.get('/api/wishlist', requireDatabase, resolveOwner, async (req, res) => {
    try {
      const doc = await Wishlist.findOne({ ownerId: req.ownerId }).lean();
      return res.json({ ids: doc?.ids || [] });
    } catch (err) {
      return res.status(500).json({ error: err.message || 'Failed to load wishlist.' });
    }
  });

  // Wishlist: Save
  app.put('/api/wishlist', requireDatabase, resolveOwner, async (req, res) => {
    try {
      const ids = Array.isArray(req.body?.ids) ? req.body.ids.map(String) : [];
      const doc = await Wishlist.findOneAndUpdate(
        { ownerId: req.ownerId },
        { ownerId: req.ownerId, ids },
        { upsert: true, new: true }
      ).lean();
      return res.json({ ids: doc.ids });
    } catch (err) {
      return res.status(500).json({ error: err.message || 'Failed to save wishlist.' });
    }
  });

  if (!process.env.VERCEL && fs.existsSync(distDir)) {
    app.use(express.static(distDir));
    app.get('*', (req, res, next) => {
      if (req.path.startsWith('/api')) return next();
      return res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  return app;
}

const isMainModule =
  process.argv[1] && path.resolve(process.argv[1]) === path.resolve(__filename);

if (isMainModule) {
  const port = Number(process.env.PORT) || 5000;
  connectDatabase().then(() => {
    const app = createApp();
    app.listen(port, () => {
      console.log(`[GlobalTour API] Express server running on http://localhost:${port}`);
    });
  });
}
