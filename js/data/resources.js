// Career resources. Each article is general guidance written for this portal, not legal advice.
// Rules, fees and processing times change, so every article links to the official source to check first.
// Body format: an array of blocks. { h: 'heading' } | { p: 'paragraph' } | { list: [..] } | { steps: [..] } | { note: '...' }
export const RESOURCES = [
  {
    slug: 'uae-work-visa-basics', title: 'UAE Work Visa Basics', tag: 'Visas', minutes: 6,
    summary: 'How employment visas, work permits and Emirates ID fit together, and who pays for what.',
    body: [
      { p: 'In the UAE, your employer applies for your work permit and employment residence visa. You should not pay for your own work visa: under UAE labour law, recruitment and visa costs are the employer\'s responsibility.' },
      { h: 'The usual steps after a job offer' },
      { steps: [
        'You sign an offer letter that matches the contract you will sign later.',
        'The employer applies for a work permit through the Ministry of Human Resources and Emiratisation (MOHRE) or the free zone authority.',
        'You enter the UAE on an entry permit for employment, or change status if you are already inside the country.',
        'You complete a medical fitness test and give biometrics for your Emirates ID.',
        'The residence visa is issued and you sign the employment contract registered with MOHRE or the free zone.'
      ] },
      { h: 'Mainland vs free zone' },
      { p: 'Mainland companies register contracts with MOHRE. Free zone companies (such as DIFC, ADGM or Dubai Internet City) handle visas through their own authority. Your rights are similar, but the office you deal with is different.' },
      { h: 'Other routes' },
      { list: [
        'Golden Visa: a 5 or 10 year residence for skilled professionals, investors and others who meet the criteria. It lets you work without an employer sponsor.',
        'Green Visa: a 5 year self-sponsored residence for skilled employees and freelancers who meet salary and education rules.',
        'Visit visas do not let you work. Working on a visit visa is illegal and can lead to fines and a ban.'
      ] },
      { note: 'Fees, salary thresholds and eligibility change. Always check the official pages below before you make decisions.' }
    ],
    links: [
      { label: 'UAE Government portal: job offers and the employment process', url: 'https://u.ae/en/information-and-services/jobs/Sector-of-employment/employment-in-the-private-sector/Job-offers-and-the-employment-process' },
      { label: 'UAE Government portal: Golden Visa', url: 'https://u.ae/en/information-and-services/visa-and-emirates-id/residence-visas/golden-visa' },
      { label: 'Ministry of Human Resources and Emiratisation (MOHRE)', url: 'https://www.mohre.gov.ae/' },
      { label: 'Federal Authority for Identity, Citizenship, Customs and Port Security (ICP)', url: 'https://icp.gov.ae/' },
      { label: 'GDRFA Dubai (residency and foreigners affairs)', url: 'https://gdrfad.gov.ae/' }
    ]
  },
  {
    slug: 'uae-ready-tech-cv', title: 'Writing a UAE-Ready Tech CV', tag: 'CV', minutes: 5,
    summary: 'What Gulf recruiters look for first, and how to make your skills and certifications easy to spot.',
    body: [
      { p: 'Recruiters in the Gulf often scan dozens of CVs for one role. Make the first half page do the work.' },
      { h: 'Put these at the top' },
      { list: [
        'Your name, phone with country code, email, LinkedIn and city.',
        'Your visa status, for example "UAE residence visa, transferable" or "Requires sponsorship". This answers the first question most recruiters have.',
        'Notice period and availability.',
        'A two or three line summary with your role, years of experience and main tools.'
      ] },
      { h: 'Make skills and certifications easy to match' },
      { list: [
        'List certifications with the full name and year, such as "CompTIA Security+ (2025)".',
        'Use the same words as the job advert where they are true for you, such as "SIEM", "Kubernetes" or "ISO 27001".',
        'Group skills by area: security tools, cloud, programming, frameworks.'
      ] },
      { h: 'Experience' },
      { p: 'For each role, write three to five bullet points that start with an action and end with a result, for example "Cut false-positive alerts by 30% by tuning 40 SIEM rules".' },
      { h: 'Things to leave out' },
      { list: ['Passport numbers and copies.', 'Salary history, unless asked.', 'Long paragraphs and decorative graphics that applicant tracking systems cannot read.'] },
      { note: 'Use the AI Resume Builder on this site to turn your details into a clean, one-page CV you can download as a PDF.' }
    ],
    links: [
      { label: 'UAE Government portal: looking for a job', url: 'https://u.ae/en/information-and-services/jobs' },
      { label: 'MOHRE: labour market and employment services', url: 'https://www.mohre.gov.ae/' }
    ]
  },
  {
    slug: 'avoid-job-scams', title: 'How to Avoid Job Scams', tag: 'Safety', minutes: 5,
    summary: 'Warning signs of fake job offers in the Gulf and what to do if you are targeted.',
    body: [
      { p: 'Fake job offers are common, especially ones that promise fast visas and high salaries. Scammers often copy the names and logos of real companies.' },
      { h: 'Warning signs' },
      { list: [
        'You are asked to pay for a visa, medical test, training or "processing". Real UAE employers pay visa costs.',
        'The offer arrives without any interview, or after a short chat on WhatsApp only.',
        'The email comes from a free address (such as Gmail) instead of the company domain.',
        'The salary is far above the market rate for the role.',
        'You are pressured to decide or pay within hours.',
        'You are asked for your passport, bank details or Emirates ID before a signed offer.'
      ] },
      { h: 'How to check an offer' },
      { steps: [
        'Find the company\'s official website yourself and contact HR through it.',
        'Check that the person who contacted you works there, for example on LinkedIn.',
        'Ask for an offer letter on company letterhead that matches the MOHRE contract.',
        'Never send money to anyone for a job.'
      ] },
      { h: 'If you think it is a scam' },
      { p: 'Stop replying, keep the messages, and report it. In Dubai you can report online fraud to the Dubai Police eCrime platform. You can also contact MOHRE.' },
      { note: 'Jobs on this prototype are demo listings. Nobody from this site will ever ask you for money.' }
    ],
    links: [
      { label: 'Dubai Police eCrime reporting platform', url: 'https://www.ecrime.ae/' },
      { label: 'MOHRE (Ministry of Human Resources and Emiratisation)', url: 'https://www.mohre.gov.ae/' },
      { label: 'UAE Government portal: job offers and the employment process', url: 'https://u.ae/en/information-and-services/jobs/Sector-of-employment/employment-in-the-private-sector/Job-offers-and-the-employment-process' }
    ]
  },
  {
    slug: 'before-you-apply', title: 'Before You Apply', tag: 'Applying', minutes: 4,
    summary: 'A short checklist so every application you send is a strong one.',
    body: [
      { h: 'Checklist' },
      { list: [
        'Read the whole advert, including the visa note and the certifications listed.',
        'Run the AI Job Match check on this site to see which skills you match and which you are missing.',
        'Tailor your CV summary and top skills to the role.',
        'Check the salary range against your expectations and the cost of living in that emirate.',
        'Make sure your phone and email in your profile are correct.',
        'Prepare a short cover note: why this company, why this role, what you bring.'
      ] },
      { h: 'Visa questions to have ready' },
      { list: ['Are you inside or outside the UAE?', 'Do you need sponsorship?', 'What is your notice period?'] },
      { h: 'After you apply' },
      { p: 'Track the status in your dashboard. Statuses move from Pending to Under Review, then Shortlisted or Interview. If you are not selected you will see Rejected, which is normal. Use the feedback to improve your next application.' }
    ],
    links: [
      { label: 'UAE Government portal: jobs', url: 'https://u.ae/en/information-and-services/jobs' }
    ]
  },
  {
    slug: 'interview-preparation', title: 'Interview Preparation', tag: 'Interviews', minutes: 6,
    summary: 'How tech interviews in the Gulf usually run, and how to prepare for each stage.',
    body: [
      { h: 'Typical stages' },
      { steps: [
        'Recruiter call: availability, visa status, notice period and salary expectations.',
        'Technical interview: scenario questions, live troubleshooting or a take-home task.',
        'Panel or manager interview: how you work with others, handle pressure and explain risk.',
        'Offer discussion: salary, housing and transport allowances, flights, medical insurance and visa.'
      ] },
      { h: 'Prepare stories with the STAR method' },
      { p: 'For each key skill in the advert, prepare one short story: the Situation, the Task, the Action you took and the Result. Numbers make results believable.' },
      { h: 'Technical preparation by area' },
      { list: [
        'Cybersecurity: walk through how you would investigate an alert or a phishing incident.',
        'Cloud and DevOps: explain a pipeline you built and how you would roll back a bad deployment.',
        'Data and AI: explain a model or pipeline, how you checked quality and what you would improve.',
        'GRC: explain how you would run a risk assessment or prepare for an ISO 27001 audit.'
      ] },
      { h: 'Questions to ask them' },
      { list: ['What does success look like in the first 90 days?', 'How is the team structured?', 'What is the full package, including allowances?'] }
    ],
    links: [
      { label: 'MOHRE: employment contracts and rights', url: 'https://www.mohre.gov.ae/' }
    ]
  },
  {
    slug: 'career-development', title: 'Career Development Guides', tag: 'Growth', minutes: 7,
    summary: 'Sample paths from first job to senior roles in each tech track, and how certifications fit in.',
    body: [
      { p: 'There is no single right path, but these are common routes in Gulf tech teams. Certifications help most when they match the next role you want, not just your current one.' },
      { h: 'Cybersecurity' },
      { p: 'SOC Analyst, then Senior SOC Analyst or Penetration Tester, then Security Engineer or Incident Response Lead, then Security Architect or Manager. Typical certifications: Security+, then CEH or OSCP, then CISSP.' },
      { h: 'Cloud and DevOps' },
      { p: 'Junior Cloud Engineer, then DevOps Engineer, then Platform Engineer or SRE, then Cloud Architect. Typical certifications: AZ-104 or an AWS associate certificate, then CKA, then a cloud security specialty.' },
      { h: 'AI and Data' },
      { p: 'Data Analyst, then Data Engineer or Analytics Engineer, then Machine Learning Engineer, then Lead or Head of Data. Typical certification: Google Cloud Professional Data Engineer.' },
      { h: 'IT Governance, Risk and Compliance' },
      { p: 'GRC Analyst, then IT Auditor or ISO 27001 Consultant, then Information Security Manager, then CISO. Typical certifications: ISO 27001, CISA, then CISM.' },
      { h: 'Free learning resources' },
      { list: [
        'Microsoft Learn: free Azure training paths.',
        'AWS Skill Builder: free cloud courses.',
        'Google Cloud Skills Boost: data and AI labs.',
        'OWASP: free guides on web application security.'
      ] }
    ],
    links: [
      { label: 'Microsoft Learn', url: 'https://learn.microsoft.com/en-us/training/' },
      { label: 'AWS Skill Builder', url: 'https://skillbuilder.aws/' },
      { label: 'Google Cloud Skills Boost', url: 'https://www.cloudskillsboost.google/' },
      { label: 'OWASP Foundation', url: 'https://owasp.org/' }
    ]
  }
];
