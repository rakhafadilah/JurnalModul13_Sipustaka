// Bentuk data buku sama persis dengan Laravel:
// cover_path disembunyikan, cover_url ditambahkan
export function toBookResponse(book) {
  const appUrl = process.env.APP_URL || 'http://localhost:3000';
  return {
    id: book.id,
    judul: book.judul,
    penulis: book.penulis,
    penerbit: book.penerbit,
    tahun_terbit: book.tahun_terbit,
    stok: book.stok,
    cover_name: book.cover_name,
    cover_url: book.cover_path ? `${appUrl}/api/books/${book.id}/cover` : null,
    created_at: book.created_at,
    updated_at: book.updated_at,
  };
}
