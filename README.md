# Dapur Bersama — Community Recipe Sharing App

Aplikasi mobile berbagi resep masakan rumahan untuk UAS Pemrograman Mobile. Project dibuat dengan **Expo SDK 58, React Native, TypeScript, Expo Router, dan Supabase**.

Desain mengikuti UI Figma **Dapur Bersama**: oranye `#F97316`, latar krem hangat, kartu putih membulat, bahasa UI Inggris, dan bottom navigation **Home – Search – Create (+) – Favorites – Profile**.

## Fitur

- **Alur tamu (guest-first)**: aplikasi langsung terbuka ke Home sebagai tamu, tanpa dipaksa login dulu. Tamu bisa melihat Home, Search, Detail Resep, Comments (baca), dan profil chef lain. Tab Favorites, Create, dan Profile menampilkan ajakan login; aksi akun (like, save, komentar, Follow Chef) juga mengarahkan ke Login, lalu setelah login pengguna dikembalikan ke halaman/tujuan sebelumnya. Splash tetap ada di route `/welcome` (Get Started → Onboarding; Skip di Onboarding masuk Home sebagai tamu), dan Log Out kembali ke Home sebagai tamu.
- Splash/Welcome, Onboarding (Skip/Next), Register, dan Login dengan validasi email/password.
- Session tersimpan.
- Home Feed: sapaan "Hi, Chef …!", search bar, banner oranye Community Kitchen, 8 kategori, dan Latest Recipes.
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

## Mode demo lokal

Project dapat langsung dijalankan tanpa Supabase. Jika file `.env` belum diisi, aplikasi memakai data contoh lokal (9 resep, 5 chef) yang tersimpan di perangkat.

Akun demo:

```text
Email   : nadia@dapurbersama.id
Password: demo123
```

Pada layar Login, akun demo sudah terisi otomatis. Data resep, komentar, like, bookmark, follow chef, profil, dan preferensi mode demo disimpan dengan AsyncStorage.

Mode demo berguna untuk presentasi cepat, tetapi untuk memenuhi integrasi backend UAS, hubungkan project ke Supabase **milik Zahwa sendiri** dengan langkah di bawah. Jangan memakai project Supabase aplikasi lain.

## Menjalankan project

Pastikan Node.js dan npm sudah terpasang. Dari folder project:

```bash
npm install
npx expo start
```

Setelah Metro berjalan:

- Scan QR code dengan **Expo Go** untuk menjalankan di HP.
- Tekan `a` untuk membuka Android Emulator.
- Tekan `i` untuk membuka iOS Simulator pada macOS.
- Tekan `w` untuk membuka versi web bila dependensi web tersedia.

Pemeriksaan kode:

```bash
npm run typecheck
npm run lint
```

## Menghubungkan Supabase milik Zahwa

### 1. Buat project Supabase baru

Masuk ke [Supabase Dashboard](https://supabase.com/dashboard) dengan akun Zahwa, klik **New project**, beri nama misalnya `dapur-bersama`, pilih region terdekat (misalnya Singapore), buat password database yang kuat, lalu simpan password itu di tempat aman. Tunggu sampai project berstatus **Healthy**.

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
- Row Level Security untuk semua tabel.
- Bucket Storage `avatars`, `recipe-images`, dan `recipe-step-images`.

Schema aman dijalankan ulang untuk memperbarui policy.

### 3. Atur Auth

Di **Authentication > Providers > Email**, aktifkan Email provider.

Untuk demo UAS agar setelah Register pengguna langsung masuk, matikan **Confirm email**. Jika Confirm email tetap aktif, pengguna harus membuka tautan konfirmasi dari email sebelum Login.

### 4. Isi environment variable

Salin `.env.example` menjadi `.env`:

```bash
cp .env.example .env
```

Di Windows PowerShell:

```powershell
Copy-Item .env.example .env
```

Isi dengan Project URL dan Publishable Key dari **Project Settings > API** (di dashboard baru bisa juga di **Connect** / **Settings > API Keys**):

```env
EXPO_PUBLIC_SUPABASE_URL=https://PROJECT_ID.supabase.co
EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY=sb_publishable_xxx
```

Gunakan **Publishable Key**, bukan Secret Key atau Service Role Key. Secret key tidak boleh masuk ke aplikasi, repo, atau file ZIP yang dibagikan.

Setelah `.env` diubah, hentikan Metro lalu jalankan ulang:

```bash
npx expo start -c
```

Jika kedua environment variable terisi, aplikasi otomatis beralih dari mode demo lokal ke Supabase Auth, Database, dan Storage. Indikatornya ada di layar Settings: "Connected to Supabase".

### 5. Buat akun pertama dan resep pertama

1. Buka aplikasi, lewati Splash/Onboarding, lalu **Register** dengan nama, email, dan password Zahwa.
2. Setelah masuk Home Feed, tekan tombol **+ Create** di tengah bottom navigation.
3. Isi foto, nama resep, deskripsi, kategori, waktu, porsi, dan kesulitan, lalu tekan **Next: Ingredients & Steps**.
4. Tambahkan bahan (nama, jumlah, satuan) dan langkah memasak, lalu tekan **Publish Recipe**.
5. Layar **Publish Success** muncul; tekan **View Recipe** untuk melihat resep yang baru diterbitkan dari database Supabase.

Data demo lokal tidak otomatis dipindahkan ke Supabase, jadi Home Feed akan kosong sampai resep pertama diterbitkan. Itu normal.

## Alur demo yang disarankan

1. Buka aplikasi: langsung masuk Home sebagai tamu ("Hi, Guest!" + tombol Log In). Tunjukkan bahwa resep bisa dijelajahi tanpa login.
2. Tekan tab Favorites/Create/Profile untuk menunjukkan ajakan login, lalu Login dari sana (mode demo: akun Nadia sudah terisi) dan tunjukkan pengguna kembali ke tab tujuan. Splash/Onboarding bisa ditunjukkan lewat route `/welcome` bila perlu.
3. Tunjukkan banner Community Kitchen, 8 kategori, dan Latest Recipes di Home.
4. Buka Detail Resep, pindah tab Overview/Ingredients/Steps/Comments, centang bahan, like, dan bookmark.
5. Tekan View Chef, lalu Follow Chef dan lihat tombol berubah menjadi Following.
6. Buka Comments, tambahkan komentar, edit, lalu hapus komentar sendiri.
7. Gunakan Search dan Filter berdasarkan kategori, waktu, kesulitan, dan urutan.
8. Tekan tombol Create, isi informasi resep, tambah bahan dan langkah, terbitkan, dan tunjukkan Publish Success.
9. Buka Profile, edit resep yang baru dibuat.
10. Tunjukkan My Favorites dan hapus salah satu bookmark.
11. Buka Settings, ubah Appearance Light/Dark/System, lalu tunjukkan Change Password dan Log Out.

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
│   ├── data/                # Seed mode demo
│   └── lib/                 # Store, Supabase client, tema, tipe, utilitas
├── supabase/
│   └── schema.sql
├── .env.example
├── app.json
└── package.json
```

## Catatan gambar dan rating

Mode demo memakai URL gambar contoh. Saat Supabase aktif, foto yang dipilih pengguna diunggah ke bucket Storage dan URL publiknya disimpan ke database. Kolom `rating` di tabel `recipes` dipakai untuk menampilkan bintang rating; resep baru dari aplikasi mulai dari rating 0 sampai diisi/diupdate dari data.

## Troubleshooting

### Aplikasi masih masuk mode demo

Pastikan nama file tepat `.env` (bukan `.env.example` atau `.env.txt`), kedua variabel terisi, lalu restart Metro dengan `npx expo start -c`. Cek indikator di Settings.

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

### Follow Chef gagal saat Supabase aktif

Pastikan tabel `profile_follows` sudah dibuat oleh schema terbaru. Di mode demo, follow tersimpan lokal di perangkat.
