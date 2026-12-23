import express from 'express';
import { body } from 'express-validator';
import rateLimit from 'express-rate-limit';
import DemoInquiry from '../models/DemoInquiry.js';
import ContactInquiry from '../models/ContactInquiry.js';
import SupportTicket from '../models/SupportTicket.js';
import { authenticate, authorize } from '../middleware/auth.js';
import { handleValidation } from '../middleware/validate.js';

const router = express.Router();

const publicFormLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 60,
  standardHeaders: true,
  legacyHeaders: false,
});

const PUBLIC_FAQS = [
  {
    id: 'faq-1',
    category: 'About SchoolOS',
    q: 'What is SchoolOS?',
    a: 'SchoolOS is a digital school management platform designed to bring academic operations, administration, communication, and school workflows together in one centralized system.',
  },
  {
    id: 'faq-2',
    category: 'About SchoolOS',
    q: 'Who can use SchoolOS?',
    a: 'SchoolOS is designed for schools, administrators, teachers, students, parents, and supporting staff.',
  },
  {
    id: 'faq-3',
    category: 'About SchoolOS',
    q: 'Does SchoolOS support Classes 1–12 and Intermediate?',
    a: 'Yes. The platform is designed to support K–12 education and Intermediate academic structures, including configurable streams and academic workflows.',
  },
  {
    id: 'faq-4',
    category: 'Features & Portals',
    q: 'Which user portals are available?',
    a: 'SchoolOS provides role-based portals for Super Admin, Admin, Teacher, Parent, Student, and Staff. Access depends on assigned permissions.',
  },
  {
    id: 'faq-5',
    category: 'Features & Portals',
    q: 'Can parents track student attendance and academic progress?',
    a: 'Yes. Authorized parent accounts can access available attendance, academic updates, assignments, and other student-related information.',
  },
  {
    id: 'faq-6',
    category: 'Features & Portals',
    q: 'Does SchoolOS support online fee management?',
    a: 'Yes. SchoolOS supports fee management workflows and payment reconciliation through configured payment integrations.',
  },
  {
    id: 'faq-7',
    category: 'Features & Portals',
    q: 'Can schools manage admissions through SchoolOS?',
    a: 'Yes. The platform supports admissions-related workflows, including lead management and enrollment processes.',
  },
  {
    id: 'faq-8',
    category: 'Pricing & Subscriptions',
    q: 'How does SchoolOS pricing work?',
    a: 'SchoolOS offers subscription plans based on school size and requirements, with per-campus pricing.',
  },
  {
    id: 'faq-9',
    category: 'Pricing & Subscriptions',
    q: 'Are there any hidden hardware charges?',
    a: 'The advertised subscription plans do not include hidden hardware fees. Any separately agreed services or third-party charges should be disclosed clearly.',
  },
  {
    id: 'faq-10',
    category: 'Pricing & Subscriptions',
    q: 'Can a school upgrade its subscription?',
    a: 'Schools can contact the SchoolOS team to discuss upgrading their subscription as their requirements grow.',
  },
  {
    id: 'faq-11',
    category: 'Pricing & Subscriptions',
    q: 'Is there a custom Enterprise plan?',
    a: 'Yes. Enterprise pricing is customized for larger school groups and multi-campus requirements.',
  },
  {
    id: 'faq-12',
    category: 'Security & Privacy',
    q: 'Is SchoolOS role-based?',
    a: 'Yes. Access is managed through role-based permissions so users can access the functions authorized for their accounts.',
  },
  {
    id: 'faq-13',
    category: 'Security & Privacy',
    q: 'How is school data protected?',
    a: 'SchoolOS is designed with authentication, access controls, and security-focused application architecture. Specific security and data-retention practices should be documented in the official privacy and security policies.',
  },
  {
    id: 'faq-14',
    category: 'Security & Privacy',
    q: 'Can different campuses manage their own information?',
    a: 'Multi-campus management is supported through the Enterprise offering, subject to the configured deployment and permissions.',
  },
  {
    id: 'faq-15',
    category: 'Setup & Onboarding',
    q: 'How can our school get started?',
    a: 'Submit a demo request through the Book Demo page. The SchoolOS team can guide your institution through the platform.',
  },
  {
    id: 'faq-16',
    category: 'Setup & Onboarding',
    q: 'How long does onboarding take?',
    a: 'Onboarding timelines depend on school size, configuration, and data migration requirements. Enterprise plans advertise dedicated 10-day onboarding.',
  },
  {
    id: 'faq-17',
    category: 'Setup & Onboarding',
    q: 'Can we request a guided demonstration?',
    a: 'Yes. Visit the Book Demo page to request a guided platform walkthrough.',
  },
  {
    id: 'faq-18',
    category: 'Technical Support',
    q: 'What should we do if we experience a technical issue?',
    a: 'Contact the SchoolOS support team through the Contact or Help & Support page with details of the issue.',
  },
  {
    id: 'faq-19',
    category: 'Technical Support',
    q: 'Can SchoolOS be accessed on mobile devices?',
    a: 'The platform is designed to support responsive access across compatible devices. Specific mobile application availability depends on the current deployment.',
  },
  {
    id: 'faq-20',
    category: 'Technical Support',
    q: 'How can we contact the SchoolOS team?',
    a: 'Visit the Contact page to submit your enquiry.',
  },
];

const PUBLIC_EVENTS = [
  {
    slug: 'admissions-2026-27-open',
    type: 'NEWS',
    category: 'Admissions',
    date: '2026-12-20',
    title: '2026–27 Academic Session Onboarding & Admissions Open',
    summary: 'Schools and campuses can now schedule guided onboarding and admissions workflow demos for Grades 1–12.',
    body: 'SchoolOS has opened onboarding slots for the 2026–27 academic session. Partner schools receive full Student 360 migration, parent portal activation, and Intermediate stream setup within 10 working days.',
  },
  {
    slug: 'intermediate-mpc-bipc-lab-orientation',
    type: 'EVENT',
    category: 'Academics',
    date: '2027-01-12',
    title: 'Intermediate MPC & BiPC Lab Orientation',
    summary: 'Orientation for Grade 11 & 12 science cohorts covering practical schedules and digital lab submissions.',
    body: 'Department heads will walk students and parents through lab batching, practical assessment rubrics, and assignment submission workflows in the Student Portal.',
  },
  {
    slug: 'annual-stem-innovation-expo',
    type: 'EVENT',
    category: 'Campus Life',
    date: '2027-02-08',
    title: 'Annual STEM & Robotics Innovation Expo',
    summary: 'Student-led robotics, applied physics, and humanities exhibitions across Primary through Intermediate.',
    body: 'Join faculty, parents, and students for live project demonstrations, inter-house science challenges, and community showcases.',
  },
];

router.get('/faqs', (req, res) => {
  res.json({ faqs: PUBLIC_FAQS });
});

router.get('/events', (req, res) => {
  res.json({ events: PUBLIC_EVENTS });
});

router.get('/events/:slug', (req, res) => {
  const item = PUBLIC_EVENTS.find((e) => e.slug === req.params.slug);
  if (!item) return res.status(404).json({ message: 'Event or news article not found' });
  res.json({ item });
});

router.post(
  '/demo-inquiries',
  publicFormLimiter,
  [
    body('institutionName').trim().notEmpty().withMessage('School or Institution Name is required'),
    body('contactPerson').trim().notEmpty().withMessage('Contact Person is required'),
    body('officialEmail').isEmail().normalizeEmail().withMessage('Valid official email is required'),
    body('phone').trim().notEmpty().withMessage('Phone number is required'),
  ],
  handleValidation,
  async (req, res, next) => {
    try {
      const referenceId = `DEMO-${Date.now().toString(36).toUpperCase()}`;
      const inquiry = await DemoInquiry.create({
        referenceId,
        institutionName: req.body.institutionName,
        contactPerson: req.body.contactPerson,
        officialEmail: req.body.officialEmail,
        phone: req.body.phone,
        designation: req.body.designation || 'Principal / Admin',
        institutionType: req.body.institutionType || 'K-12 School',
        studentCount: req.body.studentCount || '',
        interestedModules: Array.isArray(req.body.interestedModules) ? req.body.interestedModules : [],
        preferredContactMethod: req.body.preferredContactMethod || 'Phone / Video Call',
        notes: req.body.notes || '',
      });
      res.status(201).json({
        message: 'Demo request submitted successfully.',
        referenceId: inquiry.referenceId,
      });
    } catch (err) {
      next(err);
    }
  }
);

router.post(
  '/contact-inquiries',
  publicFormLimiter,
  [
    body('name').trim().notEmpty().withMessage('Name is required'),
    body('email').isEmail().normalizeEmail().withMessage('Valid email is required'),
    body('subject').trim().notEmpty().withMessage('Subject is required'),
    body('message').trim().isLength({ min: 5 }).withMessage('Message must be at least 5 characters'),
  ],
  handleValidation,
  async (req, res, next) => {
    try {
      const referenceId = `MSG-${Date.now().toString(36).toUpperCase()}`;
      const inquiry = await ContactInquiry.create({
        referenceId,
        name: req.body.name,
        email: req.body.email,
        phone: req.body.phone || '',
        subject: req.body.subject,
        category: req.body.category || 'General Inquiry',
        message: req.body.message,
      });
      res.status(201).json({
        message: 'Contact message received. Our team will respond shortly.',
        referenceId: inquiry.referenceId,
      });
    } catch (err) {
      next(err);
    }
  }
);

router.post(
  '/support/tickets',
  publicFormLimiter,
  [
    body('name').trim().notEmpty().withMessage('Name is required'),
    body('email').isEmail().normalizeEmail().withMessage('Valid email is required'),
    body('subject').trim().notEmpty().withMessage('Subject is required'),
    body('description').trim().isLength({ min: 5 }).withMessage('Description is required'),
  ],
  handleValidation,
  async (req, res, next) => {
    try {
      const ticketId = `SUP-${Date.now().toString(36).toUpperCase()}`;
      const ticket = await SupportTicket.create({
        ticketId,
        name: req.body.name,
        email: req.body.email,
        portalCategory: req.body.portalCategory || 'General Platform Issues',
        subject: req.body.subject,
        description: req.body.description,
      });
      res.status(201).json({
        message: 'Support ticket created.',
        ticketId: ticket.ticketId,
      });
    } catch (err) {
      next(err);
    }
  }
);

// Admin-only inquiry listing
router.get('/inquiries', authenticate, authorize('ADMIN'), async (req, res, next) => {
  try {
    const [demos, contacts, tickets] = await Promise.all([
      DemoInquiry.find().sort({ createdAt: -1 }).limit(30).lean(),
      ContactInquiry.find().sort({ createdAt: -1 }).limit(30).lean(),
      SupportTicket.find().sort({ createdAt: -1 }).limit(30).lean(),
    ]);
    res.json({ demos, contacts, tickets });
  } catch (err) {
    next(err);
  }
});

export default router;
