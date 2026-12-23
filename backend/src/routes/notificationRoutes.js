import express from 'express';
import Notification from '../models/Notification.js';
import { authenticate } from '../middleware/auth.js';

const router = express.Router();

router.use(authenticate);

router.get('/', async (req, res, next) => {
  try {
    const existingCount = await Notification.countDocuments({ userId: req.user._id });
    if (existingCount === 0 && req.user.role === 'PARENT') {
      const linkedIds = req.user.linkedStudentIds || [];
      await Notification.create([
        {
          userId: req.user._id,
          studentId: linkedIds[1] || linkedIds[0] || null,
          category: 'EXAM',
          title: 'Intermediate MPC Term 1 Results Published',
          message: 'Published examination marks for Grade 12 MPC are now available in the Academics workspace.',
          actionPath: '/portal/parent/academics',
          read: false,
        },
        {
          userId: req.user._id,
          studentId: linkedIds[0] || null,
          category: 'ASSIGNMENT',
          title: 'New Grade 4 Assignment Posted',
          message: 'A new Mathematics practice assignment has been posted for Grade 4.',
          actionPath: '/portal/parent/academics',
          read: false,
        },
        {
          userId: req.user._id,
          studentId: linkedIds[1] || linkedIds[0] || null,
          category: 'FEE',
          title: 'Fee Ledger & Payment Ready',
          message: 'Review current fee balances and download payment receipts from Fees & Payments.',
          actionPath: '/portal/parent/fees',
          read: false,
        },
        {
          userId: req.user._id,
          studentId: null,
          category: 'EVENT',
          title: 'Annual STEM & Robotics Innovation Expo',
          message: 'Student-led robotics, applied physics, and humanities exhibitions across Primary through Intermediate.',
          actionPath: '/events/annual-stem-innovation-expo',
          read: true,
          readAt: new Date(),
        },
      ]);
    }

    const { category, unreadOnly } = req.query;
    const filter = { userId: req.user._id };
    if (category && category !== 'ALL') {
      filter.category = category;
    }
    if (unreadOnly === 'true') {
      filter.read = false;
    }

    const [notifications, unreadCount] = await Promise.all([
      Notification.find(filter)
        .populate('studentId', 'studentCode fullName grade section stream')
        .sort({ createdAt: -1 })
        .lean(),
      Notification.countDocuments({ userId: req.user._id, read: false }),
    ]);

    res.json({ notifications, unreadCount });
  } catch (err) {
    next(err);
  }
});

router.patch('/read-all', async (req, res, next) => {
  try {
    await Notification.updateMany(
      { userId: req.user._id, read: false },
      { $set: { read: true, readAt: new Date() } }
    );
    res.json({ message: 'All notifications marked as read', unreadCount: 0 });
  } catch (err) {
    next(err);
  }
});

router.patch('/:id/read', async (req, res, next) => {
  try {
    const notification = await Notification.findOne({
      _id: req.params.id,
      userId: req.user._id,
    });
    if (!notification) {
      return res.status(404).json({ message: 'Notification not found' });
    }
    notification.read = true;
    notification.readAt = new Date();
    await notification.save();

    const unreadCount = await Notification.countDocuments({
      userId: req.user._id,
      read: false,
    });
    res.json({ notification, unreadCount });
  } catch (err) {
    next(err);
  }
});

export default router;
