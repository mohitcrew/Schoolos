import mongoose from 'mongoose';

const submissionSchema = new mongoose.Schema(
  {
    studentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Student',
      required: true,
    },
    content: {
      type: String,
      required: true,
      trim: true,
    },
    submittedAt: {
      type: Date,
      default: Date.now,
    },
    marks: {
      type: Number,
      default: null,
      min: 0,
    },
    feedback: {
      type: String,
      default: '',
      trim: true,
    },
    status: {
      type: String,
      enum: ['SUBMITTED', 'GRADED', 'RESUBMIT'],
      default: 'SUBMITTED',
    },
  },
  { _id: false }
);

const assignmentSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Assignment title is required'],
      trim: true,
    },
    subject: {
      type: String,
      required: [true, 'Subject is required'],
      trim: true,
    },
    description: {
      type: String,
      default: '',
      trim: true,
    },
    grade: {
      type: Number,
      required: true,
      min: 1,
      max: 12,
    },
    section: {
      type: String,
      enum: ['A', 'B', 'C', 'ALL'],
      default: 'ALL',
    },
    assignmentType: {
      type: String,
      enum: ['HOMEWORK', 'CLASSWORK', 'PROJECT', 'PRACTICAL', 'LAB_REPORT', 'ASSESSMENT'],
      default: 'HOMEWORK',
    },
    instructions: {
      type: String,
      default: '',
      trim: true,
    },
    status: {
      type: String,
      enum: ['DRAFT', 'PUBLISHED', 'ARCHIVED'],
      default: 'PUBLISHED',
      index: true,
    },
    assignedDate: {
      type: String,
      default: () => new Date().toISOString().slice(0, 10),
    },
    publishedAt: {
      type: Date,
      default: Date.now,
    },
    maxMarks: {
      type: Number,
      default: 100,
      min: 1,
    },
    dueDate: {
      type: String,
      required: true,
      match: [/^\d{4}-\d{2}-\d{2}$/, 'Due date must be YYYY-MM-DD'],
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    relatedMaterialIds: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'StudyMaterial',
      },
    ],
    submissions: {
      type: [submissionSchema],
      default: [],
    },
  },
  { timestamps: true }
);

export default mongoose.model('Assignment', assignmentSchema);
