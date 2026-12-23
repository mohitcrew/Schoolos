import mongoose from 'mongoose';

const studyMaterialSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Material title is required'],
      trim: true,
    },
    description: {
      type: String,
      default: '',
      trim: true,
    },
    subject: {
      type: String,
      required: [true, 'Subject is required'],
      trim: true,
    },
    teacherId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    teacherName: {
      type: String,
      required: true,
      trim: true,
    },
    campusId: {
      type: String,
      default: 'MAIN_CAMPUS',
      trim: true,
    },
    applicableGrades: {
      type: [Number],
      required: true,
    },
    applicableSections: {
      type: [String],
      default: ['ALL'],
    },
    academicStream: {
      type: String,
      enum: ['ALL', 'NONE', 'MPC', 'BiPC', 'CEC', 'MEC', 'HUMANITIES'],
      default: 'ALL',
    },
    category: {
      type: String,
      enum: ['Notes', 'PDFs', 'Presentations', 'Reference Documents'],
      default: 'Notes',
    },
    fileName: {
      type: String,
      required: true,
      trim: true,
    },
    fileType: {
      type: String,
      enum: ['PDF', 'DOCX', 'PPTX', 'TXT'],
      default: 'PDF',
    },
    fileSize: {
      type: String,
      default: '1.2 MB',
    },
    contentPreview: {
      type: String,
      default: '',
    },
    publicationStatus: {
      type: String,
      enum: ['PUBLISHED', 'ARCHIVED'],
      default: 'PUBLISHED',
    },
    publishedAt: {
      type: String,
      default: () => new Date().toISOString().slice(0, 10),
    },
    downloadCount: {
      type: Number,
      default: 0,
    },
  },
  { timestamps: true }
);

export default mongoose.model('StudyMaterial', studyMaterialSchema);
