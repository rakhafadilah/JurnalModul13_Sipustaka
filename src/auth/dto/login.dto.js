import { Transform } from 'class-transformer';
import { IsEmail, IsNotEmpty, IsString } from 'class-validator';
import { trim } from '../../common/transforms';

export class LoginDto {
  @Transform(trim)
  @IsEmail({}, { message: 'Format email tidak valid' })
  email;

  @IsNotEmpty({ message: 'Password wajib diisi' })
  @IsString({ message: 'Password harus berupa teks' })
  password;
}
