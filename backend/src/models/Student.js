import mongoose from 'mongoose';

/**
 * Derive academic stage from grade (1-12).
 * @param {number} grade
 * @returns {'PRIMARY'|'MIDDLE'|'HIGH'|'INTERMEDIATE'}
 */
export function deriveStage(grade) {
  if (grade <= 5) return 'PRIMARY';
  if (grade <= 8) return 'MIDDLE';
  if (grade <= 10) return 'HIGH';
  return 'INTERMEDIATE';
}

const studentSchema = new mongoose.Schema(
  {
    studentCode: {
      type: String,
      required: true,
      unique: true,
      uppercase: true,
      trim: true,
    },
    fullName: {
      type: String,
      required: [true, 'Student full name is required'],
      trim: true,
      minlength: 2,
      maxlength: 100,
    },
    grade: {
      type: Number,
      required: [true, 'Grade (1-12) is required'],
      min: 1,
      max: 12,
    },
    section: {
      type: String,
      required: true,
      enum: ['A', 'B', 'C'],
      default: 'A',
    },
    stage: {
      type: String,
      enum: ['PRIMARY', 'MIDDLE', 'HIGH', 'INTERMEDIATE'],
    },
    stream: {
      type: String,
      enum: ['NONE', 'MPC', 'BiPC', 'CEC', 'MEC', 'HUMANITIES'],
      default: 'NONE',
    },
    guardianName: {
      type: String,
      required: [true, 'Guardian name is required'],
      trim: true,
    },
    guardianPhone: {
      type: String,
      required: [true, 'Guardian phone is required'],
      trim: true,
    },
    guardianEmail: {
      type: String,
      required: [true, 'Guardian email is required'],
      lowercase: true,
      trim: true,
    },
    attendanceRiskScore: {
      type: Number,
      default: 0,
      min: 0,
      max: 100,
    },
    status: {
      type: String,
      enum: ['ACTIVE', 'AT_RISK', 'GRADUATED'],
      default: 'ACTIVE',
    },
    healthNote: {
      type: String,
      default: '',
      trim: true,
    },
  },
  { timestamps: true }
);

studentSchema.pre('save', function syncStageAndStream(next) {
  this.stage = deriveStage(this.grade);
  if (this.grade < 11) {
    this.stream = 'NONE';
  }
  next();
});

export default mongoose.model('Student', studentSchema);
