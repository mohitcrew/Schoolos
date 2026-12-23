import express from 'express';
import CmsConfig from '../models/CmsConfig.js';
import { authenticate, authorize, recordAudit } from '../middleware/auth.js';

const router = express.Router();

// Public CMS Read
router.get('/', async (req, res, next) => {
  try {
    let config = await CmsConfig.findOne({ key: 'PRIMARY' }).lean();
    if (!config) {
      config = await CmsConfig.create({ key: 'PRIMARY' });
    }
    res.json({ config });
  } catch (err) {
    next(err);
  }
});

// Admin CMS Update
router.put('/', authenticate, authorize('ADMIN'), async (req, res, next) => {
  try {
    const allowed = [
      'announcementText',
      'heroHeadline',
      'heroSubheadline',
      'contactEmail',
      'contactPhone',
      'admissionsOpen',
    ];
    const updates = { updatedBy: req.user._id };
    for (const key of allowed) {
      if (req.body[key] !== undefined) updates[key] = req.body[key];
    }

    const config = await CmsConfig.findOneAndUpdate(
      { key: 'PRIMARY' },
      updates,
      { new: true, upsert: true, runValidators: true }
    ).lean();

    await recordAudit(req, 'CMS_UPDATED', 'CmsConfig', 'PRIMARY', 'Updated public website CMS');
    res.json({ config });
  } catch (err) {
    next(err);
  }
});

export default router;
