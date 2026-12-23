import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { motion, useReducedMotion } from 'framer-motion';

const PRIVACY_SECTIONS = [
  {
    title: '1. Scope of This Policy',
    intro: 'This policy applies to:',
    bullets: [
      'The SchoolOS public website.',
      'SchoolOS web and mobile applications.',
      'School administrator and management accounts.',
      'Teacher and staff accounts.',
      'Student accounts.',
      'Parent and guardian accounts.',
      'Admissions, demo, and contact enquiry forms.',
      'Related platform services and integrations.',
    ],
    outro:
      'This policy covers information processed through SchoolOS. Individual educational institutions may maintain additional privacy notices and policies governing their own operations.',
  },
  {
    title: '2. Information We Collect',
    intro:
      'Depending on the services enabled by an institution, SchoolOS may process the following categories of information:',
    subsections: [
      {
        heading: '2.1 Account and Identity Information',
        bullets: [
          'Full name.',
          'Email address.',
          'Phone number, where provided.',
          'Account identifier.',
          'User role and permissions.',
          'Authentication and account status information.',
        ],
      },
      {
        heading: '2.2 Student Educational Information',
        bullets: [
          'Student identification and enrollment details.',
          'Class, grade, section, and academic stream.',
          'Attendance records.',
          'Examination results and grades.',
          'Assignments and academic progress.',
          'School-related communication and other educational records configured by the institution.',
        ],
      },
      {
        heading: '2.3 Parent and Guardian Information',
        bullets: [
          'Parent or guardian name and contact information.',
          'Verified relationship with a student, where supported.',
          'Linked student account references.',
          'Communication and notification preferences.',
        ],
      },
      {
        heading: '2.4 Teacher and Staff Information',
        bullets: [
          'Professional and employment-related profile information.',
          'Department and assigned responsibilities.',
          'Role and access permissions.',
          'Attendance and administrative records, where enabled.',
        ],
      },
      {
        heading: '2.5 Financial and Transaction Information',
        bullets: [
          'Fee records, invoice information, payment status, transaction references, and reconciliation records.',
          'Payment credentials and sensitive financial authentication information should be handled by the relevant payment service provider rather than stored in SchoolOS unless expressly supported and appropriately secured.',
        ],
      },
      {
        heading: '2.6 Website and Technical Information',
        bullets: [
          'IP address, browser and device information, application activity logs, authentication events, error/diagnostic information, and cookie/session information.',
        ],
      },
    ],
    outro: 'We collect only information reasonably necessary for the relevant service and its disclosed purposes.',
  },
  {
    title: '3. How We Use Personal Information',
    intro: 'SchoolOS processes information to provide and maintain educational management services, including:',
    bullets: [
      'Account creation, authentication, and user/role management.',
      'Student enrollment, directory management, attendance, and academic record management.',
      'Assignment and examination workflows.',
      'Fee management and payment reconciliation.',
      'Parent-teacher communication, admissions, and onboarding workflows.',
      'Notifications, platform support, reliability, troubleshooting, security, and legal compliance.',
    ],
    outro: 'Personal information must not be used for unrelated purposes without an appropriate lawful basis and required notice or consent.',
  },
  {
    title: "4. Children's Privacy and Student Data Protection",
    intro:
      'SchoolOS is designed to support educational institutions that may process information relating to children under the age of eighteen. Our intended safeguards include:',
    bullets: [
      'Processing student information only for authorized educational and institutional purposes.',
      'Restricting student records to appropriately authorized users and applying parent-child association controls.',
      'Limiting access to student information according to assigned permissions.',
      'Avoiding the use of student information for targeted advertising or unnecessary collection.',
      'Supporting institutional procedures for obtaining and managing required parental or guardian permissions.',
    ],
    outro:
      'Educational institutions are responsible for ensuring that student information is submitted and processed under an appropriate lawful basis and that required parent or guardian notices and permissions are obtained.',
  },
  {
    title: '5. Role-Based Access and Authorization',
    intro: 'SchoolOS uses a role-based access model (Super Administrator, Administrator, Teacher, Parent or Guardian, Student, Staff) intended to ensure that:',
    bullets: [
      'Users access only authorized platform functions and administrative permissions are restricted to approved accounts.',
      'Teachers access records relevant to their assigned responsibilities.',
      'Parents access only student records appropriately linked to their accounts.',
      'Students access only information authorized for their accounts.',
      'Access restrictions are enforced through server-side authentication and authorization checks—merely hiding a UI feature does not constitute authorization.',
    ],
  },
  {
    title: '6. Data Sharing and Third-Party Services',
    intro:
      'SchoolOS does not intend to sell personal information or educational records. Information may be shared only where necessary for legitimate platform operations, authorized institutional purposes, or applicable legal requirements, including:',
    bullets: [
      'The educational institution responsible for the relevant student or staff records.',
      'Cloud hosting, infrastructure, authentication, payment processing, communication/notification, and technical support providers.',
      'Government authorities where legally required.',
    ],
  },
  {
    title: '7. Data Storage and Security',
    intro: 'Depending on the deployed infrastructure and verified implementation, security measures may include:',
    bullets: [
      'Secure authentication, session management, and password hashing.',
      'Server-enforced role-based authorization and parent-child relationship validation.',
      'Restricted administrative access, HTTPS/TLS, database access restrictions, and security event logging.',
      'Backup, recovery, and vulnerability remediation procedures.',
    ],
    outro:
      'No internet-based service can guarantee absolute security. Specific security measures must be accurately described according to the controls actually deployed.',
  },
  {
    title: '8. Data Retention and Deletion',
    intro:
      'SchoolOS retains personal information only for as long as reasonably necessary for its intended purpose, subject to institutional requirements, applicable agreements, and legal obligations.',
    outro:
      'Deleting an account does not necessarily mean that every associated educational or financial record can immediately be erased where retention is legally required.',
  },
  {
    title: '9. User Privacy Rights and Requests',
    intro: 'Subject to applicable law and institutional arrangements, individuals may request:',
    bullets: [
      'Information about personal data being processed and access to available personal information.',
      'Correction of inaccurate personal information and updates to account details.',
      'Deletion where legally and operationally permissible, or withdrawal of consent where processing relies on consent.',
      'Assistance with privacy-related grievances.',
    ],
    outro:
      'Students and parents should ordinarily direct educational record requests to the relevant institution or its designated Campus Administrator.',
  },
  {
    title: '10. Cookies and Session Technologies',
    intro: 'SchoolOS may use cookies or similar technologies where implemented to:',
    bullets: [
      'Maintain authenticated sessions and support application functionality.',
      'Remember user preferences and improve platform reliability.',
      'Understand website usage where analytics are enabled (subject to applicable consent requirements).',
    ],
  },
  {
    title: '11. Payment Processing',
    intro:
      'Where payment functionality is enabled, payment transactions may be handled through integrated payment service providers. SchoolOS may receive transaction references, payment status, invoice information, and reconciliation details necessary for institutional records. SchoolOS does not claim to store full payment card credentials unless the actual payment architecture explicitly supports this.',
  },
  {
    title: '12. Data Breaches and Security Incidents',
    intro: 'Where an incident involving personal information is identified, appropriate steps may include:',
    bullets: [
      'Investigating and assessing the information and systems affected.',
      'Containing and addressing the incident while preserving relevant investigation records.',
      'Coordinating with the affected institution and providing legally required notifications.',
      'Taking corrective measures to reduce the likelihood of recurrence.',
    ],
  },
  {
    title: '13. International Data Processing',
    intro:
      'Depending on the hosting infrastructure and third-party services selected, information may be processed or stored in locations outside the user’s state or country. Where applicable, SchoolOS and the relevant institution will comply with applicable transfer restrictions and contractual safeguards.',
  },
  {
    title: '14. Institutional Responsibilities',
    intro: 'Educational institutions using SchoolOS are responsible for:',
    bullets: [
      'Ensuring entered information is accurate and establishing the lawful basis for processing educational records.',
      'Providing relevant privacy notices and obtaining required permissions and consents.',
      'Assigning appropriate account roles, reviewing access, and managing institutional retention and data requests.',
    ],
  },
  {
    title: '15. Changes to This Privacy Policy',
    intro:
      'We may update this Privacy Policy to reflect changes to SchoolOS features, institutional requirements, integrations, security improvements, or applicable laws. The latest approved version will be published on this page with its revision date.',
  },
  {
    title: '16. Contact and Privacy Complaints',
    intro: 'For privacy questions, data-related requests, or complaints, please contact the designated privacy representative:',
    bullets: [
      'Organization: [Insert legal organization name]',
      'Privacy Contact: [Insert authorized privacy contact]',
      'Email: [Insert official privacy email]',
      'Registered Address: [Insert registered business address]',
      'Institutional Contact: Contact your school’s Campus Administrator for student-specific record requests.',
    ],
  },
  {
    title: '17. Applicable Law',
    intro:
      'This policy is intended to be interpreted in accordance with applicable laws of India, including relevant data protection and information technology legislation, as applicable to the parties and the services provided. Nothing in this policy is intended to exclude or limit any rights that cannot lawfully be excluded or limited.',
  },
];

const TERMS_SECTIONS = [
  {
    title: '1. Acceptance of Terms',
    intro:
      'By accessing or using SchoolOS, educational institutions, administrators, teachers, parents, students, and authorized staff agree to use the platform only for legitimate, authorized educational and administrative purposes. These Terms apply to:',
    bullets: [
      'School and educational institution accounts, Super Administrators, and Administrators.',
      'Teachers, academic personnel, students, parents, guardians, and supporting staff.',
      'Authorized institutional representatives.',
    ],
    outro:
      'Where users are minors, acceptance and authorization must be handled through the educational institution and the legally appropriate parent or guardian arrangements.',
  },
  {
    title: '2. Definitions',
    bullets: [
      'SchoolOS: The educational management software, website, applications, and related services.',
      'Institution: A school, educational organization, or authorized entity using SchoolOS.',
      'Institution Administrator: An authorized representative responsible for managing an institution’s SchoolOS account.',
      'User: Any individual authorized to access the platform.',
      'Student Data: Educational, academic, attendance, enrollment, and other student-related information processed through SchoolOS.',
      'Subscription: A paid or otherwise authorized arrangement permitting an institution to access specified platform services.',
      'Platform Services: The software features, dashboards, integrations, and support services made available through SchoolOS.',
    ],
  },
  {
    title: '3. Platform Services and Scope',
    intro: 'SchoolOS provides digital tools intended to support institutional operations, including:',
    bullets: [
      'Student information and directory management, attendance management, and academic/examination workflows.',
      'Assignments and grading, parent-teacher communication, fee management and reconciliation.',
      'Admissions and onboarding workflows, institutional reporting, role-based dashboards, and public website/CMS features where included in the subscription.',
    ],
    outro:
      'Available features depend on the institution’s subscription, configuration, permissions, and deployment.',
  },
  {
    title: '4. Account Registration and Responsibilities',
    intro: 'Institutions and authorized users must provide accurate information when registering and maintaining accounts. Users are responsible for:',
    bullets: [
      'Maintaining the confidentiality of login credentials, using their own authorized accounts, and protecting access devices.',
      'Reporting suspected unauthorized access and complying with institutional access policies.',
      'Users must not share credentials, impersonate others, bypass authentication, or allow unauthorized access.',
    ],
  },
  {
    title: '5. Role-Based Access and Permissions',
    intro:
      'SchoolOS uses role-based access controls (Super Administrator, Administrator, Teacher, Parent or Guardian, Student, Staff). Users must operate strictly within their assigned permissions and must not attempt to access another institution’s campus, account, dashboard, or confidential student information without explicit authorization.',
    outro:
      'Unauthorized access attempts may be recorded in security or audit logs and may result in access restrictions or account suspension.',
  },
  {
    title: '6. Institutional Responsibilities and Data Ownership',
    intro:
      'Educational institutions remain responsible for the accuracy, legitimacy, and appropriate management of information they submit to SchoolOS, including obtaining required permissions and complying with applicable privacy and educational requirements.',
    outro:
      'As between SchoolOS and the institution, the institution retains its applicable rights and responsibilities concerning institutional educational records. Nothing in these Terms transfers ownership of institutional records to SchoolOS.',
  },
  {
    title: "7. Children's Information and Educational Records",
    intro:
      'SchoolOS may process information relating to students who are minors. Institutions must ensure appropriate legal authorization, notices, parental or guardian permissions, and safeguards are in place. Users must not disclose confidential student records publicly or use student records for unauthorized purposes.',
  },
  {
    title: '8. Acceptable Use',
    intro: 'The following activities are prohibited:',
    bullets: [
      'Unauthorized access to accounts, campuses, databases, or records, or attempting to bypass role-based permissions.',
      'Uploading malicious software, interfering with platform availability/security, or scraping/extracting data without authorization.',
      'Misusing student, parent, or staff information, sending spam, reverse engineering except where legally permitted, or circumventing subscription restrictions.',
    ],
  },
  {
    title: '9. Subscription Plans and Payments',
    intro:
      'Access to subscription-based SchoolOS services is governed by the selected subscription plan (such as Starter Campus, Growth School, or Enterprise Multi-Campus) and applicable institutional agreement. Institutions agree to pay applicable subscription charges, provide accurate billing information, and follow the agreed billing cycle.',
    outro:
      'No additional charges should be imposed without appropriate disclosure and contractual authorization.',
  },
  {
    title: '10. Subscription Renewal, Upgrade and Cancellation',
    intro:
      'Subscription upgrades, downgrades, renewals, and cancellations are subject to the institution’s subscription agreement, including renewal arrangements, notice requirements, refund eligibility, and data export arrangements.',
  },
  {
    title: '11. Platform Availability and Maintenance',
    intro:
      'SchoolOS aims to provide reliable platform access; however, temporary interruptions may occur due to scheduled maintenance, infrastructure issues, network disruptions, third-party failures, security incidents, or software updates.',
  },
  {
    title: '12. Third-Party Services and Integrations',
    intro:
      'SchoolOS may integrate with external services for authentication, payments, communications, hosting, or analytics. Third-party services are governed by their own terms and privacy policies.',
  },
  {
    title: '13. Intellectual Property Rights',
    intro:
      'SchoolOS software, platform architecture, interface designs, trademarks, branding, and documentation are protected by applicable intellectual property laws. Institutions retain applicable rights to their own content, records, and uploaded materials.',
  },
  {
    title: '14. Confidentiality',
    intro:
      'Users and institutions must protect confidential information accessed through SchoolOS (student records, parent/guardian details, staff records, financial records, internal communications, and security information), continuing after access ends.',
  },
  {
    title: '15. Data Protection and Privacy',
    intro:
      'Personal information processed through SchoolOS is governed by the SchoolOS Privacy Policy and applicable data protection requirements.',
  },
  {
    title: '16. Audit Logs and Security Monitoring',
    intro:
      'SchoolOS may maintain application, authentication, and administrative audit records to investigate unauthorized access, monitor security, and maintain operational accountability. Users must not alter or circumvent security records.',
  },
  {
    title: '17. Service Suspension and Account Restrictions',
    intro:
      'SchoolOS may restrict, suspend, or disable access where reasonably necessary in response to suspected unauthorized access, security threats, serious violations, fraud, non-payment, or legal requirements.',
  },
  {
    title: '18. Termination of Services',
    intro:
      'Following termination of a subscription, authorized access may be disabled, data export may be provided per the agreement, and institutional information will be retained or deleted according to applicable retention requirements.',
  },
  {
    title: '19. Disclaimer of Warranties',
    intro:
      'SchoolOS is a technology platform provided subject to the applicable service agreement and does not replace the institution’s responsibility for academic decisions, student supervision, institutional governance, or legal compliance.',
  },
  {
    title: '20. Limitation of Liability',
    intro:
      'To the extent permitted by applicable law, liability arising from the use of SchoolOS will be governed by the applicable institutional agreement. Nothing in these Terms excludes or limits liability that cannot legally be restricted.',
  },
  {
    title: '21. Indemnification',
    intro:
      'To the extent permitted by applicable law, an institution or user may be responsible for losses arising from unlawful conduct, unauthorized use, material breach of these Terms, or infringement of third-party rights.',
  },
  {
    title: '22. Force Majeure',
    intro:
      'Neither party will be considered in breach solely due to delay or failure caused by circumstances beyond reasonable control (natural disasters, infrastructure failures, government restrictions, or major network disruptions).',
  },
  {
    title: '23. Amendments to These Terms',
    intro:
      'SchoolOS may update these Terms to reflect new features, subscription changes, security improvements, or applicable laws. Material changes will be communicated through appropriate channels.',
  },
  {
    title: '24. Governing Law and Dispute Resolution',
    intro:
      'These Terms are intended to be governed by the applicable laws of India, subject to the final institutional agreement. Disputes should first be addressed through good-faith discussions. Jurisdiction: [Insert approved city and state after legal review.]',
  },
  {
    title: '25. General Legal Provisions',
    subsections: [
      {
        heading: '25.1 Severability & 25.2 Entire Agreement',
        bullets: [
          'If any provision is invalid or unenforceable, remaining provisions continue to apply.',
          'These Terms, the subscription agreement, and Privacy Policy form the contractual framework.',
        ],
      },
      {
        heading: '25.3 No Waiver, 25.4 Assignment & 25.5 Notices',
        bullets: [
          'Failure to enforce a provision does not constitute a waiver.',
          'Rights may not be transferred except as permitted under the agreement and law.',
          'Official notices should be delivered via specified contractual channels.',
        ],
      },
    ],
  },
  {
    title: '26. Contact Information',
    intro: 'For questions regarding these Terms, subscription arrangements, or platform usage:',
    bullets: [
      'Organization: [Insert Legal Entity Name]',
      'Website: [Insert Official Website]',
      'Email: [Insert Official Support Email]',
      'Registered Address: [Insert Registered Business Address]',
      'Support: [Insert Official Help & Support URL]',
    ],
  },
];

export default function LegalPage() {
  const { pathname } = useLocation();
  const prefersReduced = useReducedMotion();
  const isPrivacy = pathname === '/privacy-policy';
  const sections = isPrivacy ? PRIVACY_SECTIONS : TERMS_SECTIONS;

  useEffect(() => {
    document.title = isPrivacy ? 'Privacy Policy | SchoolOS' : 'Terms & Conditions | SchoolOS';
  }, [isPrivacy]);

  return (
    <motion.div
      initial={prefersReduced ? false : { opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.18 }}
      className="max-w-4xl mx-auto space-y-6"
    >
      <div className="space-y-3">
        <span className="inline-block rounded-full bg-accent-soft px-3.5 py-1 text-[10px] font-mono uppercase tracking-wider text-brand-dark">
          {isPrivacy
            ? 'Policy Status: Draft — Subject to Legal and Institutional Approval'
            : 'Document Status: Draft — Requires Institutional Legal Review'}
        </span>
        <h1 className="text-3xl sm:text-5xl font-bold tracking-tighter text-brand-dark">
          {isPrivacy ? 'SchoolOS Privacy Policy' : 'SchoolOS Terms & Conditions'}
        </h1>
        <div className="flex flex-wrap gap-4 text-xs font-mono text-brand-dark/60">
          <span>
            Effective Date: {isPrivacy ? '[Insert approved effective date]' : '[Insert Effective Date]'}
          </span>
          <span>
            Last Updated: {isPrivacy ? '[Insert revision date]' : '[Insert Revision Date]'}
          </span>
        </div>
        <p className="text-sm leading-relaxed text-brand-dark/75">
          {isPrivacy
            ? 'At SchoolOS, privacy, data protection, and responsible handling of educational information are fundamental to the operation of our platform. This Privacy Policy explains how SchoolOS collects, uses, stores, processes, shares, and protects personal information when individuals and educational institutions access our website, applications, and school management services.'
            : 'Welcome to SchoolOS. These Terms & Conditions govern access to and use of the SchoolOS website, applications, subscription services, and associated platform features. By registering for, accessing, or using SchoolOS, the relevant institution and authorized users agree to comply with these Terms, applicable agreements, and relevant laws.'}
        </p>
      </div>

      <div className="rounded-[1.75rem] border border-brand-dark/10 bg-surface-card p-6 sm:p-9 space-y-8">
        {sections.map((sec) => (
          <section key={sec.title} className="space-y-3">
            <h2 className="text-lg sm:text-xl font-bold text-brand-dark">{sec.title}</h2>
            {sec.intro && (
              <p className="text-xs sm:text-sm leading-relaxed text-brand-dark/75">{sec.intro}</p>
            )}
            {sec.bullets && (
              <ul className="list-disc pl-5 space-y-1.5 text-xs sm:text-sm text-brand-dark/75">
                {sec.bullets.map((b) => (
                  <li key={b}>{b}</li>
                ))}
              </ul>
            )}
            {sec.subsections && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-1">
                {sec.subsections.map((sub) => (
                  <div key={sub.heading} className="rounded-2xl bg-surface-tint p-4 space-y-2">
                    <h3 className="text-xs sm:text-sm font-bold text-brand-dark">{sub.heading}</h3>
                    <ul className="list-disc pl-4 space-y-1 text-xs text-brand-dark/75">
                      {sub.bullets.map((b) => (
                        <li key={b}>{b}</li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            )}
            {sec.outro && (
              <p className="text-xs sm:text-sm leading-relaxed text-brand-dark/75">{sec.outro}</p>
            )}
          </section>
        ))}

        <div className="pt-6 border-t border-brand-dark/10 space-y-1.5 text-xs text-brand-dark/60">
          <div className="font-bold text-brand-dark">SchoolOS — A smarter way to manage education.</div>
          <p className="italic">
            This document is a proposed policy draft. It must be reviewed and approved by qualified
            legal counsel and the relevant educational institution before publication. It does not
            independently establish legal compliance or guarantee that particular security controls
            are implemented.
          </p>
        </div>
      </div>
    </motion.div>
  );
}
