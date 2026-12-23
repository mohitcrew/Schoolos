import express from 'express';
import { body } from 'express-validator';
import FeeInvoice from '../models/FeeInvoice.js';
import Student from '../models/Student.js';
import { authenticate, authorize, recordAudit } from '../middleware/auth.js';
import { handleValidation } from '../middleware/validate.js';

const router = express.Router();

router.use(authenticate);

router.get('/', async (req, res, next) => {
  try {
    const { status, studentId } = req.query;
    const filter = {};

    if (req.user.role === 'STUDENT') {
      return res.status(403).json({ message: 'Students cannot access financial administration' });
    }
    if (req.user.role === 'PARENT') {
      const linked = (req.user.linkedStudentIds || []).map((id) => id.toString());
      if (studentId) {
        if (!linked.includes(studentId.toString())) {
          return res.status(403).json({ message: 'Access denied to this student fee records' });
        }
        filter.studentId = studentId;
      } else {
        filter.studentId = { $in: req.user.linkedStudentIds || [] };
      }
    } else if (studentId) {
      filter.studentId = studentId;
    }

    if (status && status !== 'ALL') {
      filter.status = status;
    }

    const invoices = await FeeInvoice.find(filter)
      .populate('studentId', 'studentCode fullName grade section stage stream guardianName')
      .sort({ dueDate: -1, createdAt: -1 })
      .lean();

    res.json({ invoices });
  } catch (err) {
    next(err);
  }
});

router.post(
  '/',
  authorize('ADMIN'),
  [
    body('studentId').isMongoId().withMessage('Valid studentId is required'),
    body('title').trim().notEmpty().withMessage('Invoice title is required'),
    body('amount').isFloat({ min: 1 }).withMessage('Amount must be greater than 0'),
    body('dueDate').matches(/^\d{4}-\d{2}-\d{2}$/).withMessage('Due date must be YYYY-MM-DD'),
  ],
  handleValidation,
  async (req, res, next) => {
    try {
      const student = await Student.findById(req.body.studentId);
      if (!student) {
        return res.status(404).json({ message: 'Student not found' });
      }

      const count = await FeeInvoice.countDocuments();
      const invoiceCode =
        req.body.invoiceCode?.trim().toUpperCase() ||
        `INV-2026-${String(count + 101).padStart(3, '0')}`;

      const invoice = await FeeInvoice.create({
        invoiceCode,
        studentId: student._id,
        title: req.body.title,
        amount: Number(req.body.amount),
        dueDate: req.body.dueDate,
        status: req.body.status || 'PENDING',
      });

      const populated = await invoice.populate(
        'studentId',
        'studentCode fullName grade section stage stream guardianName'
      );
      res.status(201).json({ invoice: populated });
    } catch (err) {
      next(err);
    }
  }
);

router.post(
  '/:id/pay',
  authorize('ADMIN', 'PARENT', 'STAFF'),
  [
    body('amount').isFloat({ min: 1 }).withMessage('Payment amount must be greater than 0'),
    body('method')
      .optional()
      .isIn(['UPI', 'CARD', 'BANK_TRANSFER', 'CASH'])
      .withMessage('Invalid payment method'),
  ],
  handleValidation,
  async (req, res, next) => {
    try {
      const invoice = await FeeInvoice.findById(req.params.id);
      if (!invoice) {
        return res.status(404).json({ message: 'Invoice not found' });
      }

      if (
        req.user.role === 'PARENT' &&
        !(req.user.linkedStudentIds || []).some(
          (id) => id.toString() === invoice.studentId.toString()
        )
      ) {
        return res.status(403).json({ message: 'Access denied to this invoice' });
      }

      const remaining = invoice.amount - invoice.paidAmount;
      const payAmount = Number(req.body.amount);

      if (remaining <= 0) {
        return res.status(400).json({ message: 'Invoice is already fully paid' });
      }
      if (payAmount > remaining) {
        return res.status(400).json({
          message: `Payment exceeds remaining balance of ₹${remaining.toLocaleString('en-IN')}`,
        });
      }

      invoice.paidAmount += payAmount;
      invoice.paymentHistory.push({
        amount: payAmount,
        method: req.body.method || 'UPI',
        referenceId:
          req.body.referenceId?.trim() ||
          `TXN-${Date.now().toString(36).toUpperCase()}`,
        recordedBy: req.user._id,
      });

      await invoice.save();
      await recordAudit(
        req,
        'FEE_PAYMENT_RECORDED',
        'FeeInvoice',
        invoice._id,
        `Recorded ₹${payAmount} via ${req.body.method || 'UPI'} on ${invoice.invoiceCode}`
      );
      const populated = await invoice.populate(
        'studentId',
        'studentCode fullName grade section stage stream guardianName'
      );

      res.json({ invoice: populated });
    } catch (err) {
      next(err);
    }
  }
);

router.post(
  '/:id/reconcile',
  authorize('ADMIN', 'STAFF'),
  [
    body('reconciliationStatus')
      .isIn(['MATCHED', 'PENDING_REVIEW', 'UNMATCHED', 'EXCEPTION'])
      .withMessage('Invalid reconciliation status'),
    body('reconciliationNote').optional().trim().isLength({ max: 300 }),
  ],
  handleValidation,
  async (req, res, next) => {
    try {
      const invoice = await FeeInvoice.findById(req.params.id);
      if (!invoice) {
        return res.status(404).json({ message: 'Invoice not found' });
      }

      invoice.reconciliationStatus = req.body.reconciliationStatus;
      invoice.reconciliationNote = req.body.reconciliationNote || '';
      invoice.reconciledBy = req.user._id;
      invoice.reconciledAt = new Date();
      await invoice.save();

      await recordAudit(
        req,
        'FEE_RECONCILED',
        'FeeInvoice',
        invoice._id,
        `${invoice.invoiceCode} marked ${invoice.reconciliationStatus}`
      );

      const populated = await invoice.populate(
        'studentId',
        'studentCode fullName grade section stage stream guardianName'
      );
      res.json({ invoice: populated });
    } catch (err) {
      next(err);
    }
  }
);

export default router;
