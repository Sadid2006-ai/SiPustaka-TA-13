import { FileInterceptor } from '@nestjs/platform-express';
import { memoryStorage } from 'multer';
import { validationError } from '../common/validation-error.js';

// Field file bernama "cover", jpg/jpeg/png, maksimal 2 MB.
// Disimpan di memori dulu, baru ditulis ke disk setelah validasi DTO lolos.
export const CoverInterceptor = FileInterceptor('cover', {
  storage: memoryStorage(),
  limits: { fileSize: 2 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    const mimeOk = ['image/jpeg', 'image/png'].includes(file.mimetype);
    const extOk = /\.(jpe?g|png)$/i.test(file.originalname);
    if (mimeOk && extOk) return cb(null, true);
    cb(
      validationError({ cover: ['Format sampul harus jpg, jpeg, atau png.'] }),
      false,
    );
  },
});
