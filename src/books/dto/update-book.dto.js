import { Transform } from 'class-transformer';
import {
  IsIn,
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  Max,
  MaxLength,
  Min,
  ValidateIf,
} from 'class-validator';
import { toInt, trim } from '../../common/transforms';

// Field boleh tidak dikirim, tetapi jika dikirim tidak boleh kosong
const Sometimes = () => ValidateIf((object, value) => value !== undefined);

export class UpdateBookDto {
  @Sometimes()
  @Transform(trim)
  @IsNotEmpty({ message: 'Judul wajib diisi' })
  @IsString({ message: 'Judul harus berupa teks' })
  @MaxLength(200, { message: 'Judul maksimal 200 karakter' })
  judul;

  @Sometimes()
  @Transform(trim)
  @IsNotEmpty({ message: 'Penulis wajib diisi' })
  @IsString({ message: 'Penulis harus berupa teks' })
  @MaxLength(150, { message: 'Penulis maksimal 150 karakter' })
  penulis;

  @Sometimes()
  @Transform(trim)
  @IsNotEmpty({ message: 'Penerbit wajib diisi' })
  @IsString({ message: 'Penerbit harus berupa teks' })
  @MaxLength(150, { message: 'Penerbit maksimal 150 karakter' })
  penerbit;

  @Sometimes()
  @Transform(toInt)
  @IsInt({ message: 'Tahun terbit harus berupa angka.' })
  @Min(1000, { message: 'Tahun terbit minimal 1000' })
  @Max(new Date().getFullYear(), {
    message: 'Tahun terbit tidak boleh melebihi tahun ini',
  })
  tahun_terbit;

  @Sometimes()
  @Transform(toInt)
  @IsInt({ message: 'Stok harus berupa angka.' })
  @Min(0, { message: 'Stok minimal 0' })
  @Max(1000000, { message: 'Stok maksimal 1000000' })
  stok;

  // Dikirim ReactJS saat mengubah buku (method spoofing)
  @IsOptional()
  @IsIn(['PATCH'])
  _method;

  // Bernilai '1' jika sampul lama ingin dihapus
  @IsOptional()
  @IsIn(['0', '1', true, false])
  remove_cover;
}
