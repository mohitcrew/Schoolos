import mongoose from 'mongoose';

const demoInquirySchema = new mongoose.Schema(
  {
    referenceId: {
      type: String,
      required: true,
      unique: true,
      uppercase: true,
    },
    institutionName: { type: String, required: true, trim: true },
    contactPerson: { type: String, required: true, trim: true },
    officialEmail: { type: String, required: true, lowercase: true, trim: true },
    phone: { type: String, required: true, trim: true },
    designation: { type: String, default: 'Principal / Admin', trim: true },
    institutionType: { type: String, default: 'K-12 School', trim: true },
    studentCount: { type: String, default: '', trim: true },
    interestedModules: { type: [String], default: [] },
    preferredContactMethod: { type: String, default: 'Phone / Video Call', trim: true },
    notes: { type: String, default: '', trim: true, maxlength: 800 },
    status: {
      type: String,
      enum: ['NEW', 'SCHEDULED', 'COMPLETED'],
      default: 'NEW',
    },
  },
  { timestamps: true }
);

export default mongoose.model('DemoInquiry', demoInquirySchema);
