import { Transform } from 'class-transformer';
import { IsDateString, IsInt, IsOptional, Matches } from 'class-validator';
import { emptyToNull, toInt } from '../../common/transforms';

const DATE_FORMAT = /^\d{4}-\d{2}-\d{2}$/;

export class CreateLoanDto {
  @Transform(toInt)
  @IsInt({ message: 'Buku wajib dipilih' })
  book_id;

  @Matches(DATE_FORMAT, { message: 'Tanggal pinjam harus berformat YYYY-MM-DD' })
  @IsDateString({ strict: true }, { message: 'Tanggal pinjam tidak valid' })
  tanggal_pinjam;

  @Transform(emptyToNull)
  @IsOptional()
  @Matches(DATE_FORMAT, {
    message: 'Tanggal kembali harus berformat YYYY-MM-DD',
  })
  @IsDateString({ strict: true }, { message: 'Tanggal kembali tidak valid' })
  tanggal_kembali;
}
