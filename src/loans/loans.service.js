import {
  ConflictException,
  Dependencies,
  ForbiddenException,
  Injectable,
  NotFoundException,
  UnprocessableEntityException,
} from '@nestjs/common';
import { getRepositoryToken } from '@nestjs/typeorm';
import { MoreThan } from 'typeorm';
import { Book } from '../books/book.entity';
import { toBookResponse } from '../books/book.response';
import { parseId } from '../common/parse-id';
import { Loan } from './loan.entity';

function fieldError(field, message) {
  return new UnprocessableEntityException({
    message,
    errors: { [field]: [message] },
  });
}

// Tanggal hari ini (zona waktu komputer server) dalam format YYYY-MM-DD
function today() {
  const d = new Date();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${d.getFullYear()}-${month}-${day}`;
}

@Injectable()
@Dependencies(getRepositoryToken(Loan), getRepositoryToken(Book))
export class LoansService {
  constructor(loansRepository, booksRepository) {
    this.loansRepository = loansRepository;
    this.booksRepository = booksRepository;
  }

  toResponse(loan) {
    return {
      id: loan.id,
      book_id: loan.book_id,
      user_id: loan.user_id,
      tanggal_pinjam: loan.tanggal_pinjam,
      tanggal_kembali: loan.tanggal_kembali,
      status: loan.status,
      created_at: loan.created_at,
      updated_at: loan.updated_at,
      book: loan.book ? toBookResponse(loan.book) : null,
    };
  }

  // 404 jika tidak ada, 403 jika bukan milik pengguna yang login
  async findOwnedLoan(id, userId) {
    const loan = await this.loansRepository.findOne({
      where: { id: parseId(id, 'Peminjaman tidak ditemukan') },
      relations: { book: true },
    });
    if (!loan) throw new NotFoundException('Peminjaman tidak ditemukan');
    if (loan.user_id !== Number(userId)) {
      throw new ForbiddenException(
        'Anda tidak memiliki izin untuk peminjaman ini',
      );
    }
    return loan;
  }

  async findAll(userId) {
    const loans = await this.loansRepository.find({
      where: { user_id: Number(userId) },
      relations: { book: true },
      order: { created_at: 'DESC', id: 'DESC' },
    });
    return loans.map((loan) => this.toResponse(loan));
  }

  async findOne(id, userId) {
    return this.toResponse(await this.findOwnedLoan(id, userId));
  }

  async create(data, userId) {
    const book = await this.booksRepository.findOne({
      where: { id: data.book_id },
    });
    if (!book) throw fieldError('book_id', 'Buku tidak ditemukan');

    if (data.tanggal_kembali && data.tanggal_kembali < data.tanggal_pinjam) {
      throw fieldError(
        'tanggal_kembali',
        'Tanggal kembali tidak boleh sebelum tanggal pinjam',
      );
    }

    // Stok berkurang 1 hanya jika stok masih lebih dari 0
    const result = await this.booksRepository.decrement(
      { id: book.id, stok: MoreThan(0) },
      'stok',
      1,
    );
    if (!result.affected) throw new ConflictException('Stok buku habis');

    const loan = await this.loansRepository.save(
      this.loansRepository.create({
        book_id: book.id,
        user_id: Number(userId), // diambil dari token, bukan dari client
        tanggal_pinjam: data.tanggal_pinjam,
        tanggal_kembali: data.tanggal_kembali ?? null,
        status: 'Dipinjam',
      }),
    );
    return this.findOne(loan.id, userId);
  }

  async update(id, data = {}, userId) {
    const loan = await this.findOwnedLoan(id, userId);
    const wasBorrowed = loan.status === 'Dipinjam';
    const newStatus = data.status ?? loan.status;

    if (!wasBorrowed && newStatus === 'Dipinjam') {
      throw fieldError(
        'status',
        'Peminjaman yang sudah dikembalikan tidak dapat dipinjam lagi',
      );
    }

    const changes = {};
    if (data.tanggal_pinjam !== undefined) {
      changes.tanggal_pinjam = data.tanggal_pinjam;
    }
    if (data.tanggal_kembali !== undefined) {
      changes.tanggal_kembali = data.tanggal_kembali;
    }
    if (data.status !== undefined) changes.status = data.status;

    // Saat dikembalikan: stok bertambah, tanggal kembali terisi otomatis
    const isReturning = wasBorrowed && newStatus === 'Dikembalikan';
    if (isReturning) {
      changes.tanggal_kembali =
        data.tanggal_kembali ?? loan.tanggal_kembali ?? today();
    }

    if (Object.keys(changes).length > 0) {
      await this.loansRepository.update(loan.id, changes);
    }
    if (isReturning) {
      await this.booksRepository.increment({ id: loan.book_id }, 'stok', 1);
    }
    return this.findOne(loan.id, userId);
  }

  async remove(id, userId) {
    const loan = await this.findOwnedLoan(id, userId);
    await this.loansRepository.delete(loan.id);
    // Jika masih dipinjam, stok buku dikembalikan
    if (loan.status === 'Dipinjam') {
      await this.booksRepository.increment({ id: loan.book_id }, 'stok', 1);
    }
    return { message: 'Peminjaman berhasil dihapus' };
  }
}
