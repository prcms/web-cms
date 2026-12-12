import { getEnv } from '../../config/env.js';
import { cookieOptions } from '../../services/sessionService.js';
import {
  listDevUsers,
  performDevLogin,
  performGoogleSignIn,
  getCurrentSessionUser,
} from './service.js';

export async function getDevUsers(_req, res, next) {
  try {
    const users = await listDevUsers();
    res.status(200).json(users);
  } catch (err) {
    next(err);
  }
}

export async function devLogin(req, res, next) {
  try {
    const env = getEnv();
    const { token, maxAgeMs, sessionUser } = await performDevLogin(req.body.email);
    res.cookie(env.SESSION_COOKIE_NAME, token, cookieOptions({ env, maxAgeMs }));
    res.status(200).json(sessionUser);
  } catch (err) {
    next(err);
  }
}

export async function signInWithGoogle(req, res, next) {
  try {
    const env = getEnv();
    const { token, maxAgeMs, sessionUser } = await performGoogleSignIn(req.body.idToken);
    res.cookie(env.SESSION_COOKIE_NAME, token, cookieOptions({ env, maxAgeMs }));
    res.status(200).json(sessionUser);
  } catch (err) {
    next(err);
  }
}

export async function logout(_req, res, next) {
  try {
    const env = getEnv();
    res.clearCookie(env.SESSION_COOKIE_NAME, {
      httpOnly: true,
      sameSite: 'lax',
      secure: env.NODE_ENV === 'production',
      path: '/',
    });
    res.status(204).end();
  } catch (err) {
    next(err);
  }
}

export async function getMe(req, res, next) {
  try {
    const sessionUser = await getCurrentSessionUser(req.auth);
    res.status(200).json(sessionUser);
  } catch (err) {
    next(err);
  }
}
