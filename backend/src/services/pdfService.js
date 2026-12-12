import crypto from 'node:crypto';
import fsSync from 'node:fs';
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import PDFDocument from 'pdfkit';
import { getEnv } from '../config/env.js';
import { generateQrPngBuffer } from './qrService.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const AAU_LOGO_PATH = path.resolve(__dirname, '..', '..', '..', 'frontend', 'public', 'aau-logo.jpg');

/**
 * Generates the Completion Record PDF buffer + SHA-256 hash (BR-061 to BR-063, DC-22).
 * Carries unique reference, official form number, full approver names, QR code;
 * no certificate-based electronic signatures in v1 (BR-063).
 */
export async function buildCompletionPdfBuffer({ snapshot, verifyUrl }) {
  const qrBuffer = await generateQrPngBuffer(verifyUrl);

  const buffer = await new Promise((resolve, reject) => {
    const doc = new PDFDocument({ size: 'A4', margin: 48 });
    const chunks = [];
    doc.on('data', (c) => chunks.push(c));
    doc.on('end', () => resolve(Buffer.concat(chunks)));
    doc.on('error', reject);

    // Official AAU Seal + Header
    if (fsSync.existsSync(AAU_LOGO_PATH)) {
      const logoSize = 54;
      doc.image(AAU_LOGO_PATH, (doc.page.width - logoSize) / 2, 36, { width: logoSize });
      doc.moveDown(3.6);
    }
    doc.fontSize(16).fillColor('#12397A').text('ADDIS ABABA UNIVERSITY', { align: 'center' });
    doc.fontSize(11).fillColor('#0F172A').text('Office of the Registrar · Clearance Completion Record', { align: 'center' });
    doc.moveDown(1);

    // Metadata
    doc.fontSize(10).fillColor('#0F172A');
    doc.text(`Reference No.: ${snapshot.referenceNo}`);
    doc.text(`Form: ${snapshot.formName} (${snapshot.formNoLabel})`);
    doc.text(`Student: ${snapshot.studentName}`);
    doc.text(`Completed At (UTC): ${snapshot.completedAt}`);
    doc.moveDown(1);

    // Approval marks (full approver names, DC-22)
    doc.fontSize(12).fillColor('#12397A').text('Office Approvals');
    doc.moveDown(0.4);
    doc.fontSize(10).fillColor('#0F172A');
    for (const mark of snapshot.approvals || []) {
      doc.text(`• ${mark.officeTitle} — Approved by ${mark.approverName} (${mark.decidedAt})`);
    }

    doc.moveDown(1.2);
    doc.image(qrBuffer, { width: 110 });
    doc.moveDown(0.4);
    doc.fontSize(8).fillColor('#475569').text(`Public verification URL: ${verifyUrl}`);
    doc.text('Tamper-evident SHA-256 hash recorded by the AAU Clearance Management System (no certificate signature in v1, BR-063).');

    doc.end();
  });

  const pdfHash = crypto.createHash('sha256').update(buffer).digest('hex');
  return { buffer, pdfHash };
}

export async function persistCompletionPdf({ requestId, buffer }, { env = getEnv() } = {}) {
  const relPath = path.posix.join('pdfs', `completion-${requestId}-${Date.now()}.pdf`);
  const absPath = path.resolve(env.STORAGE_DIR, relPath);
  await fs.mkdir(path.dirname(absPath), { recursive: true });
  await fs.writeFile(absPath, buffer);
  return relPath;
}

export async function verifyStoredPdfHash(pdfPath, expectedHash, { env = getEnv() } = {}) {
  try {
    const bytes = await fs.readFile(path.resolve(env.STORAGE_DIR, pdfPath));
    const actual = crypto.createHash('sha256').update(bytes).digest('hex');
    return {
      bytes,
      integrity: actual === expectedHash ? 'HASH_OK' : 'HASH_MISMATCH',
    };
  } catch {
    return { bytes: null, integrity: 'HASH_MISMATCH' };
  }
}
