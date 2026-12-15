import { Transform } from 'class-transformer';
import {
  IsDateString,
  IsIn,
  IsOptional,
  Matches,
  ValidateIf,
} from 'class-validator';
import { emptyToNull } from '../../common/transforms';

const DATE_FORMAT = /^\d{4}-\d{2}-\d{2}$/;
const Sometimes = () => ValidateIf((object, value) => value !== undefined);

export class UpdateLoanDto {
  @Sometimes()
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

  @Sometimes()
  @IsIn(['Dipinjam', 'Dikembalikan'], {
    message: 'Status harus Dipinjam atau Dikembalikan',
  })
  status;
}
