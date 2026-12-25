import { Router } from 'express';
import fs from 'node:fs';
import path from 'node:path';
import jwt from 'jsonwebtoken';
import { query } from '../db.js';
import { config } from '../config.js';
import { asyncHandler, fail } from '../utils/helpers.js';
import { resolveAdminFromRequest } from '../middleware/auth.js';
import { resolveUploadPath, EXT_TO_MIME } from '../middleware/upload.js';

const router = Router();

const PUBLIC_SUBDIRS = new Set(['activities', 'results']);
const PRIVATE_SUBDIRS = new Set(['photos', 'documents', 'receipts']);
const DRAFT_COOKIE_NAME = 'utycc_draft';

async function isAuthorizedForDraftFile(req, storedPublicPath) {
  const token = req.cookies?.[DRAFT_COOKIE_NAME];
  if (!token || !config.draftTokenSecret) return false;
  try {
    const payload = jwt.verify(token, config.draftTokenSecret, { algorithms: ['HS256'] });
    const draftId = payload?.draftId;
    if (!draftId) return false;
    const { rows } = await query(
      "SELECT files, data FROM registration_drafts WHERE id = $1 AND status = 'in_progress' AND expires_at > now()",
      [draftId]
    );
    if (!rows.length) return false;
    const files = rows[0].files || {};
    const data = rows[0].data || {};
    const allowedPaths = new Set([
      ...Object.values(files).filter((v) => typeof v === 'string'),
      ...(typeof data?.student?.photo_url === 'string' ? [data.student.photo_url] : []),
      ...(typeof data?.personal?.photo_url === 'string' ? [data.personal.photo_url] : []),
    ]);
    return allowedPaths.has(storedPublicPath);
  } catch {
    return false;
  }
}

router.get('/:subdir/:filename', asyncHandler(async (req, res) => {
  const storedPublicPath = `/uploads/${req.params.subdir}/${req.params.filename}`;
  const resolved = resolveUploadPath(storedPublicPath);
  if (!resolved) return fail(res, 'File not found', 404);

  const { subdir, filename, absPath } = resolved;

  if (PRIVATE_SUBDIRS.has(subdir)) {
    const admin = await resolveAdminFromRequest(req);
    if (!admin) {
      const draftOk = await isAuthorizedForDraftFile(req, storedPublicPath);
      if (!draftOk) {
        return fail(res, 'Authentication required to access this file', 401);
      }
    }
  } else if (!PUBLIC_SUBDIRS.has(subdir)) {
    return fail(res, 'File not found', 404);
  }

  let stat;
  try {
    stat = await fs.promises.stat(absPath);
  } catch {
    return fail(res, 'File not found', 404);
  }
  if (!stat.isFile()) return fail(res, 'File not found', 404);

  const ext = path.extname(filename).toLowerCase();
  const safeMime = EXT_TO_MIME[ext] || 'application/octet-stream';

  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Content-Security-Policy', "default-src 'none'; sandbox");
  res.setHeader('Content-Type', safeMime);
  res.setHeader('Content-Length', String(stat.size));

  if (PRIVATE_SUBDIRS.has(subdir)) {
    res.setHeader('Cache-Control', 'private, no-store');
  } else {
    res.setHeader('Cache-Control', 'public, max-age=604800');
  }

  const disposition = safeMime.startsWith('image/') ? 'inline' : 'attachment';
  res.setHeader('Content-Disposition', `${disposition}; filename="${filename}"`);

  const stream = fs.createReadStream(absPath);
  stream.on('error', () => {
    if (!res.headersSent) res.status(500).end();
    else res.end();
  });
  stream.pipe(res);
}));

export default router;
