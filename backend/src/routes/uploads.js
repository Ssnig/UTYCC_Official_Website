import { Router } from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { query } from '../db.js';
import { asyncHandler, fail } from '../utils/helpers.js';
import { resolveAdminFromRequest } from '../middleware/auth.js';
import { verifyDraftCookie } from '../middleware/draftAuth.js';
import { resolveUploadPath, EXT_TO_MIME } from '../middleware/upload.js';

const router = Router();

const PUBLIC_SUBDIRS = new Set(['activities', 'results']);
const PRIVATE_SUBDIRS = new Set(['photos', 'documents', 'receipts']);

async function isAuthorizedForDraftFile(req, storedPublicPath) {
  const draftId = verifyDraftCookie(req);
  if (!draftId) return false;
  const { rows } = await query(
    "SELECT kind, files, data FROM registration_drafts WHERE id = $1 AND status = 'in_progress' AND expires_at > now()",
    [draftId]
  );
  if (!rows.length) return false;
  const { kind, files = {}, data = {} } = rows[0];
  // Only trust server-written draft.files and (for verified returning drafts) server-set student.photo_url.
  // Never trust client-editable data.personal fields.
  const allowedPaths = new Set([
    ...Object.values(files || {}).filter((v) => typeof v === 'string'),
    ...(kind === 'returning' && typeof data?.student?.photo_url === 'string' ? [data.student.photo_url] : []),
  ]);
  return allowedPaths.has(storedPublicPath);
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
