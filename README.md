# Dapur Bersama — Community Recipe Sharing App

Aplikasi mobile berbagi resep masakan rumahan untuk UAS Pemrograman Mobile. Project dibuat dengan **Expo SDK 58, React Native, TypeScript, Expo Router, dan Supabase**.

Desain mengikuti UI Figma **Dapur Bersama**: oranye `#F97316`, latar krem hangat, kartu putih membulat, bahasa UI Inggris, dan bottom navigation **Home – Search – Create (+) – Favorites – Profile**.

## Alur aplikasi (guest-first)

Aplikasi **langsung terbuka ke Home sebagai tamu (Guest)**, tidak dipaksa login dulu — sama seperti alur yang diminta dosen:

1. **Guest** bisa melihat Home, Search, Detail Resep, membaca Comments, dan melihat profil chef lain. Sapaan di Home tampil **"Hi, Guest!"** dengan tombol **Log In**.
2. Tab **Favorites**, tombol **+ Create**, dan tab **Profile** untuk tamu menampilkan layar ajakan **Log In / Create Account**.
3. Aksi yang butuh akun — **like, save/bookmark, komentar, dan Follow Chef** — mengarahkan tamu ke Login terlebih dahulu.
4. Setelah login/register berhasil, pengguna **dikembalikan ke halaman atau tab tujuan** sebelumnya, bukan dilempar ke Home.
5. Pengguna yang sudah login bisa membuat, mengedit, dan menghapus resep miliknya, menyimpan favorit, berkomentar, dan mengikuti chef lain.
6. **Log Out** dari Settings mengembalikan pengguna ke **Home sebagai Guest**.
7. Splash/Welcome dan Onboarding tetap tersedia lewat route `/welcome` (Get Started → Onboarding; Skip di Onboarding masuk Home sebagai tamu).

## Fitur

- Register dan Login dengan validasi email/password, session tersimpan.
- Home Feed: sapaan "Hi, Guest!" / "Hi, Chef …!", search bar, banner oranye Community Kitchen, 8 kategori, dan Latest Recipes.
- Kategori: Breakfast, Main Course, Soup, Snack, Drink, Dessert, Healthy, Vegetarian.
- Search/Discover: pencarian nama/deskripsi resep, chip kategori, "Showing N recipes", filter waktu memasak dan tingkat kesulitan, urutan Newest/Most Popular.
- Detail resep: foto, badge kategori/POPULAR, rating, jumlah likes/saves/comments, baris chef dengan tombol View Chef, tab Overview/Ingredients/Steps/Comments, Prep Time/Cook Time/Servings/Difficulty, tombol View Ingredients dan Start Cooking, checklist bahan.
- Create Recipe dua tahap: informasi resep, lalu Ingredients & Steps (jumlah + satuan, tambah bahan/langkah, foto langkah opsional), diakhiri layar Publish Success (View Recipe / Back to Home).
- Edit dan hapus resep milik sendiri.
- My Favorites dengan filter kategori.
- Komentar: lihat, tambah, edit komentar sendiri, dan hapus komentar sendiri.
- Profil sendiri (statistik Recipes/Likes/Saved, Edit Profile, My Shared Recipes) dan profil chef lain (statistik Recipes/Likes/Avg Rating, tombol Follow Chef/Following).
- Settings: Appearance Light/Dark/System yang benar-benar bekerja, Change Password, Edit Profile, About, preferensi aplikasi, urutan default, versi aplikasi, dan Log Out.
- Empty state, loading skeleton, error state, success toast, dialog hapus, dan dialog keluar.

## Backend Supabase

Project terhubung ke **Supabase milik Zahwa sendiri** (Auth, Database, dan Storage) melalui file `.env`:

```env
EXPO_PUBLIC_SUPABASE_URL=https://PROJECT_ID.supabase.co
EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY=sb_publishable_xxx
```

Gunakan **Publishable Key**, bukan Secret Key atau Service Role Key. File `.env` asli tidak ikut ke repository; yang ada di repo hanya `.env.example` sebagai contoh format.

Jika file `.env` belum diisi, aplikasi berjalan dalam mode demo lokal dengan data contoh di perangkat. Untuk penilaian UAS, gunakan `.env` yang diberikan terpisah agar aplikasi terhubung ke Supabase dan data resep asli tampil.

## Menjalankan project

Pastikan Node.js dan npm sudah terpasang. Dari folder project:

```bash
npm install
npx expo start
```

Setelah Metro berjalan:

- Scan QR code dengan **Expo Go** untuk menjalankan di HP (HP dan laptop harus satu Wi-Fi).
- Tekan `a` untuk membuka Android Emulator.
- Tekan `i` untuk membuka iOS Simulator pada macOS.
- Tekan `w` untuk membuka versi web bila dependensi web tersedia.

Setelah file `.env` diubah, hentikan Metro lalu jalankan ulang dengan cache bersih:

```bash
npx expo start -c
```

Pemeriksaan kode:

```bash
npm run typecheck
npm run lint
```

## Setup Supabase dari awal

### 1. Buat project Supabase baru

Masuk ke [Supabase Dashboard](https://supabase.com/dashboard), klik **New project**, beri nama misalnya `dapur_bersama`, pilih region terdekat, buat password database yang kuat, lalu simpan password itu di tempat aman. Tunggu sampai project berstatus **Healthy**.

### 2. Jalankan schema

Buka **SQL Editor**, klik **New query**, salin **seluruh** isi file berikut, lalu klik **Run**:

```text
supabase/schema.sql
```

Schema membuat:

- `profiles` (termasuk `username` dan `city`)
- `categories` (seed 8 kategori Dapur Bersama)
- `recipes` (termasuk `rating`)
- `recipe_ingredients`
- `recipe_steps`
- `recipe_likes`
- `recipe_bookmarks`
- `recipe_comments`
- `profile_follows` (fitur Follow Chef)
- Trigger pembuatan profile setelah user mendaftar.
- Row Level Security untuk semua tabel, termasuk akses baca untuk tamu (guest) dan akses tulis khusus pengguna login.
- Bucket Storage `avatars`, `recipe-images`, dan `recipe-step-images`.

Schema aman dijalankan ulang untuk memperbarui policy.

### 3. Atur Auth

Di **Authentication > Sign In / Providers > Email**, aktifkan Email provider.

Untuk demo UAS agar setelah Register pengguna langsung masuk, matikan **Confirm email**. Jika Confirm email tetap aktif, pengguna harus membuka tautan konfirmasi dari email sebelum Login.

### 4. Isi environment variable

Salin `.env.example` menjadi `.env`, lalu isi Project URL dan Publishable Key dari tombol **Connect** atau **Project Settings > API Keys** di dashboard Supabase. Restart Metro dengan `npx expo start -c`. Indikator koneksi ada di layar Settings: "Connected to Supabase".

### 5. Buat akun pertama dan resep pertama

1. Buka aplikasi — langsung masuk Home sebagai Guest. Tekan tab **Profile**, lalu **Create Account**, dan Register dengan nama, email, dan password.
2. Setelah masuk, tekan tombol **+ Create** di tengah bottom navigation.
3. Isi foto, nama resep, deskripsi, kategori, waktu, porsi, dan kesulitan, lalu tekan **Next: Ingredients & Steps**.
4. Tambahkan bahan (nama, jumlah, satuan) dan langkah memasak, lalu tekan **Publish Recipe**.
5. Layar **Publish Success** muncul; tekan **View Recipe** untuk melihat resep yang baru diterbitkan dari database Supabase.

## Alur demo yang disarankan

1. Buka aplikasi: langsung masuk Home sebagai tamu ("Hi, Guest!" + tombol Log In). Tunjukkan resep bisa dijelajahi tanpa login.
2. Tekan tab Favorites/Create/Profile untuk menunjukkan ajakan login, lalu Login dari sana dan tunjukkan pengguna kembali ke tab tujuan.
3. Tunjukkan banner Community Kitchen, 8 kategori, dan Latest Recipes di Home.
4. Buka Detail Resep, pindah tab Overview/Ingredients/Steps/Comments, centang bahan, like, dan bookmark.
5. Tekan View Chef, lalu Follow Chef dan lihat tombol berubah menjadi Following.
6. Buka Comments, tambahkan komentar, edit, lalu hapus komentar sendiri.
7. Gunakan Search dan Filter berdasarkan kategori, waktu, kesulitan, dan urutan.
8. Tekan tombol Create, isi informasi resep, tambah bahan dan langkah, terbitkan, dan tunjukkan Publish Success.
9. Buka Profile, edit resep yang baru dibuat.
10. Tunjukkan My Favorites dan hapus salah satu bookmark.
11. Buka Settings, ubah Appearance Light/Dark/System, tunjukkan Change Password, lalu Log Out dan tunjukkan aplikasi kembali ke Home sebagai Guest.

## Struktur project

```text
dapur-bersama-app/
├── src/
│   ├── app/
│   │   ├── (auth)/          # Onboarding, Login, Register
│   │   ├── (tabs)/          # Home, Search, Create, Favorites, Profile
│   │   ├── recipe/          # Detail resep
│   │   ├── comments/        # Komentar
│   │   ├── edit-recipe/     # Edit resep
│   │   ├── user/            # Profil chef lain
│   │   ├── index.tsx        # Redirect ke Home (guest-first)
│   │   ├── welcome.tsx      # Splash
│   │   ├── publish-success.tsx
│   │   ├── settings.tsx
│   │   ├── edit-profile.tsx
│   │   ├── change-password.tsx
│   │   └── about.tsx
│   ├── components/          # Komponen UI, form resep, tampilan profil
│   ├── data/                # Seed mode demo lokal
│   └── lib/                 # Store, Supabase client, tema, tipe, utilitas
├── supabase/
│   └── schema.sql
├── .env.example
├── app.json
└── package.json
```

## Catatan gambar dan rating

Saat Supabase aktif, foto yang dipilih pengguna diunggah ke bucket Storage dan URL publiknya disimpan ke database. Kolom `rating` di tabel `recipes` dipakai untuk menampilkan bintang rating; resep baru dari aplikasi mulai dari rating 0.

## Troubleshooting

### Aplikasi masih masuk mode demo

Pastikan nama file tepat `.env` (bukan `.env.example` atau `.env.txt`), kedua variabel terisi dengan prefix `EXPO_PUBLIC_`, lalu restart Metro dengan `npx expo start -c`. Cek indikator di Settings.

### Register berhasil tetapi belum masuk

Kemungkinan **Confirm email** masih aktif di Supabase. Konfirmasi email terlebih dahulu atau matikan Confirm email untuk demo, lalu Register ulang dengan email lain bila perlu.

### Data resep kosong setelah Supabase aktif

Schema hanya mengisi kategori. Buat akun, masuk, lalu terbitkan resep pertama dari aplikasi. Data demo lokal tidak otomatis dipindahkan ke Supabase.

### Kategori tidak muncul / error saat publish resep

Pastikan seluruh `supabase/schema.sql` berhasil dijalankan tanpa error, termasuk seed 8 kategori. Jalankan ulang file tersebut di SQL Editor bila perlu.

### Upload foto gagal

Pastikan seluruh `supabase/schema.sql` berhasil dijalankan, termasuk bucket dan policy Storage. Pengguna juga harus sudah Login.

### Error permission atau RLS

Jalankan ulang `supabase/schema.sql`. File tersebut memakai policy dan grant yang dibutuhkan aplikasi, termasuk tabel `profile_follows`, serta aman dijalankan ulang untuk memperbarui policy.