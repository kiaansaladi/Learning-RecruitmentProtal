// Demo job listings. All of these are sample data for the prototype, not real openings.
// Salaries are monthly, in AED. `daysAgo` sets the posted date relative to today so the demo never looks stale.
// When Supabase is connected the same rows are loaded from the `jobs` table (see supabase/seed.sql).

export const CATEGORIES = [
  { id: 'cyber', name: 'Cybersecurity', blurb: 'SOC, pentesting, cloud security and incident response' },
  { id: 'fintech', name: 'FinTech', blurb: 'Payments, digital banking and insurance technology' },
  { id: 'ai-data', name: 'AI and Data', blurb: 'Machine learning, data engineering and analytics' },
  { id: 'cloud-devops', name: 'Cloud and DevOps', blurb: 'Platforms, Kubernetes, SRE and automation' },
  { id: 'software', name: 'Software Development', blurb: 'Web, mobile and backend engineering' },
  { id: 'grc', name: 'IT Governance, Risk and Compliance', blurb: 'Audit, risk, ISO 27001 and regulation' }
];

export const WORK_MODES = ['On-site', 'Hybrid', 'Remote'];
export const EMPLOYMENT_TYPES = ['Full-time', 'Contract', 'Part-time', 'Internship'];
export const LEVELS = ['Entry', 'Mid', 'Senior', 'Lead'];
export const LEVEL_YEARS = { Entry: '0-2 years', Mid: '3-5 years', Senior: '6-9 years', Lead: '10+ years' };

const R = {
  soc: ['Monitor and triage alerts from SIEM and EDR tools', 'Investigate incidents and write clear incident reports', 'Tune detection rules to cut false positives', 'Work with IT teams to contain and fix threats'],
  pentest: ['Plan and run web, network and cloud penetration tests', 'Write reports with clear risk ratings and fixes', 'Retest fixes and track findings to closure', 'Help developers understand secure coding issues'],
  cloudsec: ['Design guardrails and policies for cloud accounts', 'Review infrastructure-as-code for security issues', 'Run cloud posture reviews and fix misconfigurations', 'Own identity and access management standards'],
  grc: ['Maintain the risk register and control library', 'Run internal audits against ISO 27001 and local regulation', 'Prepare evidence for external auditors and regulators', 'Write and update security policies and procedures'],
  data: ['Build and maintain reliable data pipelines', 'Model data for analytics and reporting', 'Work with analysts and product teams on requirements', 'Monitor data quality and pipeline performance'],
  ml: ['Train, evaluate and ship machine learning models', 'Build features and datasets with data engineers', 'Monitor models in production for drift and bias', 'Explain results clearly to business stakeholders'],
  devops: ['Build and run CI/CD pipelines', 'Manage Kubernetes clusters and cloud infrastructure as code', 'Improve monitoring, alerting and on-call runbooks', 'Automate repetitive operational work'],
  sre: ['Own reliability targets and error budgets', 'Lead incident response and blameless post-mortems', 'Improve observability across services', 'Plan capacity and performance testing'],
  web: ['Build features across the frontend and backend', 'Write tested, maintainable code and review pull requests', 'Work with designers and product managers', 'Improve performance and accessibility'],
  mobile: ['Build and release iOS and Android features', 'Integrate with backend APIs securely', 'Write automated tests and fix crashes', 'Support Arabic and right-to-left layouts'],
  backend: ['Design and build APIs and services', 'Model data and optimise database queries', 'Write tests and monitor services in production', 'Mentor other engineers through code review'],
  payments: ['Build and maintain payment processing services', 'Keep systems compliant with PCI DSS', 'Integrate with card schemes, banks and wallets', 'Investigate payment failures and reconcile transactions']
};

const RAW = [
  // Cybersecurity
  { id: 'j101', title: 'SOC Analyst (Tier 1)', company: 'falconshield', category: 'cyber', city: 'Dubai', mode: 'On-site', type: 'Full-time', level: 'Entry', salary: [9000, 13000], visa: true, daysAgo: 1,
    skills: ['SIEM', 'Incident Response', 'Networking', 'Windows', 'Linux'], certs: ['secplus'], resp: R.soc,
    summary: 'Join a 24/7 security operations centre protecting banks and airlines across the GCC. You will triage alerts, investigate suspicious activity and escalate real incidents.' },
  { id: 'j102', title: 'Senior SOC Analyst (Tier 2)', company: 'falconshield', category: 'cyber', city: 'Dubai', mode: 'Hybrid', type: 'Full-time', level: 'Senior', salary: [20000, 28000], visa: true, daysAgo: 4,
    skills: ['SIEM', 'Threat Hunting', 'Incident Response', 'EDR', 'Python'], certs: ['secplus', 'ceh', 'cissp'], resp: R.soc,
    summary: 'Lead investigations, hunt for threats and mentor Tier 1 analysts in a busy managed SOC.' },
  { id: 'j103', title: 'Penetration Tester', company: 'falconshield', category: 'cyber', city: 'Abu Dhabi', mode: 'Hybrid', type: 'Full-time', level: 'Mid', salary: [18000, 25000], visa: true, daysAgo: 2,
    skills: ['Penetration Testing', 'Burp Suite', 'Web Security', 'Linux', 'Python'], certs: ['oscp', 'ceh'], resp: R.pentest,
    summary: 'Test web apps, networks and cloud for clients in banking and government. Good report writing matters as much as technical skill.' },
  { id: 'j104', title: 'Cloud Security Engineer', company: 'oasis-cloud', category: 'cyber', city: 'Dubai', mode: 'Hybrid', type: 'Full-time', level: 'Senior', salary: [26000, 35000], visa: true, daysAgo: 3,
    skills: ['AWS', 'Azure', 'Terraform', 'IAM', 'Kubernetes'], certs: ['aws-sec', 'cissp'], resp: R.cloudsec,
    summary: 'Secure a multi-tenant cloud platform used by regional enterprises, from landing zones to Kubernetes workloads.' },
  { id: 'j105', title: 'OT Security Specialist', company: 'palmgrid', category: 'cyber', city: 'Abu Dhabi', mode: 'On-site', type: 'Full-time', level: 'Senior', salary: [24000, 32000], visa: true, daysAgo: 9,
    skills: ['OT Security', 'Networking', 'Risk Assessment', 'Incident Response', 'ICS'], certs: ['cissp', 'iso27001'], resp: R.cloudsec,
    summary: 'Protect utility and port control systems. You will assess OT networks, design segmentation and respond to incidents on site.' },
  { id: 'j106', title: 'Application Security Engineer', company: 'meridian-bank', category: 'cyber', city: 'Dubai', mode: 'Hybrid', type: 'Full-time', level: 'Mid', salary: [22000, 30000], visa: false, daysAgo: 6,
    skills: ['Web Security', 'Secure Code Review', 'Threat Modelling', 'Java', 'CI/CD'], certs: ['oscp', 'secplus'], resp: R.pentest,
    summary: 'Embed security into the bank\'s mobile and web delivery pipelines through threat modelling, code review and automated testing.' },
  { id: 'j107', title: 'Junior Security Analyst (Graduate)', company: 'pearl-telecom', category: 'cyber', city: 'Doha', mode: 'On-site', type: 'Full-time', level: 'Entry', salary: [8000, 11000], visa: true, daysAgo: 12,
    skills: ['Networking', 'Linux', 'SIEM', 'Vulnerability Management'], certs: ['secplus'], resp: R.soc,
    summary: 'A two-year graduate programme rotating through SOC, vulnerability management and cloud security teams. Salary shown converted to AED.' },
  { id: 'j108', title: 'Incident Response Consultant', company: 'falconshield', category: 'cyber', city: 'Dubai', mode: 'Remote', type: 'Contract', level: 'Senior', salary: [30000, 40000], visa: false, daysAgo: 15,
    skills: ['Incident Response', 'Digital Forensics', 'Threat Hunting', 'EDR', 'Malware Analysis'], certs: ['cissp', 'ceh'], resp: R.soc,
    summary: 'Twelve-month contract leading breach investigations for clients across the region. Mostly remote with occasional on-site work.' },

  // FinTech
  { id: 'j201', title: 'Backend Engineer, Payments', company: 'dunepay', category: 'fintech', city: 'Abu Dhabi', mode: 'Hybrid', type: 'Full-time', level: 'Mid', salary: [22000, 30000], visa: true, daysAgo: 2,
    skills: ['Java', 'Spring Boot', 'PostgreSQL', 'Kafka', 'REST APIs'], certs: ['pcip'], resp: R.payments,
    summary: 'Build the services that authorise and settle card payments for merchants in the UAE and Saudi Arabia.' },
  { id: 'j202', title: 'PCI DSS Compliance Lead', company: 'dunepay', category: 'fintech', city: 'Abu Dhabi', mode: 'On-site', type: 'Full-time', level: 'Lead', salary: [35000, 45000], visa: true, daysAgo: 7,
    skills: ['PCI DSS', 'Risk Assessment', 'Audit', 'Policy Writing', 'Cloud Security'], certs: ['pcip', 'cisa', 'cism'], resp: R.grc,
    summary: 'Own the PCI DSS programme end to end, from scoping and controls to the annual assessment.' },
  { id: 'j203', title: 'Mobile Engineer (Flutter)', company: 'khaleej-insure', category: 'fintech', city: 'Dubai', mode: 'Hybrid', type: 'Full-time', level: 'Mid', salary: [18000, 25000], visa: true, daysAgo: 5,
    skills: ['Flutter', 'Dart', 'REST APIs', 'Mobile Security', 'Git'], certs: [], resp: R.mobile,
    summary: 'Build the app customers use to buy, manage and claim on their insurance in Arabic and English.' },
  { id: 'j204', title: 'Fraud Data Scientist', company: 'meridian-bank', category: 'fintech', city: 'Dubai', mode: 'Hybrid', type: 'Full-time', level: 'Senior', salary: [28000, 38000], visa: false, daysAgo: 10,
    skills: ['Python', 'Machine Learning', 'SQL', 'Fraud Detection', 'Statistics'], certs: ['gcp-de'], resp: R.ml,
    summary: 'Build models that spot card and account fraud in real time across millions of transactions.' },
  { id: 'j205', title: 'Digital Banking QA Engineer', company: 'meridian-bank', category: 'fintech', city: 'Dubai', mode: 'On-site', type: 'Contract', level: 'Mid', salary: [15000, 20000], visa: false, daysAgo: 18,
    skills: ['Test Automation', 'Selenium', 'API Testing', 'Java', 'Agile'], certs: [], resp: R.web,
    summary: 'Six-month contract automating tests for the bank\'s new onboarding journey.' },
  { id: 'j206', title: 'FinTech Product Analyst (Intern)', company: 'khaleej-insure', category: 'fintech', city: 'Dubai', mode: 'Hybrid', type: 'Internship', level: 'Entry', salary: [5000, 7000], visa: false, daysAgo: 3,
    skills: ['SQL', 'Excel', 'Data Analysis', 'Communication'], certs: [], resp: R.data,
    summary: 'Six-month paid internship analysing customer funnels and claims data. Open to students with a UAE residence visa.' },

  // AI and Data
  { id: 'j301', title: 'Machine Learning Engineer, Arabic NLP', company: 'gulfmind', category: 'ai-data', city: 'Abu Dhabi', mode: 'Hybrid', type: 'Full-time', level: 'Senior', salary: [32000, 45000], visa: true, daysAgo: 1,
    skills: ['Python', 'PyTorch', 'NLP', 'LLMs', 'MLOps'], certs: [], resp: R.ml,
    summary: 'Train and evaluate Arabic-first language models and ship them into document and chat products.' },
  { id: 'j302', title: 'Data Engineer', company: 'najd-data', category: 'ai-data', city: 'Riyadh', mode: 'On-site', type: 'Full-time', level: 'Mid', salary: [20000, 27000], visa: true, daysAgo: 4,
    skills: ['Python', 'SQL', 'Apache Spark', 'Airflow', 'BigQuery'], certs: ['gcp-de'], resp: R.data,
    summary: 'Build data platforms for national programmes. Salary shown converted to AED.' },
  { id: 'j303', title: 'Junior Data Analyst', company: 'souq-labs', category: 'ai-data', city: 'Dubai', mode: 'Hybrid', type: 'Full-time', level: 'Entry', salary: [9000, 12000], visa: true, daysAgo: 6,
    skills: ['SQL', 'Excel', 'Power BI', 'Data Analysis', 'Python'], certs: [], resp: R.data,
    summary: 'Turn marketplace data into dashboards and weekly insights for the commercial team.' },
  { id: 'j304', title: 'AI Product Manager', company: 'gulfmind', category: 'ai-data', city: 'Abu Dhabi', mode: 'Hybrid', type: 'Full-time', level: 'Senior', salary: [30000, 40000], visa: true, daysAgo: 8,
    skills: ['Product Management', 'LLMs', 'Stakeholder Management', 'Data Analysis', 'Agile'], certs: [], resp: R.ml,
    summary: 'Own the roadmap for an AI document-processing product used by government and banking clients.' },
  { id: 'j305', title: 'Analytics Engineer', company: 'harbour-logix', category: 'ai-data', city: 'Dubai', mode: 'Remote', type: 'Full-time', level: 'Mid', salary: [18000, 24000], visa: false, daysAgo: 13,
    skills: ['SQL', 'dbt', 'Python', 'Data Modelling', 'Looker'], certs: ['gcp-de'], resp: R.data,
    summary: 'Model shipping and customs data so operations teams can trust their numbers. Remote within the UAE.' },
  { id: 'j306', title: 'Head of Data Science', company: 'qasr-health', category: 'ai-data', city: 'Abu Dhabi', mode: 'Hybrid', type: 'Full-time', level: 'Lead', salary: [45000, 60000], visa: true, daysAgo: 20,
    skills: ['Machine Learning', 'Python', 'Leadership', 'Statistics', 'Data Governance'], certs: [], resp: R.ml,
    summary: 'Build and lead a team applying machine learning to patient pathways, with strict privacy controls.' },

  // Cloud and DevOps
  { id: 'j401', title: 'DevOps Engineer', company: 'oasis-cloud', category: 'cloud-devops', city: 'Dubai', mode: 'Hybrid', type: 'Full-time', level: 'Mid', salary: [20000, 28000], visa: true, daysAgo: 2,
    skills: ['Kubernetes', 'Terraform', 'CI/CD', 'AWS', 'Linux'], certs: ['cka', 'az104'], resp: R.devops,
    summary: 'Run the CI/CD and Kubernetes platform behind dozens of customer workloads.' },
  { id: 'j402', title: 'Site Reliability Engineer', company: 'souq-labs', category: 'cloud-devops', city: 'Dubai', mode: 'Hybrid', type: 'Full-time', level: 'Senior', salary: [28000, 36000], visa: true, daysAgo: 5,
    skills: ['Kubernetes', 'Prometheus', 'Go', 'Incident Response', 'GCP'], certs: ['cka'], resp: R.sre,
    summary: 'Keep a high-traffic marketplace fast and available during big sales events like White Friday.' },
  { id: 'j403', title: 'Azure Cloud Administrator', company: 'qasr-health', category: 'cloud-devops', city: 'Abu Dhabi', mode: 'On-site', type: 'Full-time', level: 'Mid', salary: [16000, 22000], visa: true, daysAgo: 11,
    skills: ['Azure', 'PowerShell', 'Active Directory', 'Networking', 'Backup'], certs: ['az104'], resp: R.devops,
    summary: 'Administer the Azure estate that hosts patient records, with a strong focus on access control and backups.' },
  { id: 'j404', title: 'Platform Engineer (Kubernetes)', company: 'pearl-telecom', category: 'cloud-devops', city: 'Doha', mode: 'Hybrid', type: 'Contract', level: 'Senior', salary: [30000, 38000], visa: false, daysAgo: 14,
    skills: ['Kubernetes', 'Helm', 'Terraform', 'Linux', 'Networking'], certs: ['cka'], resp: R.devops,
    summary: 'Twelve-month contract building an internal developer platform. Salary shown converted to AED.' },
  { id: 'j405', title: 'Junior Cloud Engineer', company: 'oasis-cloud', category: 'cloud-devops', city: 'Dubai', mode: 'On-site', type: 'Full-time', level: 'Entry', salary: [10000, 14000], visa: true, daysAgo: 7,
    skills: ['AWS', 'Linux', 'Networking', 'Python', 'Git'], certs: ['az104'], resp: R.devops,
    summary: 'Learn cloud operations on real customer platforms with a structured mentoring plan.' },
  { id: 'j406', title: 'DevSecOps Engineer', company: 'meridian-bank', category: 'cloud-devops', city: 'Dubai', mode: 'Hybrid', type: 'Full-time', level: 'Senior', salary: [27000, 35000], visa: false, daysAgo: 9,
    skills: ['CI/CD', 'Kubernetes', 'Secure Code Review', 'Terraform', 'AWS'], certs: ['aws-sec', 'cka'], resp: R.devops,
    summary: 'Bring security scanning, secrets management and policy-as-code into every delivery pipeline.' },

  // Software Development
  { id: 'j501', title: 'Full Stack Developer (React, Node.js)', company: 'sandline', category: 'software', city: 'Sharjah', mode: 'Hybrid', type: 'Full-time', level: 'Mid', salary: [15000, 21000], visa: true, daysAgo: 1,
    skills: ['React', 'Node.js', 'TypeScript', 'PostgreSQL', 'REST APIs'], certs: [], resp: R.web,
    summary: 'Build web apps for logistics and retail clients in a small, friendly product team.' },
  { id: 'j502', title: 'iOS Developer', company: 'souq-labs', category: 'software', city: 'Dubai', mode: 'Hybrid', type: 'Full-time', level: 'Senior', salary: [25000, 33000], visa: true, daysAgo: 3,
    skills: ['Swift', 'SwiftUI', 'REST APIs', 'Mobile Security', 'Git'], certs: [], resp: R.mobile,
    summary: 'Own key parts of an app used by millions of shoppers in the UAE and Saudi Arabia.' },
  { id: 'j503', title: 'Backend Engineer (Go)', company: 'harbour-logix', category: 'software', city: 'Dubai', mode: 'Remote', type: 'Full-time', level: 'Senior', salary: [26000, 34000], visa: false, daysAgo: 6,
    skills: ['Go', 'PostgreSQL', 'gRPC', 'Kubernetes', 'Microservices'], certs: [], resp: R.backend,
    summary: 'Design services that track containers and customs declarations across Gulf ports. Remote within the GCC.' },
  { id: 'j504', title: 'Graduate Software Engineer', company: 'sandline', category: 'software', city: 'Sharjah', mode: 'On-site', type: 'Full-time', level: 'Entry', salary: [8000, 11000], visa: true, daysAgo: 10,
    skills: ['JavaScript', 'HTML', 'CSS', 'Git', 'SQL'], certs: [], resp: R.web,
    summary: 'Start your career with paired programming, code review and real client projects from week one.' },
  { id: 'j505', title: 'Frontend Developer (Part-time)', company: 'qasr-health', category: 'software', city: 'Abu Dhabi', mode: 'Remote', type: 'Part-time', level: 'Mid', salary: [8000, 11000], visa: false, daysAgo: 16,
    skills: ['React', 'TypeScript', 'Accessibility', 'CSS', 'Testing'], certs: [], resp: R.web,
    summary: 'Twenty hours a week improving the patient portal, with a focus on accessibility and Arabic support.' },
  { id: 'j506', title: 'Engineering Manager', company: 'souq-labs', category: 'software', city: 'Dubai', mode: 'Hybrid', type: 'Full-time', level: 'Lead', salary: [42000, 55000], visa: true, daysAgo: 21,
    skills: ['Leadership', 'Microservices', 'Agile', 'Hiring', 'System Design'], certs: [], resp: R.backend,
    summary: 'Lead two squads building checkout and payments for the marketplace.' },

  // IT GRC
  { id: 'j601', title: 'IT Auditor', company: 'aurora-grc', category: 'grc', city: 'Dubai', mode: 'Hybrid', type: 'Full-time', level: 'Mid', salary: [18000, 25000], visa: true, daysAgo: 2,
    skills: ['IT Audit', 'Risk Assessment', 'ISO 27001', 'Controls Testing', 'Report Writing'], certs: ['cisa', 'iso27001'], resp: R.grc,
    summary: 'Audit IT controls for banks and insurers against central bank rules and ISO 27001.' },
  { id: 'j602', title: 'Information Security Manager', company: 'meridian-bank', category: 'grc', city: 'Dubai', mode: 'On-site', type: 'Full-time', level: 'Lead', salary: [40000, 52000], visa: false, daysAgo: 5,
    skills: ['Security Governance', 'Risk Management', 'Policy Writing', 'Stakeholder Management', 'ISO 27001'], certs: ['cism', 'cissp'], resp: R.grc,
    summary: 'Run the information security programme and report risk to the board and the regulator.' },
  { id: 'j603', title: 'ISO 27001 Implementation Consultant', company: 'aurora-grc', category: 'grc', city: 'Dubai', mode: 'Hybrid', type: 'Contract', level: 'Senior', salary: [25000, 32000], visa: false, daysAgo: 8,
    skills: ['ISO 27001', 'Risk Assessment', 'Policy Writing', 'Audit', 'Training'], certs: ['iso27001', 'cisa'], resp: R.grc,
    summary: 'Guide mid-sized firms from gap analysis to ISO 27001 certification within nine months.' },
  { id: 'j604', title: 'GRC Analyst', company: 'palmgrid', category: 'grc', city: 'Abu Dhabi', mode: 'On-site', type: 'Full-time', level: 'Entry', salary: [11000, 15000], visa: true, daysAgo: 12,
    skills: ['Risk Assessment', 'Excel', 'ISO 27001', 'Report Writing', 'Communication'], certs: ['iso27001', 'secplus'], resp: R.grc,
    summary: 'Support the risk and compliance team with assessments, evidence collection and reporting.' },
  { id: 'j605', title: 'Third-Party Risk Specialist', company: 'khaleej-insure', category: 'grc', city: 'Dubai', mode: 'Hybrid', type: 'Full-time', level: 'Mid', salary: [17000, 23000], visa: true, daysAgo: 17,
    skills: ['Vendor Risk', 'Risk Assessment', 'Contracts', 'Cloud Security', 'Audit'], certs: ['cisa', 'cism'], resp: R.grc,
    summary: 'Assess the security of suppliers and cloud providers before and after onboarding.' },
  { id: 'j606', title: 'Data Protection Officer', company: 'qasr-health', category: 'grc', city: 'Abu Dhabi', mode: 'On-site', type: 'Full-time', level: 'Senior', salary: [30000, 38000], visa: true, daysAgo: 24,
    skills: ['Data Protection', 'UAE PDPL', 'Risk Assessment', 'Policy Writing', 'Training'], certs: ['cism', 'iso27001'], resp: R.grc,
    summary: 'Own patient-data protection under UAE law and Abu Dhabi health-data rules.' }
];

const QUAL = {
  Entry: ['A degree in computer science, IT or a related field, or equivalent practical experience', 'Hands-on lab, internship or project experience', 'Clear written and spoken English (Arabic is a plus)'],
  Mid: ['3 or more years in a similar role', 'A degree in a related field or equivalent experience', 'Able to work independently and explain technical topics simply'],
  Senior: ['6 or more years of relevant experience, including leading work end to end', 'Experience in regulated industries such as banking or government is a plus', 'Strong communication with technical and non-technical people'],
  Lead: ['10 or more years of experience, including managing people or programmes', 'Experience reporting to senior leadership or regulators', 'Track record of building and growing teams']
};

function visaNote(visa) {
  return visa
    ? 'The employer sponsors the UAE employment visa, Emirates ID and medical test for the successful candidate. Family sponsorship depends on salary and company policy.'
    : 'No visa sponsorship. Candidates need the right to work in the country already, such as a residence visa or a Golden Visa.';
}

function isoDaysAgo(n) {
  const d = new Date(); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() - n);
  return d.toISOString().slice(0, 10);
}

export const JOBS = RAW.map(j => ({
  id: j.id,
  title: j.title,
  company_id: j.company,
  category: j.category,
  city: j.city,
  country: j.country || ({ Riyadh: 'Saudi Arabia', Doha: 'Qatar' })[j.city] || 'UAE',
  work_mode: j.mode,
  employment_type: j.type,
  experience_level: j.level,
  salary_min: j.salary[0],
  salary_max: j.salary[1],
  visa_sponsorship: j.visa,
  visa_notes: visaNote(j.visa),
  skills: j.skills,
  certifications: j.certs,
  summary: j.summary,
  responsibilities: j.resp,
  qualifications: QUAL[j.level],
  posted_at: isoDaysAgo(j.daysAgo),
  days_ago: j.daysAgo,
  is_demo: true
}));
