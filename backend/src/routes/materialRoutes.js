import express from 'express';
import { body } from 'express-validator';
import StudyMaterial from '../models/StudyMaterial.js';
import Student from '../models/Student.js';
import { authenticate, authorize, recordAudit } from '../middleware/auth.js';
import { handleValidation } from '../middleware/validate.js';

const router = express.Router();

router.use(authenticate);

async function canStudentAccessMaterial(user, material) {
  if (user.role === 'ADMIN' || user.role === 'TEACHER') {
    return (material.campusId || 'MAIN_CAMPUS') === (user.campusId || 'MAIN_CAMPUS');
  }
  if (material.publicationStatus !== 'PUBLISHED') return false;
  if ((material.campusId || 'MAIN_CAMPUS') !== (user.campusId || 'MAIN_CAMPUS')) return false;

  if (user.role === 'STUDENT' && user.linkedStudentId) {
    const stu = await Student.findById(user.linkedStudentId).lean();
    if (!stu) return false;
    const gradeOk = material.applicableGrades.includes(stu.grade);
    const sectionOk =
      material.applicableSections.includes('ALL') ||
      material.applicableSections.includes(stu.section);
    const streamOk =
      material.academicStream === 'ALL' ||
      material.academicStream === 'NONE' ||
      material.academicStream === stu.stream;
    return gradeOk && sectionOk && streamOk;
  }

  return user.role === 'PARENT';
}

router.get('/', async (req, res, next) => {
  try {
    const { subject, category, search } = req.query;
    const filter = {
      campusId: req.user.campusId || 'MAIN_CAMPUS',
    };

    if (req.user.role === 'STUDENT') {
      filter.publicationStatus = 'PUBLISHED';
      const stu = req.user.linkedStudentId
        ? await Student.findById(req.user.linkedStudentId).lean()
        : null;
      if (!stu) {
        return res.json({ materials: [] });
      }
      filter.applicableGrades = stu.grade;
      filter.$and = [
        { $or: [{ applicableSections: 'ALL' }, { applicableSections: stu.section }] },
        {
          $or: [
            { academicStream: 'ALL' },
            { academicStream: 'NONE' },
            { academicStream: stu.stream },
          ],
        },
      ];
    } else if (req.user.role === 'PARENT') {
      filter.publicationStatus = 'PUBLISHED';
    }

    if (subject && subject !== 'ALL') filter.subject = subject;
    if (category && category !== 'ALL') filter.category = category;
    if (search) {
      const regex = new RegExp(search.trim(), 'i');
      filter.$or = [
        { title: regex },
        { subject: regex },
        { teacherName: regex },
        { description: regex },
      ];
    }

    const materials = await StudyMaterial.find(filter)
      .sort({ publishedAt: -1, createdAt: -1 })
      .lean();

    res.json({ materials });
  } catch (err) {
    next(err);
  }
});

router.get('/:id/download', async (req, res, next) => {
  try {
    const material = await StudyMaterial.findById(req.params.id);
    if (!material) {
      return res.status(404).json({ message: 'Study material not found' });
    }

    const allowed = await canStudentAccessMaterial(req.user, material);
    if (!allowed) {
      return res.status(403).json({ message: 'Access denied to this study material' });
    }

    material.downloadCount += 1;
    await material.save();

    const safeFileName = material.fileName.replace(/[^\w.\-() ]/g, '_');
    const bodyText = [
      `SCHOOLOS STUDY MATERIAL`,
      `Title: ${material.title}`,
      `Subject: ${material.subject}`,
      `Faculty: ${material.teacherName}`,
      `Published: ${material.publishedAt}`,
      `------------------------------------------------------------`,
      material.description,
      '',
      material.contentPreview || 'Study material content.',
    ].join('\n');

    res.setHeader('Content-Type', 'text/plain; charset=utf-8');
    res.setHeader('Content-Disposition', `attachment; filename="${safeFileName}.txt"`);
    res.send(bodyText);
  } catch (err) {
    next(err);
  }
});

router.post(
  '/',
  authorize('ADMIN', 'TEACHER'),
  [
    body('title').trim().notEmpty().withMessage('Title is required'),
    body('subject').trim().notEmpty().withMessage('Subject is required'),
    body('grade').isInt({ min: 1, max: 12 }).withMessage('Grade must be 1-12'),
  ],
  handleValidation,
  async (req, res, next) => {
    try {
      const gradeNum = Number(req.body.grade);
      const material = await StudyMaterial.create({
        title: req.body.title,
        description: req.body.description || '',
        subject: req.body.subject,
        teacherId: req.user._id,
        teacherName: req.user.name,
        campusId: req.user.campusId || 'MAIN_CAMPUS',
        applicableGrades: [gradeNum],
        applicableSections: [req.body.section || 'ALL'],
        academicStream: req.body.academicStream || 'ALL',
        category: req.body.category || 'Notes',
        fileName: req.body.fileName || `${req.body.title.toLowerCase().replace(/\s+/g, '-')}.pdf`,
        fileType: req.body.fileType || 'PDF',
        fileSize: req.body.fileSize || '1.4 MB',
        contentPreview: req.body.contentPreview || req.body.description || '',
        publicationStatus: 'PUBLISHED',
      });

      await recordAudit(req, 'MATERIAL_PUBLISHED', 'StudyMaterial', material._id, material.title);
      res.status(201).json({ material });
    } catch (err) {
      next(err);
    }
  }
);

router.patch(
  '/:id',
  authorize('ADMIN', 'TEACHER'),
  async (req, res, next) => {
    try {
      const material = await StudyMaterial.findById(req.params.id);
      if (!material) {
        return res.status(404).json({ message: 'Study material not found' });
      }
      if (req.body.publicationStatus) {
        material.publicationStatus = req.body.publicationStatus;
      }
      if (req.body.title) material.title = req.body.title;
      if (req.body.description !== undefined) material.description = req.body.description;
      await material.save();

      await recordAudit(
        req,
        'MATERIAL_UPDATED',
        'StudyMaterial',
        material._id,
        `Status: ${material.publicationStatus}`
      );
      res.json({ material });
    } catch (err) {
      next(err);
    }
  }
);

export default router;
