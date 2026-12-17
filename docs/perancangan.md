# 📚 PERANCANGAN SIAKAD
## Sistem Informasi Akademik Sekolah

> Dokumen perancangan teknis menggunakan **Mermaid.js** untuk seluruh diagram.
> Mencakup: Arsitektur Role, Application Flow, ERD, Sitemap, Wireframe, dan Roadmap.

---

## Daftar Isi

1. [Arsitektur Role & Navigasi Menu](#1-arsitektur-role--navigasi-menu)
2. [Use Case Diagram](#2-use-case-diagram)
3. [Application Flow Diagrams](#3-application-flow-diagrams)
4. [Sequence Diagrams](#4-sequence-diagrams)
5. [State Diagrams](#5-state-diagrams)
6. [Entity Relationship Diagram (ERD)](#6-entity-relationship-diagram-erd)
7. [Class Diagram](#7-class-diagram)
8. [Sitemap](#8-sitemap)
9. [ASCII Wireframes](#9-ascii-wireframes)
10. [Tech Stack & Roadmap](#10-tech-stack--roadmap)

---

## 1. Arsitektur Role & Navigasi Menu

### 1.1 Hierarki Role Pengguna

```mermaid
graph TD
    SYSTEM["🏫 SIAKAD<br/>Sistem Informasi Akademik"]

    SYSTEM --> ADMIN["🔴 ADMIN / TU<br/>Kendali Penuh"]
    SYSTEM --> GURU["🟢 GURU<br/>KBM & Penilaian"]
    SYSTEM --> SISWA["🔵 SISWA<br/>Akses Akademik"]
    SYSTEM --> ORTU["🟡 ORANG TUA<br/>Monitoring Anak"]

    ADMIN --> A1["Data Master"]
    ADMIN --> A2["Manajemen Pengguna"]
    ADMIN --> A3["Rombongan Belajar"]
    ADMIN --> A4["Penjadwalan"]
    ADMIN --> A5["Presensi"]
    ADMIN --> A6["Penilaian & E-Rapor"]
    ADMIN --> A7["Keuangan SPP"]
    ADMIN --> A8["Pengumuman"]
    ADMIN --> A9["Pengaturan Sistem"]

    GURU --> G1["Jadwal Mengajar"]
    GURU --> G2["Input Presensi"]
    GURU --> G3["Input Nilai"]
    GURU --> G4["Wali Kelas"]

    SISWA --> S1["Jadwal Pelajaran"]
    SISWA --> S2["Rekap Presensi"]
    SISWA --> S3["Nilai & Grafik"]
    SISWA --> S4["E-Rapor"]
    SISWA --> S5["Keuangan SPP"]

    ORTU --> O1["Presensi Anak"]
    ORTU --> O2["Nilai Anak"]
    ORTU --> O3["Keuangan"]
    ORTU --> O4["E-Rapor Anak"]

    style SYSTEM fill:#0f172a,stroke:#6366f1,color:#e0e7ff,stroke-width:3px
    style ADMIN fill:#7f1d1d,stroke:#ef4444,color:#fef2f2
    style GURU fill:#14532d,stroke:#22c55e,color:#f0fdf4
    style SISWA fill:#1e3a5f,stroke:#3b82f6,color:#eff6ff
    style ORTU fill:#713f12,stroke:#eab308,color:#fefce8
```

### 1.2 Tabel Menu per Role

#### 🔴 Menu Admin / Tata Usaha

| No | Menu Utama         | Sub-Menu                                                        |
|----|--------------------|-----------------------------------------------------------------|
| 1  | Dashboard          | Statistik siswa, guru, keuangan, pengumuman terbaru             |
| 2  | Data Master        | Tahun Ajaran, Jurusan, Mata Pelajaran, Ruangan                  |
| 3  | Manajemen Pengguna | Data Siswa, Data Guru, Data Orang Tua, Reset Password           |
| 4  | Rombongan Belajar  | Daftar Kelas, Pemetaan Siswa ke Kelas, Wali Kelas              |
| 5  | Penjadwalan        | Generator Jadwal, Kalender Akademik, Hari Libur                 |
| 6  | Presensi           | Rekap Presensi per Kelas, Peringatan Absensi                    |
| 7  | Penilaian & Rapor  | Setting Bobot Nilai, Rekap Nilai, Generate E-Rapor (PDF)        |
| 8  | Keuangan (SPP)     | Generate Tagihan, Riwayat Pembayaran, Laporan Tunggakan         |
| 9  | Pengumuman         | Buat Pengumuman, Riwayat Pengumuman                             |
| 10 | Pengaturan         | Profil Sekolah, Manajemen Role, Backup Data                     |

#### 🟢 Menu Guru

| No | Menu Utama        | Sub-Menu                                                  |
|----|-------------------|-----------------------------------------------------------|
| 1  | Dashboard         | Jadwal mengajar hari ini, notifikasi, pengumuman          |
| 2  | Jadwal Mengajar   | Jadwal mingguan, kalender akademik                        |
| 3  | Presensi          | Input presensi harian, rekap presensi per mapel           |
| 4  | Penilaian         | Input nilai (spreadsheet), bobot komponen nilai           |
| 5  | Wali Kelas*       | Rekap nilai kelas wali, catatan wali, validasi rapor      |
| 6  | Profil            | Edit profil, ganti password                               |

> *Menu Wali Kelas hanya muncul jika guru ditugaskan sebagai wali kelas pada tahun ajaran aktif.

#### 🔵 Menu Siswa

| No | Menu Utama     | Sub-Menu                                           |
|----|----------------|----------------------------------------------------|
| 1  | Dashboard      | Pengumuman, rangkuman nilai, jadwal hari ini        |
| 2  | Jadwal         | Jadwal mingguan, kalender akademik                  |
| 3  | Presensi       | Rekap kehadiran pribadi, persentase kehadiran       |
| 4  | Nilai          | Nilai per mata pelajaran, grafik perkembangan       |
| 5  | E-Rapor        | Unduh rapor semester (PDF)                          |
| 6  | Keuangan       | Status tagihan SPP, riwayat pembayaran              |
| 7  | Profil         | Lihat profil, ganti password                        |

#### 🟡 Menu Orang Tua / Wali

| No | Menu Utama     | Sub-Menu                                           |
|----|----------------|----------------------------------------------------|
| 1  | Dashboard      | Ringkasan anak, pengumuman, peringatan              |
| 2  | Presensi Anak  | Rekap kehadiran anak                                |
| 3  | Nilai Anak     | Nilai per mata pelajaran, grafik                    |
| 4  | Keuangan       | Tagihan SPP, riwayat pembayaran, bayar online       |
| 5  | E-Rapor        | Unduh rapor anak                                    |
| 6  | Profil         | Edit profil, ganti password                         |

---

## 2. Use Case Diagram

### 2.1 Use Case Keseluruhan Sistem

```mermaid
graph LR
    subgraph Aktor
        AD["🔴 Admin/TU"]
        GR["🟢 Guru"]
        SS["🔵 Siswa"]
        OT["🟡 Orang Tua"]
    end

    subgraph UC_AUTH["Autentikasi"]
        UC01["Login"]
        UC02["Logout"]
        UC03["Ganti Password"]
    end

    subgraph UC_MASTER["Data Master"]
        UC10["Kelola Tahun Ajaran"]
        UC11["Kelola Jurusan"]
        UC12["Kelola Mata Pelajaran"]
        UC13["Kelola Ruangan"]
    end

    subgraph UC_USER["Manajemen Pengguna"]
        UC20["CRUD Data Siswa"]
        UC21["CRUD Data Guru"]
        UC22["CRUD Data Orang Tua"]
        UC23["Reset Password"]
    end

    subgraph UC_ROMBEL["Rombongan Belajar"]
        UC30["Kelola Kelas"]
        UC31["Pemetaan Siswa ke Kelas"]
        UC32["Assign Wali Kelas"]
    end

    subgraph UC_JADWAL["Penjadwalan"]
        UC40["Buat Jadwal KBM"]
        UC41["Validasi Bentrok"]
        UC42["Kelola Kalender Akademik"]
        UC43["Lihat Jadwal"]
    end

    subgraph UC_PRESENSI["Presensi"]
        UC50["Input Presensi Harian"]
        UC51["Lihat Rekap Presensi"]
        UC52["Peringatan Absensi"]
    end

    subgraph UC_NILAI["Penilaian"]
        UC60["Atur Bobot Komponen"]
        UC61["Input Nilai"]
        UC62["Kalkulasi Nilai Akhir"]
        UC63["Lihat Nilai"]
    end

    subgraph UC_RAPOR["E-Rapor"]
        UC70["Validasi Rekap Nilai"]
        UC71["Input Catatan Wali"]
        UC72["Generate PDF Rapor"]
        UC73["Unduh E-Rapor"]
    end

    subgraph UC_SPP["Keuangan SPP"]
        UC80["Generate Tagihan"]
        UC81["Konfirmasi Pembayaran"]
        UC82["Lihat Riwayat Bayar"]
        UC83["Laporan Tunggakan"]
    end

    subgraph UC_INFO["Informasi"]
        UC90["Buat Pengumuman"]
        UC91["Lihat Pengumuman"]
    end

    AD --> UC01 & UC02 & UC03
    AD --> UC10 & UC11 & UC12 & UC13
    AD --> UC20 & UC21 & UC22 & UC23
    AD --> UC30 & UC31 & UC32
    AD --> UC40 & UC41 & UC42
    AD --> UC51 & UC52
    AD --> UC60 & UC72
    AD --> UC80 & UC81 & UC83
    AD --> UC90

    GR --> UC01 & UC02 & UC03
    GR --> UC43
    GR --> UC50 & UC51
    GR --> UC60 & UC61 & UC62
    GR --> UC70 & UC71
    GR --> UC91

    SS --> UC01 & UC02 & UC03
    SS --> UC43
    SS --> UC51
    SS --> UC63
    SS --> UC73
    SS --> UC82
    SS --> UC91

    OT --> UC01 & UC02 & UC03
    OT --> UC51
    OT --> UC63
    OT --> UC73
    OT --> UC82
    OT --> UC91

    style AD fill:#7f1d1d,stroke:#ef4444,color:#fef2f2
    style GR fill:#14532d,stroke:#22c55e,color:#f0fdf4
    style SS fill:#1e3a5f,stroke:#3b82f6,color:#eff6ff
    style OT fill:#713f12,stroke:#eab308,color:#fefce8
```

---

## 3. Application Flow Diagrams

### 3.1 Alur Autentikasi & Routing RBAC

```mermaid
flowchart TD
    A["🌐 Halaman Login"] --> B{"Input NISN/NIP<br/>+ Password"}
    B --> C{"Validasi<br/>Kredensial"}
    C -->|"❌ Gagal"| D["Tampilkan Error<br/>'Login Gagal'"]
    D --> A
    C -->|"✅ Berhasil"| E["Generate JWT Token<br/>Simpan di Cookie"]
    E --> F{"Cek Role<br/>Pengguna"}
    F -->|Admin| G["🔴 Dashboard Admin"]
    F -->|Guru| H["🟢 Dashboard Guru"]
    F -->|Siswa| I["🔵 Dashboard Siswa"]
    F -->|Orang Tua| J["🟡 Dashboard Orang Tua"]

    G --> G1["Sidebar: Data Master, Pengguna,<br/>Rombel, Jadwal, Presensi,<br/>Nilai, Keuangan, Pengumuman"]
    H --> H1["Sidebar: Jadwal Mengajar,<br/>Presensi, Penilaian,<br/>Wali Kelas"]
    I --> I1["Sidebar: Jadwal, Presensi,<br/>Nilai, E-Rapor, Keuangan"]
    J --> J1["Sidebar: Presensi Anak,<br/>Nilai Anak, Keuangan, E-Rapor"]

    style A fill:#1e293b,stroke:#6366f1,color:#e0e7ff
    style E fill:#1e3a5f,stroke:#38bdf8,color:#e0f2fe
    style G fill:#7f1d1d,stroke:#ef4444,color:#fef2f2
    style H fill:#14532d,stroke:#22c55e,color:#f0fdf4
    style I fill:#1e3a5f,stroke:#3b82f6,color:#eff6ff
    style J fill:#713f12,stroke:#eab308,color:#fefce8
```

### 3.2 Alur Fase Inisialisasi Semester (Admin)

```mermaid
flowchart TD
    START["🏫 Awal Semester Baru"] --> TA["1. Buat / Aktifkan<br/>Tahun Ajaran & Semester"]
    TA --> MASTER["2. Input Data Master<br/>Jurusan, Mapel, Ruangan"]
    MASTER --> USER["3. Input Data Pengguna<br/>Guru & Siswa Baru"]
    USER --> ROMBEL["4. Pemetaan Rombel<br/>Distribusi Siswa ke Kelas"]
    ROMBEL --> WALI["5. Assign Wali Kelas<br/>per Rombongan Belajar"]
    WALI --> JADWAL["6. Susun Jadwal Pelajaran<br/>Mapel + Guru + Kelas + Jam"]
    JADWAL --> VALID{"7. Validasi<br/>Bentrok?"}
    VALID -->|"❌ Bentrok<br/>Guru/Ruangan sama"| JADWAL
    VALID -->|"✅ Tidak Bentrok"| TAGIHAN["8. Generate Tagihan SPP<br/>Awal Semester"]
    TAGIHAN --> PENGUMUMAN["9. Publikasi Pengumuman<br/>Semester Baru"]
    PENGUMUMAN --> DONE["✅ Sistem Siap<br/>Operasional"]

    style START fill:#1e293b,stroke:#6366f1,color:#e0e7ff
    style VALID fill:#92400e,stroke:#f59e0b,color:#fef3c7
    style DONE fill:#14532d,stroke:#22c55e,color:#f0fdf4
```

### 3.3 Alur Operasional Harian Guru

```mermaid
flowchart TD
    GL["🟢 Guru Login"] --> DJ["Lihat Jadwal<br/>Mengajar Hari Ini"]
    DJ --> PK["Pilih Kelas<br/>yang Sedang Diajar"]

    PK --> PRE["📋 Input Presensi Siswa"]
    PRE --> STATUS{"Tandai Status<br/>per Siswa"}
    STATUS --> H["✅ Hadir"]
    STATUS --> S["🤒 Sakit"]
    STATUS --> I["📝 Izin"]
    STATUS --> AL["❌ Alpa"]

    H & S & I & AL --> SIMPAN["💾 Simpan Presensi"]
    SIMPAN --> CEK{"Sistem Cek:<br/>Siswa Alpa >3x<br/>Berturut-turut?"}
    CEK -->|Ya| FLAG["🚩 Flag Peringatan<br/>Dini Otomatis"]
    CEK -->|Tidak| NEXT["Lanjut KBM"]
    FLAG --> NEXT

    NEXT --> NILAI{"Perlu Input<br/>Nilai?"}
    NILAI -->|Ya| SPREADSHEET["📊 Buka Spreadsheet<br/>Input Nilai Harian/Tugas/Kuis"]
    NILAI -->|Tidak| SELESAI["✅ Selesai"]
    SPREADSHEET --> SAVE_NILAI["💾 Simpan Nilai"]
    SAVE_NILAI --> SELESAI

    style GL fill:#14532d,stroke:#22c55e,color:#f0fdf4
    style FLAG fill:#7f1d1d,stroke:#ef4444,color:#fef2f2
    style SELESAI fill:#14532d,stroke:#22c55e,color:#f0fdf4
```

### 3.4 Alur Akhir Semester & Generate E-Rapor

```mermaid
flowchart TD
    AS["📅 Akhir Semester"] --> INPUT_UTS["Guru Input<br/>Nilai UTS"]
    INPUT_UTS --> INPUT_UAS["Guru Input<br/>Nilai UAS"]
    INPUT_UAS --> KALKULASI["⚙️ Sistem Kalkulasi Otomatis<br/>Nilai Akhir = Σ (Bobot × Komponen)"]

    KALKULASI --> PREDIKAT["Sistem Konversi ke Predikat<br/>A / B / C / D + Deskripsi"]
    PREDIKAT --> WALI["Wali Kelas<br/>Validasi Rekap Nilai"]
    WALI --> VALID{"Semua Nilai<br/>Lengkap & Valid?"}
    VALID -->|"❌ Belum Lengkap"| NOTIF_GURU["Notif ke Guru<br/>Lengkapi Nilai"]
    NOTIF_GURU --> WALI
    VALID -->|"✅ Lengkap"| CATATAN["Wali Tambahkan<br/>Catatan & Deskripsi"]

    CATATAN --> RAPOR["📄 Generate E-Rapor PDF<br/>Format Kurikulum Merdeka"]
    RAPOR --> REVIEW{"Admin/Wali<br/>Review Rapor"}
    REVIEW -->|"❌ Revisi"| CATATAN
    REVIEW -->|"✅ Approve"| PUBLISH["📢 Publikasi ke Portal<br/>Siswa & Orang Tua"]
    PUBLISH --> DOWNLOAD["📥 Siswa/Ortu<br/>Unduh E-Rapor PDF"]

    style AS fill:#1e293b,stroke:#6366f1,color:#e0e7ff
    style KALKULASI fill:#1e3a5f,stroke:#38bdf8,color:#e0f2fe
    style RAPOR fill:#713f12,stroke:#eab308,color:#fefce8
    style DOWNLOAD fill:#14532d,stroke:#22c55e,color:#f0fdf4
```

### 3.5 Alur Keuangan & Pembayaran SPP

```mermaid
flowchart TD
    AWAL["📅 Awal Bulan"] --> GEN["Admin: Generate<br/>Tagihan SPP Otomatis<br/>untuk Semua Siswa Aktif"]
    GEN --> NOTIF["📲 Notifikasi ke<br/>Siswa & Orang Tua"]

    NOTIF --> BAYAR{"Metode<br/>Pembayaran"}
    BAYAR -->|"💵 Manual / Tunai"| TU["Bayar ke TU di Sekolah"]
    TU --> KONFIRM["Admin Input<br/>Konfirmasi Pembayaran"]
    BAYAR -->|"🏧 Transfer Bank"| TRANSFER["Ortu Transfer Manual"]
    TRANSFER --> UPLOAD["Upload Bukti Transfer"]
    UPLOAD --> KONFIRM
    BAYAR -->|"📱 Payment Gateway"| PG["Midtrans / Xendit<br/>VA / e-Wallet / QRIS"]
    PG --> CALLBACK["Callback Otomatis<br/>dari Payment Gateway"]

    KONFIRM --> LUNAS["✅ Status: LUNAS"]
    CALLBACK --> LUNAS
    LUNAS --> INVOICE["📄 Generate Invoice<br/>Bukti Pembayaran PDF"]

    GEN --> JATUH_TEMPO{"Melewati<br/>Jatuh Tempo?"}
    JATUH_TEMPO -->|"Ya > 30 hari"| TUNGGAK["🔴 Status: TUNGGAKAN"]
    TUNGGAK --> ALERT["⚠️ Alert ke Dashboard<br/>Admin & Orang Tua"]
    JATUH_TEMPO -->|Tidak| WAIT["⏳ Menunggu Pembayaran"]

    style AWAL fill:#1e293b,stroke:#6366f1,color:#e0e7ff
    style LUNAS fill:#14532d,stroke:#22c55e,color:#f0fdf4
    style TUNGGAK fill:#7f1d1d,stroke:#ef4444,color:#fef2f2
    style INVOICE fill:#713f12,stroke:#eab308,color:#fefce8
```

### 3.6 Alur Validasi Penjadwalan (Anti-Bentrok)

```mermaid
flowchart TD
    START["Admin: Tambah<br/>Jadwal Baru"] --> INPUT["Input Data Jadwal:<br/>Mapel, Guru, Kelas,<br/>Ruangan, Hari, Jam"]

    INPUT --> CEK_GURU{"Cek: Apakah<br/>GURU sudah mengajar<br/>di jam & hari<br/>yang sama?"}
    CEK_GURU -->|"❌ Bentrok Guru"| ERR1["⚠️ Error:<br/>'Guru sudah dijadwalkan<br/>di Kelas X pada jam ini'"]
    ERR1 --> INPUT

    CEK_GURU -->|"✅ OK"| CEK_KELAS{"Cek: Apakah<br/>KELAS sudah ada jadwal<br/>di jam & hari<br/>yang sama?"}
    CEK_KELAS -->|"❌ Bentrok Kelas"| ERR2["⚠️ Error:<br/>'Kelas sudah memiliki<br/>jadwal pada jam ini'"]
    ERR2 --> INPUT

    CEK_KELAS -->|"✅ OK"| CEK_RUANG{"Cek: Apakah<br/>RUANGAN sudah terpakai<br/>di jam & hari<br/>yang sama?"}
    CEK_RUANG -->|"❌ Bentrok Ruangan"| ERR3["⚠️ Error:<br/>'Ruangan sudah digunakan<br/>oleh kelas lain'"]
    ERR3 --> INPUT

    CEK_RUANG -->|"✅ OK"| SIMPAN["💾 Simpan Jadwal<br/>ke Database"]
    SIMPAN --> SUCCESS["✅ Jadwal Berhasil<br/>Ditambahkan"]

    style START fill:#1e293b,stroke:#6366f1,color:#e0e7ff
    style ERR1 fill:#7f1d1d,stroke:#ef4444,color:#fef2f2
    style ERR2 fill:#7f1d1d,stroke:#ef4444,color:#fef2f2
    style ERR3 fill:#7f1d1d,stroke:#ef4444,color:#fef2f2
    style SUCCESS fill:#14532d,stroke:#22c55e,color:#f0fdf4
```

---

## 4. Sequence Diagrams

### 4.1 Proses Login & Autentikasi

```mermaid
sequenceDiagram
    actor User as 👤 Pengguna
    participant FE as 🌐 Frontend
    participant API as ⚙️ Backend API
    participant DB as 🗄️ Database
    participant JWT as 🔐 JWT Service

    User->>FE: Buka halaman Login
    FE->>User: Tampilkan form login

    User->>FE: Submit (NISN/NIP + Password)
    FE->>API: POST /api/auth/login

    API->>DB: SELECT * FROM users WHERE username = ?
    DB-->>API: User data (hashed password)

    alt Password Benar
        API->>JWT: Generate token (user_id, role)
        JWT-->>API: JWT Token
        API-->>FE: 200 OK {token, user, role}
        FE->>FE: Simpan token di cookie/localStorage
        FE->>User: Redirect ke Dashboard sesuai role
    else Password Salah
        API-->>FE: 401 Unauthorized
        FE->>User: Tampilkan "Login Gagal"
    end
```

### 4.2 Proses Input Presensi oleh Guru

```mermaid
sequenceDiagram
    actor Guru as 👩‍🏫 Guru
    participant FE as 🌐 Frontend
    participant API as ⚙️ Backend API
    participant DB as 🗄️ Database

    Guru->>FE: Buka halaman Presensi
    FE->>API: GET /api/jadwal/hari-ini?guru_id=X
    API->>DB: SELECT jadwal WHERE guru_id = X AND hari = today
    DB-->>API: Daftar jadwal hari ini
    API-->>FE: JSON jadwal mengajar

    Guru->>FE: Pilih kelas "XII RPL 1"
    FE->>API: GET /api/kelas/5/siswa
    API->>DB: SELECT siswa FROM kelas_siswa WHERE kelas_id = 5
    DB-->>API: Daftar 36 siswa
    API-->>FE: JSON daftar siswa

    FE->>Guru: Tampilkan daftar siswa + radio button H/S/I/A

    Guru->>FE: Centang status per siswa
    Guru->>FE: Klik "Simpan Presensi"
    FE->>API: POST /api/presensi/bulk {jadwal_id, data: [{siswa_id, status},...]}

    API->>DB: INSERT INTO presensi (36 rows)
    API->>DB: SELECT COUNT alpa berturut-turut per siswa
    DB-->>API: Siswa dengan alpa > 3x

    alt Ada siswa alpa > 3x
        API->>DB: INSERT peringatan_dini
        API-->>FE: 200 OK {saved: true, warnings: ["Galih P. alpa 4x"]}
        FE->>Guru: Tampilkan 🚩 peringatan
    else Tidak ada peringatan
        API-->>FE: 200 OK {saved: true, warnings: []}
        FE->>Guru: Tampilkan ✅ "Presensi tersimpan"
    end
```

### 4.3 Proses Input Nilai Spreadsheet

```mermaid
sequenceDiagram
    actor Guru as 👩‍🏫 Guru
    participant FE as 🌐 Frontend
    participant API as ⚙️ Backend API
    participant DB as 🗄️ Database

    Guru->>FE: Buka halaman Input Nilai
    Guru->>FE: Pilih Mapel "Matematika" & Kelas "XII RPL 1"

    FE->>API: GET /api/nilai?mapel_id=3&kelas_id=5
    API->>DB: SELECT komponen_nilai WHERE mapel_id = 3
    API->>DB: SELECT siswa, nilai FROM kelas_siswa JOIN nilai
    DB-->>API: Data komponen + nilai existing
    API-->>FE: JSON {komponen: [...], siswa: [...], nilai: [...]}

    FE->>Guru: Render tabel spreadsheet<br/>(kolom: Tugas1, Tugas2, Kuis, UTS, UAS)

    Guru->>FE: Edit sel-sel nilai (Tab/Enter navigasi)
    Note over FE: Auto-save per baris atau bulk save

    Guru->>FE: Klik "Simpan Semua"
    FE->>API: PUT /api/nilai/bulk {data: [{siswa_id, komponen_id, skor},...]}

    API->>DB: UPSERT INTO nilai (INSERT or UPDATE)
    API->>API: Hitung nilai akhir = Σ(bobot × rata-rata komponen)
    API->>DB: UPDATE nilai_akhir per siswa
    DB-->>API: Success
    API-->>FE: 200 OK {saved: true, preview: [{siswa, nilai_akhir, predikat}]}

    FE->>Guru: Tampilkan pratinjau nilai akhir + predikat
```

### 4.4 Proses Generate E-Rapor PDF

```mermaid
sequenceDiagram
    actor WaliKelas as 👨‍🏫 Wali Kelas
    participant FE as 🌐 Frontend
    participant API as ⚙️ Backend API
    participant DB as 🗄️ Database
    participant PDF as 📄 PDF Generator

    WaliKelas->>FE: Buka halaman E-Rapor
    FE->>API: GET /api/rapor/kelas/5?ta_id=1
    API->>DB: SELECT rekap nilai + presensi + catatan
    DB-->>API: Data lengkap per siswa
    API-->>FE: JSON rekap rapor

    FE->>WaliKelas: Tampilkan tabel rekap<br/>(Nama, Nilai Akhir, Predikat, Status)

    WaliKelas->>FE: Isi catatan wali per siswa
    FE->>API: PUT /api/rapor/catatan {siswa_id, catatan}
    API->>DB: UPDATE rapor SET catatan_wali = ?

    WaliKelas->>FE: Klik "Generate Semua PDF"
    FE->>API: POST /api/rapor/generate {kelas_id: 5}

    loop Untuk setiap siswa (36x)
        API->>DB: SELECT data lengkap rapor siswa
        DB-->>API: Data rapor individual
        API->>PDF: Render template rapor + data
        PDF-->>API: File PDF per siswa
        API->>DB: UPDATE rapor SET file_pdf = path
    end

    API-->>FE: 200 OK {generated: 36, files: [...]}
    FE->>WaliKelas: Tampilkan ✅ "36 rapor berhasil di-generate"

    WaliKelas->>FE: Klik "Publikasikan"
    FE->>API: PUT /api/rapor/publish {kelas_id: 5}
    API->>DB: UPDATE rapor SET is_published = true
    API-->>FE: 200 OK

    Note over FE,API: Siswa & Orang Tua kini bisa unduh E-Rapor
```

---

## 5. State Diagrams

### 5.1 State Tagihan SPP

```mermaid
stateDiagram-v2
    [*] --> Dibuat: Admin generate tagihan

    Dibuat --> BelumBayar: Notifikasi dikirim
    BelumBayar --> Dibayar: Siswa/Ortu bayar
    BelumBayar --> Tunggakan: Melewati jatuh tempo

    Dibayar --> MenungguKonfirmasi: Pembayaran manual
    Dibayar --> Lunas: Pembayaran via Payment Gateway\n(otomatis konfirmasi)

    MenungguKonfirmasi --> Lunas: Admin konfirmasi
    MenungguKonfirmasi --> Ditolak: Bukti tidak valid

    Ditolak --> BelumBayar: Kembali ke status awal

    Tunggakan --> Dibayar: Siswa/Ortu bayar (terlambat)

    Lunas --> [*]

    state BelumBayar {
        [*] --> Aktif
        Aktif --> Mendekati: H-7 jatuh tempo
        Mendekati --> Aktif: Masih dalam batas
    }
```

### 5.2 State Rapor Semester

```mermaid
stateDiagram-v2
    [*] --> Draft: Semester dimulai

    Draft --> InputNilai: Guru mulai input
    InputNilai --> NilaiLengkap: Semua komponen terisi
    InputNilai --> InputNilai: Masih ada yang kosong

    NilaiLengkap --> Kalkulasi: Sistem hitung otomatis
    Kalkulasi --> MenungguValidasi: Nilai akhir + predikat

    MenungguValidasi --> DalamRevisi: Wali kelas minta revisi
    DalamRevisi --> InputNilai: Guru revisi nilai

    MenungguValidasi --> Divalidasi: Wali kelas setujui
    Divalidasi --> CatatanWali: Wali input catatan

    CatatanWali --> PDFGenerated: Generate PDF
    PDFGenerated --> Dipublikasi: Admin/Wali publish

    Dipublikasi --> [*]: Siswa & Ortu bisa unduh
```

### 5.3 State Presensi Siswa (Per Hari)

```mermaid
stateDiagram-v2
    [*] --> BelumDiisi: Jadwal KBM dimulai

    BelumDiisi --> Hadir: Guru centang Hadir
    BelumDiisi --> Sakit: Guru centang Sakit
    BelumDiisi --> Izin: Guru centang Izin
    BelumDiisi --> Alpa: Guru centang Alpa

    Hadir --> [*]
    Sakit --> [*]
    Izin --> [*]
    Alpa --> CekBerturut: Sistem cek otomatis

    CekBerturut --> PeringatanDini: Alpa > 3x berturut-turut
    CekBerturut --> [*]: Alpa <= 3x

    PeringatanDini --> NotifWaliKelas: Kirim notif
    PeringatanDini --> NotifOrangTua: Kirim notif
    NotifWaliKelas --> [*]
    NotifOrangTua --> [*]
```

---

## 6. Entity Relationship Diagram (ERD)

### 6.1 ERD Lengkap — 18 Entitas

```mermaid
erDiagram
    USERS {
        int id PK
        string username "NISN / NIP"
        string password_hash
        enum role "admin | guru | siswa | ortu"
        boolean is_active
        datetime last_login
        datetime created_at
        datetime updated_at
    }

    TAHUN_AJARAN {
        int id PK
        string nama "2024/2025"
        enum semester "Ganjil | Genap"
        date tanggal_mulai
        date tanggal_selesai
        boolean is_active
    }

    JURUSAN {
        int id PK
        string kode "RPL | TKJ | AKT"
        string nama "Rekayasa Perangkat Lunak"
        boolean is_active
    }

    GURU {
        int id PK
        int user_id FK
        string nip "Nomor Induk Pegawai"
        string nama_lengkap
        enum jenis_kelamin "L | P"
        string tempat_lahir
        date tanggal_lahir
        string no_telepon
        text alamat
        string foto_url
    }

    SISWA {
        int id PK
        int user_id FK
        int jurusan_id FK
        string nisn "Nomor Induk Siswa Nasional"
        string nama_lengkap
        enum jenis_kelamin "L | P"
        string tempat_lahir
        date tanggal_lahir
        text alamat
        string no_telepon_ortu
        string foto_url
        enum status "Aktif | Lulus | Keluar | Pindah"
    }

    ORANG_TUA {
        int id PK
        int user_id FK
        int siswa_id FK
        string nama_lengkap
        string no_telepon
        string email
        enum hubungan "Ayah | Ibu | Wali"
    }

    MATA_PELAJARAN {
        int id PK
        string kode "MAT-001"
        string nama "Matematika"
        int jurusan_id FK "null jika mapel umum"
        enum kelompok "Umum | Kejuruan | Muatan Lokal"
    }

    RUANGAN {
        int id PK
        string kode "R-101"
        string nama "Ruang Teori 1"
        enum tipe "Teori | Lab | Workshop | Lapangan"
        int kapasitas
    }

    KELAS {
        int id PK
        int tahun_ajaran_id FK
        int jurusan_id FK
        int wali_kelas_id FK "guru_id"
        int ruangan_id FK
        string nama "XII RPL 1"
        int tingkat "10 | 11 | 12"
        int kapasitas_max
    }

    KELAS_SISWA {
        int id PK
        int kelas_id FK
        int siswa_id FK
        int no_absen
    }

    JADWAL {
        int id PK
        int tahun_ajaran_id FK
        int kelas_id FK
        int mata_pelajaran_id FK
        int guru_id FK
        int ruangan_id FK
        enum hari "Senin | Selasa | Rabu | Kamis | Jumat | Sabtu"
        time jam_mulai
        time jam_selesai
        int sesi "1 | 2 | 3 | ..."
    }

    PRESENSI {
        int id PK
        int jadwal_id FK
        int siswa_id FK
        date tanggal
        enum status "Hadir | Sakit | Izin | Alpa"
        text keterangan
        datetime created_at
    }

    KOMPONEN_NILAI {
        int id PK
        int mata_pelajaran_id FK
        int tahun_ajaran_id FK
        string nama "Tugas | Kuis | UTS | UAS"
        float bobot_persen "30.0"
        int urutan
    }

    NILAI {
        int id PK
        int komponen_nilai_id FK
        int siswa_id FK
        int kelas_id FK
        int mata_pelajaran_id FK
        float skor "0-100"
        text catatan
        datetime created_at
        datetime updated_at
    }

    RAPOR {
        int id PK
        int siswa_id FK
        int kelas_id FK
        int tahun_ajaran_id FK
        int mata_pelajaran_id FK
        float nilai_akhir
        string predikat "A | B | C | D"
        text deskripsi_predikat "Sangat Baik dalam..."
        text catatan_wali
        string file_pdf_url
        boolean is_published
        datetime published_at
    }

    TAGIHAN_SPP {
        int id PK
        int siswa_id FK
        int tahun_ajaran_id FK
        string periode "September 2024"
        float nominal "500000"
        enum status "Belum Bayar | Lunas | Tunggakan"
        date jatuh_tempo
        datetime created_at
    }

    PEMBAYARAN {
        int id PK
        int tagihan_id FK
        float jumlah_bayar
        date tanggal_bayar
        enum metode "Tunai | Transfer | VA | e-Wallet | QRIS"
        string bukti_bayar_url
        string no_referensi
        int verified_by FK "admin user_id"
        datetime verified_at
    }

    PENGUMUMAN {
        int id PK
        int author_id FK "user_id"
        string judul
        text isi
        enum target "Semua | Guru | Siswa | Orang Tua"
        boolean is_pinned
        datetime published_at
        datetime created_at
    }

    KALENDER_AKADEMIK {
        int id PK
        int tahun_ajaran_id FK
        string nama_kegiatan
        date tanggal_mulai
        date tanggal_selesai
        enum tipe "Libur | Ujian | Kegiatan | Upacara"
        text keterangan
    }

    USERS ||--o| GURU : "profil guru"
    USERS ||--o| SISWA : "profil siswa"
    USERS ||--o| ORANG_TUA : "profil ortu"

    JURUSAN ||--o{ SISWA : "memiliki"
    JURUSAN ||--o{ MATA_PELAJARAN : "memiliki"
    JURUSAN ||--o{ KELAS : "memiliki"

    TAHUN_AJARAN ||--o{ KELAS : "pada"
    TAHUN_AJARAN ||--o{ JADWAL : "pada"
    TAHUN_AJARAN ||--o{ KOMPONEN_NILAI : "untuk"
    TAHUN_AJARAN ||--o{ TAGIHAN_SPP : "untuk"
    TAHUN_AJARAN ||--o{ KALENDER_AKADEMIK : "untuk"
    TAHUN_AJARAN ||--o{ RAPOR : "pada"

    GURU ||--o{ KELAS : "wali kelas"
    GURU ||--o{ JADWAL : "mengajar"

    RUANGAN ||--o{ KELAS : "homebase"
    RUANGAN ||--o{ JADWAL : "digunakan"

    KELAS ||--o{ KELAS_SISWA : "berisi"
    SISWA ||--o{ KELAS_SISWA : "terdaftar"

    KELAS ||--o{ JADWAL : "dijadwalkan"
    MATA_PELAJARAN ||--o{ JADWAL : "dijadwalkan"
    MATA_PELAJARAN ||--o{ KOMPONEN_NILAI : "memiliki"

    JADWAL ||--o{ PRESENSI : "dicatat"
    SISWA ||--o{ PRESENSI : "dipresensi"

    KOMPONEN_NILAI ||--o{ NILAI : "dinilai"
    SISWA ||--o{ NILAI : "memiliki"
    KELAS ||--o{ NILAI : "dalam"
    MATA_PELAJARAN ||--o{ NILAI : "untuk"

    SISWA ||--o{ RAPOR : "mendapat"
    KELAS ||--o{ RAPOR : "untuk"
    MATA_PELAJARAN ||--o{ RAPOR : "per mapel"

    SISWA ||--o{ TAGIHAN_SPP : "ditagih"
    ORANG_TUA }o--|| SISWA : "memantau"

    TAGIHAN_SPP ||--o{ PEMBAYARAN : "dibayar"
    USERS ||--o{ PENGUMUMAN : "membuat"
```

---

## 7. Class Diagram

### 7.1 Arsitektur MVC Backend

```mermaid
classDiagram
    class AuthController {
        +login(request) Response
        +logout(request) Response
        +changePassword(request) Response
        -generateJWT(user) string
        -validateCredentials(username, password) User
    }

    class UserController {
        +index(filters) Response
        +show(id) Response
        +store(request) Response
        +update(id, request) Response
        +destroy(id) Response
        +importExcel(file) Response
        +exportExcel(filters) File
        +resetPassword(id) Response
    }

    class JadwalController {
        +index(filters) Response
        +store(request) Response
        +update(id, request) Response
        +destroy(id) Response
        +getByGuru(guru_id) Response
        +getByKelas(kelas_id) Response
        +cekBentrok(data) Response
    }

    class PresensiController {
        +index(filters) Response
        +storeBulk(request) Response
        +getRekapKelas(kelas_id) Response
        +getRekapSiswa(siswa_id) Response
        +getPeringatan() Response
    }

    class NilaiController {
        +index(filters) Response
        +storeBulk(request) Response
        +getByKelasMapel(kelas_id, mapel_id) Response
        +hitungNilaiAkhir(kelas_id, mapel_id) Response
        +getKomponenNilai(mapel_id) Response
        +updateKomponenNilai(request) Response
    }

    class RaporController {
        +index(filters) Response
        +generatePDF(siswa_id) File
        +generateBulkPDF(kelas_id) Response
        +addCatatanWali(request) Response
        +publish(kelas_id) Response
    }

    class KeuanganController {
        +generateTagihan(request) Response
        +getTagihan(filters) Response
        +konfirmasiPembayaran(request) Response
        +getRiwayatBayar(siswa_id) Response
        +getLaporanTunggakan() Response
    }

    class RBACMiddleware {
        +handle(request, roles) Response
        -checkPermission(user, roles) boolean
        -extractToken(request) string
        -validateToken(token) User
    }

    class User {
        +id int
        +username string
        +password_hash string
        +role string
        +is_active boolean
        +hasRole(role) boolean
    }

    class Jadwal {
        +id int
        +kelas_id int
        +guru_id int
        +ruangan_id int
        +hari string
        +jam_mulai time
        +jam_selesai time
        +isBentrok(jadwalBaru) boolean
    }

    class Presensi {
        +id int
        +jadwal_id int
        +siswa_id int
        +status string
        +hitungPersentase(siswa_id) float
        +cekAlpaBerturut(siswa_id) int
    }

    class Nilai {
        +id int
        +komponen_nilai_id int
        +siswa_id int
        +skor float
        +hitungNilaiAkhir(siswa_id, mapel_id) float
        +konversiPredikat(nilai) string
    }

    AuthController --> User
    AuthController --> RBACMiddleware
    UserController --> User
    JadwalController --> Jadwal
    PresensiController --> Presensi
    NilaiController --> Nilai
    RaporController --> Nilai
    KeuanganController --> User

    RBACMiddleware --> UserController
    RBACMiddleware --> JadwalController
    RBACMiddleware --> PresensiController
    RBACMiddleware --> NilaiController
    RBACMiddleware --> RaporController
    RBACMiddleware --> KeuanganController
```

---

## 8. Sitemap

### 8.1 Peta Halaman Lengkap

```mermaid
graph TD
    ROOT["🌐 SIAKAD<br/>siakad.sekolah.sch.id"]
    ROOT --> LOGIN["🔐 /login"]
    ROOT --> ADMIN["🔴 /admin"]
    ROOT --> GURU_P["🟢 /guru"]
    ROOT --> SISWA_P["🔵 /siswa"]
    ROOT --> ORTU_P["🟡 /orangtua"]

    ADMIN --> A1["/admin/dashboard"]
    ADMIN --> A2["/admin/data-master"]
    A2 --> A2a["/admin/data-master/tahun-ajaran"]
    A2 --> A2b["/admin/data-master/jurusan"]
    A2 --> A2c["/admin/data-master/mata-pelajaran"]
    A2 --> A2d["/admin/data-master/ruangan"]
    ADMIN --> A3["/admin/pengguna"]
    A3 --> A3a["/admin/pengguna/siswa"]
    A3 --> A3b["/admin/pengguna/guru"]
    A3 --> A3c["/admin/pengguna/orang-tua"]
    ADMIN --> A4["/admin/rombel"]
    A4 --> A4a["/admin/rombel/kelas"]
    A4 --> A4b["/admin/rombel/pemetaan"]
    A4 --> A4c["/admin/rombel/wali-kelas"]
    ADMIN --> A5["/admin/jadwal"]
    A5 --> A5a["/admin/jadwal/generator"]
    A5 --> A5b["/admin/jadwal/kalender"]
    ADMIN --> A6["/admin/presensi"]
    A6 --> A6a["/admin/presensi/rekap"]
    A6 --> A6b["/admin/presensi/peringatan"]
    ADMIN --> A7["/admin/penilaian"]
    A7 --> A7a["/admin/penilaian/bobot"]
    A7 --> A7b["/admin/penilaian/rekap"]
    A7 --> A7c["/admin/penilaian/e-rapor"]
    ADMIN --> A8["/admin/keuangan"]
    A8 --> A8a["/admin/keuangan/tagihan"]
    A8 --> A8b["/admin/keuangan/pembayaran"]
    A8 --> A8c["/admin/keuangan/tunggakan"]
    ADMIN --> A9["/admin/pengumuman"]
    ADMIN --> A10["/admin/pengaturan"]

    GURU_P --> G1["/guru/dashboard"]
    GURU_P --> G2["/guru/jadwal"]
    GURU_P --> G3["/guru/presensi"]
    G3 --> G3a["/guru/presensi/input"]
    G3 --> G3b["/guru/presensi/rekap"]
    GURU_P --> G4["/guru/penilaian"]
    G4 --> G4a["/guru/penilaian/input"]
    G4 --> G4b["/guru/penilaian/bobot"]
    GURU_P --> G5["/guru/wali-kelas"]
    G5 --> G5a["/guru/wali-kelas/rekap"]
    G5 --> G5b["/guru/wali-kelas/catatan"]
    G5 --> G5c["/guru/wali-kelas/rapor"]
    GURU_P --> G6["/guru/profil"]

    SISWA_P --> S1["/siswa/dashboard"]
    SISWA_P --> S2["/siswa/jadwal"]
    SISWA_P --> S3["/siswa/presensi"]
    SISWA_P --> S4["/siswa/nilai"]
    SISWA_P --> S5["/siswa/e-rapor"]
    SISWA_P --> S6["/siswa/keuangan"]
    SISWA_P --> S7["/siswa/profil"]

    ORTU_P --> O1["/orangtua/dashboard"]
    ORTU_P --> O2["/orangtua/presensi"]
    ORTU_P --> O3["/orangtua/nilai"]
    ORTU_P --> O4["/orangtua/keuangan"]
    ORTU_P --> O5["/orangtua/e-rapor"]
    ORTU_P --> O6["/orangtua/profil"]

    style ROOT fill:#0f172a,stroke:#6366f1,color:#e0e7ff,stroke-width:3px
    style LOGIN fill:#1e293b,stroke:#94a3b8,color:#e2e8f0
    style ADMIN fill:#7f1d1d,stroke:#ef4444,color:#fef2f2
    style GURU_P fill:#14532d,stroke:#22c55e,color:#f0fdf4
    style SISWA_P fill:#1e3a5f,stroke:#3b82f6,color:#eff6ff
    style ORTU_P fill:#713f12,stroke:#eab308,color:#fefce8
```

### 8.2 API Endpoint Map

```mermaid
graph LR
    API["⚙️ /api/v1"]

    API --> AUTH["/auth"]
    AUTH --> AUTH1["POST /login"]
    AUTH --> AUTH2["POST /logout"]
    AUTH --> AUTH3["PUT /change-password"]

    API --> USERS_API["/users"]
    USERS_API --> U1["GET / — list"]
    USERS_API --> U2["POST / — create"]
    USERS_API --> U3["GET /:id — detail"]
    USERS_API --> U4["PUT /:id — update"]
    USERS_API --> U5["DELETE /:id — delete"]
    USERS_API --> U6["POST /import — bulk import"]

    API --> JADWAL_API["/jadwal"]
    JADWAL_API --> J1["GET / — list"]
    JADWAL_API --> J2["POST / — create"]
    JADWAL_API --> J3["POST /cek-bentrok"]
    JADWAL_API --> J4["GET /guru/:id"]
    JADWAL_API --> J5["GET /kelas/:id"]

    API --> PRESENSI_API["/presensi"]
    PRESENSI_API --> P1["POST /bulk — input batch"]
    PRESENSI_API --> P2["GET /rekap/kelas/:id"]
    PRESENSI_API --> P3["GET /rekap/siswa/:id"]
    PRESENSI_API --> P4["GET /peringatan"]

    API --> NILAI_API["/nilai"]
    NILAI_API --> N1["GET /:kelas/:mapel"]
    NILAI_API --> N2["PUT /bulk — input batch"]
    NILAI_API --> N3["GET /komponen/:mapel"]
    NILAI_API --> N4["PUT /komponen — update bobot"]
    NILAI_API --> N5["POST /hitung-akhir"]

    API --> RAPOR_API["/rapor"]
    RAPOR_API --> R1["GET /kelas/:id"]
    RAPOR_API --> R2["POST /generate/:siswa"]
    RAPOR_API --> R3["POST /generate-bulk/:kelas"]
    RAPOR_API --> R4["PUT /catatan"]
    RAPOR_API --> R5["PUT /publish/:kelas"]

    API --> SPP_API["/keuangan"]
    SPP_API --> K1["POST /generate-tagihan"]
    SPP_API --> K2["GET /tagihan"]
    SPP_API --> K3["POST /bayar"]
    SPP_API --> K4["GET /riwayat/:siswa"]
    SPP_API --> K5["GET /tunggakan"]
```

---

## 9. ASCII Wireframes

### 9.1 Halaman Login

```
┌─────────────────────────────────────────────────────────────────┐
│                         SIAKAD                                  │
│              Sistem Informasi Akademik Sekolah                  │
│                  SMK Negeri 1 Contoh                             │
│                                                                 │
│           ┌─────────────────────────────────┐                   │
│           │         🎓 LOGIN                │                   │
│           │                                 │                   │
│           │  NISN / NIP                     │                   │
│           │  ┌───────────────────────────┐  │                   │
│           │  │                           │  │                   │
│           │  └───────────────────────────┘  │                   │
│           │                                 │                   │
│           │  Password                       │                   │
│           │  ┌───────────────────────────┐  │                   │
│           │  │ ●●●●●●●●          👁     │  │                   │
│           │  └───────────────────────────┘  │                   │
│           │                                 │                   │
│           │  ☐ Ingat Saya                   │                   │
│           │                                 │                   │
│           │  ┌───────────────────────────┐  │                   │
│           │  │      🔐 MASUK            │  │                   │
│           │  └───────────────────────────┘  │                   │
│           │                                 │                   │
│           │  Lupa Password? Hubungi Admin   │                   │
│           └─────────────────────────────────┘                   │
│                                                                 │
│                  © 2024 SIAKAD v1.0                              │
└─────────────────────────────────────────────────────────────────┘
```

### 9.2 Layout Utama (Shared Shell — Semua Role)

```
┌──────────────────────────────────────────────────────────────────────────┐
│ 🎓 SIAKAD                                    🔔 3  👤 Admin ▾  [Logout]│
├──────────────┬───────────────────────────────────────────────────────────┤
│              │                                                          │
│   SIDEBAR    │               MAIN CONTENT AREA                          │
│              │                                                          │
│ ┌──────────┐ │  ┌──────────────────────────────────────────────────┐    │
│ │Dashboard │ │  │  Breadcrumb: Dashboard > [Current Page]          │    │
│ ├──────────┤ │  └──────────────────────────────────────────────────┘    │
│ │Data      │ │                                                          │
│ │Master   ▸│ │  ┌──────────────────────────────────────────────────┐    │
│ ├──────────┤ │  │                                                  │    │
│ │Pengguna ▸│ │  │         [ Page Content Goes Here ]               │    │
│ ├──────────┤ │  │                                                  │    │
│ │Rombel    │ │  │                                                  │    │
│ ├──────────┤ │  │                                                  │    │
│ │Jadwal   ▸│ │  │                                                  │    │
│ ├──────────┤ │  │                                                  │    │
│ │Presensi  │ │  └──────────────────────────────────────────────────┘    │
│ ├──────────┤ │                                                          │
│ │Penilaian │ │                                                          │
│ ├──────────┤ │                                                          │
│ │Keuangan ▸│ │                                                          │
│ ├──────────┤ │                                                          │
│ │Pengumuman│ │                                                          │
│ ├──────────┤ │  ┌──────────────────────────────────────────────────┐    │
│ │Pengaturan│ │  │ Footer: © 2024 SIAKAD v1.0 | SMK Negeri 1       │    │
│ └──────────┘ │  └──────────────────────────────────────────────────┘    │
└──────────────┴───────────────────────────────────────────────────────────┘
```

### 9.3 Dashboard Admin

```
┌──────────────────────────────────────────────────────────────────────────┐
│  📊 Dashboard Admin           Tahun Ajaran: [2024/2025 - Ganjil ▾]     │
├──────────────────────────────────────────────────────────────────────────┤
│                                                                          │
│  ┌──────────────┐ ┌──────────────┐ ┌──────────────┐ ┌──────────────┐   │
│  │ 👨‍🎓 SISWA    │ │ 👩‍🏫 GURU     │ │ 📚 KELAS    │ │ 💰 KEUANGAN │   │
│  │              │ │              │ │              │ │              │   │
│  │    1.247     │ │      58      │ │      36      │ │ Rp 45.6 Jt  │   │
│  │  +23 baru    │ │   +2 baru    │ │  Aktif semua │ │  Lunas 87%   │   │
│  └──────────────┘ └──────────────┘ └──────────────┘ └──────────────┘   │
│                                                                          │
│  ┌────────────────────────────────────┐ ┌────────────────────────────┐   │
│  │ 📈 Grafik Kehadiran Bulanan       │ │ 📢 Pengumuman Terbaru     │   │
│  │                                    │ │                            │   │
│  │  100%│  ██                         │ │ • Libur Maulid Nabi        │   │
│  │   90%│  ██ ██                      │ │   12 Sep 2024              │   │
│  │   80%│  ██ ██ ██ ██ ██             │ │                            │   │
│  │   70%│  ██ ██ ██ ██ ██ ██          │ │ • Jadwal UTS Semester 1    │   │
│  │      └──Jul Ags Sep Okt Nov Des    │ │   15 Okt 2024              │   │
│  │                                    │ │                            │   │
│  └────────────────────────────────────┘ │ • Registrasi Siswa Baru    │   │
│                                          │   1 Jul 2024               │   │
│  ┌────────────────────────────────────┐ │                            │   │
│  │ 🚩 Peringatan Sistem              │ │ [Lihat Semua →]            │   │
│  │                                    │ └────────────────────────────┘   │
│  │ ⚠ 12 siswa absen >3x berturut    │                                  │
│  │ ⚠ 34 tagihan SPP belum lunas     │                                  │
│  │ ⚠ 3 guru belum input nilai       │                                  │
│  └────────────────────────────────────┘                                  │
└──────────────────────────────────────────────────────────────────────────┘
```

### 9.4 Dashboard Guru

```
┌──────────────────────────────────────────────────────────────────────────┐
│  🟢 Dashboard Guru                  Selamat Datang, Ibu Sri Wahyuni    │
├──────────────────────────────────────────────────────────────────────────┤
│                                                                          │
│  ┌──────────────────────────────────────────────────────────────────┐   │
│  │ 📅 Jadwal Mengajar Hari Ini — Senin, 18 Sep 2024               │   │
│  ├──────┬──────────────┬──────────────┬──────────┬─────────────────┤   │
│  │ Jam  │ Mata Pelajaran│ Kelas        │ Ruangan  │ Aksi            │   │
│  ├──────┼──────────────┼──────────────┼──────────┼─────────────────┤   │
│  │07:00 │ Matematika   │ XII RPL 1    │ R-201    │[Presensi][Nilai]│   │
│  │08:30 │ Matematika   │ XII RPL 2    │ R-202    │[Presensi][Nilai]│   │
│  │10:00 │ Matematika   │ XI RPL 1     │ R-103    │[Presensi][Nilai]│   │
│  │13:00 │ Matematika   │ X RPL 1      │ R-101    │[Presensi][Nilai]│   │
│  └──────┴──────────────┴──────────────┴──────────┴─────────────────┘   │
│                                                                          │
│  ┌──────────────────────────────┐ ┌────────────────────────────────┐    │
│  │ 📊 Ringkasan Minggu Ini     │ │ 🔔 Notifikasi                 │    │
│  │                              │ │                                │    │
│  │  Kelas diajar  : 12         │ │ • Batas input nilai UTS:       │    │
│  │  Presensi diisi: 10/12      │ │   20 Okt 2024                  │    │
│  │  Nilai diinput : 8/12       │ │                                │    │
│  │                              │ │ • 3 siswa XII RPL 1 alpa       │    │
│  │  [📋 Lihat Detail]          │ │   >3x berturut-turut           │    │
│  └──────────────────────────────┘ └────────────────────────────────┘    │
│                                                                          │
│  ┌──────────────────────────────────────────────────────────────────┐   │
│  │ 👨‍👩‍👧‍👦 Wali Kelas: XII RPL 1 (36 siswa)                           │   │
│  │  Rata-rata kehadiran : 92.4%     Rata-rata nilai : 78.5         │   │
│  │  Siswa perlu perhatian: 5        [Buka Halaman Wali Kelas →]    │   │
│  └──────────────────────────────────────────────────────────────────┘   │
└──────────────────────────────────────────────────────────────────────────┘
```

### 9.5 Dashboard Siswa

```
┌──────────────────────────────────────────────────────────────────────────┐
│  🔵 Dashboard Siswa               Halo, Ahmad Fauzi (XII RPL 1)        │
├──────────────────────────────────────────────────────────────────────────┤
│                                                                          │
│  ┌──────────────┐ ┌──────────────┐ ┌──────────────┐ ┌──────────────┐   │
│  │ 📊 RATA-RATA │ │ 📅 KEHADIRAN │ │ 💰 SPP       │ │ 📄 RAPOR    │   │
│  │   NILAI      │ │              │ │              │ │              │   │
│  │    82.5      │ │   94.2%      │ │  LUNAS ✅    │ │ Semester 1   │   │
│  │  ↑ +3.2      │ │  2x Izin     │ │  Sep 2024    │ │ [Unduh PDF]  │   │
│  └──────────────┘ └──────────────┘ └──────────────┘ └──────────────┘   │
│                                                                          │
│  ┌──────────────────────────────────────────────────────────────────┐   │
│  │ 📅 Jadwal Hari Ini — Senin, 18 Sep 2024                        │   │
│  ├──────┬───────────────────┬──────────────┬───────────────────────┤   │
│  │ Jam  │ Mata Pelajaran    │ Guru         │ Ruangan               │   │
│  ├──────┼───────────────────┼──────────────┼───────────────────────┤   │
│  │07:00 │ Matematika        │ Ibu Sri W.   │ R-201                 │   │
│  │08:30 │ B. Indonesia      │ Bpk Hadi     │ R-201                 │   │
│  │10:00 │ Pemrograman Web   │ Bpk Andi     │ Lab Komputer 1        │   │
│  │13:00 │ Basis Data        │ Ibu Rina     │ Lab Komputer 2        │   │
│  └──────┴───────────────────┴──────────────┴───────────────────────┘   │
│                                                                          │
│  ┌──────────────────────────────────┐ ┌──────────────────────────────┐  │
│  │ 📈 Grafik Nilai 5 Mapel Teratas │ │ 📢 Pengumuman               │  │
│  │                                  │ │                              │  │
│  │  Pemr.Web  ████████████░░ 88     │ │ • Jadwal UTS telah terbit   │  │
│  │  Basis Data████████████░░ 85     │ │ • Libur Maulid Nabi 12 Sep  │  │
│  │  Matematika████████████░░ 82     │ │ • Pengumpulan tugas akhir   │  │
│  │  B.Inggris ███████████░░░ 78     │ │   max 30 Nov 2024           │  │
│  │  PKN       ██████████░░░░ 75     │ │                              │  │
│  └──────────────────────────────────┘ └──────────────────────────────┘  │
└──────────────────────────────────────────────────────────────────────────┘
```

### 9.6 Manajemen Data Siswa (Admin)

```
┌──────────────────────────────────────────────────────────────────────────┐
│  👨‍🎓 Manajemen Data Siswa           Dashboard > Pengguna > Data Siswa   │
├──────────────────────────────────────────────────────────────────────────┤
│                                                                          │
│  ┌──────────────────────────────────────────────────────────────────┐   │
│  │ 🔍 Cari: [________________]  Kelas: [▾]  Jurusan: [▾]  Status:[▾│   │
│  └──────────────────────────────────────────────────────────────────┘   │
│                                                                          │
│  [+ Tambah Siswa]  [📥 Import Excel]  [📤 Export Excel]                 │
│                                                                          │
│  ┌────┬──────────┬──────────────────┬───────┬──────────┬──────┬──────┐  │
│  │ No │ NISN     │ Nama Lengkap     │ JK    │ Kelas    │Status│ Aksi │  │
│  ├────┼──────────┼──────────────────┼───────┼──────────┼──────┼──────┤  │
│  │ 1  │00123456  │ Ahmad Fauzi      │ L     │XII RPL 1 │Aktif │✏🗑👁│  │
│  │ 2  │00123457  │ Bella Safitri    │ P     │XII RPL 1 │Aktif │✏🗑👁│  │
│  │ 3  │00123458  │ Candra Wijaya    │ L     │XII RPL 2 │Aktif │✏🗑👁│  │
│  │ 4  │00123459  │ Dina Pertiwi     │ P     │XI AKT 1  │Aktif │✏🗑👁│  │
│  │ 5  │00123460  │ Eko Prasetyo     │ L     │X TKJ 1   │Aktif │✏🗑👁│  │
│  │... │...       │...               │...    │...       │...   │...   │  │
│  └────┴──────────┴──────────────────┴───────┴──────────┴──────┴──────┘  │
│                                                                          │
│  Menampilkan 1-10 dari 1.247 siswa     [← 1  2  3 ... 125 →]           │
│                                                                          │
│  ┌─────────────────────────────────────────────────────────────────┐    │
│  │  MODAL: Form Tambah/Edit Siswa                                  │    │
│  │ ┌─────────────────────────────────────────────────────────────┐ │    │
│  │ │ NISN        : [______________]    Nama  : [______________] │ │    │
│  │ │ JK          : (●) L  (○) P        TTL   : [dd/mm/yyyy ▾]  │ │    │
│  │ │ Jurusan     : [RPL          ▾]   Alamat: [______________] │ │    │
│  │ │ No. Telp Ortu: [______________]   Foto  : [Upload 📷]     │ │    │
│  │ │                                                             │ │    │
│  │ │           [Batal]    [💾 Simpan]                            │ │    │
│  │ └─────────────────────────────────────────────────────────────┘ │    │
│  └─────────────────────────────────────────────────────────────────┘    │
└──────────────────────────────────────────────────────────────────────────┘
```

### 9.7 Penjadwalan KBM (Admin)

```
┌──────────────────────────────────────────────────────────────────────────┐
│  📅 Penjadwalan KBM               Dashboard > Jadwal > Generator       │
├──────────────────────────────────────────────────────────────────────────┤
│                                                                          │
│  Filter: Kelas [XII RPL 1 ▾]   TA: [2024/2025-Ganjil ▾]               │
│                                                                          │
│  ┌─────────┬──────────┬──────────┬──────────┬──────────┬──────────┐    │
│  │   JAM   │  SENIN   │  SELASA  │  RABU    │  KAMIS   │  JUMAT   │    │
│  ├─────────┼──────────┼──────────┼──────────┼──────────┼──────────┤    │
│  │ 07:00 - │Matematika│ B. Indo  │Pem. Web  │ PKN      │ PAI      │    │
│  │ 08:30   │Ibu Sri W.│Bpk Hadi │Bpk Andi  │Ibu Dewi  │Bpk Udin │    │
│  │         │ R-201    │ R-201    │ Lab 1    │ R-201    │ R-201    │    │
│  ├─────────┼──────────┼──────────┼──────────┼──────────┼──────────┤    │
│  │ 08:30 - │B.Inggris │Basis Data│PJOK      │Pem. Web  │Matematika│    │
│  │ 10:00   │Ibu Ani   │Ibu Rina │Bpk Joko  │Bpk Andi  │Ibu Sri W.│    │
│  │         │ R-201    │ Lab 2   │ Lapangan │ Lab 1    │ R-201    │    │
│  ├─────────┼──────────┼──────────┼──────────┼──────────┼──────────┤    │
│  │ 10:00 - │  ☕ ISTIRAHAT                                        │    │
│  │ 10:15   │                                                      │    │
│  ├─────────┼──────────┼──────────┼──────────┼──────────┼──────────┤    │
│  │ 10:15 - │Fisika    │Seni Bdy. │Kewiraus. │B. Indo  │  ---     │    │
│  │ 11:45   │Bpk Rudi  │Ibu Sari │Bpk Doni  │Bpk Hadi │          │    │
│  └─────────┴──────────┴──────────┴──────────┴──────────┴──────────┘    │
│                                                                          │
│  [+ Tambah Jadwal Baru]   [🔄 Cek Bentrok]   [📤 Export]               │
│                                                                          │
│  ┌──────────────────────────────────────────────────────────────────┐   │
│  │  ⚠ PERINGATAN BENTROK:                                          │   │
│  │  • Bpk Andi: Selasa 08:30 sudah di X RPL 1 (Lab 1)             │   │
│  │    → Tidak bisa dijadwalkan di XII RPL 1 pada waktu yang sama    │   │
│  └──────────────────────────────────────────────────────────────────┘   │
└──────────────────────────────────────────────────────────────────────────┘
```

### 9.8 Input Presensi (Guru)

```
┌──────────────────────────────────────────────────────────────────────────┐
│  📋 Input Presensi                Dashboard > Presensi > Input          │
├──────────────────────────────────────────────────────────────────────────┤
│                                                                          │
│  Mapel: Matematika     Kelas: XII RPL 1     Tanggal: 18 Sep 2024       │
│  Jam  : 07:00 - 08:30  Ruang: R-201         Guru   : Ibu Sri Wahyuni  │
│                                                                          │
│  ┌────┬──────────┬──────────────────┬────────────────────────┬────────┐ │
│  │ No │ NISN     │ Nama Siswa       │ Status                 │ Ket.   │ │
│  ├────┼──────────┼──────────────────┼────────────────────────┼────────┤ │
│  │ 1  │00123456  │ Ahmad Fauzi      │ (●)H (○)S (○)I (○)A   │ [    ] │ │
│  │ 2  │00123457  │ Bella Safitri    │ (●)H (○)S (○)I (○)A   │ [    ] │ │
│  │ 3  │00123458  │ Candra Wijaya    │ (○)H (○)S (○)I (●)A   │ [    ] │ │
│  │ 4  │00123459  │ Dina Pertiwi     │ (○)H (●)S (○)I (○)A   │ [surat]│ │
│  │ 5  │00123460  │ Eko Prasetyo     │ (●)H (○)S (○)I (○)A   │ [    ] │ │
│  │ 6  │00123461  │ Fitri Handayani  │ (●)H (○)S (○)I (○)A   │ [    ] │ │
│  │ 7  │00123462  │ Galih Pratama    │ (○)H (○)S (○)I (●)A   │ [    ] │ │
│  │    │          │                  │  🚩 ALPA 4x berturut! │        │ │
│  │... │...       │...               │...                     │...     │ │
│  └────┴──────────┴──────────────────┴────────────────────────┴────────┘ │
│                                                                          │
│  Ringkasan: Hadir 32 | Sakit 1 | Izin 0 | Alpa 2 | Total 35           │
│                                                                          │
│  [Tandai Semua Hadir]                    [💾 Simpan Presensi]          │
└──────────────────────────────────────────────────────────────────────────┘
```

### 9.9 Input Nilai — Spreadsheet View (Guru)

```
┌──────────────────────────────────────────────────────────────────────────┐
│  📊 Input Nilai                   Dashboard > Penilaian > Input Nilai   │
├──────────────────────────────────────────────────────────────────────────┤
│                                                                          │
│  Mapel: Matematika    Kelas: XII RPL 1    TA: 2024/2025 Ganjil         │
│  Bobot: Tugas (30%) | Kuis (10%) | UTS (30%) | UAS (30%)   [⚙ Bobot]  │
│                                                                          │
│  ┌────┬──────────────────┬──────┬──────┬──────┬──────┬───────┬────────┐ │
│  │ No │ Nama Siswa       │Tugas │Tugas │Tugas │ Kuis │  UTS  │  UAS   │ │
│  │    │                  │  1   │  2   │  3   │  1   │       │        │ │
│  ├────┼──────────────────┼──────┼──────┼──────┼──────┼───────┼────────┤ │
│  │ 1  │ Ahmad Fauzi      │  85  │  90  │  78  │  80  │  82   │  --    │ │
│  │ 2  │ Bella Safitri    │  92  │  88  │  85  │  90  │  88   │  --    │ │
│  │ 3  │ Candra Wijaya    │  70  │  65  │  72  │  60  │  68   │  --    │ │
│  │ 4  │ Dina Pertiwi     │  88  │  82  │  90  │  85  │  80   │  --    │ │
│  │ 5  │ Eko Prasetyo     │  75  │  78  │  80  │  70  │  75   │  --    │ │
│  │... │...               │...   │...   │...   │...   │...    │...     │ │
│  └────┴──────────────────┴──────┴──────┴──────┴──────┴───────┴────────┘ │
│                                                                          │
│  ⌨ Gunakan Tab/Enter untuk berpindah antar sel. Klik sel untuk edit.    │
│  [+ Tambah Kolom Tugas]   [📥 Import dari Excel]   [💾 Simpan Semua]   │
│                                                                          │
│  ┌─────────────────────────────────────────────────────────────────┐    │
│  │  Pratinjau Nilai Akhir (Otomatis):                               │    │
│  │  Ahmad Fauzi  : (85+90+78)/3*30% + 80*10% + 82*30% = 81.6 (B) │    │
│  │  Bella Safitri: (92+88+85)/3*30% + 90*10% + 88*30% = 87.7 (A) │    │
│  └─────────────────────────────────────────────────────────────────┘    │
└──────────────────────────────────────────────────────────────────────────┘
```

### 9.10 Rekap Presensi (Admin / Wali Kelas)

```
┌──────────────────────────────────────────────────────────────────────────┐
│  📋 Rekap Presensi                Dashboard > Presensi > Rekapitulasi   │
├──────────────────────────────────────────────────────────────────────────┤
│                                                                          │
│  Kelas: [XII RPL 1 ▾]   Bulan: [September 2024 ▾]   [🔍 Filter]       │
│                                                                          │
│  ┌────┬──────────────────┬──────┬──────┬──────┬──────┬────────┬───────┐ │
│  │ No │ Nama Siswa       │  H   │  S   │  I   │  A   │ Total  │   %   │ │
│  ├────┼──────────────────┼──────┼──────┼──────┼──────┼────────┼───────┤ │
│  │ 1  │ Ahmad Fauzi      │  20  │  1   │  1   │  0   │ 22     │ 90.9% │ │
│  │ 2  │ Bella Safitri    │  22  │  0   │  0   │  0   │ 22     │100.0% │ │
│  │ 3  │ Candra Wijaya    │  18  │  0   │  0   │  4   │ 22     │ 81.8% │ │
│  │    │                  │      │      │      │  🚩  │        │ ⚠<85% │ │
│  │ 4  │ Dina Pertiwi     │  21  │  1   │  0   │  0   │ 22     │ 95.5% │ │
│  │ 5  │ Eko Prasetyo     │  20  │  0   │  2   │  0   │ 22     │ 90.9% │ │
│  │... │...               │...   │...   │...   │...   │...     │...    │ │
│  └────┴──────────────────┴──────┴──────┴──────┴──────┴────────┴───────┘ │
│                                                                          │
│  Ringkasan Kelas: Rata-rata Kehadiran 93.2%                             │
│  Siswa di bawah 85%: 3 orang (perlu perhatian khusus)                   │
│                                                                          │
│  [📤 Export Excel]    [🖨 Cetak PDF]                                    │
└──────────────────────────────────────────────────────────────────────────┘
```

### 9.11 Keuangan SPP (Admin)

```
┌──────────────────────────────────────────────────────────────────────────┐
│  💰 Manajemen Keuangan SPP        Dashboard > Keuangan > Tagihan       │
├──────────────────────────────────────────────────────────────────────────┤
│                                                                          │
│  ┌──────────────┐ ┌──────────────┐ ┌──────────────┐ ┌──────────────┐   │
│  │ 💵 TOTAL     │ │ ✅ LUNAS     │ │ ⏳ BELUM     │ │ 🔴 TUNGGAKAN│   │
│  │  TAGIHAN     │ │              │ │   BAYAR      │ │              │   │
│  │ Rp 624.7 Jt  │ │ Rp 543.5 Jt  │ │ Rp 56.2 Jt   │ │ Rp 25.0 Jt   │   │
│  │  1.247 siswa │ │  1.087 siswa │ │  112 siswa   │ │  48 siswa    │   │
│  └──────────────┘ └──────────────┘ └──────────────┘ └──────────────┘   │
│                                                                          │
│  [+ Generate Tagihan Bulan Baru]   Bulan: [September 2024 ▾]           │
│                                                                          │
│  ┌────┬──────────┬──────────────────┬──────────┬──────────┬──────┬────┐ │
│  │ No │ NISN     │ Nama             │ Kelas    │ Nominal  │Status│Aksi│ │
│  ├────┼──────────┼──────────────────┼──────────┼──────────┼──────┼────┤ │
│  │ 1  │00123456  │ Ahmad Fauzi      │XII RPL 1 │ Rp 500rb │ ✅   │ 👁 │ │
│  │ 2  │00123457  │ Bella Safitri    │XII RPL 1 │ Rp 500rb │ ✅   │ 👁 │ │
│  │ 3  │00123458  │ Candra Wijaya    │XII RPL 2 │ Rp 500rb │ ⏳   │ 👁 │ │
│  │ 4  │00123459  │ Dina Pertiwi     │XI AKT 1  │ Rp 500rb │ 🔴   │ 👁 │ │
│  └────┴──────────┴──────────────────┴──────────┴──────────┴──────┴────┘ │
│                                                                          │
│  ┌──────────────────────────────────────────────────────────────────┐   │
│  │  MODAL: Konfirmasi Pembayaran                                    │   │
│  │  Siswa     : Ahmad Fauzi (XII RPL 1)                            │   │
│  │  Tagihan   : SPP September 2024 — Rp 500.000                   │   │
│  │  Metode    : (●) Tunai  (○) Transfer  (○) VA                   │   │
│  │  Tgl Bayar : [18/09/2024]    No. Ref: [______________]         │   │
│  │  Bukti     : [📎 Upload File]                                   │   │
│  │           [Batal]    [✅ Konfirmasi Lunas]                      │   │
│  └──────────────────────────────────────────────────────────────────┘   │
└──────────────────────────────────────────────────────────────────────────┘
```

### 9.12 E-Rapor Preview & Generate

```
┌──────────────────────────────────────────────────────────────────────────┐
│  📄 Generate E-Rapor              Dashboard > Penilaian > E-Rapor       │
├──────────────────────────────────────────────────────────────────────────┤
│                                                                          │
│  Kelas: [XII RPL 1 ▾]   TA: [2024/2025-Ganjil ▾]   [🔍 Filter]        │
│                                                                          │
│  ┌────┬──────────────────┬────────┬──────────┬──────────┬──────────┐    │
│  │ No │ Nama Siswa       │ N.Akhir│ Predikat │ Status   │ Aksi     │    │
│  ├────┼──────────────────┼────────┼──────────┼──────────┼──────────┤    │
│  │ 1  │ Ahmad Fauzi      │ 81.6   │ B (Baik) │✅ Final  │[📄][👁]  │    │
│  │ 2  │ Bella Safitri    │ 87.7   │A (S.Baik)│✅ Final  │[📄][👁]  │    │
│  │ 3  │ Candra Wijaya    │ 67.2   │ C (Cukup)│⚠ Review │[📄][👁]  │    │
│  └────┴──────────────────┴────────┴──────────┴──────────┴──────────┘    │
│                                                                          │
│  [Generate Semua PDF]   [📤 Publikasikan ke Portal Siswa]               │
│                                                                          │
│  ╔══════════════════════════════════════════════════════════════════╗    │
│  ║                   PREVIEW E-RAPOR (PDF)                         ║    │
│  ║  ┌──────────────────────────────────────────────────────────┐   ║    │
│  ║  │          RAPOR HASIL BELAJAR SISWA                       │   ║    │
│  ║  │          SMK NEGERI 1 CONTOH                              │   ║    │
│  ║  │          Tahun Ajaran 2024/2025 — Semester Ganjil         │   ║    │
│  ║  │──────────────────────────────────────────────────────────│   ║    │
│  ║  │  Nama  : Ahmad Fauzi          NISN  : 00123456          │   ║    │
│  ║  │  Kelas : XII RPL 1            Jurusan: RPL              │   ║    │
│  ║  │──────────────────────────────────────────────────────────│   ║    │
│  ║  │  No │ Mata Pelajaran     │ N.Akhir │ Predikat│ Deskripsi│   ║    │
│  ║  │  1  │ Matematika         │  81.6   │  B      │ Baik ... │   ║    │
│  ║  │  2  │ B. Indonesia       │  78.4   │  B      │ Baik ... │   ║    │
│  ║  │  3  │ Pemrograman Web    │  88.2   │  A      │ S.Baik.. │   ║    │
│  ║  │──────────────────────────────────────────────────────────│   ║    │
│  ║  │  Kehadiran: H=180 S=3 I=2 A=1 (97.5%)                  │   ║    │
│  ║  │  Catatan Wali: Ahmad menunjukkan kemajuan baik...        │   ║    │
│  ║  │                                                          │   ║    │
│  ║  │  Wali Kelas,          Kepala Sekolah,                    │   ║    │
│  ║  │  Ibu Sri Wahyuni      Drs. Budi Santoso, M.Pd          │   ║    │
│  ║  └──────────────────────────────────────────────────────────┘   ║    │
│  ╚══════════════════════════════════════════════════════════════════╝    │
└──────────────────────────────────────────────────────────────────────────┘
```

### 9.13 Pengumuman (Admin)

```
┌──────────────────────────────────────────────────────────────────────────┐
│  📢 Pusat Pengumuman              Dashboard > Pengumuman                │
├──────────────────────────────────────────────────────────────────────────┤
│                                                                          │
│  [+ Buat Pengumuman Baru]                                               │
│                                                                          │
│  ┌──────────────────────────────────────────────────────────────────┐   │
│  │  📌 Jadwal Ujian Tengah Semester (UTS)              14 Sep 2024 │   │
│  │  Target: Semua                                      📌 Disematkan│   │
│  │  UTS akan dilaksanakan pada 15-20 Oktober 2024...               │   │
│  │  [✏ Edit] [🗑 Hapus] [📌 Lepas Pin]                            │   │
│  └──────────────────────────────────────────────────────────────────┘   │
│  ┌──────────────────────────────────────────────────────────────────┐   │
│  │  📝 Libur Nasional Maulid Nabi                      12 Sep 2024 │   │
│  │  Target: Semua                                                   │   │
│  │  Diberitahukan bahwa tanggal 12 September 2024 libur nasional...│   │
│  │  [✏ Edit] [🗑 Hapus] [📌 Sematkan]                             │   │
│  └──────────────────────────────────────────────────────────────────┘   │
│                                                                          │
│  ┌──────────────────────────────────────────────────────────────────┐   │
│  │  MODAL: Buat Pengumuman                                          │   │
│  │  Judul  : [_________________________________________]           │   │
│  │  Target : (●) Semua (○) Guru (○) Siswa (○) Orang Tua           │   │
│  │  Isi    : ┌─────────────────────────────────────────┐           │   │
│  │           │  [B] [I] [U] [Link] [List]              │           │   │
│  │           │  Ketik isi pengumuman di sini...        │           │   │
│  │           └─────────────────────────────────────────┘           │   │
│  │  ☐ Sematkan di atas        ☐ Kirim notifikasi WhatsApp         │   │
│  │           [Batal]    [📢 Publikasikan]                          │   │
│  └──────────────────────────────────────────────────────────────────┘   │
└──────────────────────────────────────────────────────────────────────────┘
```

### 9.14 Pemetaan Rombel (Admin)

```
┌──────────────────────────────────────────────────────────────────────────┐
│  🏫 Pemetaan Rombongan Belajar     Dashboard > Rombel > Pemetaan       │
├──────────────────────────────────────────────────────────────────────────┤
│                                                                          │
│  Tahun Ajaran: [2024/2025-Ganjil ▾]    Tingkat: [XII ▾]                │
│                                                                          │
│  ┌──────────────────────────┐    ┌──────────────────────────┐           │
│  │  📋 SISWA BELUM DIPETAKAN│    │  🏫 KELAS TUJUAN         │           │
│  │  (Drag & Drop / Centang) │    │                          │           │
│  │                          │    │  ┌────────────────────┐  │           │
│  │  🔍 [Cari nama...    ]   │    │  │ XII RPL 1 (32/36)  │  │           │
│  │                          │    │  │ Wali: Ibu Sri W.   │  │           │
│  │  ☐ Ahmad Fauzi (XI RPL) │    │  │ ────────────────── │  │           │
│  │  ☐ Bella Safitri (XI RPL│    │  │ • Ahmad Fauzi      │  │           │
│  │  ☐ Candra Wijaya (XI RPL│    │  │ • Bella Safitri    │  │           │
│  │  ☐ Dina Pertiwi (XI AKT)│    │  │ • ...              │  │           │
│  │  ☐ Eko Prasetyo (XI TKJ)│    │  │ [Lihat Detail]     │  │           │
│  │  ☐ Fitri H.    (XI RPL) │    │  └────────────────────┘  │           │
│  │  ☐ Galih P.    (XI RPL) │    │                          │           │
│  │  ...                     │    │  ┌────────────────────┐  │           │
│  │                          │    │  │ XII RPL 2 (28/36)  │  │           │
│  │  Terpilih: 5 siswa       │    │  │ Wali: Bpk Andi     │  │           │
│  │  [→ Pindahkan ke Kelas]  │    │  │ ...                │  │           │
│  └──────────────────────────┘    └──────────────────────────┘           │
│                                                                          │
│  [📥 Import Pemetaan Excel]  [💾 Simpan Pemetaan]  [📤 Export]         │
└──────────────────────────────────────────────────────────────────────────┘
```

### 9.15 Pengaturan Sistem (Admin)

```
┌──────────────────────────────────────────────────────────────────────────┐
│  ⚙ Pengaturan Sistem              Dashboard > Pengaturan               │
├──────────────────────────────────────────────────────────────────────────┤
│                                                                          │
│  ┌──────────────────────────────────────────────────────────────────┐   │
│  │  🏫 Profil Sekolah                                               │   │
│  │  Nama Sekolah : [SMK Negeri 1 Contoh            ]               │   │
│  │  NPSN         : [12345678                       ]               │   │
│  │  Alamat       : [Jl. Pendidikan No. 1, Kota...  ]               │   │
│  │  Kepala Sekolah: [Drs. Budi Santoso, M.Pd      ]               │   │
│  │  Logo         : [📷 Upload Logo]   [Preview: 🎓]               │   │
│  │  [💾 Simpan Perubahan]                                          │   │
│  └──────────────────────────────────────────────────────────────────┘   │
│                                                                          │
│  ┌──────────────────────────────────────────────────────────────────┐   │
│  │  🔑 Manajemen Akun                                               │   │
│  │  [🔄 Reset Password Massal]  [📥 Import Akun dari Excel]        │   │
│  │  [🗑 Nonaktifkan Akun Alumni]                                   │   │
│  └──────────────────────────────────────────────────────────────────┘   │
│                                                                          │
│  ┌──────────────────────────────────────────────────────────────────┐   │
│  │  💾 Backup & Restore                                             │   │
│  │  Backup terakhir: 17 Sep 2024, 23:00 WIB                        │   │
│  │  [📥 Download Backup]   [📤 Restore dari File]                  │   │
│  │  ☐ Aktifkan backup otomatis harian                               │   │
│  └──────────────────────────────────────────────────────────────────┘   │
└──────────────────────────────────────────────────────────────────────────┘
```

---

## 10. Tech Stack & Roadmap

### 10.1 Rekomendasi Teknologi

```mermaid
graph TD
    subgraph Frontend["🖥️ Frontend Layer"]
        HTML["HTML5 + CSS3"]
        JS["JavaScript ES6+"]
        BS["Tailwind CSS + CSS komponen"]
        CHART["Chart.js — Grafik"]
    end

    subgraph Backend["⚙️ Backend Layer"]
        FW["Laravel / Express.js"]
        AUTH_L["JWT / Sanctum"]
        RBAC_L["Middleware RBAC"]
        VALID["Validator — Anti Bentrok"]
    end

    subgraph Database["🗄️ Database Layer"]
        DB["MySQL / PostgreSQL"]
        MIG["Migrasi & Seeder"]
        REL["18 Tabel Relasional"]
    end

    subgraph Services["🔧 Services"]
        PDF_S["DomPDF / Puppeteer — E-Rapor"]
        EXCEL["PhpSpreadsheet — Import/Export"]
        NOTIF["WhatsApp API — Notifikasi"]
        PG_S["Midtrans / Xendit — Payment"]
    end

    Frontend --> Backend
    Backend --> Database
    Backend --> Services

    style Frontend fill:#1e3a5f,stroke:#3b82f6,color:#e0f2fe
    style Backend fill:#14532d,stroke:#22c55e,color:#f0fdf4
    style Database fill:#713f12,stroke:#eab308,color:#fefce8
    style Services fill:#581c87,stroke:#a855f7,color:#f3e8ff
```

### 10.2 Roadmap Implementasi — Gantt Chart

```mermaid
gantt
    title Roadmap Implementasi SIAKAD (10 Minggu)
    dateFormat  YYYY-MM-DD
    axisFormat  %d %b

    section Fase 1 — Fondasi
    Setup project & database           :f1a, 2024-09-01, 3d
    Migrasi 18 tabel                   :f1b, after f1a, 4d
    Autentikasi JWT & RBAC             :f1c, after f1b, 3d
    Data Master CRUD                   :f1d, after f1c, 4d

    section Fase 2 — Akademik
    CRUD Guru & Siswa                  :f2a, after f1d, 3d
    Manajemen Rombel & Pemetaan        :f2b, after f2a, 4d
    Generator Jadwal + Anti-Bentrok    :f2c, after f2b, 4d
    Input Presensi & Peringatan Dini   :f2d, after f2c, 3d

    section Fase 3 — Penilaian
    Komponen Nilai Dinamis             :f3a, after f2d, 3d
    Input Nilai Spreadsheet            :f3b, after f3a, 4d
    Kalkulasi Otomatis & Predikat      :f3c, after f3b, 3d
    Generate E-Rapor PDF               :f3d, after f3c, 4d

    section Fase 4 — Keuangan
    Generate Tagihan SPP               :f4a, after f3d, 3d
    Konfirmasi & Riwayat Pembayaran    :f4b, after f4a, 3d
    Portal Orang Tua                   :f4c, after f4b, 3d
    Pusat Pengumuman                   :f4d, after f4c, 2d

    section Fase 5 — Polish
    Dashboard Statistik & Grafik       :f5a, after f4d, 3d
    Responsive Design & Mobile         :f5b, after f5a, 3d
    Testing & Bug Fixing               :f5c, after f5b, 4d
    Deployment                         :f5d, after f5c, 2d
```

### 10.3 Prioritas Implementasi

| Fase | Minggu  | Fokus                        | Deliverables                              |
|------|---------|------------------------------|-------------------------------------------|
| 1    | 1 - 2   | Fondasi & Autentikasi        | Login, RBAC, Data Master CRUD             |
| 2    | 3 - 4   | Akademik Inti                | Rombel, Jadwal, Presensi                  |
| 3    | 5 - 6   | Penilaian & Rapor            | Input Nilai, Kalkulasi, E-Rapor PDF       |
| 4    | 7 - 8   | Keuangan & Komunikasi        | SPP, Pembayaran, Pengumuman, Portal Ortu  |
| 5    | 9 - 10  | Polish & Deployment          | Dashboard grafik, responsive, testing     |

---

## Catatan Akhir

> **Pertanyaan Kritis Sebelum Implementasi:**
>
> 1. **Framework Backend:** Laravel (PHP) atau Express.js (Node.js)?
> 2. **Format Kurikulum:** Kurikulum 2013 atau Kurikulum Merdeka? (mempengaruhi format rapor)
> 3. **Tipe Sekolah:** SMA, SMK, atau SMP? (menentukan ada/tidaknya Jurusan)
> 4. **Payment Gateway:** Integrasi Midtrans/Xendit atau konfirmasi manual oleh TU?
> 5. **Scope MVP:** Semua fitur langsung atau bertahap?

---

*Dokumen ini dibuat sebagai panduan perancangan SIAKAD. Semua diagram menggunakan sintaks Mermaid.js dan dapat di-render di GitHub, VS Code (dengan ekstensi Mermaid), atau tools lain yang mendukung Mermaid.*

---

## 11. Catatan Implementasi (Pembaruan)

Bagian ini menjelaskan apa yang akhirnya dibangun, supaya dokumen sesuai dengan hasil akhir.

### 11.1 Teknologi yang dipakai

| Lapisan | Rencana awal | Implementasi |
|---|---|---|
| Frontend | HTML5, CSS3, JS, Bootstrap 5 / Vanilla CSS | HTML5, **Tailwind CSS**, JavaScript murni, Chart.js (mengikuti hasil desain Google Stitch yang berbasis Tailwind) |
| Backend | Laravel atau Express.js | **Node.js + Express** |
| Database | MySQL / PostgreSQL | **PostgreSQL** (Neon) untuk versi online, **SQLite** untuk menjalankan di laptop. Kode yang sama dipakai untuk keduanya |
| Autentikasi | JWT / Sanctum | **JWT** + bcrypt (kata sandi di-hash) |
| RBAC | Middleware per role | Middleware `allow(...role)` di setiap endpoint, ditambah pembatasan data (siswa dan orang tua hanya melihat data miliknya) |

SQLite memudahkan pengembangan di laptop tanpa memasang server database. Untuk versi online dipakai PostgreSQL (Neon) agar data tersimpan permanen. Skema tabel sama untuk keduanya (`backend/db/schema.sqlite.sql` dan `schema.pg.sql`).

### 11.2 Tabel yang diimplementasikan

`guru`, `kelas`, `siswa`, `users`, `jadwal`, `presensi`, `nilai`, `rapor`, `tagihan`, `pengumuman`, `surat` (lihat `backend/db/schema.sqlite.sql`). Relasi utama: `kelas.wali_id → guru`, `jadwal.guru_id → guru`, `presensi/nilai/tagihan/rapor.siswa_id → siswa`, `surat.pemohon_id → users`. Akun siswa dan orang tua menunjuk ke satu siswa (`users.ref_id`). Entitas lain pada ERD awal (jurusan, ruangan, tahun ajaran, dan seterusnya) disederhanakan: sekolah berjenjang SMP sehingga tidak ada jurusan; ruang berupa teks pada jadwal; tahun ajaran dihitung dari tanggal.

### 11.3 Fitur yang berjalan (hulu ke hilir)

| Alur | Hulu (pelaku) | Hilir (yang terlihat) |
|---|---|---|
| Data induk | Admin menambah siswa/guru/kelas | Akun login siswa, orang tua, guru dibuat otomatis; wali kelas tercatat |
| Jadwal | Admin menyusun (anti-bentrok kelas, guru, ruang) | Siswa/orang tua melihat jadwal kelasnya; guru melihat jadwal mengajarnya |
| Presensi | Guru mengisi per kelas dan tanggal; begitu disimpan, muncul daftar siswa tidak hadir dengan pesan WhatsApp siap kirim ke orang tua | Siswa/orang tua melihat riwayat; admin dan guru melihat rekap per periode |
| Penilaian | Guru mengisi nilai mapelnya (NA = 30% tugas + 10% kuis + 30% UTS + 30% UAS) | Siswa/orang tua melihat di e-rapor; wali kelas dan admin melihat rapor |
| E-Rapor | Wali kelas menulis catatan | Siswa/orang tua membaca catatan, bisa dicetak |
| Keuangan | Admin membuat tagihan per periode/kelas | Orang tua/siswa membayar, admin memverifikasi (terima/tolak) atau mencatat tunai, status berubah di semua pihak |
| Pengumuman | Admin menerbitkan dengan target peran | Hanya peran target yang melihat |
| Layanan surat | Guru/siswa/orang tua mengajukan | Admin memproses, nomor surat terbit otomatis, pemohon melihat status dan catatan |
| Akun | Admin reset sandi / nonaktifkan | Akun nonaktif langsung tidak bisa masuk; pengguna mengganti sandi sendiri di Profil |

Aturan hak akses diterapkan di server (middleware `auth` + `allow`) dan dicek ulang pada kepemilikan data (siswa/orang tua hanya data sendiri, guru hanya kelas dan mapel yang diampu, rapor hanya wali kelas).

Fitur pada mockup Stitch yang **tidak** diimplementasikan dan dihapus agar aplikasi konsisten: sinkronisasi Dapodik, kirim WhatsApp massal, impor Excel, bimbingan konseling, generator jadwal otomatis, pengaturan enkripsi/backup, payment gateway (diganti verifikasi manual oleh TU).

### 11.4 Cara menjalankan

```
npm install
npm start          # buka http://localhost:3000
npm run test:api   # uji API (server harus menyala)
```

Aplikasi selalu membutuhkan server dan database; tidak ada mode demo di browser. Hasil pengujian black-box ada di `docs/PENGUJIAN.md`.

### 11.5 Design System

Token warna, tipografi, spasi, dan spesifikasi komponen ada di `docs/design-system.md` dan `docs/design-system.html`.
Hasil desain awal dari Google Stitch ada di folder `design/` (screenshot semua halaman dan `DESIGN.md`).
Tautan Figma: _(tempel di sini)_

### 11.6 Deploy

GitHub, Vercel (web + API), Neon (database), dan domain. Langkah lengkap ada di `docs/DEPLOY.md`.
