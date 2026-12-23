import mongoose from 'mongoose';

const paymentEntrySchema = new mongoose.Schema(
  {
    amount: { type: Number, required: true, min: 1 },
    method: {
      type: String,
      enum: ['UPI', 'CARD', 'BANK_TRANSFER', 'CASH'],
      default: 'UPI',
    },
    referenceId: { type: String, required: true, trim: true },
    paidAt: { type: Date, default: Date.now },
    recordedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  },
  { _id: false }
);

const feeInvoiceSchema = new mongoose.Schema(
  {
    invoiceCode: {
      type: String,
      required: true,
      unique: true,
      uppercase: true,
      trim: true,
    },
    studentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Student',
      required: true,
    },
    title: {
      type: String,
      required: [true, 'Invoice title is required'],
      trim: true,
    },
    amount: {
      type: Number,
      required: true,
      min: 1,
    },
    paidAmount: {
      type: Number,
      default: 0,
      min: 0,
    },
    dueDate: {
      type: String,
      required: true,
      match: [/^\d{4}-\d{2}-\d{2}$/, 'Due date must be YYYY-MM-DD'],
    },
    status: {
      type: String,
      enum: ['PAID', 'PENDING', 'OVERDUE', 'PARTIAL'],
      default: 'PENDING',
    },
    paymentHistory: {
      type: [paymentEntrySchema],
      default: [],
    },
    reconciliationStatus: {
      type: String,
      enum: ['MATCHED', 'PENDING_REVIEW', 'UNMATCHED', 'EXCEPTION'],
      default: 'PENDING_REVIEW',
    },
    reconciliationNote: {
      type: String,
      default: '',
      trim: true,
    },
    reconciledBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
    reconciledAt: {
      type: Date,
      default: null,
    },
  },
  { timestamps: true }
);

feeInvoiceSchema.pre('save', function updateInvoiceStatus(next) {
  if (this.paidAmount >= this.amount) {
    this.status = 'PAID';
  } else if (this.paidAmount > 0) {
    this.status = 'PARTIAL';
  }
  next();
});

export default mongoose.model('FeeInvoice', feeInvoiceSchema);
