import express from 'express';
import jwt from 'jsonwebtoken';
import { db } from '../db.js';

const router = express.Router();
const JWT_SECRET = process.env.JWT_SECRET || 'secret';

const authMiddleware = (req: any, res: any, next: any) => {
  const token = req.headers.authorization?.split(' ')[1];
  if (!token) return res.status(401).json({ error: 'Unauthorized' });
  try {
    req.user = jwt.verify(token, JWT_SECRET);
    next();
  } catch (error) {
    res.status(401).json({ error: 'Invalid token' });
  }
};

router.post('/activate', authMiddleware, (req: any, res: any) => {
  const { key } = req.body;
  const userId = req.user.id;

  try {
    const keyStmt = db.prepare('SELECT * FROM activation_keys WHERE key = ?');
    const activationKey = keyStmt.get(key) as any;

    if (!activationKey) {
      return res.status(400).json({ error: 'Invalid activation key' });
    }

    if (activationKey.status !== 'active') {
      return res.status(400).json({ error: 'Key has already been used or is inactive' });
    }

    if (new Date(activationKey.expires_at) < new Date()) {
      return res.status(400).json({ error: 'Key has expired' });
    }

    // Update key status
    db.prepare('UPDATE activation_keys SET status = "used", used_by = ? WHERE key = ?').run(userId, key);
    
    // Update user role
    db.prepare('UPDATE users SET role = "Pro" WHERE id = ?').run(userId);

    res.json({ success: true, message: 'Account upgraded to Pro successfully!' });
  } catch (error) {
    res.status(500).json({ error: 'Server error' });
  }
});

router.post('/update', authMiddleware, (req: any, res: any) => {
  const { name } = req.body;
  const userId = req.user.id;

  try {
    db.prepare('UPDATE users SET name = ? WHERE id = ?').run(name, userId);
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: 'Failed to update profile' });
  }
});

router.post('/delete', authMiddleware, (req: any, res: any) => {
  const userId = req.user.id;

  try {
    db.prepare('DELETE FROM idea_usage WHERE user_id = ?').run(userId);
    db.prepare('UPDATE activation_keys SET used_by = NULL WHERE used_by = ?').run(userId);
    db.prepare('DELETE FROM users WHERE id = ?').run(userId);
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: 'Failed to delete account' });
  }
});

// Admin route to generate keys
router.post('/generate-key', authMiddleware, (req: any, res: any) => {
  const userId = req.user.id;
  
  const userStmt = db.prepare('SELECT role FROM users WHERE id = ?');
  const user = userStmt.get(userId) as any;
  
  if (user.role !== 'Admin') {
    return res.status(403).json({ error: 'Forbidden' });
  }

  const key = 'PRO-' + crypto.randomUUID().split('-')[0].toUpperCase();
  const expiresAt = new Date();
  expiresAt.setDate(expiresAt.getDate() + 30); // 30 days expiry

  try {
    db.prepare('INSERT INTO activation_keys (key, expires_at) VALUES (?, ?)').run(key, expiresAt.toISOString());
    res.json({ key, expiresAt });
  } catch (error) {
    res.status(500).json({ error: 'Failed to generate key' });
  }
});

export default router;
