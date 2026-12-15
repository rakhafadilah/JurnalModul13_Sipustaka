import { Dependencies, Injectable, NotFoundException } from '@nestjs/common';
import { getRepositoryToken } from '@nestjs/typeorm';
import { existsSync } from 'node:fs';
import { parseId } from '../common/parse-id';
import { Book } from './book.entity';
import { toBookResponse } from './book.response';
import { deleteCover, saveCover, validateCover } from './cover';

const FIELDS = ['judul', 'penulis', 'penerbit', 'tahun_terbit', 'stok'];

@Injectable()
@Dependencies(getRepositoryToken(Book))
export class BooksService {
  constructor(booksRepository) {
    this.booksRepository = booksRepository;
  }

  async findEntity(id) {
    const book = await this.booksRepository.findOne({
      where: { id: parseId(id, 'Buku tidak ditemukan') },
    });
    if (!book) throw new NotFoundException('Buku tidak ditemukan');
    return book;
  }

  async findAll() {
    const books = await this.booksRepository.find({
      order: { created_at: 'DESC', id: 'DESC' },
    });
    return books.map(toBookResponse);
  }

  async findOne(id) {
    return toBookResponse(await this.findEntity(id));
  }

  async create(data, file) {
    validateCover(file);
    const book = await this.booksRepository.save(
      this.booksRepository.create({
        judul: data.judul,
        penulis: data.penulis,
        penerbit: data.penerbit,
        tahun_terbit: data.tahun_terbit,
        stok: data.stok,
        ...(file ? saveCover(file) : {}),
      }),
    );
    return this.findOne(book.id);
  }

  async update(id, data = {}, file) {
    const book = await this.findEntity(id);
    validateCover(file);

    const changes = {};
    FIELDS.forEach((field) => {
      if (data[field] !== undefined) changes[field] = data[field];
    });

    const oldPath = book.cover_path;
    const removeCover = data.remove_cover === '1' || data.remove_cover === true;

    if (file) {
      Object.assign(changes, saveCover(file));
    } else if (removeCover) {
      Object.assign(changes, { cover_path: null, cover_name: null });
    }

    if (Object.keys(changes).length > 0) {
      await this.booksRepository.update(book.id, changes);
    }
    // Sampul lama dihapus setelah data baru berhasil disimpan
    if (file || removeCover) deleteCover(oldPath);

    return this.findOne(book.id);
  }

  async remove(id) {
    const book = await this.findEntity(id);
    await this.booksRepository.delete(book.id);
    deleteCover(book.cover_path);
    return { message: 'Buku berhasil dihapus' };
  }

  async findCover(id) {
    const book = await this.findEntity(id);
    if (!book.cover_path || !existsSync(book.cover_path)) {
      throw new NotFoundException('Cover tidak ditemukan');
    }
    return book;
  }
}
