import { NotFoundException } from '@nestjs/common';

// Id dari URL harus angka. Jika bukan, balas 404
export function parseId(id, message) {
  if (!/^\d+$/.test(String(id))) throw new NotFoundException(message);
  return Number(id);
}
