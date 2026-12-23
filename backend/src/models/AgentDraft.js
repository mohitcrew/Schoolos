import mongoose from 'mongoose';

const citationSchema = new mongoose.Schema(
  {
    sourceType: { type: String, required: true },
    sourceId: { type: String, required: true },
    label: { type: String, required: true },
  },
  { _id: false }
);

const agentDraftSchema = new mongoose.Schema(
  {
    agentName: {
      type: String,
      required: true,
      enum: [
        'Attendance & Safeguarding Agent',
        'Finance & Reconciliation Agent',
        'Academic & Remediation Agent',
        'Executive Briefing Agent',
      ],
    },
    triggerEvent: {
      type: String,
      required: true,
      trim: true,
    },
    severity: {
      type: String,
      enum: ['LOW', 'MEDIUM', 'HIGH'],
      default: 'MEDIUM',
    },
    studentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Student',
      default: null,
    },
    title: {
      type: String,
      required: true,
      trim: true,
    },
    summary: {
      type: String,
      required: true,
      trim: true,
    },
    draftContent: {
      type: String,
      required: true,
    },
    citations: {
      type: [citationSchema],
      default: [],
    },
    status: {
      type: String,
      enum: ['PENDING_APPROVAL', 'APPROVED', 'REJECTED'],
      default: 'PENDING_APPROVAL',
    },
    approvedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
    decisionNote: {
      type: String,
      default: '',
      trim: true,
    },
    decidedAt: {
      type: Date,
      default: null,
    },
  },
  { timestamps: true }
);

export default mongoose.model('AgentDraft', agentDraftSchema);
