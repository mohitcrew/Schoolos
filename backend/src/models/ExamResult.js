import mongoose from 'mongoose';

const examResultSchema = new mongoose.Schema(
  {
    studentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Student',
      required: true,
    },
    academicYear: {
      type: String,
      default: '2026–27',
      trim: true,
    },
    examType: {
      type: String,
      required: true,
      enum: ['Unit Test', 'Mid-Term', 'Final Examination', 'Practical Examination'],
    },
    subject: {
      type: String,
      required: true,
      trim: true,
    },
    maxMarks: {
      type: Number,
      required: true,
      min: 1,
    },
    marksObtained: {
      type: Number,
      required: true,
      min: 0,
    },
    grade: {
      type: String,
      default: '',
      trim: true,
    },
    published: {
      type: Boolean,
      default: true,
    },
    publishedAt: {
      type: String,
      default: () => new Date().toISOString().slice(0, 10),
    },
    remarks: {
      type: String,
      default: '',
      trim: true,
    },
  },
  { timestamps: true }
);

examResultSchema.pre('save', function computeGrade(next) {
  const pct = (this.marksObtained / this.maxMarks) * 100;
  if (!this.grade) {
    if (pct >= 90) this.grade = 'A+';
    else if (pct >= 80) this.grade = 'A';
    else if (pct >= 70) this.grade = 'B+';
    else if (pct >= 60) this.grade = 'B';
    else if (pct >= 40) this.grade = 'C';
    else this.grade = 'F';
  }
  next();
});

export default mongoose.model('ExamResult', examResultSchema);
