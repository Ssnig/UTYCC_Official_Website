import jwt from 'jsonwebtoken';
import { config } from '../config.js';

export const DRAFT_COOKIE_NAME = 'utycc_draft';

function baseDraftCookieOptions() {
  return {
    httpOnly: true,
    sameSite: config.cookieSameSite,
    secure: config.isProd || config.cookieSameSite === 'none',
    path: '/',
  };
}

export function signDraftToken(draftId) {
  return jwt.sign(
    { draftId },
    config.draftTokenSecret,
    { algorithm: 'HS256', expiresIn: `${config.draftTtlHours}h` }
  );
}

export function setDraftCookie(res, draftId) {
  const token = signDraftToken(draftId);
  res.cookie(DRAFT_COOKIE_NAME, token, {
    ...baseDraftCookieOptions(),
    maxAge: config.draftTtlHours * 60 * 60 * 1000,
  });
}

export function clearDraftCookie(res) {
  res.clearCookie(DRAFT_COOKIE_NAME, baseDraftCookieOptions());
}

export function verifyDraftCookie(req) {
  const token = req.cookies?.[DRAFT_COOKIE_NAME];
  if (!token) return null;
  try {
    const payload = jwt.verify(token, config.draftTokenSecret, { algorithms: ['HS256'] });
    return typeof payload?.draftId === 'string' ? payload.draftId : null;
  } catch {
    return null;
  }
}

export function requireDraftOwnership(req, res, next) {
  const boundDraftId = verifyDraftCookie(req);
  if (!boundDraftId || boundDraftId !== req.params.id) {
    return res.status(403).json({
      success: false,
      error: 'Draft session is missing or unauthorized. Please verify your details again.',
    });
  }
  return next();
}
