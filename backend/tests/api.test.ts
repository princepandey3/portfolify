import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import PDFDocument from 'pdfkit';
import request from 'supertest';
import { createApp } from '../src/app.js';

function buildPdfBuffer(writeContent: (doc: PDFKit.PDFDocument) => void): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    const doc = new PDFDocument({ margin: 50 });
    const chunks: Buffer[] = [];
    doc.on('data', (chunk: Buffer) => chunks.push(chunk));
    doc.on('end', () => resolve(Buffer.concat(chunks)));
    doc.on('error', reject);
    writeContent(doc);
    doc.end();
  });
}

describe('Portfolify Backend API', () => {
  const app = createApp();

  it('GET / and GET /api/health return healthy status', async () => {
    const rootRes = await request(app).get('/');
    assert.equal(rootRes.status, 200);
    assert.equal(rootRes.body.status, 'ok');

    const res = await request(app).get('/api/health');
    assert.equal(res.status, 200);
    assert.equal(res.body.status, 'ok');
    assert.equal(typeof res.body.llmEnabled, 'boolean');
  });

  it('POST /api/resumes/upload parses a full synthetic PDF resume and persists it', async () => {
    const pdfBuffer = await buildPdfBuffer((doc) => {
      doc.fontSize(18).text('Priya Nair');
      doc.fontSize(12).text('Backend Software Engineer');
      doc.text('priya.nair@example.dev | github.com/priyanair | linkedin.com/in/priyanair');
      doc.moveDown();

      doc.fontSize(14).text('About Me');
      doc.fontSize(11).text('Backend engineer focused on distributed APIs, PostgreSQL performance, and developer tooling.');
      doc.moveDown();

      doc.fontSize(14).text('Experience');
      doc.fontSize(11).text('Senior Software Engineer | Nimbus Labs | 2023 – Present');
      doc.text('- Designed high-throughput REST APIs in Node.js and TypeScript handling 25k req/min.');
      doc.text('- Reduced PostgreSQL p95 query latency by 38% via composite indexing.');
      doc.moveDown();

      doc.fontSize(14).text('Education');
      doc.fontSize(11).text('B.Tech in Computer Science | IIIT Kota | 2019 – 2023');
      doc.moveDown();

      doc.fontSize(14).text('Technical Skills');
      doc.fontSize(11).text('TypeScript, Python, Go, React, Node.js, Express, PostgreSQL, Redis, Docker, AWS');
      doc.moveDown();

      doc.fontSize(14).text('Projects');
      doc.fontSize(11).text('PulseQueue | Go, Redis, Docker');
      doc.text('- Distributed job queue with dead-letter retries and Prometheus metrics. https://github.com/priyanair/pulsequeue');
      doc.moveDown();

      doc.fontSize(14).text('Certifications');
      doc.fontSize(11).text('AWS Certified Developer - Amazon Web Services');
    });

    const uploadRes = await request(app)
      .post('/api/resumes/upload')
      .attach('resume', pdfBuffer, { filename: 'Priya_Nair_Resume.pdf', contentType: 'application/pdf' });

    assert.equal(uploadRes.status, 201);
    assert.ok(uploadRes.body.id);
    assert.equal(uploadRes.body.portfolio.name, 'Priya Nair');
    assert.equal(uploadRes.body.portfolio.role, 'Backend Software Engineer');
    assert.equal(uploadRes.body.portfolio.contact.email, 'priya.nair@example.dev');
    assert.equal(uploadRes.body.portfolio.contact.githubUrl, 'https://github.com/priyanair');
    assert.equal(uploadRes.body.portfolio.contact.linkedinUrl, 'https://linkedin.com/in/priyanair');
    assert.ok(uploadRes.body.portfolio.summary?.length >= 1);
    assert.equal(uploadRes.body.portfolio.experience?.length, 1);
    assert.equal(uploadRes.body.portfolio.experience[0].company, 'Nimbus Labs');
    assert.equal(uploadRes.body.portfolio.education?.length, 1);
    assert.ok(uploadRes.body.portfolio.skills?.programmingLanguages?.includes('TypeScript'));
    assert.ok(uploadRes.body.portfolio.skills?.databases?.includes('PostgreSQL'));
    assert.equal(uploadRes.body.portfolio.projects?.length, 1);
    assert.equal(uploadRes.body.portfolio.projects[0].name, 'PulseQueue');
    assert.equal(uploadRes.body.portfolio.certifications?.length, 1);

    // Retrieve by ID and by handle
    const getById = await request(app).get(`/api/portfolios/${uploadRes.body.id}`);
    assert.equal(getById.status, 200);
    assert.equal(getById.body.portfolio.name, 'Priya Nair');

    const getByHandle = await request(app).get(`/api/portfolios/${uploadRes.body.handle}`);
    assert.equal(getByHandle.status, 200);
    assert.equal(getByHandle.body.id, uploadRes.body.id);
  });

  it('POST /api/resumes/upload omits missing sections without inventing data', async () => {
    const minimalPdf = await buildPdfBuffer((doc) => {
      doc.fontSize(18).text('Rohan Verma');
      doc.fontSize(12).text('Frontend Developer');
      doc.moveDown();
      doc.fontSize(14).text('Technical Skills');
      doc.fontSize(11).text('TypeScript, React, Tailwind CSS');
    });

    const res = await request(app)
      .post('/api/resumes/upload')
      .attach('resume', minimalPdf, { filename: 'Rohan_Verma.pdf', contentType: 'application/pdf' });

    assert.equal(res.status, 201);
    assert.equal(res.body.portfolio.name, 'Rohan Verma');
    assert.equal(res.body.portfolio.experience, undefined);
    assert.equal(res.body.portfolio.education, undefined);
    assert.equal(res.body.portfolio.projects, undefined);
    assert.equal(res.body.portfolio.certifications, undefined);
    assert.ok(res.body.portfolio.skills?.frontend?.includes('React'));
  });

  it('POST /api/resumes/upload rejects non-PDF files and spoofed PDF headers', async () => {
    const txtRes = await request(app)
      .post('/api/resumes/upload')
      .attach('resume', Buffer.from('plain text resume'), {
        filename: 'resume.txt',
        contentType: 'text/plain',
      });
    assert.equal(txtRes.status, 400);
    assert.equal(txtRes.body.error.code, 'UNSUPPORTED_FILE_TYPE');

    const fakePdfRes = await request(app)
      .post('/api/resumes/upload')
      .attach('resume', Buffer.from('NOT_A_PDF_HEADER'), {
        filename: 'fake.pdf',
        contentType: 'application/pdf',
      });
    assert.equal(fakePdfRes.status, 400);
    assert.equal(fakePdfRes.body.error.code, 'INVALID_PDF_FORMAT');
  });

  it('POST /api/resumes/sample and GET /api/portfolios/alex-sharma return sample portfolio', async () => {
    const sampleRes = await request(app).post('/api/resumes/sample');
    assert.equal(sampleRes.status, 200);
    assert.equal(sampleRes.body.portfolio.name, 'Alex Sharma');

    const getRes = await request(app).get('/api/portfolios/alex-sharma');
    assert.equal(getRes.status, 200);
    assert.equal(getRes.body.portfolio.name, 'Alex Sharma');
  });

  it('GET /api/portfolios/:id returns 404 for unknown portfolio', async () => {
    const res = await request(app).get('/api/portfolios/does-not-exist');
    assert.equal(res.status, 404);
    assert.equal(res.body.error.code, 'PORTFOLIO_NOT_FOUND');
  });

  it('keeps wrapped bullets intact and pairs 2-line Education entries with their institutions', async () => {
    const wrappedPdf = await buildPdfBuffer((doc) => {
      doc.fontSize(18).text('Prince Pandey');
      doc.fontSize(11).text('princr049@gmail.com | github.com/princepandey3');
      doc.moveDown();

      doc.fontSize(14).text('Experience');
      doc.fontSize(11).text('Full Stack Developer Intern | Apr 2026 - Jul 2026');
      doc.text('Avyukt Core Technologies | Remote');
      doc.text('• Engineered backend services using Node.js,');
      doc.text('Express.js, MongoDB, and Docker across 20+ endpoints.');
      doc.text('• Added a Redis caching layer cutting latency by 60%.');
      doc.moveDown();

      doc.fontSize(14).text('Projects');
      doc.fontSize(11).text('SiteInspect | Live · GitHub');
      doc.text('React Native, React, Node.js, MongoDB');
      doc.text('• Built an offline-first app with idempotent sync endpoints and 2 GB');
      doc.text('RAM optimization.');
      doc.text('AI Resume Analyzer | Live · GitHub');
      doc.text('React, TypeScript, Express.js');
      doc.text('• Built an ATS scoring web app via Gemini API.');
      doc.moveDown();

      doc.fontSize(14).text('Education');
      doc.fontSize(11).text('Indian Institute of Information Technology Kota | Kota, Rajasthan');
      doc.text('Bachelor of Technology in Computer Science and Engineering | Aug 2023 - Jun 2027');
      doc.text('Janta Inter College | Gonda, Uttar Pradesh');
      doc.text('Intermediate (Class XII), Science Stream | 2021');
    });

    const res = await request(app)
      .post('/api/resumes/upload')
      .attach('resume', wrappedPdf, { filename: 'wrapped.pdf', contentType: 'application/pdf' });

    assert.equal(res.status, 201);
    assert.equal(res.body.portfolio.experience.length, 1);
    assert.equal(res.body.portfolio.experience[0].responsibilities.length, 2);
    assert.match(res.body.portfolio.experience[0].responsibilities[0], /Node\.js,\s+Express\.js/);
    assert.equal(res.body.portfolio.projects.length, 2);
    assert.equal(res.body.portfolio.projects[0].name, 'SiteInspect');
    assert.equal(res.body.portfolio.projects[1].name, 'AI Resume Analyzer');
    assert.equal(res.body.portfolio.education.length, 2);
    assert.match(res.body.portfolio.education[0].institution, /Indian Institute of Information Technology Kota/);
    assert.match(res.body.portfolio.education[1].institution, /Janta Inter College/);
  });

  it('maps PDF hyperlink annotations into experience, projects, and achievements sections', async () => {
    const linkedPdf = await buildPdfBuffer((doc) => {
      doc.fontSize(18).text('Prince Pandey');
      doc.fontSize(11).text('princr049@gmail.com | github.com/princepandey3');
      doc.moveDown();

      doc.fontSize(14).text('Experience');
      doc.fontSize(11).text('Full Stack Developer Intern | Apr 2026 - Jul 2026');
      doc.text('Avyukt Core Technologies | Remote');
      doc.text('• Built scalable APIs with Redis caching.');
      doc.text('• Internship Certificate', {
        link: 'https://drive.google.com/file/d/sample-cert/view',
      });
      doc.moveDown();

      doc.fontSize(14).text('Projects');
      doc
        .fontSize(11)
        .text('SiteInspect | ', { continued: true })
        .text('Download APK', {
          link: 'https://expo.dev/accounts/demo/builds/123',
          continued: true,
        })
        .text(' · ', { continued: true })
        .text('Live Portal', {
          link: 'https://siteinspect-demo.vercel.app/',
          continued: true,
        })
        .text(' · ', { continued: true })
        .text('GitHub', {
          link: 'https://github.com/princepandey3/site-inspection-app',
        });
      doc.text('• Built an offline-first mobile and web platform.');
      doc.moveDown();

      doc.fontSize(14).text('Achievements');
      doc
        .fontSize(11)
        .text('Competitive Programming: LeetCode 1800+ ', { continued: true })
        .text('Profile', {
          link: 'https://leetcode.com/u/prince_pandey_692/',
          continued: true,
        })
        .text('; CodeChef 3-Star ', { continued: true })
        .text('Profile', {
          link: 'https://www.codechef.com/users/princepandey15',
        });
    });

    const res = await request(app)
      .post('/api/resumes/upload')
      .attach('resume', linkedPdf, { filename: 'linked.pdf', contentType: 'application/pdf' });

    assert.equal(res.status, 201);
    assert.equal(res.body.portfolio.experience[0].responsibilities.length, 1);
    assert.equal(
      res.body.portfolio.experience[0].links?.[0]?.url,
      'https://drive.google.com/file/d/sample-cert/view',
    );
    assert.equal(
      res.body.portfolio.projects[0].githubUrl,
      'https://github.com/princepandey3/site-inspection-app',
    );
    assert.equal(
      res.body.portfolio.projects[0].liveDemoUrl,
      'https://siteinspect-demo.vercel.app/',
    );
    assert.equal(
      res.body.portfolio.projects[0].extraLinks?.[0]?.url,
      'https://expo.dev/accounts/demo/builds/123',
    );
    assert.equal(res.body.portfolio.certifications[0].links?.length, 2);
    assert.equal(
      res.body.portfolio.certifications[0].links[0].label,
      'LeetCode Profile',
    );
    assert.equal(
      res.body.portfolio.certifications[0].links[1].label,
      'CodeChef Profile',
    );
  });

  it('rejects non-resume PDFs (invoices, assignments, random docs, and blank PDFs) with NOT_A_RESUME', async () => {
    const invoicePdf = await buildPdfBuffer((doc) => {
      doc.fontSize(18).text('TAX INVOICE');
      doc.fontSize(11).text('Invoice Number: INV-2026-104');
      doc.text('Bill To: Acme Logistics Pvt Ltd | GSTIN: 08ABCDE1234F1Z5');
      doc.text('Item: Python Automation Support | Qty: 1 | Subtotal: $500.00 | Amount Due: $500.00');
    });
    const invoiceRes = await request(app)
      .post('/api/resumes/upload')
      .attach('resume', invoicePdf, { filename: 'invoice.pdf', contentType: 'application/pdf' });
    assert.equal(invoiceRes.status, 422);
    assert.equal(invoiceRes.body.error.code, 'NOT_A_RESUME');
    assert.match(invoiceRes.body.error.message, /not appear to be a resume/i);

    const assignmentPdf = await buildPdfBuffer((doc) => {
      doc.fontSize(18).text('Full Stack Technical Assessment');
      doc.fontSize(11).text('Submission Guidelines | Maximum Marks: 100 | Evaluation Criteria');
      doc.text('Build a React and Node.js app with MongoDB and follow all instructions carefully.');
    });
    const assignmentRes = await request(app)
      .post('/api/resumes/upload')
      .attach('resume', assignmentPdf, { filename: 'assignment.pdf', contentType: 'application/pdf' });
    assert.equal(assignmentRes.status, 422);
    assert.equal(assignmentRes.body.error.code, 'NOT_A_RESUME');

    const recipePdf = await buildPdfBuffer((doc) => {
      doc.fontSize(18).text('Sunday Banana Pancakes');
      doc.fontSize(11).text('Ingredients: 2 ripe bananas, 1 cup flour, 1 tablespoon sugar.');
      doc.text('Preheat the oven and whisk together until smooth.');
    });
    const recipeRes = await request(app)
      .post('/api/resumes/upload')
      .attach('resume', recipePdf, { filename: 'pancakes.pdf', contentType: 'application/pdf' });
    assert.equal(recipeRes.status, 422);
    assert.equal(recipeRes.body.error.code, 'NOT_A_RESUME');

    const emptyPdf = await buildPdfBuffer((doc) => {
      doc.fontSize(12).text('   ');
    });
    const emptyRes = await request(app)
      .post('/api/resumes/upload')
      .attach('resume', emptyPdf, { filename: 'blank.pdf', contentType: 'application/pdf' });
    assert.equal(emptyRes.status, 422);
    assert.equal(emptyRes.body.error.code, 'NOT_A_RESUME');
  });

  it('rejects malformed, placeholder, and unsafe URLs gracefully', async () => {
    const { sanitizeEmail, sanitizeExternalUrl } = await import('../src/utils/urlValidator.js');
    assert.equal(sanitizeExternalUrl('javascript:alert(1)'), undefined);
    assert.equal(sanitizeExternalUrl('data:text/html,hi'), undefined);
    assert.equal(sanitizeExternalUrl('N/A'), undefined);
    assert.equal(sanitizeExternalUrl('#'), undefined);
    assert.equal(sanitizeExternalUrl('http://'), undefined);
    assert.equal(sanitizeExternalUrl('github.com/princepandey3'), 'https://github.com/princepandey3');
    assert.equal(sanitizeExternalUrl('https://siteinspect.vercel.app/'), 'https://siteinspect.vercel.app/');
    assert.equal(sanitizeEmail('N/A'), undefined);
    assert.equal(sanitizeEmail('mailto:prince@example.com'), 'prince@example.com');
  });
});
