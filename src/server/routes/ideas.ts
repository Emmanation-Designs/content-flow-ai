import express from 'express';
import jwt from 'jsonwebtoken';
import { db } from '../db.js';
import OpenAI from 'openai';

const router = express.Router();
const JWT_SECRET = process.env.JWT_SECRET || 'secret';

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY
});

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

router.post('/generate', authMiddleware, async (req: any, res: any) => {
  const { topic } = req.body;
  const userId = req.user.id;
  const today = new Date().toISOString().split('T')[0];

  try {
    // Check user role
    const userStmt = db.prepare('SELECT role FROM users WHERE id = ?');
    const user = userStmt.get(userId) as any;
    
    if (user.role === 'Free') {
      const usageStmt = db.prepare('SELECT count FROM idea_usage WHERE user_id = ? AND date = ?');
      const usage = usageStmt.get(userId, today) as any;
      
      if (usage && usage.count >= 5) {
        return res.status(403).json({ error: 'Daily limit reached' });
      }
      
      if (usage) {
        db.prepare('UPDATE idea_usage SET count = count + 1 WHERE user_id = ? AND date = ?').run(userId, today);
      } else {
        db.prepare('INSERT INTO idea_usage (user_id, date, count) VALUES (?, ?, 1)').run(userId, today);
      }
    }

    // Generate ideas
    const response = await openai.chat.completions.create({
      model: "gpt-4o-mini",
      messages: [
        {
          role: "system",
          content: "You are a creative assistant that generates engaging social media content ideas."
        },
        {
          role: "user",
          content: `Generate 10 content ideas about: ${topic}`
        }
      ]
    });
    
    let ideas = [];
    try {
      const content = response.choices[0].message.content || '[]';
      // Try to parse JSON if the model returns it
      const match = content.match(/\[[\s\S]*\]/);
      if (match) {
        ideas = JSON.parse(match[0]);
      } else {
        // Fallback if model doesn't return perfect JSON
        ideas = content.split('\n').filter(line => line.trim().length > 0).map(line => line.replace(/^- /, '').replace(/^\d+\.\s/, '')) || [];
      }
    } catch (e) {
      // Fallback
      ideas = response.choices[0].message.content?.split('\n').filter(line => line.trim().length > 0).map(line => line.replace(/^- /, '').replace(/^\d+\.\s/, '')) || [];
    }

    res.json({ ideas });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Failed to generate ideas' });
  }
});

router.get('/usage', authMiddleware, (req: any, res: any) => {
  const userId = req.user.id;
  const today = new Date().toISOString().split('T')[0];
  
  const userStmt = db.prepare('SELECT role FROM users WHERE id = ?');
  const user = userStmt.get(userId) as any;
  
  if (user.role === 'Pro' || user.role === 'Admin') {
    return res.json({ remaining: 'Unlimited', role: user.role });
  }
  
  const usageStmt = db.prepare('SELECT count FROM idea_usage WHERE user_id = ? AND date = ?');
  const usage = usageStmt.get(userId, today) as any;
  const count = usage ? usage.count : 0;
  
  res.json({ remaining: Math.max(0, 5 - count), role: user.role });
});

export default router;
