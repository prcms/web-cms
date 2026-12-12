import { OAuth2Client } from 'google-auth-library';
import { getEnv } from '../config/env.js';
import { Errors, ERROR_CODES } from '../utils/errors.js';

let defaultClient = null;

function getClient(clientId) {
  if (!defaultClient) {
    defaultClient = new OAuth2Client(clientId);
  }
  return defaultClient;
}

/**
 * Verifies a Google ID token and enforces the configured university email domain (BR-001).
 * Never imports Express. Accepts an optional verifier for unit testing.
 */
export async function verifyGoogleIdToken(idToken, { env = getEnv(), verifyFn = null } = {}) {
  if (!idToken || typeof idToken !== 'string') {
    throw Errors.unauthenticated(ERROR_CODES.UNAUTHENTICATED, 'Missing Google ID token.');
  }

  let payload;
  try {
    if (verifyFn) {
      payload = await verifyFn(idToken);
    } else {
      const client = getClient(env.GOOGLE_CLIENT_ID);
      const ticket = await client.verifyIdToken({
        idToken,
        audience: env.GOOGLE_CLIENT_ID,
      });
      payload = ticket.getPayload();
    }
  } catch {
    throw Errors.unauthenticated(ERROR_CODES.UNAUTHENTICATED, 'Invalid Google ID token.');
  }

  if (!payload || !payload.email || !payload.sub || payload.email_verified === false) {
    throw Errors.unauthenticated(ERROR_CODES.UNAUTHENTICATED, 'Unverified Google account.');
  }

  const email = payload.email.trim().toLowerCase();
  const allowedDomain = `@${env.ALLOWED_EMAIL_DOMAIN.toLowerCase()}`;
  if (!email.endsWith(allowedDomain)) {
    throw Errors.forbidden(
      ERROR_CODES.DOMAIN_NOT_ALLOWED,
      `Sign-in is restricted to ${allowedDomain} university accounts.`
    );
  }

  return {
    email,
    googleSubject: String(payload.sub),
    fullName: payload.name || email,
  };
}
