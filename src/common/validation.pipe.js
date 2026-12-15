import { UnprocessableEntityException, ValidationPipe } from '@nestjs/common';

// Menghasilkan error 422 dengan format { message, errors } seperti Laravel
export function validationPipe(dto) {
  return new ValidationPipe({
    expectedType: dto,
    whitelist: true, // field yang tidak ada di DTO dibuang
    transform: true,
    exceptionFactory: (validationErrors) => {
      const errors = {};
      validationErrors.forEach((error) => {
        // Satu pesan per field: aturan yang ditulis paling atas di DTO
        errors[error.property] = Object.values(error.constraints ?? {}).slice(-1);
      });
      return new UnprocessableEntityException({
        message: 'Data yang dikirim tidak valid',
        errors,
      });
    },
  });
}
