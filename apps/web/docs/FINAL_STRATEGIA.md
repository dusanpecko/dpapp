# 📜 Parochia.one - Finálny strategický dokument

> **Schválená verzia strategického dokumentu pre platformu farností**

---

## ✅ Schválené rozhodnutia

| Oblasť | Rozhodnutie | Poznámka |
|--------|-------------|----------|
| **AI Obrázky** | OpenAI (DALL-E 3) | Už máme v lectio.one |
| **Cloud Storage** | Backblaze B2 | Najlacnejšie, vhodné pre farnosti |
| **Štýl stránok** | Hybrid | Šablóny + AI customizácia |
| **Editor** | **Plate** | Block editor (free/Pro) |
| **Architektúra** | Nezávislá | Len API komunikácia s lectio |
| **Launch** | Q3/2026 - Q1/2027 | Flexibilný termín |
| **Tím** | Ty + AI → Neskôr tím | Podobne ako lectio.one |
| **Priorita** | Sekundárna | Lectio.one je primárna |

---

## 🛠️ Technický stack (finálny)

```
📦 Frontend
├── Next.js 16.x (App Router, TypeScript)
├── Tailwind CSS 4 + shadcn/ui
├── Plate / Editor.js (block editor)
└── React

📦 Backend & Data
├── Supabase (PostgreSQL + Auth)
├── Backblaze B2 (file storage)
└── Stripe (subscriptions)

📦 AI
├── OpenAI GPT-4 (text)
├── OpenAI DALL-E 3 (images)
└── Gemini (website generation - z AI Suite)

📦 Infrastructure
├── Vercel (hosting)
├── Umami Cloud (analytics)
└── Flutter (mobile app)
```

---

## 📝 Block Editor - Porovnanie

| Editor | Cena | Výhody | Nevýhody |
|--------|------|--------|----------|
| **Plate** | Free | Plne open-source, React, AI pluginy, collaboration | Časté zmeny API |
| **Editor.js** | Free | JSON output, modulárne, veľká komunita | Viac práce na UI |
| **Yoopta** | Free | Notion-like, drag-drop, pluginy | Novší projekt |
| **TipTap** | Free core | Flexibilný, headless | Pokročilé veci platené |
| ~~BlockNote~~ | ~~$$~~ | ~~Out-of-box~~ | ~~Drahé pre farnosti~~ |

### 🎯 Odporúčanie: **Plate**
- ✅ 100% free a open-source
- ✅ React-native (náš stack)
- ✅ AI editing pluginy
- ✅ Collaboration cez Yjs
- ✅ Notion-like UX
- ⚠️ Budeme musieť sledovať zmeny API

---

## 🎯 MVP Scope (Q1/2027)

### Core moduly (must-have)

| Modul | Popis | Priorita |
|-------|-------|----------|
| **AI Website Builder** | Generovanie stránky z popisu | 🔴 P0 |
| **Dashboard** | Admin panel pre farnosť | 🔴 P0 |
| **Správa obsahu** | Články, oznamy s Plate editorom | 🔴 P0 |
| **Sv. omše** | Rozvrh bohoslužieb | 🔴 P0 |
| **Kontaktné info** | Základné údaje farnosti | 🔴 P0 |
| **Multi-jazyk** | SK, CZ, EN, ES | 🔴 P0 |

### Rozšírené moduly (should-have)

| Modul | Popis | Priorita |
|-------|-------|----------|
| **Kalendár udalostí** | Farské akcie | 🟡 P1 |
| **Kontaktný formulár** | S email notifikáciami | 🟡 P1 |
| **Galéria** | Fotky (B2 storage) | 🟡 P1 |
| **Newsletter** | Email kampane | 🟡 P1 |

### Farnostné moduly (nice-to-have)

| Modul | Popis | Priorita |
|-------|-------|----------|
| **Birmovanci** | Prihláška, správa | 🟢 P2 |
| **Dobrovoľníci** | Registrácia, koordinácia | 🟢 P2 |
| **Prvoprijímajúci** | Prihláška na 1. sv. prijímanie | 🟢 P2 |
| **Krsty** | Prihláška na krst | 🟢 P2 |

---

## 📅 Roadmapa do Q1/2027

```
2026
├── Jan-Feb: Plánovanie, dokumentácia ← TU SME
├── Mar-Apr: Supabase DB, Auth, základný UI
├── Máj-Jún: AI Website Builder, šablóny
├── Júl-Aug: Dashboard, správa obsahu, Plate editor
├── Sep-Okt: Moduly (omše, kalendár, galéria)
├── Nov-Dec: Newsletter, birmovanci, dobrovoľníci

2027
├── Jan: Beta testing, opravy
├── Feb: Polish, dokumentácia
└── Mar: 🚀 Official Launch Q1/2027
```

---

## 🗄️ Databázové tabuľky (návrh)

### Core
| Tabuľka | Popis |
|---------|-------|
| `parishes` | Farnosti |
| `profiles` | Používatelia |
| `pages` | Stránky farností |
| `posts` | Články a oznamy |
| `media` | Súbory (odkaz na B2) |

### Moduly
| Tabuľka | Popis |
|---------|-------|
| `masses` | Sv. omše |
| `events` | Udalosti |
| `forms` | Formuláre |
| `form_submissions` | Odpovede na formuláre |
| `newsletter_subscribers` | Odberatelia |
| `volunteers` | Dobrovoľníci |
| `sacrament_registrations` | Prihlášky (krst, birmovka...) |

---

## 💰 Monetizácia

| Plán | Cena/mesiac | Funkcie |
|------|-------------|---------|
| **Starter** | 0€ | Základná stránka, subdoména |
| **Pro** | 9.99€ | Vlastná doména, AI, galéria, newsletter |
| **Premium** | 19.99€ | Všetko + moduly, API, podpora |

---

## 📚 Dokumenty projektu

| Dokument | Stav |
|----------|------|
| [STRATEGIA.md](STRATEGIA.md) | ✅ Hotovo |
| [ARCHITEKTURA.md](ARCHITEKTURA.md) | ✅ Hotovo |
| [SPECIFIKACIA.md](SPECIFIKACIA.md) | ✅ Hotovo |
| [ANALYZA_SYSTEMOV.md](ANALYZA_SYSTEMOV.md) | ✅ Hotovo |
| **FINAL_STRATEGIA.md** ← | ✅ **FINÁLNA VERZIA** |

---

## ❓ Ešte potrebujem vedieť

> [!NOTE]
> Tieto otázky nie sú blokujúce, môžeme riešiť neskôr:

1. **Editor confirmation** - Súhlasíš s Plate ako block editorom?
2. **Supabase projekt** - Vytvoríme nový alebo použijeme existujúci z lectio?
3. **Backblaze B2** - Máš už účet alebo vytvoríme nový?
4. **Farnosti na pilot** - Máš konkrétne farnosti pre beta testing?

---

**Dátum schválenia:** 25. január 2026  
**Verzia:** 3.0 (FINÁLNA)
