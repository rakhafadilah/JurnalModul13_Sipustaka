// Menghapus spasi di awal dan akhir teks
export const trim = ({ value }) =>
  typeof value === 'string' ? value.trim() : value;

// FormData selalu mengirim teks, jadi "5" diubah menjadi angka 5.
// Teks kosong atau huruf dibiarkan agar ditolak oleh @IsInt()
export const toInt = ({ value }) =>
  typeof value === 'string' && /^-?\d+$/.test(value.trim())
    ? Number(value)
    : value;

// Teks kosong dianggap null (dipakai untuk tanggal opsional)
export const emptyToNull = ({ value }) => (value === '' ? null : value);
