import express from 'express';
import AuditLog from '../models/AuditLog.js';
import { authenticate, authorize } from '../middleware/auth.js';

const router = express.Router();

router.get('/', authenticate, authorize('ADMIN'), async (req, res, next) => {
  try {
    const { role, resourceType, search, fromDate, toDate, limit = 100 } = req.query;
    const filter = {};

    if (role && role !== 'ALL') filter.actorRole = role;
    if (resourceType && resourceType !== 'ALL') filter.resourceType = resourceType;
    if (fromDate || toDate) {
      filter.createdAt = {};
      if (fromDate) filter.createdAt.$gte = new Date(`${fromDate}T00:00:00.000Z`);
      if (toDate) filter.createdAt.$lte = new Date(`${toDate}T23:59:59.999Z`);
    }
    if (search) {
      const regex = new RegExp(search.trim(), 'i');
      filter.$or = [
        { action: regex },
        { actorEmail: regex },
        { resourceType: regex },
        { details: regex },
      ];
    }

    const parsedLimit = Math.min(200, Math.max(1, Number(limit) || 100));
    const logs = await AuditLog.find(filter).sort({ createdAt: -1 }).limit(parsedLimit).lean();
    res.json({ logs });
  } catch (err) {
    next(err);
  }
});

export default router;
