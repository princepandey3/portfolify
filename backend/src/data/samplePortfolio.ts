import type { PortfolioData } from '../types/portfolio.js';

export const ALEX_SHARMA_SAMPLE_PORTFOLIO: PortfolioData = {
  name: 'Alex Sharma',
  logoBrand: 'ALEX.DEV',
  role: 'Full Stack Developer',
  tagline: 'Building meaningful digital experiences through technology.',
  summary: [
    'I am a Full Stack Developer with over five years of experience designing, building, and scaling production web applications and distributed backend services.',
    'My work bridges clean frontend architecture in React and TypeScript with resilient APIs in Node.js, Go, and PostgreSQL. I enjoy turning complex operational workflows into fast, accessible interfaces that teams rely on every day.',
  ],
  heroStats: [
    { value: '5+ yrs', label: 'Experience' },
    { value: '4', label: 'Featured' },
    { value: '16', label: 'Core Skills' },
  ],
  profileSnippet: {
    stack: ['TypeScript', 'React', 'Node.js'],
    focus: 'Scalable Web Systems',
    openToOpportunities: true,
  },
  experience: [
    {
      id: 'exp-cloudstack',
      role: 'Senior Full Stack Engineer',
      company: 'CloudStack',
      duration: '2023 – Present',
      responsibilities: [
        'Architected and shipped the core telemetry dashboard in React and TypeScript serving 40k events per second.',
        'Led Node.js and PostgreSQL API optimization efforts, cutting p95 query latency by 42%.',
        'Mentored four junior engineers and standardized CI/CD preview deployments with Docker and GitHub Actions.',
      ],
    },
    {
      id: 'exp-veridian',
      role: 'Full Stack Developer',
      company: 'Veridian Systems',
      duration: '2021 – 2023',
      responsibilities: [
        'Built customer-facing billing and subscription portals using Next.js, Tailwind CSS, and REST APIs.',
        'Implemented OAuth2 authentication and role-based access control across three internal microservices.',
      ],
    },
  ],
  education: [
    {
      id: 'edu-nit',
      degree: 'B.Tech in Computer Science',
      institution: 'National Institute of Technology',
      duration: '2017 – 2021',
      details:
        'Focused on Distributed Systems, Database Internals, and Web Engineering. Led the campus open-source developer club.',
    },
  ],
  skills: {
    programmingLanguages: ['TypeScript', 'JavaScript', 'Go', 'Python', 'SQL'],
    frontend: ['React', 'Next.js', 'Tailwind CSS', 'HTML5 / CSS3'],
    backend: ['Node.js', 'Express', 'REST APIs', 'GraphQL'],
    databases: ['PostgreSQL', 'Redis', 'MongoDB'],
    tools: ['Docker', 'AWS', 'Git', 'GitHub Actions'],
  },
  projects: [
    {
      id: 'proj-cloudscale',
      name: 'CloudScale Telemetry',
      description:
        'Real-time observability dashboard processing 40k events/sec with anomaly alerting and query drilldowns.',
      tags: ['React', 'TypeScript', 'Go', 'PostgreSQL'],
      imageUrl: '/images/project_telemetry.jpg',
      githubUrl: 'https://github.com/alexsharma/cloudscale-telemetry',
      liveDemoUrl: '#demo-cloudscale',
      demoNotes:
        'Interactive observability workspace featuring live throughput charts, service latency percentiles, and alert rule configuration.',
    },
    {
      id: 'proj-finflow',
      name: 'FinFlow Mobile Wallet',
      description:
        'Peer-to-peer payment application with instant ledger sync, spending insights, and OAuth2 security.',
      tags: ['Next.js', 'Node.js', 'Redis', 'Tailwind CSS'],
      imageUrl: '/images/project_mobile_banking.jpg',
      githubUrl: 'https://github.com/alexsharma/finflow-wallet',
      liveDemoUrl: '#demo-finflow',
      demoNotes:
        'Mobile-first fintech experience with real-time ledger updates, categorized spend breakdowns, and multi-factor session security.',
    },
    {
      id: 'proj-schemasync',
      name: 'SchemaSync CLI',
      description:
        'Zero-downtime PostgreSQL migration runner and TypeScript type generator for monorepo backend teams.',
      tags: ['Go', 'PostgreSQL', 'Docker'],
      githubUrl: 'https://github.com/alexsharma/schemasync-cli',
    },
    {
      id: 'proj-devmetrics',
      name: 'DevMetrics API',
      description:
        'GraphQL analytics service aggregating GitHub pull request cycle times and deployment frequency.',
      tags: ['TypeScript', 'GraphQL', 'AWS'],
      githubUrl: 'https://github.com/alexsharma/devmetrics-api',
      liveDemoUrl: '#demo-devmetrics',
      demoNotes:
        'Engineering velocity GraphQL service exposing DORA metrics, PR review latency histograms, and team trend snapshots.',
    },
  ],
  certifications: [
    {
      id: 'cert-aws',
      title: 'AWS Certified Developer',
      issuer: 'Amazon Web Services · Associate',
      icon: 'award',
    },
    {
      id: 'cert-ckad',
      title: 'Kubernetes Application Developer',
      issuer: 'Cloud Native Computing Foundation',
      icon: 'shield',
    },
    {
      id: 'cert-oss',
      title: 'Open Source Maintainer',
      issuer: '1.2k+ GitHub Stars across CLI tools',
      icon: 'star',
    },
  ],
  contact: {
    email: 'alex.sharma@devmail.io',
    githubUrl: 'https://github.com/alexsharma',
    linkedinUrl: 'https://linkedin.com/in/alexsharma',
    handle: 'alex-sharma',
  },
  sourceFile: {
    name: 'Alex_Sharma_Resume.pdf',
    sizeLabel: '1.8 MB',
    isSample: true,
  },
};
