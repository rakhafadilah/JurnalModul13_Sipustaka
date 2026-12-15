import { UnprocessableEntityException } from '@nestjs/common';
import { randomUUID } from 'node:crypto';
import { existsSync, mkdirSync, unlinkSync, writeFileSync } from 'node:fs';
import { extname } from 'node:path';

const UPLOAD_DIR = 'uploads/covers';
const MAX_COVER_SIZE = 2 * 1024 * 1024; // 2 MB
const ALLOWED_EXTENSIONS = ['.jpg', '.jpeg', '.png'];

function coverError(message) {
  return new UnprocessableEntityException({
    message,
    errors: { cover: [message] },
  });
}

// Memeriksa isi file, bukan hanya namanya (seperti mimes: pada Laravel)
function isJpgOrPng(buffer) {
  const hex = buffer.subarray(0, 8).toString('hex');
  return hex.startsWith('ffd8ff') || hex === '89504e470d0a1a0a';
}

export function validateCover(file) {
  if (!file) return;
  const ext = extname(file.originalname).toLowerCase();
  if (!ALLOWED_EXTENSIONS.includes(ext) || !isJpgOrPng(file.buffer)) {
    throw coverError('Format cover harus jpg, jpeg, atau png.');
  }
  if (file.size > MAX_COVER_SIZE) {
    throw coverError('Ukuran cover maksimal 2 MB.');
  }
}

// Menyimpan sampul ke folder private uploads/covers dengan nama acak
export function saveCover(file) {
  mkdirSync(UPLOAD_DIR, { recursive: true });
  const ext = extname(file.originalname).toLowerCase();
  const path = `${UPLOAD_DIR}/${randomUUID()}${ext}`;
  writeFileSync(path, file.buffer);
  return {
    cover_path: path,
    // Multer membaca nama file sebagai latin1, ubah ke utf8
    cover_name: Buffer.from(file.originalname, 'latin1')
      .toString('utf8')
      .slice(-255),
  };
}

export function deleteCover(path) {
  if (path && existsSync(path)) unlinkSync(path);
}
