import mongoose from 'mongoose';

const leadSchema = new mongoose.Schema(
  {
    studentName: {
      type: String,
      required: [true, 'Student name is required'],
      trim: true,
      minlength: 2,
      maxlength: 100,
    },
    guardianName: {
      type: String,
      required: [true, 'Guardian name is required'],
      trim: true,
    },
    phone: {
      type: String,
      required: [true, 'Phone number is required'],
      trim: true,
    },
    email: {
      type: String,
      required: [true, 'Email is required'],
      lowercase: true,
      trim: true,
    },
    targetGrade: {
      type: Number,
      required: [true, 'Target grade (1-12) is required'],
      min: 1,
      max: 12,
    },
    stream: {
      type: String,
      enum: ['NONE', 'MPC', 'BiPC', 'CEC', 'MEC', 'HUMANITIES'],
      default: 'NONE',
    },
    message: {
      type: String,
      default: '',
      trim: true,
      maxlength: 500,
    },
    status: {
      type: String,
      enum: ['NEW', 'COUNSELING', 'ENROLLED'],
      default: 'NEW',
    },
  },
  { timestamps: true }
);

leadSchema.pre('save', function syncStream(next) {
  if (this.targetGrade < 11) {
    this.stream = 'NONE';
  }
  next();
});

export default mongoose.model('Lead', leadSchema);
