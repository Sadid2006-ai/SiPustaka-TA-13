import { UnprocessableEntityException } from '@nestjs/common';

// Error 422 berformat { message, errors } seperti Laravel
export function validationError(errors: Record<string, string[]>) {
  return new UnprocessableEntityException({
    message: 'Data tidak valid',
    errors,
  });
}
