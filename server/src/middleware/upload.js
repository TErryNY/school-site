import multer from 'multer';
import path from 'node:path';
import fs from 'node:fs';
import crypto from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { env } from '../config/env.js';
import { badRequest } from '../utils/httpError.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
export const uploadsDir = path.resolve(__dirname, '../../public/uploads');

fs.mkdirSync(uploadsDir, { recursive: true });

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, uploadsDir),
  filename: (_req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    const name = `${Date.now()}-${crypto.randomBytes(6).toString('hex')}${ext}`;
    cb(null, name);
  },
});

const ALLOWED = new Set(['image/jpeg', 'image/png', 'image/webp', 'image/gif']);

const fileFilter = (_req, file, cb) => {
  if (ALLOWED.has(file.mimetype)) {
    return cb(null, true);
  }
  return cb(badRequest('Only JPEG, PNG, WebP or GIF images are allowed'));
};

export const upload = multer({
  storage,
  fileFilter,
  limits: { fileSize: env.maxUploadBytes },
});

/** Build the public URL for an uploaded file. */
export const uploadedFileUrl = (filename) => `/uploads/${filename}`;
