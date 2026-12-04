import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const outPath = path.resolve(__dirname, '../public/Javohirbek_Maxmutov_CV.pdf');

function escapePdfText(str) {
  return str
    .replace(/\\/g, '\\\\')
    .replace(/\(/g, '\\(')
    .replace(/\)/g, '\\)')
    .replace(/[^\x20-\x7E]/g, '-');
}

const commands = [];
let y = 785;
const left = 52;
const pageW = 595;
const right = pageW - left;

function text(str, size, bold = false, x = left, gray = 0.05) {
  const font = bold ? 'F2' : 'F1';
  commands.push(`BT /${font} ${size} Tf ${gray} ${gray} ${gray} rg 1 0 0 1 ${x} ${y} Tm (${escapePdfText(str)}) Tj ET`);
}

function rule(gapBefore = 6, gapAfter = 14) {
  y -= gapBefore;
  commands.push(`0.85 0.85 0.87 RG 0.7 w ${left} ${y} m ${right} ${y} l S`);
  y -= gapAfter;
}

function section(title) {
  y -= 8;
  text(title.toUpperCase(), 10, true, left, 0.35);
  rule(5, 13);
}

function line(str, size = 10, bold = false, step = 14, gray = 0.15) {
  text(str, size, bold, left, gray);
  y -= step;
}

// Header
text('JAVOHIRBEK MAXMUTOV', 20, true, left, 0.04);
y -= 18;
text('Full-Stack Development Student & Junior Data Analyst', 11.5, true, left, 0.25);
y -= 15;
text('Tashkent, Uzbekistan  |  javohirbekandjam@gmail.com  |  https://javohirbek.me', 9.2, false, left, 0.35);
y -= 13;
text('GitHub: github.com/javohirbek207  |  Telegram: @Javohirbek_Maxmutov', 9.2, false, left, 0.35);
rule(10, 12);

// Summary
section('Profile Summary');
line('2nd-year Full-Stack Development student at PDP University (Tashkent).', 9.8, false, 14);
line('Hands-on practice with Python, JavaScript, and web fundamentals while continuing to learn', 9.8, false, 14);
line('frontend and backend architecture. Pursuing Data Analytics with Python (Pandas), SQL,', 9.8, false, 14);
line('Excel, and Power BI / DAX (practiced on the supermarket_sales dataset).', 9.8, false, 16);

// Education
section('Education');
line('PDP University - Full Stack Development (2nd-Year Student)', 10.2, true, 14, 0.06);
line('Tashkent, Uzbekistan  |  Coursework: Web Development, Databases, Software Fundamentals', 9.5, false, 16, 0.30);

// Skills
section('Technical Skills (Honest Self-Assessment)');
line('Solid Foundation:  Python, JavaScript, HTML & CSS / Tailwind CSS', 9.8, false, 14);
line('Used in Practice:  Python (Pandas), Excel, SQL & PostgreSQL, React, Node.js, Express, Telegram Bot API', 9.8, false, 14);
line('Currently Learning: Power BI & DAX (supermarket_sales), Backend Security & Validation, Applied Analytics', 9.8, false, 16);

// Projects
section('Study & Practice Projects');
line('1. FocusAI (Base44 Web Prototype)', 10.2, true, 13, 0.06);
line('   Study planning workflow prototype hosted on Base44 (prophetic-focus-ai-flow.base44.app).', 9.4, false, 13, 0.25);
line('   Role: Designed study-planning structure and UI workflow in Base44.', 9.4, false, 15, 0.35);

line('2. CareTrack Clinic MRMS (Study Web Project)', 10.2, true, 13, 0.06);
line('   Stack: JavaScript, Node.js, Express.js, PostgreSQL', 9.4, false, 13, 0.25);
line('   Role: Built patient/appointment CRUD endpoints and relational PostgreSQL tables for clinic practice.', 9.4, false, 15, 0.35);

line('3. Telegram Automation Bot (Practice Bot)', 10.2, true, 13, 0.06);
line('   Stack: Node.js, Telegram Bot API', 9.4, false, 13, 0.25);
line('   Role: Implemented command routing, interactive inline keyboards, and API message handling.', 9.4, false, 16, 0.35);

// Certificates
section('Certificates');
line('- Anthropic: AI & Claude certificates (multiple completions)', 9.8, false, 14);
line('- Google Ads: Digital Advertising & Google Ads certificates', 9.8, false, 16);

// Languages
section('Languages');
line('Uzbek (Native)  |  English (Technical & Portfolio Communication)', 9.8, false, 14);

const streamContent = commands.join('\n');
const objects = [
  '1 0 obj\n<< /Type /Catalog /Pages 2 0 R >>\nendobj\n',
  '2 0 obj\n<< /Type /Pages /Kids [3 0 R] /Count 1 >>\nendobj\n',
  '3 0 obj\n<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 4 0 R /F2 5 0 R >> >> /Contents 6 0 R >>\nendobj\n',
  '4 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>\nendobj\n',
  '5 0 obj\n<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold >>\nendobj\n',
  `6 0 obj\n<< /Length ${Buffer.byteLength(streamContent, 'utf8')} >>\nstream\n${streamContent}\nendstream\nendobj\n`,
];

let pdf = '%PDF-1.4\n';
const offsets = [0];
for (const obj of objects) {
  offsets.push(Buffer.byteLength(pdf, 'utf8'));
  pdf += obj;
}
const xrefPos = Buffer.byteLength(pdf, 'utf8');
pdf += `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n`;
for (let i = 1; i <= objects.length; i++) {
  pdf += `${String(offsets[i]).padStart(10, '0')} 00000 n \n`;
}
pdf += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefPos}\n%%EOF\n`;

fs.writeFileSync(outPath, pdf, 'utf8');
console.log(`[cv] Generated ${outPath} (${fs.statSync(outPath).size} bytes)`);
