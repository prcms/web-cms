import multer from 'multer';
import { configService } from '../services/configService.js';
import { AppError, ERROR_CODES } from '../utils/errors.js';

/**
 * Validates file size and MIME type against platform settings (`upload.max_mb`, `upload.allowed_mime`).
 * Returns 413 FILE_TOO_LARGE or 415 UNSUPPORTED_FILE_TYPE per 04_openapi.yaml (BR-025, FR-099).
 */
export function validateUploadedFile(file, { allowedMime, maxMb }) {
  if (!file) {
    throw new AppError(422, ERROR_CODES.VALIDATION_FAILED, 'File is required.', [
      { field: 'file', message: 'Required.' },
    ]);
  }
  const maxBytes = Number(maxMb) * 1024 * 1024;
  if (file.size > maxBytes) {
    throw new AppError(
      413,
      ERROR_CODES.FILE_TOO_LARGE,
      `File exceeds the maximum allowed size of ${maxMb} MB.`
    );
  }
  if (!allowedMime.includes(file.mimetype)) {
    throw new AppError(
      415,
      ERROR_CODES.UNSUPPORTED_FILE_TYPE,
      `Unsupported file type. Allowed types: ${allowedMime.join(', ')}.`
    );
  }
}

export function createUploadMiddleware({
  fieldName = 'file',
  mimeConfigKey = 'upload.allowed_mime',
  maxMbConfigKey = 'upload.max_mb',
} = {}) {
  const memoryUpload = multer({ storage: multer.memoryStorage() }).single(fieldName);

  return async (req, res, next) => {
    memoryUpload(req, res, async (multerErr) => {
      if (multerErr) {
        return next(new AppError(422, ERROR_CODES.VALIDATION_FAILED, multerErr.message));
      }
      try {
        const [allowedMime, maxMb] = await Promise.all([
          configService.get(mimeConfigKey),
          configService.get(maxMbConfigKey),
        ]);
        validateUploadedFile(req.file, {
          allowedMime: Array.isArray(allowedMime)
            ? allowedMime
            : ['image/jpeg', 'image/png', 'application/pdf'],
          maxMb: Number(maxMb) || 5,
        });
        return next();
      } catch (err) {
        return next(err);
      }
    });
  };
}
