import multer from 'multer';
import path from 'node:path';
import fs from 'node:fs';
import crypto from 'node:crypto';
import { config } from '../config.js';

const IMAGE_MIMES = ['image/jpeg', 'image/png', 'image/gif', 'image/webp'];
const DOC_MIMES = [...IMAGE_MIMES, 'application/pdf'];
const RECEIPT_MIMES = [...IMAGE_MIMES, 'application/pdf'];

function makeStorage(subdir) {
  const dir = path.join(config.uploadDir, subdir);
  fs.mkdirSync(dir, { recursive: true });
  return multer.diskStorage({
    destination: (_req, _file, cb) => cb(null, dir),
    filename: (_req, file, cb) => {
      const ext = path.extname(file.originalname).toLowerCase() || '.bin';
      cb(null, `${Date.now()}-${crypto.randomBytes(8).toString('hex')}${ext}`);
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

// Map an uploaded file to a public URL path
export function publicPath(file, subdir) {
  if (!file) return null;
  return `/uploads/${subdir}/${path.basename(file.path)}`;
}

// Best-effort deletion of an uploaded file given its public path
export function deleteUpload(publicPathStr) {
  if (!publicPathStr || !publicPathStr.startsWith('/uploads/')) return;
  const abs = path.join(config.uploadDir, path.basename(publicPathStr));
  fs.promises.unlink(abs).catch(() => {});
}
