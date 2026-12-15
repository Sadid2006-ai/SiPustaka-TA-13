import { ValidationError, ValidationPipe } from '@nestjs/common';
import type { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';
import { JwtAuthGuard } from '../src/auth/jwt-auth.guard.js';
import { BooksController } from '../src/books/books.controller.js';
import { BooksService } from '../src/books/books.service.js';
import { HttpExceptionFilter } from '../src/common/http-exception.filter.js';
import { validationError } from '../src/common/validation-error.js';

function flatten(
  errors: ValidationError[],
  parent = '',
): Record<string, string[]> {
  const out: Record<string, string[]> = {};
  for (const e of errors) {
    const key = parent ? `${parent}.${e.property}` : e.property;
    if (e.constraints) out[key] = Object.values(e.constraints);
    if (e.children?.length) Object.assign(out, flatten(e.children, key));
  }
  return out;
}

describe('Books HTTP pipeline (e2e)', () => {
  let app: INestApplication;
  const booksService = {
    findAll: vi.fn().mockResolvedValue([]),
    findOne: vi.fn(),
    create: vi.fn(),
    update: vi.fn().mockResolvedValue({ id: 1, judul: 'Updated' }),
    remove: vi.fn(),
    coverFile: vi.fn(),
  };

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({
      controllers: [BooksController],
      providers: [{ provide: BooksService, useValue: booksService }],
    })
      .overrideGuard(JwtAuthGuard)
      .useValue({ canActivate: () => true })
      .compile();

    app = moduleRef.createNestApplication();
    app.setGlobalPrefix('api');
    app.useGlobalPipes(
      new ValidationPipe({
        whitelist: true,
        transform: true,
        stopAtFirstError: true,
        exceptionFactory: (errors) => validationError(flatten(errors)),
      }),
    );
    app.useGlobalFilters(new HttpExceptionFilter());
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  it('GET /api/books mengembalikan 200', async () => {
    const res = await request(app.getHttpServer())
      .get('/api/books')
      .expect(200);
    expect(res.body).toEqual({ message: 'Daftar buku', data: [] });
  });

  it('POST /api/books/1 (method spoofing update) mengembalikan 200', async () => {
    const res = await request(app.getHttpServer())
      .post('/api/books/1')
      .send({ judul: 'Updated', _method: 'PATCH' })
      .expect(200);
    expect(res.body).toEqual({
      message: 'Buku berhasil diubah',
      data: { id: 1, judul: 'Updated' },
    });
  });

  it('PATCH /api/books/1 dengan judul null mengembalikan 422', async () => {
    const res = await request(app.getHttpServer())
      .patch('/api/books/1')
      .send({ judul: null })
      .expect(422);
    expect(res.body.message).toBe('Data tidak valid');
    expect(res.body.errors.judul).toBeDefined();
  });
});
