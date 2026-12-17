---
name: Academic Glass Material
colors:
  surface: '#f8f9ff'
  surface-dim: '#cbdbf5'
  surface-bright: '#f8f9ff'
  surface-container-lowest: '#ffffff'
  surface-container-low: '#eff4ff'
  surface-container: '#e5eeff'
  surface-container-high: '#dce9ff'
  surface-container-highest: '#d3e4fe'
  on-surface: '#0b1c30'
  on-surface-variant: '#444653'
  inverse-surface: '#213145'
  inverse-on-surface: '#eaf1ff'
  outline: '#757684'
  outline-variant: '#c4c5d5'
  surface-tint: '#3755c3'
  primary: '#00288e'
  on-primary: '#ffffff'
  primary-container: '#1e40af'
  on-primary-container: '#a8b8ff'
  inverse-primary: '#b8c4ff'
  secondary: '#0058be'
  on-secondary: '#ffffff'
  secondary-container: '#2170e4'
  on-secondary-container: '#fefcff'
  tertiary: '#003d27'
  on-tertiary: '#ffffff'
  tertiary-container: '#00563a'
  on-tertiary-container: '#3fd298'
  error: '#ba1a1a'
  on-error: '#ffffff'
  error-container: '#ffdad6'
  on-error-container: '#93000a'
  primary-fixed: '#dde1ff'
  primary-fixed-dim: '#b8c4ff'
  on-primary-fixed: '#001453'
  on-primary-fixed-variant: '#173bab'
  secondary-fixed: '#d8e2ff'
  secondary-fixed-dim: '#adc6ff'
  on-secondary-fixed: '#001a42'
  on-secondary-fixed-variant: '#004395'
  tertiary-fixed: '#6ffbbe'
  tertiary-fixed-dim: '#4edea3'
  on-tertiary-fixed: '#002113'
  on-tertiary-fixed-variant: '#005236'
  background: '#f8f9ff'
  on-background: '#0b1c30'
  surface-variant: '#d3e4fe'
  role-admin: '#DC2626'
  role-admin-dark: '#991B1B'
  role-guru: '#16A34A'
  role-guru-dark: '#059669'
  role-guru-surface: '#ECFDF5'
  role-siswa: '#0284C7'
  role-siswa-light: '#0EA5E9'
  role-siswa-surface: '#F0F9FF'
  role-ortu: '#D97706'
  role-ortu-light: '#F59E0B'
  role-ortu-surface: '#FEF3C7'
  primary-hover: '#2563EB'
  primary-surface: '#EFF6FF'
  canvas-bg: '#F8FAFC'
  surface-card: '#FFFFFF'
  border-subtle: '#E2E8F0'
  text-primary: '#0F172A'
  text-secondary: '#64748B'
  status-hadir: '#10B981'
  status-izin: '#F59E0B'
  status-danger: '#EF4444'
  status-info: '#3B82F6'
typography:
  display-lg:
    fontFamily: Plus Jakarta Sans
    fontSize: 30px
    fontWeight: '600'
    lineHeight: 38px
  display-lg-mobile:
    fontFamily: Plus Jakarta Sans
    fontSize: 24px
    fontWeight: '600'
    lineHeight: 32px
  headline-lg:
    fontFamily: Plus Jakarta Sans
    fontSize: 24px
    fontWeight: '600'
    lineHeight: 32px
  headline-md:
    fontFamily: Plus Jakarta Sans
    fontSize: 20px
    fontWeight: '600'
    lineHeight: 28px
  headline-sm:
    fontFamily: Plus Jakarta Sans
    fontSize: 18px
    fontWeight: '600'
    lineHeight: 24px
  title-md:
    fontFamily: Plus Jakarta Sans
    fontSize: 16px
    fontWeight: '500'
    lineHeight: 24px
  title-sm:
    fontFamily: Plus Jakarta Sans
    fontSize: 15px
    fontWeight: '500'
    lineHeight: 22px
  body-md:
    fontFamily: Plus Jakarta Sans
    fontSize: 14px
    fontWeight: '400'
    lineHeight: 20px
  body-sm:
    fontFamily: Plus Jakarta Sans
    fontSize: 13px
    fontWeight: '400'
    lineHeight: 18px
  table-data:
    fontFamily: Plus Jakarta Sans
    fontSize: 13px
    fontWeight: '500'
    lineHeight: 18px
  label-md:
    fontFamily: Inter
    fontSize: 12px
    fontWeight: '600'
    lineHeight: 16px
    letterSpacing: 0.02em
  label-sm:
    fontFamily: Inter
    fontSize: 11px
    fontWeight: '600'
    lineHeight: 14px
    letterSpacing: 0.04em
rounded:
  sm: 0.25rem
  DEFAULT: 0.5rem
  md: 0.75rem
  lg: 1rem
  xl: 1.5rem
  full: 9999px
spacing:
  gutter: 1.25rem
  gutter-mobile: 0.75rem
  margin: 1.5rem
  margin-mobile: 1rem
  space-xs: 0.25rem
  space-sm: 0.5rem
  space-md: 0.75rem
  space-lg: 1rem
  space-xl: 1.5rem
---

# Design System SIAKAD - Material Design & Subtle Glassmorphism

## 1. Visual Direction & Aesthetic
A refined enterprise education platform (Sistem Informasi Akademik Sekolah) balancing rigorous Google Material Design 3 ergonomics with sleek, frosted glassmorphism accents. 
- **Core Philosophy**: Absolute functional clarity for critical educational data, tables, spreadsheets, and academic dashboards, with subtle backdrop-blur translucent styling exclusively applied to navigation framing (Sidebar, Top App Bar, and floating Confirmation/Action Modals).
- **Surface Elevation & Contrast**: Clean crisp white/elevated cards (`#FFFFFF`) with subtle Material elevation shadows (`0 1px 3px rgba(0,0,0,0.06), 0 4px 6px -1px rgba(0,0,0,0.05)`).
- **Glass Surfaces**: `rgba(255, 255, 255, 0.75)` with `backdrop-filter: blur(16px)` and delicate 1px border `rgba(255, 255, 255, 0.6)` or `rgba(226, 232, 240, 0.6)`.

## 2. Color Palette
- **Primary / Brand Indigo-Blue**: `#1E40AF` (Deep Academic Blue), `#3B82F6` (Primary Blue 500), `#2563EB` (Primary Hover), `#EFF6FF` (Primary Surface / Light)
- **Role Accents**:
  - Admin (Red/Slate): `#DC2626` / `#991B1B`
  - Guru (Emerald Green): `#16A34A` / `#059669` / `#ECFDF5`
  - Siswa (Sky/Royal Blue): `#0284C7` / `#0EA5E9` / `#F0F9FF`
  - Ortu / Keuangan (Amber/Gold): `#D97706` / `#F59E0B` / `#FEF3C7`
- **Neutral Grays**:
  - Background: `#F8FAFC` (Slate 50)
  - Surface Card: `#FFFFFF`
  - Border: `#E2E8F0` (Slate 200)
  - Text Primary: `#0F172A` (Slate 900)
  - Text Secondary: `#64748B` (Slate 500)
- **Feedback & Semantics**:
  - Success (Hadir/Lunas): `#10B981` (Green 500)
  - Warning (Izin/Mendekati): `#F59E0B` (Amber 500)
  - Danger (Alpa/Tunggakan): `#EF4444` (Red 500)
  - Info (Sakit): `#3B82F6` (Blue 500)

## 3. Typography
- **Font Family**: 'Plus Jakarta Sans', 'Inter', system-ui, -apple-system, sans-serif
- **Scale**:
  - Display / Title: 24px - 30px, SemiBold (600)
  - Section Headings: 18px - 20px, SemiBold (600)
  - Subheadings / Card Titles: 15px - 16px, Medium (500)
  - Body & Table Data: 13px - 14px, Regular (400) / Medium (500)
  - Badges & Microcopy: 11px - 12px, SemiBold (600), tracking-wide

## 4. Components & Layout Rules
- **Sidebar**: Frosted glass (`backdrop-blur-md bg-white/80 border-r border-slate-200/70`), sticky left, clear Material icon badges.
- **Top Bar**: Frosted glass (`backdrop-blur-md bg-white/85 sticky top-0 z-30 border-b border-slate-200/70`), search bar, notifications bell, school academic year badge `2024/2025 - Ganjil`, and user profile chip.
- **Data Cards**: Clean pure white surfaces, rounded-xl, 1px border `border-slate-200/80`, Material shadow-sm, high data density.
- **Data Tables**: Striped or clean lined tables, hover state `bg-slate-50/80`, crisp status pills (Hadir, Sakit, Izin, Alpa, Lunas, Tunggakan).
- **Modals**: Frosted backdrop blur backdrop (`bg-slate-900/30 backdrop-blur-sm`) with glass-morphic container framing.
