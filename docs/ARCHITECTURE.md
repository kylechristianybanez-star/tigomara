# Tigomara — System Architecture

```mermaid
flowchart TB
  subgraph Clients["Zero-Cost Universal Clients"]
    A["Android Native App (apps/mobile)<br/>Expo SDK 58 + RN + Expo Router<br/>SQLite Offline Queue + ML Kit OCR"]
    W["Website & Responsive Web App / PWA (apps/web)<br/>Next.js 16 + Tailwind v4 + Tesseract.js OCR<br/>iPhone / iPad / iMac / Mac / Desktop / Android"]
  end

  subgraph Shared["Shared Domain Core (packages/shared)"]
    S["TypeScript Engine (dist/)<br/>Financial Rules · Safe Calculator<br/>PH Receipt Parser · Validation · EN/FIL/CEB i18n"]
  end

  subgraph Backend["Supabase Free Tier (ap-southeast-1)"]
    AU["Supabase Auth (Email/Password)"]
    PG["PostgreSQL 17 + RLS + 7 Atomic RPCs<br/>21 Normalized Tables · NUMERIC(14,2)"]
    ST["Private Storage Bucket: receipts<br/>Per-user folder RLS · 10 MB JPEG/PNG/WebP"]
  end

  A --> S
  W --> S
  A --> AU
  A --> PG
  A --> ST
  W --> AU
  W --> PG
  W --> ST
```

## Key Architecture Decisions (ADRs)
- **ADR-001 (No Workspace Hoisting for Expo + Next.js):** `@tigomara/shared` is built as pure ESM/CJS/DTS via `tsup` and consumed via `file:../../packages/shared` so Next.js 16 (`react@19.1`) and Expo SDK 58 (`react@19.3` / `react-native@0.89`) never suffer React hoisting collisions.
- **ADR-002 (Apple Zero-Cost Delivery via Responsive PWA):** Apple devices access the exact same Supabase-backed Tigomara app via responsive Next.js 16 + Safari Web App Manifest/Service Worker, avoiding the \$99/year Apple Developer fee.
- **ADR-003 (First-Party Offline ML Kit OCR Module):** `apps/mobile/modules/tigomara-ocr` directly wraps `com.google.mlkit:text-recognition:16.0.1` via Expo Modules Core Kotlin API for bundled offline receipt OCR with \$0 API cost.
- **ADR-004 (Chunked SecureStore Session Adapter):** Android Keystore enforces a 2048-byte limit per item; Supabase JWT sessions are chunked into ≤1800-byte encrypted segments using `expo-secure-store` (`WHEN_UNLOCKED`).
- **ADR-005 (Integer Centavo Financial Math):** All balance, transfer, budget, and reconciliation math in `@tigomara/shared` converts PHP amounts to integer centavos internally and stores `NUMERIC(14,2)` in Postgres.
