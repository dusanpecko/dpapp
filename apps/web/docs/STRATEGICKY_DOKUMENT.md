# 📜 Parochia.one - Strategický dokument (v2)

> **Kompletný strategický dokument pre platformu farností a kresťanských komunít**

---

## 🎯 Vízia

**Parochia.one** je moderná platforma, ktorá umožní farnostiam, rehoľným komunitám a spoločenstvám jednoducho vytvoriť a spravovať profesionálnu online prítomnosť pomocou AI technológií.

### Kľúčové hodnoty
- 🙏 **Jednoduchost** - Intuitívne rozhranie pre každého
- 🤖 **AI-first** - AI generovanie stránok a obsahu
- 🧩 **Modularita** - Rozšíriteľnosť cez moduly
- 🌍 **Multi-jazyk** - Globálna dostupnosť od začiatku
- 📱 **Multi-platform** - Web + Natívna mobilná app

---

## 👥 Cieľové skupiny

| Skupina | Popis | Priorita |
|---------|-------|----------|
| RKC Farnosti | Primárna cieľovka, katolícke farnosti | 🔴 Hlavná |
| Rehoľné komunity | Kláštory, kongregácie | 🟡 Sekundárna |
| Spoločenstvá | Modlitbové skupiny, hnutia | 🟡 Sekundárna |
| Diecézy | Správa viacerých farností | 🟢 Budúca |

---

## 🛠️ Technický stack

| Komponent | Technológia | Poznámka |
|-----------|-------------|----------|
| **Frontend** | Next.js 16.x | App Router, TypeScript |
| **Styling** | Tailwind CSS 4 | + shadcn/ui komponenty |
| **Databáza** | Supabase | PostgreSQL + Auth |
| **AI Text** | Google Gemini | Generovanie obsahu |
| **AI Obrázky** | OpenAI DALL-E 3 | S WebP optimalizáciou |
| **Storage** | ??? | Cloudová služba (nie Supabase) |
| **Analytika** | Umami Cloud | GDPR compliant |
| **Platby** | Stripe | Subscriptions |
| **Hosting** | Vercel | Edge deployment |
| **Mobile** | Flutter | Natívna app (mobil_parochia) |

---

## 🔌 Integrácie

### Existujúce systémy (opätovné použitie)

```
📦 Z AI Suite (codecanyon)
├── Website Playground (AI generovanie stránok)
├── Image Generator (Gemini API)
├── UI Components (51 shadcn komponentov)
└── Token System (monetizácia)

📦 Z Backend Lectio.one
├── i18n System (sk, cz, en, es)
├── AI Image API (DALL-E 3 + WebP)
├── Stripe integrácia
├── Rate Limiting
└── Email Sender
```

### Lectio.one prepojenie
- Zdieľaná Supabase Auth
- Spoločné Stripe účty
- Zdieľané AI služby

---

## 💡 Kľúčové funkcie

### Fáza 1 - MVP

| Funkcia | Popis | AI |
|---------|-------|-----|
| **AI Website Builder** | Generovanie stránky z popisu | ✅ |
| **Dashboard** | Správa farnosti | - |
| **Multi-jazyk** | 4 jazyky od začiatku | - |
| **Správa obsahu** | Články, oznamy | ✅ |
| **Sv. omše** | Rozvrh bohoslužieb | - |
| **Kontaktné info** | Základné údaje | - |

### Fáza 2 - Rozšírenia

| Funkcia | Popis | AI |
|---------|-------|-----|
| **AI obrázky** | Generovanie ilustrácií | ✅ |
| **Kalendár udalostí** | Farské akcie | - |
| **Galéria** | Fotky z udalostí | - |
| **Newsletter** | Email kampane | ✅ |
| **SEO optimalizácia** | Meta tags, sitemap | ✅ |

### Fáza 3 - Pokročilé

| Funkcia | Popis | AI |
|---------|-------|-----|
| **Vlastné domény** | farnost.sk → parochia | - |
| **Prémiové šablóny** | Dizajnové témy | ✅ |
| **API pre integrácie** | Externé služby | - |
| **Livestream integrácia** | YouTube/FB Live | - |
| **Mobilná app sync** | Real-time data | - |

---

## 💰 Monetizácia

### Predplatné model

| Plán | Cena/mesiac | Funkcie |
|------|-------------|---------|
| **Free** | 0€ | Základná stránka, parochia.one subdoména |
| **Pro** | 9.99€ | Vlastná doména, AI generovanie, galéria |
| **Premium** | 19.99€ | Všetko + Newsletter, API, prioritná podpora |
| **Diecéza** | Individuálne | Multi-tenant správa, reporting |

### Token systém (AI)
- Každý plán = X tokenov/mesiac
- AI generovanie stránek: 500 tokenov
- AI obrázok: 100 tokenov
- AI editor assist: 10 tokenov

---

## 🧩 Modulárna architektúra

### Core moduly (vždy)
- `@parochia/auth` - Autentifikácia
- `@parochia/dashboard` - Admin panel
- `@parochia/editor` - WYSIWYG editor
- `@parochia/ai-builder` - AI website builder

### Voliteľné moduly
- `@parochia/events` - Kalendár udalostí
- `@parochia/gallery` - Galéria
- `@parochia/newsletter` - Email kampane
- `@parochia/donations` - Online dary
- `@parochia/livestream` - Video streaming
- `@parochia/forms` - Formuláre (prihlášky, krst...)

---

## ❓ Strategické otázky

> [!IMPORTANT]
> Potrebujem tvoje rozhodnutia:

### 1. AI Provider pre generovanie obrázkov
```
[ ] A) Google Gemini (rovnaký ako text) - Jednoduchšie
[ ] B) OpenAI DALL-E 3 (už máme v lectio) - Kvalitnejšie
[ ] C) Oboje - Gemini text, DALL-E obrázky
```

### 2. Cloud Storage pre súbory používateľov
```
[ ] A) Cloudflare R2 - Lacné, S3 kompatibilné
[ ] B) Backblaze B2 - Najlacnejšie, osvedčené
[ ] C) AWS S3 - Štandard, drahšie
[ ] D) UploadThing - Jednoduché pre Next.js
[ ] E) Iné: ___
```

### 3. Štýl farnostných stránok
```
[ ] A) Predefinované šablóny (5-10 dizajnov na výber)
[ ] B) Plne AI generované (unikátne pre každú farnosť)
[ ] C) Hybrid (šablóna + AI customizácia)
```

### 4. Editor pre obsah
```
[ ] A) Jednoduchý Markdown + preview
[ ] B) TipTap (rich text, rozšíriteľný)
[ ] C) BlockNote (Notion-like)
[ ] D) Iný: ___
```

### 5. Architektúra s lectio.one
```
[ ] A) Monorepo (parochia + lectio spolu)
[ ] B) Separate repos (zdieľané npm packages)
[ ] C) Úplne nezávislé (iba API komunikácia)
```

### 6. Prvá verzia - Scope
Čo musí byť v MVP?
```
[ ] AI Website Builder
[ ] Dashboard so správou obsahu
[ ] Rozvrh sv. omší
[ ] Kalendár udalostí
[ ] Kontaktný formulár
[ ] Galéria
[ ] Newsletter
[ ] Iné: ___
```

### 7. Časový horizont
```
[ ] A) MVP do 3 mesiacov
[ ] B) MVP do 6 mesiacov
[ ] C) Iný: ___
```

### 8. Tím
```
Kto bude pracovať na projekte?
- Ty + AI (ja)?
- Externý tím?
- Kombinovane?
```

---

## 📊 Odhadovaný rozsah

| Oblasť | Odhad |
|--------|-------|
| Databázové tabuľky | 8-12 |
| API endpointy | 30-50 |
| Stránky/Views | 15-25 |
| Komponenty | 50-80 |
| Čas na MVP | 3-6 mesiacov |

---

## 📚 Dokumenty v tomto projekte

| Dokument | Účel |
|----------|------|
| [STRATEGIA.md](STRATEGIA.md) | Pôvodný strategický prehľad |
| [ARCHITEKTURA.md](ARCHITEKTURA.md) | Technická architektúra |
| [SPECIFIKACIA.md](SPECIFIKACIA.md) | Detailná špecifikácia |
| [ANALYZA_SYSTEMOV.md](ANALYZA_SYSTEMOV.md) | Analýza existujúcich systémov |
| **STRATEGICKY_DOKUMENT.md** ← | Tento hlavný dokument |

---

**Dátum:** 25. január 2026  
**Verzia:** 2.0
