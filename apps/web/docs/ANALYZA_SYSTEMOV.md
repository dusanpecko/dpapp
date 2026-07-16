# 🔍 Parochia.one - Analýza existujúcich systémov

> Analýza systémov na opätovné použitie a integráciu

---

## 📦 Analyzované systémy

| Systém | Popis | Technológie |
|--------|-------|-------------|
| **AI Suite** (codecanyon) | Website builder s AI | Next.js 16, Gemini AI, Supabase, Stripe |
| **Backend** (lectio.one) | Existujúca platforma | Next.js, Supabase, OpenAI/DALL-E, Stripe |
| **mobil_parochia** | Flutter mobilná app | Flutter/Dart |

---

## 🎯 AI Suite - Čo môžeme využiť

### ✅ Website Builder (Playground)
**Cesta:** `codecanyon/ai suite/src/components/website/playground/`

| Komponent | Súbor | Využitie pre Parochia |
|-----------|-------|----------------------|
| **AI Streaming** | `aiClient.ts` | Gemini 2.5 Flash pre generovanie stránok |
| **Chat Interface** | `ChatSection.tsx` | Konverzačné rozhranie pre AI |
| **Live Preview** | `WebsiteDesign.tsx` | Real-time náhľad generovanej stránky |
| **HTML Processing** | `htmlProcessor.ts` | Extrakcia a čistenie HTML |
| **Image Settings** | `ImageSettingsSection.tsx` | Nastavenia pre AI obrázky |

**Funkcie:**
- ✅ Streaming odpovede z Gemini AI
- ✅ Real-time preview v iframe
- ✅ Save/Load projektov
- ✅ Token systém (monetizácia)
- ✅ Tailwind + Flowbite UI generovanie

### ✅ Image Generator
**Cesta:** `codecanyon/ai suite/src/views/ImageGeneratorPage.tsx`

| Funkcia | Popis |
|---------|-------|
| Aspect ratio | 1:1, 3:4, 4:3, 9:16, 16:9 |
| Batch generovanie | 1-4 obrázkov |
| Download | Base64 → JPG |
| API | `/api/ai/proxy` |

### ✅ UI Komponenty
**Cesta:** `codecanyon/ai suite/src/components/ui/` (51 komponentov)

Shadcn/ui komponenty pripravené na použitie:
- Button, Card, Input, Textarea
- Select, Dialog, Toast, Tabs
- Accordion, Avatar, Badge...

### ✅ Auth Context
**Cesta:** `codecanyon/ai suite/src/contexts/AuthContext.tsx`

- Token balance tracking
- User refresh funkcia
- Session management

---

## 🎯 Backend Lectio.one - Čo môžeme využiť

### ✅ AI API Endpointy
**Cesta:** `backend/src/app/api/`

| Endpoint | Funkcia | Využitie |
|----------|---------|----------|
| `/ai-generate-image` | DALL-E 3 + WebP konverzia | ✅ Titulné obrázky článkov |
| `/ai-generate-article` | GPT článok generovanie | ✅ AI asistent pre písanie |
| `/translate` | Preklad textu | ✅ Multi-jazyk obsah |
| `/text-to-speech` | TTS generovanie | 🤔 Audio oznamy? |
| `/ai-improve-text` | Vylepšenie textu | ✅ Editor helper |
| `/check-grammar` | Gramatická kontrola | ✅ Editor helper |

### ✅ Kompletný i18n systém
**Cesta:** `backend/src/app/i18n.ts`

| Jazyk | Kód | Podporovaný |
|-------|-----|-------------|
| Slovenčina | sk | ✅ |
| Čeština | cz | ✅ |
| Angličtina | en | ✅ |
| Španielčina | es | ✅ |

**Štruktúra:**
- `LangContext` - React context
- `useLang()` - Hook
- `supportedLangs` - Array jazykov
- `translations` - Rozsiahly objekt prekladov (2000+ riadkov)

### ✅ Stripe integrácia
**Cesta:** `backend/src/lib/stripe.ts`

| Funkcia | Popis |
|---------|-------|
| Checkout sessions | Jednorazové platby |
| Subscriptions | Mesačné predplatné |
| Webhooks | Spracovanie udalostí |
| Customer portal | Správa predplatného |

### ✅ Utility funkcie
**Cesta:** `backend/src/lib/`

| Modul | Funkcia |
|-------|---------|
| `cache.ts` | Redis-like caching |
| `rate-limit.ts` | API rate limiting |
| `email-sender.ts` | Email notifikácie |
| `ai-usage-tracker.ts` | Sledovanie AI použitia |

---

## 🔄 Integrácia s lectio.one

### Spoločné využitie

```mermaid
graph TB
    subgraph "Parochia.one"
        PW[Web Platform]
        PM[Mobile App]
    end
    
    subgraph "Lectio.one (existujúce)"
        LB[Backend API]
        LS[Supabase DB]
        LAI[AI Services]
    end
    
    subgraph "Shared Services"
        AUTH[Supabase Auth]
        STRIPE[Stripe Billing]
        I18N[i18n System]
    end
    
    PW --> AUTH
    PM --> AUTH
    LB --> AUTH
    
    PW --> LAI
    PW --> STRIPE
    
    PW -.-> I18N
    LB --> I18N
```

### Odporúčaná stratégia

1. **Spoločná Supabase inštancia** - Zdieľané auth, oddelené schémy
2. **Spoločné Stripe účty** - Multi-product billing
3. **Zdieľané AI služby** - Jeden OpenAI/Gemini účet
4. **Nezávislý frontend** - Parochia.one ako samostatný Next.js projekt

---

## 📱 Mobil Parochia (Flutter)

**Cesta:** `mobil_parochia/`

| Aspekt | Hodnota |
|--------|---------|
| Framework | Flutter |
| Platforms | Android, iOS, Web, Desktop |
| Stav | Existujúci projekt |

### Potrebná integrácia
- API kompatibilita s Parochia.one
- Spoločná autentifikácia
- Push notifikácie
- Real-time sync

---

## 💡 Odporúčania pre Parochia.one

### 1. Čo prevziať z AI Suite ✅

| Komponent | Priorita | Dôvod |
|-----------|----------|-------|
| Website Playground | 🔴 Vysoká | Core funkcia - AI tvorba stránok |
| Image Generator | 🔴 Vysoká | Generovanie farských obrázkov |
| UI Components | 🟡 Stredná | Hotové shadcn komponenty |
| Token System | 🟡 Stredná | Monetizácia |
| Auth Context | 🟢 Nízka | Máme vlastnú auth |

### 2. Čo prevziať z Backend Lectio ✅

| Komponent | Priorita | Dôvod |
|-----------|----------|-------|
| i18n System | 🔴 Vysoká | Multi-jazyk od začiatku |
| AI Image API | 🔴 Vysoká | DALL-E + WebP optimalizácia |
| Stripe Setup | 🔴 Vysoká | Predplatné model |
| Rate Limiting | 🟡 Stredná | Ochrana API |
| Email Sender | 🟡 Stredná | Notifikácie |

### 3. Čo vytvoriť nové 🆕

| Komponent | Dôvod |
|-----------|-------|
| Multi-tenant system | Špecifický pre farnosti |
| Parish templates | Šablóny pre farnosti |
| Modular architecture | Rozšíriteľnosť |
| Cloud file storage | Nie Supabase Storage |
| Mobile API layer | Pre Flutter app |

---

## ⚠️ Rozhodnutia potrebné

> [!IMPORTANT]
> Pred pokračovaním potrebujem rozhodnúť:

### 1. AI Provider
- [ ] **Gemini** (AI Suite používa) - Lacnejší, rýchlejší
- [ ] **OpenAI** (Lectio používa) - Kvalitnejšie obrázky (DALL-E 3)
- [ ] **Oboje** - Gemini pre text, DALL-E pre obrázky

### 2. Cloud Storage pre súbory
Nie Supabase Storage - aké alternatívy?
- [ ] Cloudflare R2 (S3 kompatibilné, lacné)
- [ ] Backblaze B2
- [ ] AWS S3
- [ ] Google Cloud Storage
- [ ] UploadThing
- [ ] Iné: ___

### 3. Architektúra integrácie
- [ ] **Monorepo** - Parochia + Lectio v jednom repo
- [ ] **Separate repos** - Zdieľané packages cez npm
- [ ] **Microservices** - API gateway + services

### 4. Template engine pre farnosti
- [ ] **Predefinované šablóny** - 5-10 hotových dizajnov
- [ ] **AI generované** - Každá farnosť unikátna
- [ ] **Hybrid** - Šablóny + AI customizácia

---

**Dátum analýzy:** 25. január 2026
