import multer from 'multer';
import path from 'node:path';
import fs from 'node:fs';
import crypto from 'node:crypto';
import { fileTypeFromFile } from 'file-type';
import { config } from '../config.js';

export const IMAGE_MIMES = ['image/jpeg', 'image/png', 'image/gif', 'image/webp'];
export const DOC_MIMES = [...IMAGE_MIMES, 'application/pdf'];
export const RECEIPT_MIMES = [...IMAGE_MIMES, 'application/pdf'];

export const MIME_TO_EXT = Object.freeze({
  'image/jpeg': '.jpg',
  'image/png': '.png',
  'image/gif': '.gif',
  'image/webp': '.webp',
  'application/pdf': '.pdf',
});

export const EXT_TO_MIME = Object.freeze({
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.png': 'image/png',
  '.gif': 'image/gif',
  '.webp': 'image/webp',
  '.pdf': 'application/pdf',
});

const BLOCKED_EXTENSIONS = new Set([
  '.html', '.htm', '.xhtml', '.shtml', '.svg', '.svgz',
  '.js', '.mjs', '.cjs', '.jsx', '.ts', '.tsx',
  '.xml', '.xsl', '.xslt', '.php', '.phtml', '.jsp', '.asp', '.aspx',
  '.sh', '.bash', '.exe', '.bat', '.cmd', '.dll', '.swf',
]);

function makeStorage(subdir) {
  const dir = path.join(config.uploadDir, subdir);
  fs.mkdirSync(dir, { recursive: true });
  return multer.diskStorage({
    destination: (_req, _file, cb) => cb(null, dir),
    filename: (_req, _file, cb) => {
      // Never trust client originalname extension; write as .tmp until magic bytes are verified.
      cb(null, `${Date.now()}-${crypto.randomBytes(12).toString('hex')}.tmp`);
    },
  });
}

function fileFilter(allowed) {
  return (_req, file, cb) => {
    const rawExt = path.extname(file.originalname || '').toLowerCase();
    if (BLOCKED_EXTENSIONS.has(rawExt)) {
      return cb(new Error(`Unsupported file type: blocked extension ${rawExt}`));
    }
    if (allowed.includes(file.mimetype)) return cb(null, true);
    cb(new Error(`Unsupported file type: ${file.mimetype}`));
  };
}

function collectUploadedFiles(req) {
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
  const files = collectUploadedFiles(req);
  await Promise.all(files.map((f) => (f?.path ? fs.promises.unlink(f.path).catch(() => {}) : Promise.resolve())));
}

/**
 * Post-multer middleware: verifies actual magic bytes with `file-type`, rejects
 * spoofed or disallowed content (HTML/SVG/JS/XML/etc.), and renames verified
 * `.tmp` files using a server-controlled extension mapped from the detected MIME.
 */
export function validateUploadedFiles(allowedMimes) {
  return async (req, res, next) => {
    const files = collectUploadedFiles(req);
    if (!files.length) return next();

    const cleanupAll = async () => {
      await Promise.all(files.map((f) => fs.promises.unlink(f.path).catch(() => {})));
    };

    try {
      for (const file of files) {
        const detected = await fileTypeFromFile(file.path);
        const detectedMime = detected?.mime;
        const safeExt = detectedMime ? MIME_TO_EXT[detectedMime] : null;
        if (!detectedMime || !allowedMimes.includes(detectedMime) || !safeExt) {
          await cleanupAll();
          return res.status(400).json({
            success: false,
            error: `Unsupported file type: file content does not match an allowed format (${detectedMime || 'unknown'})`,
          });
        }

        const dir = path.dirname(file.path);
        const base = path.basename(file.path, '.tmp');
        const finalFilename = `${base}${safeExt}`;
        const finalPath = path.join(dir, finalFilename);
        await fs.promises.rename(file.path, finalPath);
        file.path = finalPath;
        file.filename = finalFilename;
        file.detectedMime = detectedMime;
      }
      return next();
    } catch (err) {
      await cleanupAll();
      return next(err);
    }
  };
}

export const validatePhotoFiles = validateUploadedFiles(IMAGE_MIMES);
export const validateDocumentFiles = validateUploadedFiles(DOC_MIMES);
export const validateReceiptFiles = validateUploadedFiles(RECEIPT_MIMES);
export const validateResultFiles = validateUploadedFiles(IMAGE_MIMES);
export const validateActivityFiles = validateUploadedFiles(IMAGE_MIMES);

const FIELD_SIZE_LIMIT = 64 * 1024; // 64KB max per non-file form field

export const photoUpload = multer({
  storage: makeStorage('photos'),
  fileFilter: fileFilter(IMAGE_MIMES),
  limits: { fileSize: config.maxFileSize, files: 1, fields: 60, fieldSize: FIELD_SIZE_LIMIT },
});
export const documentUpload = multer({
  storage: makeStorage('documents'),
  fileFilter: fileFilter(DOC_MIMES),
  limits: { fileSize: config.maxFileSize, files: 11, fields: 20, fieldSize: FIELD_SIZE_LIMIT },
});
export const receiptUpload = multer({
  storage: makeStorage('receipts'),
  fileFilter: fileFilter(RECEIPT_MIMES),
  limits: { fileSize: config.maxFileSize, files: 1, fields: 10, fieldSize: FIELD_SIZE_LIMIT },
});
export const resultUpload = multer({
  storage: makeStorage('results'),
  fileFilter: fileFilter(IMAGE_MIMES),
  limits: { fileSize: config.maxFileSize, files: 20, fields: 10, fieldSize: FIELD_SIZE_LIMIT },
});
export const activityUpload = multer({
  storage: makeStorage('activities'),
  fileFilter: fileFilter(IMAGE_MIMES),
  limits: { fileSize: config.maxFileSize, files: 1, fields: 15, fieldSize: FIELD_SIZE_LIMIT },
});

let cachedStorageBytes = 0;
let cachedStorageAt = 0;
const STORAGE_CACHE_TTL_MS = 30_000;

async function computeDirSizeBytes(dir) {
  let total = 0;
  let entries;
  try {
    entries = await fs.promises.readdir(dir, { withFileTypes: true });
  } catch {
    return 0;
  }
  for (const entry of entries) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      total += await computeDirSizeBytes(full);
    } else if (entry.isFile()) {
      const st = await fs.promises.stat(full).catch(() => null);
      if (st) total += st.size;
    }
  }
  return total;
}

export async function checkUploadQuota(_req, res, next) {
  try {
    const now = Date.now();
    if (now - cachedStorageAt > STORAGE_CACHE_TTL_MS) {
      cachedStorageBytes = await computeDirSizeBytes(config.uploadDir);
      cachedStorageAt = now;
    }
    if (cachedStorageBytes >= config.maxUploadStorageBytes) {
      return res.status(507).json({
        success: false,
        error: 'Upload storage quota exceeded. Please contact an administrator.',
      });
    }
    return next();
  } catch (err) {
    return next(err);
  }
}

export const ALLOWED_SUBDIRS = new Set(['photos', 'documents', 'receipts', 'results', 'activities']);
const SAFE_FILENAME_RE = /^[A-Za-z0-9._-]+$/;

/**
 * Safely resolve a stored upload URL/path (`/uploads/<subdir>/<filename>`) to an
 * absolute filesystem path inside `config.uploadDir`. Returns `null` if invalid or
 * attempting path traversal.
 */
export function resolveUploadPath(publicPathStr) {
  if (typeof publicPathStr !== 'string') return null;
  const trimmed = publicPathStr.trim();
  const match = trimmed.match(/^\/?(?:api\/)?uploads\/([^/]+)\/([^/]+)$/);
  if (!match) return null;

  const [, subdir, filename] = match;
  if (!ALLOWED_SUBDIRS.has(subdir)) return null;
  if (!filename || filename === '.' || filename === '..' || !SAFE_FILENAME_RE.test(filename)) return null;

  const baseDir = path.resolve(config.uploadDir, subdir);
  const absPath = path.resolve(baseDir, filename);
  if (!absPath.startsWith(baseDir + path.sep)) return null;

  return { subdir, filename, absPath };
}

// Map an uploaded file to a public URL path
export function publicPath(file, subdir) {
  if (!file) return null;
  return `/uploads/${subdir}/${path.basename(file.path)}`;
}

// Best-effort deletion of an uploaded file given its stored URL path
export function deleteUpload(publicPathStr) {
  const resolved = resolveUploadPath(publicPathStr);
  if (!resolved) return;
  fs.promises.unlink(resolved.absPath).catch(() => {});
}
