import multer from 'multer';
import path from 'node:path';
import fs from 'node:fs';
import crypto from 'node:crypto';
import { fileTypeFromFile } from 'file-type';
import { config } from '../config.js';

export const IMAGE_MIMES = ['image/jpeg', 'image/png', 'image/gif', 'image/webp'];
export const DOC_MIMES = [...IMAGE_MIMES, 'application/pdf'];
export const RECEIPT_MIMES = [...IMAGE_MIMES, 'application/pdf'];

const MIME_TO_EXT = {
  'image/jpeg': '.jpg',
  'image/png': '.png',
  'image/gif': '.gif',
  'image/webp': '.webp',
  'application/pdf': '.pdf',
};

function makeStorage(subdir) {
  const dir = path.join(config.uploadDir, subdir);
  fs.mkdirSync(dir, { recursive: true });
  return multer.diskStorage({
    destination: (_req, _file, cb) => cb(null, dir),
    filename: (_req, file, cb) => {
      // Strictly derive extension from validated MIME allowlist — never trust originalname
      const ext = MIME_TO_EXT[file.mimetype] || '.bin';
      cb(null, `${Date.now()}-${crypto.randomBytes(12).toString('hex')}${ext}`);
    },
  });
}

function fileFilter(allowed) {
  return (_req, file, cb) => {
    if (allowed.includes(file.mimetype)) return cb(null, true);
    cb(new Error(`Unsupported file type: ${file.mimetype}`));
  };
}

const limits = { fileSize: config.maxFileSize };

export const photoUpload = multer({ storage: makeStorage('photos'), fileFilter: fileFilter(IMAGE_MIMES), limits });
export const documentUpload = multer({ storage: makeStorage('documents'), fileFilter: fileFilter(DOC_MIMES), limits });
export const receiptUpload = multer({ storage: makeStorage('receipts'), fileFilter: fileFilter(RECEIPT_MIMES), limits });
export const resultUpload = multer({ storage: makeStorage('results'), fileFilter: fileFilter(IMAGE_MIMES), limits });
export const activityUpload = multer({ storage: makeStorage('activities'), fileFilter: fileFilter(IMAGE_MIMES), limits });

function collectRequestFiles(req) {
  const list = [];
  if (req.file) list.push(req.file);
  if (Array.isArray(req.files)) {
    list.push(...req.files);
  } else if (req.files && typeof req.files === 'object') {
    for (const arr of Object.values(req.files)) {
      if (Array.isArray(arr)) list.push(...arr);
    }
  }
  return list;
}

export async function cleanupUploadedFiles(req) {
  const files = collectRequestFiles(req);
  await Promise.all(files.map(f => (f?.path ? fs.promises.unlink(f.path).catch(() => {}) : Promise.resolve())));
}

// Verify actual file magic bytes after multer writes to disk
export function verifyUploadedFiles(allowedMimes) {
  return async (req, res, next) => {
    const files = collectRequestFiles(req);
    if (!files.length) return next();
    try {
      for (const f of files) {
        const detected = await fileTypeFromFile(f.path);
        if (!detected || !allowedMimes.includes(detected.mime)) {
          await cleanupUploadedFiles(req);
          return res.status(400).json({
            success: false,
            error: `Invalid file content${detected ? ` (${detected.mime})` : ''}. Allowed: ${allowedMimes.join(', ')}`,
          });
        }
      }
      next();
    } catch (err) {
      await cleanupUploadedFiles(req);
      next(err);
    }
  };
}

// Map an uploaded file to a public URL path
export function publicPath(file, subdir) {
  if (!file) return null;
  return `/uploads/${subdir}/${path.basename(file.path)}`;
}

// Best-effort deletion of an uploaded file preserving subdirectories, guarded against path traversal
export function deleteUpload(publicPathStr) {
  if (!publicPathStr || typeof publicPathStr !== 'string' || !publicPathStr.startsWith('/uploads/')) return;
  const rel = publicPathStr.slice('/uploads/'.length);
  if (!rel || rel.includes('..')) return;
  const root = path.resolve(config.uploadDir);
  const abs = path.resolve(root, rel);
  if (!abs.startsWith(root + path.sep)) return;
  fs.promises.unlink(abs).catch(() => {});
}
