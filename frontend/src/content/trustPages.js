import { CONTACT_EMAIL } from './siteInfo';

export const trustPages = {
  about: {
    title: 'About Learnium – Free Chapter-wise Practice',
    description: 'Meet Learnium: a free practice platform built by a student, with chapter-wise questions, instant feedback and a personal mistake notebook.',
    eyebrow: 'Built for students, by a student',
    heading: 'About Learnium',
    intro: 'Learnium helps students turn each attempt into a useful next step: practise a question, understand the answer, and come back to the mistakes that matter.',
    sections: [
      { id: 'why', title: 'Why we built Learnium', paragraphs: [
        'Most exam practice starts with a PDF: solve on paper, look for the answer key, then lose track of what went wrong. We wanted a simpler learning loop, with questions on screen, instant feedback and explanations alongside your answers.',
        'With a free account, your attempts and mistakes stay together so you can return to them before the next test.',
      ] },
      { id: 'practice', title: 'What you can practise', paragraphs: [
        'Browse the live exam catalogue for the subjects and chapters currently available for Classes 10, 11 and 12. Coverage grows chapter by chapter; a listed exam does not mean every subject or chapter is ready. CUET content is being added as it becomes available.',
        'The catalogue is open to visitors. Sign in with a free account to solve chapter questions and save progress. You can also try the short interactive demo on our homepage without an account.',
        'Explore available chapters in {{exams}}.',
      ] },
      { id: 'questions', title: 'How we approach questions', paragraphs: [
        'Class 10 content is original practice material designed around the NCERT syllabus and board-exam style. Practice questions are not official previous-year questions. We describe a question as a PYQ only when its exam source has been verified; a year alone is not proof of that source.',
        `Mistakes can happen. If you spot a wrong answer or explanation, send the chapter name, question and your correction to ${CONTACT_EMAIL} so we can review it.`,
      ] },
      { id: 'features', title: 'What you get', list: [
        'Interactive practice with instant feedback and explanations.',
        'A mistake notebook for reviewing wrong answers and adding your own notes.',
        'Saved attempts, progress summaries, streaks and chapter-level insights.',
        'Rule-based study suggestions drawn from your practice activity.',
        'A study-plan board saved in your browser.',
        'A seven-card Current electricity flashcard deck with tap-to-reveal words and self-assessed recall. Flashcard progress lasts for the current session only.',
        'AI tutor is marked “Coming soon”; it is not available today.',
      ] },
      { id: 'team', title: 'Who we are', paragraphs: [
        'Learnium is run by Mukul, a student who wanted a better way to practise than PDFs. “Built for students, by a student” guides the product: less time organising practice, more time learning from it.',
        'Learnium is independent and is not affiliated with or endorsed by CBSE, NCERT, NTA or any examination board. Those names identify the exams and syllabuses students study.',
      ] },
      { id: 'contact', title: 'Get in touch', paragraphs: [
        `Questions, feedback, content corrections or privacy requests: ${CONTACT_EMAIL}. We aim to reply within a few working days.`,
        'For information about using Learnium and how we handle data, read our {{terms}} and {{privacy}}.',
      ] },
    ],
  },
  terms: {
    title: 'Terms and Conditions',
    description: 'Read the terms for using Learnium, including accounts, fair use, educational content, study suggestions and contacting us.',
    eyebrow: 'Clear expectations', heading: 'Terms and Conditions',
    intro: 'These terms apply to learnium.in, whether you browse as a visitor or use a free account. Learnium is run by Mukul in India. By using the service, you agree to these terms.',
    sections: [
      { id: 'under-18', title: '1. Students under 18', paragraphs: [
        `If you are under 18, ask your parent or legal guardian to review and approve these terms and our Privacy Policy before creating an account. Parents and guardians can contact ${CONTACT_EMAIL} about their child’s account.`,
        'Visitors can browse the catalogue without an account. This does not mean a visit generates no technical data: hosting and security systems may process request information.',
      ] },
      { id: 'service', title: '2. What Learnium provides', paragraphs: [
        'Learnium provides online practice questions, answers and explanations, a mistake notebook, progress summaries and study suggestions. Browsing and guest chapter practice are public; saved progress, streaks, bookmarks and mistakes require sign-in.',
        'The available service is free today. Any future paid feature will be described before you choose to pay. We may change features or content, and we cannot promise uninterrupted availability.',
      ] },
      { id: 'account', title: '3. Your account', list: [
        'Provide accurate information and keep your sign-in details private.',
        'Use your own account; do not impersonate another person or share someone else’s account.',
        `Report suspected unauthorised account access to ${CONTACT_EMAIL}.`,
        'You can delete your account in Settings. See the Privacy Policy for data requests.',
      ] },
      { id: 'fair-use', title: '4. Fair use', paragraphs: ['You agree not to:'], list: [
        'Copy, scrape or download questions and explanations in bulk, or republish or sell them without permission.',
        'Use unauthorised bots or scripts to access or overload the service. Ordinary search-engine indexing and accessibility tools are not prohibited by this rule.',
        'Bypass security, access another person’s data, disrupt the service, or use it for unlawful activity or harassment.',
        'Misuse any available feature to create harmful or unrelated content.',
      ], after: ['We may restrict or close accounts that break these rules.'] },
      { id: 'ownership', title: '5. Content and ownership', paragraphs: [
        'Learnium’s original questions, explanations, design and software are protected by applicable intellectual-property rights. Third-party materials remain the property of their respective owners. You may use available material for your personal study; wider copying, republication or sale requires the relevant permission.',
        `Exam bodies retain rights in their previous-year questions. If you hold rights to material on Learnium and object to its use, contact ${CONTACT_EMAIL} and we will review it.`,
        'Learnium is not affiliated with or endorsed by CBSE, NCERT, NTA or any exam board.',
      ] },
      { id: 'accuracy', title: '6. Accuracy and results', paragraphs: [
        'Questions and explanations may contain errors. Please report anything that seems wrong. Use your textbook, school guidance and the official syllabus as your primary references. Learnium does not guarantee marks, ranks or exam results.',
      ] },
      { id: 'suggestions', title: '7. Study suggestions and future AI features', paragraphs: [
        'Current suggestions use rules based on your practice history, such as accuracy, time taken and unreviewed mistakes. They are guidance, not a definitive assessment of your abilities, and may be incomplete or unhelpful for your circumstances.',
        'The AI tutor is not available yet. Flashcards use a hand-authored deck, not generative AI. Current study suggestions do not send your practice history to an external generative-AI provider. We will update the relevant notices before introducing such processing.',
      ] },
      { id: 'feedback', title: '8. Feedback and reports', paragraphs: [
        'We may use feedback, suggestions and corrections you send us to improve Learnium, without an obligation to compensate you. Please do not include unnecessary personal or sensitive information in reports.',
      ] },
      { id: 'other-services', title: '9. Other services', paragraphs: [
        'Services such as Google Sign-In have their own terms and privacy notices. Links to websites we do not operate do not mean we control or endorse their content.',
      ] },
      { id: 'warranties', title: '10. No warranties', paragraphs: [
        'Learnium is provided “as is” and “as available”. To the extent permitted by law, we do not provide warranties about availability, accuracy or suitability for a particular purpose.',
      ] },
      { id: 'liability', title: '11. Limitation of liability', paragraphs: [
        'To the extent permitted by law, we are not liable for indirect or consequential losses, including loss of data, marks or opportunities, arising from use of Learnium. Nothing in these terms excludes rights or liabilities that Indian law does not allow us to exclude.',
      ] },
      { id: 'ending', title: '12. Ending your use', paragraphs: [
        'You may stop using Learnium and delete your account at any time. We may restrict access for breaches of these terms or close the service, giving reasonable notice where practicable.',
      ] },
      { id: 'changes', title: '13. Changes to these terms', paragraphs: [
        'The effective date identifies this version. We will publish updates here and aim to give notice on the site or by email before significant changes take effect. Continued use after those changes take effect is subject to the updated terms, as permitted by law.',
      ] },
      { id: 'law', title: '14. Law and disputes', paragraphs: [
        'These terms are governed by the laws of India. Disputes are subject to the jurisdiction of the courts competent under applicable Indian law. Please contact us first so we can try to resolve the issue.',
      ] },
      { id: 'contact', title: '15. Contact', paragraphs: [
        `Questions about these terms: Mukul, ${CONTACT_EMAIL}. Read our {{privacy}} for information about personal data.`,
      ] },
    ],
  },
  privacy: {
    title: 'Privacy Policy',
    description: 'Learn what data Learnium uses, how accounts and browser storage work, which services help run the site, and how to request deletion.',
    eyebrow: 'Your learning. Your data.', heading: 'Privacy Policy',
    intro: `This policy explains what personal data Learnium collects, why it is used and how to request access, correction or deletion. Learnium is run by Mukul in India, who is responsible for this processing. Contact: ${CONTACT_EMAIL}.`,
    summary: 'You can browse and try chapter questions without an account. Sign in to save attempts, progress and mistakes. We do not sell your personal data or display advertising. Technical request data may be processed even when you are not signed in.',
    sections: [
      { id: 'collection', title: '1. What we collect and why', table: {
        headers: ['Data', 'When', 'Purpose'],
        rows: [
          ['Name, email and password hash', 'Email registration and sign-in', 'Create and authenticate your account. Passwords are hashed, not stored as readable passwords. Hashing is not reversible encryption.'],
          ['Google account identifier, name, email and profile picture', 'Google sign-in', 'Create or link your account and authenticate you. We do not receive your Google password.'],
          ['Selected answers, correctness, time taken, chapters, bookmarks and mistake notes', 'Signed-in practice', 'Check answers, save progress, calculate streaks and summaries, and generate rule-based study suggestions.'],
          ['Homepage demo answers', 'Trying the public demo', 'Show feedback in the current browser session; the demo does not save these answers to an account.'],
          ['Study-plan tasks and preferences', 'Using the study-plan board or changing settings', 'Stored in your browser to preserve your tasks, theme and other local preferences.'],
          ['Messages and error reports', 'Contacting us', 'Respond to requests, investigate problems and improve content.'],
          ['Technical request information, such as IP address, browser information and requested paths', 'Visits and API requests', 'Deliver the website, prevent abuse, investigate security events and diagnose errors. Hosting providers may keep request logs.'],
        ],
      }, after: ['We use this information for the purposes described here, not for advertising or to build profiles for other organisations.'] },
      { id: 'under-18', title: '2. Students under 18', paragraphs: [
        'If you are under 18, ask a parent or legal guardian to review and approve account creation and this policy. Parents and guardians can contact us to request access, correction or deletion of their child’s account data. We may request information needed to verify the request.',
        'We do not use children’s data for advertising or track them across other websites. Practice history is used to provide the student’s own learning features.',
      ] },
      { id: 'storage', title: '3. Cookies and browser storage', paragraphs: [
        'Sign-in uses an HttpOnly session cookie, inaccessible to page JavaScript, with an eight-hour expiry. It is sent securely over HTTPS in production. Logging out clears that cookie.',
        'Your browser also stores your theme, study-plan tasks, dismissed suggestions and some preferences in local storage. These can remain after logout. On a shared device, clear Learnium’s site data when you finish; this also removes locally saved study-plan tasks.',
        'We use Vercel Web Analytics, a cookieless analytics service, to understand aggregate visits, popular landing pages and where visitors leave. It is used for product improvement and does not create advertising profiles. Google Sign-In may use its own cookies or browser mechanisms. Google Fonts is used to load fonts, which can send technical request information to Google.',
      ] },
      { id: 'providers', title: '4. Services that help run Learnium', table: {
        headers: ['Service', 'Role', 'Data involved'],
        rows: [
          ['Vercel', 'Website hosting and API proxy', 'Technical request information and data transmitted through the website/API proxy.'],
          ['Render', 'Application server', 'Account, practice and technical data processed by the API.'],
          ['MongoDB Atlas', 'Database storage', 'Account records, password hashes and saved practice data.'],
          ['Google', 'Google Sign-In and Google Fonts', 'Sign-in identity information and technical requests for sign-in or fonts.'],
          ['Transactional email service', 'Password-reset delivery; the application supports Brevo, Resend or a configured SMTP provider', 'Recipient email address and the password-reset message required for delivery.'],
        ],
      }, after: [
        'Current study suggestions are rule-based and do not send student practice data to an external generative-AI provider.',
        'Service providers may process information outside India. We may disclose information when required by applicable law or a lawful order. We never sell personal data.',
      ] },
      { id: 'retention', title: '5. How long information is kept', list: [
        'Account and practice data are kept to provide your account until you request deletion or they are no longer needed for that purpose.',
        'Deleting your account in Settings removes its database account, attempts, bookmarks and mistake-notebook entries. Browser-stored tasks and preferences are separate; clear your browser’s site data to remove them.',
        'For an emailed deletion request, we aim to act within 30 days after verifying the request, subject to applicable legal obligations.',
        'Security logs, support correspondence and any backup copies are retained only as needed for security, recovery and legal requirements. Provider log retention can differ from account-data retention; deleting an account does not immediately remove independently retained logs or backup copies.',
        'There is currently no automatic three-year inactive-account deletion process. We will update this notice before introducing one.',
      ] },
      { id: 'rights', title: '6. Your choices and requests', paragraphs: [
        'Subject to applicable data-protection law, you can request information about your personal data and its use, correction, access or deletion; withdraw consent where processing relies on it; nominate a person to exercise applicable rights; or raise a grievance.',
        `Write to ${CONTACT_EMAIL}, preferably from your account email address. A parent or guardian may write about a child’s account. We may need to verify identity before disclosing or changing data. We aim to respond within 30 days.`,
        'You can also delete your account in {{settings}}. Withdrawing consent needed for an account may mean we can no longer provide its features; it does not affect processing already carried out lawfully.',
        'If a grievance remains unresolved, you may use the complaint mechanisms available under applicable Indian law, including the Data Protection Board of India where those mechanisms apply.',
      ] },
      { id: 'security', title: '7. Security', paragraphs: [
        'Learnium uses HTTPS, password hashing and authenticated access controls. We work to limit access to account data and protect it from misuse. No system is completely secure. If a breach affects personal data, we will make notifications required by applicable law.',
      ] },
      { id: 'changes', title: '8. Changes to this policy', paragraphs: [
        'We will publish updates with a new effective date. For significant changes to how personal data is used, we will provide notice on the site or by email and seek any consent required by applicable law.',
      ] },
      { id: 'contact', title: '9. Contact and grievances', paragraphs: [
        `Grievance contact: Mukul, ${CONTACT_EMAIL}. We aim to resolve grievances as quickly as possible and within 90 days at most, or sooner where applicable law requires.`,
        'You can also read our {{terms}} and {{about}}.',
      ] },
    ],
  },
};
