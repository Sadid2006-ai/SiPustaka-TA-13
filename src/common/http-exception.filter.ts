import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpException,
  PayloadTooLargeException,
} from '@nestjs/common';
import type { Response } from 'express';

type ErrorBody = { message: string; errors?: Record<string, string[]> };

@Catch()
export class HttpExceptionFilter implements ExceptionFilter {
  catch(exception: unknown, host: ArgumentsHost) {
    const res = host.switchToHttp().getResponse<Response>();
    let status = 500;
    let body: ErrorBody = { message: 'Terjadi kesalahan pada server' };

    if (
      exception instanceof PayloadTooLargeException &&
      exception.message === 'File too large'
    ) {
      // batas ukuran Multer -> 422 pada field cover
      status = 422;
      body = {
        message: 'Data tidak valid',
        errors: { cover: ['Ukuran sampul maksimal 2 MB.'] },
      };
    } else if (exception instanceof HttpException) {
      status = exception.getStatus();
      const r = exception.getResponse();
      if (typeof r === 'string') {
        body = { message: r };
      } else {
        const o = r as {
          message?: string | string[];
          errors?: Record<string, string[]>;
        };
        body = {
          message: Array.isArray(o.message)
            ? o.message[0]
            : (o.message ?? exception.message),
        };
        if (o.errors) body.errors = o.errors;
      }
    } else {
      console.error(exception);
    }

    res.status(status).json(body);
  }
}
