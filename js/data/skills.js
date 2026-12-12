// Skill vocabulary used by the keyword analysis (the fallback used while no AI service is connected).
// Each skill lists other ways people write it, a learning topic and one free official course or guide.
const C = {
  mslearn: 'https://learn.microsoft.com/en-us/training/',
  aws: 'https://skillbuilder.aws/',
  gcp: 'https://www.cloudskillsboost.google/',
  k8s: 'https://kubernetes.io/docs/tutorials/',
  owasp: 'https://owasp.org/www-project-top-ten/',
  py: 'https://docs.python.org/3/tutorial/',
  mdn: 'https://developer.mozilla.org/en-US/docs/Learn',
  nist: 'https://www.nist.gov/cyberframework',
  pci: 'https://www.pcisecuritystandards.org/',
  iso: 'https://www.iso.org/standard/27001',
  tf: 'https://developer.hashicorp.com/terraform/tutorials',
  pg: 'https://www.postgresql.org/docs/current/tutorial.html',
  react: 'https://react.dev/learn',
  node: 'https://nodejs.org/en/learn',
  go: 'https://go.dev/learn/',
  mitre: 'https://attack.mitre.org/',
  ts: 'https://www.typescriptlang.org/docs/',
  spark: 'https://spark.apache.org/docs/latest/quick-start.html',
  airflow: 'https://airflow.apache.org/docs/apache-airflow/stable/tutorial/index.html',
  torch: 'https://pytorch.org/tutorials/',
  hf: 'https://huggingface.co/learn',
  flutter: 'https://docs.flutter.dev/get-started/codelab',
  swift: 'https://developer.apple.com/tutorials/swiftui',
  java: 'https://dev.java/learn/',
  spring: 'https://spring.io/guides',
  kafka: 'https://kafka.apache.org/quickstart',
  linux: 'https://linuxjourney.com/',
  git: 'https://git-scm.com/book/en/v2',
  pbi: 'https://learn.microsoft.com/en-us/training/powerplatform/power-bi',
  dbt: 'https://docs.getdbt.com/guides',
  prom: 'https://prometheus.io/docs/introduction/overview/',
  isaca: 'https://www.isaca.org/resources',
  uae: 'https://u.ae/en/about-the-uae/digital-uae/data/data-protection-laws'
};

const S = (name, aliases, topic, course, area) => ({ name, aliases, topic, course, area });

export const SKILLS = [
  S('SIEM', ['splunk', 'qradar', 'sentinel', 'elastic siem', 'security information and event management'], 'Log analysis and detection engineering', { name: 'Microsoft Sentinel learning path', url: C.mslearn }, 'security'),
  S('Incident Response', ['incident handling', 'ir', 'dfir', 'incident management'], 'The incident response lifecycle (NIST)', { name: 'NIST Cybersecurity Framework', url: C.nist }, 'security'),
  S('Threat Hunting', ['threat intel', 'threat intelligence', 'mitre att&ck', 'mitre attack'], 'Hunting with MITRE ATT&CK', { name: 'MITRE ATT&CK', url: C.mitre }, 'security'),
  S('EDR', ['crowdstrike', 'defender for endpoint', 'sentinelone', 'endpoint detection'], 'Endpoint detection and response', { name: 'Microsoft Defender training', url: C.mslearn }, 'security'),
  S('Penetration Testing', ['pentesting', 'pen testing', 'pentest', 'ethical hacking', 'red team'], 'Offensive security methodology', { name: 'OWASP Testing Guide', url: 'https://owasp.org/www-project-web-security-testing-guide/' }, 'security'),
  S('Burp Suite', ['burp'], 'Web proxy testing', { name: 'PortSwigger Web Security Academy', url: 'https://portswigger.net/web-security' }, 'security'),
  S('Web Security', ['owasp', 'owasp top 10', 'xss', 'sql injection', 'appsec'], 'OWASP Top 10', { name: 'OWASP Top 10', url: C.owasp }, 'security'),
  S('Secure Code Review', ['code review', 'sast', 'secure coding'], 'Secure coding practices', { name: 'OWASP Code Review Guide', url: 'https://owasp.org/www-project-code-review-guide/' }, 'security'),
  S('Threat Modelling', ['threat modeling', 'stride'], 'Threat modelling with STRIDE', { name: 'OWASP Threat Modeling', url: 'https://owasp.org/www-community/Threat_Modeling' }, 'security'),
  S('Vulnerability Management', ['nessus', 'qualys', 'vulnerability scanning', 'tenable'], 'Vulnerability scanning and patch prioritisation', { name: 'NIST Cybersecurity Framework', url: C.nist }, 'security'),
  S('Digital Forensics', ['forensics', 'dfir'], 'Evidence handling and forensic analysis', { name: 'NIST Cybersecurity Framework', url: C.nist }, 'security'),
  S('Malware Analysis', ['reverse engineering', 'malware'], 'Static and dynamic malware analysis', { name: 'MITRE ATT&CK', url: C.mitre }, 'security'),
  S('OT Security', ['ics security', 'scada', 'iec 62443', 'operational technology'], 'Securing industrial control systems', { name: 'NIST Cybersecurity Framework', url: C.nist }, 'security'),
  S('ICS', ['industrial control systems', 'plc'], 'Industrial control systems basics', { name: 'NIST Cybersecurity Framework', url: C.nist }, 'security'),
  S('Mobile Security', ['owasp masvs', 'mobile app security'], 'Mobile app security (OWASP MASVS)', { name: 'OWASP MAS', url: 'https://mas.owasp.org/' }, 'security'),
  S('Cloud Security', ['cspm', 'cloud posture'], 'Cloud security fundamentals', { name: 'AWS Skill Builder', url: C.aws }, 'security'),
  S('IAM', ['identity and access management', 'identity', 'okta', 'entra id', 'azure ad', 'access control'], 'Identity and access management', { name: 'Microsoft Learn identity paths', url: C.mslearn }, 'security'),
  S('Networking', ['tcp/ip', 'network', 'firewalls', 'routing', 'switching', 'ccna', 'dns'], 'Networking fundamentals', { name: 'Microsoft Learn networking fundamentals', url: C.mslearn }, 'infra'),
  S('Linux', ['bash', 'ubuntu', 'rhel', 'unix', 'shell scripting'], 'Linux command line and administration', { name: 'Linux Journey', url: C.linux }, 'infra'),
  S('Windows', ['windows server', 'active directory', 'group policy'], 'Windows and Active Directory administration', { name: 'Microsoft Learn', url: C.mslearn }, 'infra'),
  S('Active Directory', ['ad', 'ldap'], 'Active Directory', { name: 'Microsoft Learn', url: C.mslearn }, 'infra'),
  S('PowerShell', ['powershell scripting'], 'PowerShell scripting', { name: 'Microsoft Learn PowerShell', url: C.mslearn }, 'infra'),
  S('Backup', ['disaster recovery', 'business continuity', 'dr'], 'Backup and disaster recovery', { name: 'Microsoft Learn', url: C.mslearn }, 'infra'),
  S('AWS', ['amazon web services', 'ec2', 's3', 'lambda'], 'AWS core services', { name: 'AWS Skill Builder', url: C.aws }, 'cloud'),
  S('Azure', ['microsoft azure'], 'Azure administration', { name: 'Microsoft Learn Azure paths', url: C.mslearn }, 'cloud'),
  S('GCP', ['google cloud', 'google cloud platform'], 'Google Cloud fundamentals', { name: 'Google Cloud Skills Boost', url: C.gcp }, 'cloud'),
  S('Kubernetes', ['k8s', 'eks', 'aks', 'gke', 'openshift'], 'Kubernetes administration', { name: 'Kubernetes tutorials', url: C.k8s }, 'cloud'),
  S('Helm', ['helm charts'], 'Packaging apps with Helm', { name: 'Helm docs', url: 'https://helm.sh/docs/' }, 'cloud'),
  S('Terraform', ['iac', 'infrastructure as code', 'opentofu'], 'Infrastructure as code', { name: 'Terraform tutorials', url: C.tf }, 'cloud'),
  S('CI/CD', ['jenkins', 'github actions', 'gitlab ci', 'azure devops', 'continuous integration', 'pipelines'], 'Continuous integration and delivery', { name: 'GitHub Actions docs', url: 'https://docs.github.com/en/actions' }, 'cloud'),
  S('Prometheus', ['grafana', 'observability', 'monitoring'], 'Monitoring and observability', { name: 'Prometheus docs', url: C.prom }, 'cloud'),
  S('Python', ['python3', 'pandas', 'django', 'flask', 'fastapi'], 'Python programming', { name: 'The Python Tutorial', url: C.py }, 'code'),
  S('Java', ['java 17', 'jvm'], 'Java programming', { name: 'dev.java Learn', url: C.java }, 'code'),
  S('Spring Boot', ['spring'], 'Building services with Spring Boot', { name: 'Spring guides', url: C.spring }, 'code'),
  S('Go', ['golang'], 'Go programming', { name: 'Go: Learn', url: C.go }, 'code'),
  S('JavaScript', ['js', 'es6', 'ecmascript'], 'Modern JavaScript', { name: 'MDN Learn', url: C.mdn }, 'code'),
  S('TypeScript', ['ts'], 'TypeScript', { name: 'TypeScript docs', url: C.ts }, 'code'),
  S('React', ['react.js', 'reactjs', 'next.js', 'nextjs'], 'Building UIs with React', { name: 'React: Learn', url: C.react }, 'code'),
  S('Node.js', ['node', 'nodejs', 'express'], 'Server-side JavaScript', { name: 'Node.js Learn', url: C.node }, 'code'),
  S('HTML', ['html5'], 'HTML', { name: 'MDN Learn', url: C.mdn }, 'code'),
  S('CSS', ['css3', 'tailwind', 'sass'], 'CSS layout', { name: 'MDN Learn', url: C.mdn }, 'code'),
  S('Accessibility', ['a11y', 'wcag'], 'Web accessibility (WCAG)', { name: 'MDN accessibility', url: 'https://developer.mozilla.org/en-US/docs/Learn/Accessibility' }, 'code'),
  S('Testing', ['unit testing', 'jest', 'pytest', 'tdd'], 'Automated testing', { name: 'MDN testing', url: C.mdn }, 'code'),
  S('Test Automation', ['automation testing', 'cypress', 'playwright'], 'Test automation', { name: 'Playwright docs', url: 'https://playwright.dev/docs/intro' }, 'code'),
  S('Selenium', ['webdriver'], 'Browser automation with Selenium', { name: 'Selenium docs', url: 'https://www.selenium.dev/documentation/' }, 'code'),
  S('API Testing', ['postman', 'rest assured'], 'Testing APIs', { name: 'Postman learning', url: 'https://learning.postman.com/' }, 'code'),
  S('REST APIs', ['rest', 'api design', 'openapi', 'apis'], 'Designing REST APIs', { name: 'MDN HTTP guide', url: 'https://developer.mozilla.org/en-US/docs/Web/HTTP' }, 'code'),
  S('gRPC', ['protobuf'], 'gRPC services', { name: 'gRPC docs', url: 'https://grpc.io/docs/' }, 'code'),
  S('Microservices', ['microservice', 'distributed systems'], 'Microservice architecture', { name: 'Microsoft architecture guides', url: 'https://learn.microsoft.com/en-us/azure/architecture/microservices/' }, 'code'),
  S('System Design', ['architecture', 'software architecture'], 'System design', { name: 'Microsoft architecture guides', url: 'https://learn.microsoft.com/en-us/azure/architecture/' }, 'code'),
  S('Git', ['github', 'gitlab', 'version control'], 'Version control with Git', { name: 'Pro Git book', url: C.git }, 'code'),
  S('Flutter', [], 'Cross-platform apps with Flutter', { name: 'Flutter codelab', url: C.flutter }, 'code'),
  S('Dart', [], 'Dart language', { name: 'Dart docs', url: 'https://dart.dev/language' }, 'code'),
  S('Swift', [], 'Swift programming', { name: 'SwiftUI tutorials', url: C.swift }, 'code'),
  S('SwiftUI', [], 'Building iOS UIs with SwiftUI', { name: 'SwiftUI tutorials', url: C.swift }, 'code'),
  S('PostgreSQL', ['postgres', 'psql'], 'Relational databases with PostgreSQL', { name: 'PostgreSQL tutorial', url: C.pg }, 'data'),
  S('SQL', ['mysql', 'sql server', 't-sql', 'oracle sql'], 'SQL querying', { name: 'PostgreSQL tutorial', url: C.pg }, 'data'),
  S('Kafka', ['apache kafka', 'event streaming'], 'Event streaming with Kafka', { name: 'Kafka quickstart', url: C.kafka }, 'data'),
  S('Apache Spark', ['spark', 'pyspark', 'databricks'], 'Big data processing with Spark', { name: 'Spark quick start', url: C.spark }, 'data'),
  S('Airflow', ['apache airflow', 'orchestration'], 'Pipeline orchestration', { name: 'Airflow tutorial', url: C.airflow }, 'data'),
  S('BigQuery', ['big query'], 'Data warehousing on BigQuery', { name: 'Google Cloud Skills Boost', url: C.gcp }, 'data'),
  S('dbt', ['data build tool'], 'Analytics engineering with dbt', { name: 'dbt guides', url: C.dbt }, 'data'),
  S('Looker', ['looker studio'], 'BI with Looker', { name: 'Google Cloud Skills Boost', url: C.gcp }, 'data'),
  S('Power BI', ['powerbi', 'tableau', 'dashboards'], 'Dashboards and BI', { name: 'Power BI learning path', url: C.pbi }, 'data'),
  S('Excel', ['spreadsheets', 'microsoft excel'], 'Spreadsheet analysis', { name: 'Microsoft Learn', url: C.mslearn }, 'data'),
  S('Data Analysis', ['analytics', 'data analytics'], 'Data analysis', { name: 'Google Cloud Skills Boost', url: C.gcp }, 'data'),
  S('Data Modelling', ['data modeling', 'dimensional modelling', 'star schema'], 'Data modelling', { name: 'dbt guides', url: C.dbt }, 'data'),
  S('Data Governance', ['data quality', 'data catalog'], 'Data governance', { name: 'Google Cloud Skills Boost', url: C.gcp }, 'data'),
  S('Statistics', ['statistical analysis', 'a/b testing'], 'Applied statistics', { name: 'Khan Academy statistics', url: 'https://www.khanacademy.org/math/statistics-probability' }, 'data'),
  S('Machine Learning', ['ml', 'scikit-learn', 'sklearn', 'xgboost'], 'Machine learning fundamentals', { name: 'Google Machine Learning Crash Course', url: 'https://developers.google.com/machine-learning/crash-course' }, 'data'),
  S('PyTorch', ['torch', 'tensorflow', 'deep learning'], 'Deep learning with PyTorch', { name: 'PyTorch tutorials', url: C.torch }, 'data'),
  S('NLP', ['natural language processing', 'arabic nlp', 'transformers'], 'Natural language processing', { name: 'Hugging Face courses', url: C.hf }, 'data'),
  S('LLMs', ['large language models', 'generative ai', 'genai', 'prompt engineering', 'rag'], 'Working with large language models', { name: 'Hugging Face courses', url: C.hf }, 'data'),
  S('MLOps', ['mlflow', 'model deployment', 'kubeflow'], 'Running ML in production', { name: 'Google Cloud Skills Boost', url: C.gcp }, 'data'),
  S('Fraud Detection', ['anti-fraud', 'aml', 'transaction monitoring'], 'Fraud detection techniques', { name: 'Google Machine Learning Crash Course', url: 'https://developers.google.com/machine-learning/crash-course' }, 'data'),
  S('PCI DSS', ['pci', 'pci-dss', 'payment card industry'], 'PCI DSS requirements', { name: 'PCI Security Standards Council', url: C.pci }, 'grc'),
  S('ISO 27001', ['iso27001', 'iso/iec 27001', 'isms'], 'ISO 27001 information security management', { name: 'ISO/IEC 27001 overview', url: C.iso }, 'grc'),
  S('Risk Assessment', ['risk analysis', 'risk register'], 'Information security risk assessment', { name: 'NIST Cybersecurity Framework', url: C.nist }, 'grc'),
  S('Risk Management', ['enterprise risk', 'erm'], 'Risk management', { name: 'ISACA resources', url: C.isaca }, 'grc'),
  S('Audit', ['auditing', 'assurance'], 'Audit methodology', { name: 'ISACA resources', url: C.isaca }, 'grc'),
  S('IT Audit', ['it auditing', 'itgc', 'sox'], 'IT general controls audit', { name: 'ISACA resources', url: C.isaca }, 'grc'),
  S('Controls Testing', ['control testing', 'controls'], 'Testing IT controls', { name: 'ISACA resources', url: C.isaca }, 'grc'),
  S('Policy Writing', ['policies', 'procedures', 'documentation'], 'Writing security policies', { name: 'NIST Cybersecurity Framework', url: C.nist }, 'grc'),
  S('Security Governance', ['governance', 'cobit'], 'Security governance', { name: 'ISACA resources', url: C.isaca }, 'grc'),
  S('Vendor Risk', ['third-party risk', 'tprm', 'supplier risk'], 'Third-party risk management', { name: 'ISACA resources', url: C.isaca }, 'grc'),
  S('Contracts', ['contract review'], 'Security clauses in contracts', { name: 'ISACA resources', url: C.isaca }, 'grc'),
  S('Data Protection', ['gdpr', 'privacy', 'data privacy'], 'Data protection and privacy', { name: 'UAE data protection laws', url: C.uae }, 'grc'),
  S('UAE PDPL', ['pdpl', 'uae data protection law'], 'UAE Personal Data Protection Law', { name: 'UAE data protection laws', url: C.uae }, 'grc'),
  S('Report Writing', ['technical writing', 'reporting'], 'Clear technical report writing', { name: 'Google technical writing courses', url: 'https://developers.google.com/tech-writing' }, 'soft'),
  S('Communication', ['presentation', 'presenting'], 'Communicating with stakeholders', { name: 'Google technical writing courses', url: 'https://developers.google.com/tech-writing' }, 'soft'),
  S('Stakeholder Management', ['stakeholders'], 'Stakeholder management', { name: 'Microsoft Learn', url: C.mslearn }, 'soft'),
  S('Leadership', ['team lead', 'people management', 'managing teams'], 'Leading technical teams', { name: 'Microsoft Learn', url: C.mslearn }, 'soft'),
  S('Hiring', ['recruiting', 'interviewing'], 'Hiring engineers', { name: 'Microsoft Learn', url: C.mslearn }, 'soft'),
  S('Training', ['mentoring', 'teaching'], 'Running training sessions', { name: 'Microsoft Learn', url: C.mslearn }, 'soft'),
  S('Agile', ['scrum', 'kanban', 'jira'], 'Agile delivery', { name: 'Scrum Guide', url: 'https://scrumguides.org/' }, 'soft'),
  S('Product Management', ['product owner', 'roadmap'], 'Product management', { name: 'Microsoft Learn', url: C.mslearn }, 'soft')
];

const INDEX = new Map();
for (const s of SKILLS) {
  INDEX.set(s.name.toLowerCase(), s);
  for (const a of s.aliases) if (!INDEX.has(a)) INDEX.set(a, s);
}

export function findSkill(name) {
  return INDEX.get(String(name || '').trim().toLowerCase()) || null;
}

function escapeRe(s) { return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); }

const SHORT_OK = new Set(['ml', 'js']);

// Returns the canonical skill names mentioned anywhere in a block of free text.
export function extractSkills(text) {
  const t = ' ' + String(text || '').toLowerCase().replace(/\s+/g, ' ') + ' ';
  const found = new Set();
  for (const [term, s] of INDEX) {
    if (term.length < 3 && !SHORT_OK.has(term)) continue; // 'go', 'ad', 'ir' are too ambiguous in prose
    const re = new RegExp('(^|[^a-z0-9+#])' + escapeRe(term) + '($|[^a-z0-9+#])');
    if (re.test(t)) found.add(s.name);
  }
  return [...found];
}
