import mongoose from 'mongoose';

const cmsConfigSchema = new mongoose.Schema(
  {
    key: {
      type: String,
      default: 'PRIMARY',
      unique: true,
    },
    announcementText: {
      type: String,
      default: 'ADMISSIONS 2026–27: Classes 1–12 & Intermediate (MPC · BiPC · CEC) Open',
      trim: true,
    },
    heroHeadline: {
      type: String,
      default: 'Modern schooling from Class 1 to Intermediate.',
      trim: true,
    },
    heroSubheadline: {
      type: String,
      default:
        'An editorial-grade academic campus combining foundational Primary learning, Middle & High School rigor, and specialized Intermediate streams—powered by unified role portals.',
      trim: true,
    },
    contactEmail: {
      type: String,
      default: 'admissions@schoolos.edu',
      trim: true,
    },
    contactPhone: {
      type: String,
      default: '+91-9502886626',
      trim: true,
    },
    admissionsOpen: {
      type: Boolean,
      default: true,
    },
    updatedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
  },
  { timestamps: true }
);

export default mongoose.model('CmsConfig', cmsConfigSchema);
