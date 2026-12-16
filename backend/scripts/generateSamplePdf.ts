import fs from 'node:fs';
import path from 'node:path';
import PDFDocument from 'pdfkit';

const outputDir = path.resolve(import.meta.dirname, '../../frontend/public/samples');
fs.mkdirSync(outputDir, { recursive: true });
const outputPath = path.join(outputDir, 'Alex_Sharma_Resume.pdf');

const doc = new PDFDocument({ margin: 48 });
const stream = fs.createWriteStream(outputPath);
doc.pipe(stream);

doc.fontSize(20).text('Alex Sharma');
doc.fontSize(12).text('Full Stack Developer');
doc.fontSize(10).text(
  'alex.sharma@devmail.io | https://github.com/alexsharma | https://linkedin.com/in/alexsharma',
);
doc.moveDown(0.8);

doc.fontSize(13).text('About Me');
doc
  .fontSize(10)
  .text(
    'I am a Full Stack Developer with over five years of experience designing, building, and scaling production web applications and distributed backend services. My work bridges clean frontend architecture in React and TypeScript with resilient APIs in Node.js, Go, and PostgreSQL.',
  );
doc.moveDown(0.8);

doc.fontSize(13).text('Professional Experience');
doc.fontSize(11).text('Senior Full Stack Engineer | CloudStack | 2023 - Present');
doc
  .fontSize(10)
  .text('- Architected and shipped the core telemetry dashboard in React and TypeScript serving 40k events per second.')
  .text('- Led Node.js and PostgreSQL API optimization efforts, cutting p95 query latency by 42%.')
  .text('- Mentored four junior engineers and standardized CI/CD preview deployments with Docker and GitHub Actions.');
doc.moveDown(0.5);

doc.fontSize(11).text('Full Stack Developer | Veridian Systems | 2021 - 2023');
doc
  .fontSize(10)
  .text('- Built customer-facing billing and subscription portals using Next.js, Tailwind CSS, and REST APIs.')
  .text('- Implemented OAuth2 authentication and role-based access control across three internal microservices.');
doc.moveDown(0.8);

doc.fontSize(13).text('Education');
doc.fontSize(11).text('B.Tech in Computer Science | National Institute of Technology | 2017 - 2021');
doc
  .fontSize(10)
  .text('Focused on Distributed Systems, Database Internals, and Web Engineering. Led the campus open-source developer club.');
doc.moveDown(0.8);

doc.fontSize(13).text('Technical Skills');
doc
  .fontSize(10)
  .text('TypeScript, JavaScript, Go, Python, SQL, React, Next.js, Tailwind CSS, HTML5, CSS3, Node.js, Express, REST APIs, GraphQL, PostgreSQL, Redis, MongoDB, Docker, AWS, Git, GitHub Actions');
doc.moveDown(0.8);

doc.fontSize(13).text('Featured Projects');
doc.fontSize(11).text('CloudScale Telemetry | React, TypeScript, Go, PostgreSQL');
doc
  .fontSize(10)
  .text('- Real-time observability dashboard processing 40k events/sec with anomaly alerting and query drilldowns. https://github.com/alexsharma/cloudscale-telemetry');
doc.moveDown(0.4);
doc.fontSize(11).text('FinFlow Mobile Wallet | Next.js, Node.js, Redis, Tailwind CSS');
doc
  .fontSize(10)
  .text('- Peer-to-peer payment application with instant ledger sync, spending insights, and OAuth2 security. https://github.com/alexsharma/finflow-wallet');
doc.moveDown(0.4);
doc.fontSize(11).text('SchemaSync CLI | Go, PostgreSQL, Docker');
doc
  .fontSize(10)
  .text('- Zero-downtime PostgreSQL migration runner and TypeScript type generator for monorepo backend teams. https://github.com/alexsharma/schemasync-cli');
doc.moveDown(0.4);
doc.fontSize(11).text('DevMetrics API | TypeScript, GraphQL, AWS');
doc
  .fontSize(10)
  .text('- GraphQL analytics service aggregating GitHub pull request cycle times and deployment frequency. https://github.com/alexsharma/devmetrics-api');
doc.moveDown(0.8);

doc.fontSize(13).text('Certifications & Achievements');
doc
  .fontSize(10)
  .text('- AWS Certified Developer - Amazon Web Services Associate')
  .text('- Kubernetes Application Developer - Cloud Native Computing Foundation')
  .text('- Open Source Maintainer - 1.2k+ GitHub Stars across CLI tools');

doc.end();
stream.on('finish', () => {
  console.log(`Generated synthetic sample PDF at ${outputPath}`);
});
