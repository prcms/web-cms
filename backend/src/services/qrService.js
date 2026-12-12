import crypto from 'node:crypto';
import QRCode from 'qrcode';
import { getEnv } from '../config/env.js';

export function generateQrToken() {
  return crypto.randomBytes(18).toString('base64url');
}

export function buildVerifyUrl(qrToken, { env = getEnv() } = {}) {
  const base = env.PUBLIC_VERIFY_BASE_URL.replace(/\/$/, '');
  return `${base}/verify/${qrToken}`;
}

export async function generateQrPngBuffer(verifyUrl) {
  return QRCode.toBuffer(verifyUrl, {
    type: 'png',
    width: 180,
    margin: 1,
    errorCorrectionLevel: 'M',
  });
}
