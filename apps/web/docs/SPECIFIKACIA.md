# 📋 Parochia.one - Detailná špecifikácia

> Tento dokument slúži na detailné rozpísanie všetkých aspektov platformy pred začatím implementácie.

---

## 🔧 Technický stack (potvrdené)

| Komponent | Technológia | Verzia | Poznámka |
|-----------|-------------|--------|----------|
| Frontend | Next.js | **16.x** | App Router, TypeScript |
| Styling | Tailwind CSS | 4.x | Už nainštalované |
| Databáza | Supabase | - | PostgreSQL + Auth + Storage |
| Analytika | Umami | Cloud | GDPR compliant |
| Hosting | ? | - | **TODO: Potvrdiť** |

---

## 🏗️ Štruktúra projektu

```
web_parochia/
├── src/
│   ├── app/                      # App Router
│   │   ├── (marketing)/          # Verejné stránky (landing, pricing, about)
│   │   │   ├── page.tsx          # Landing page - parochia.one
│   │   │   ├── features/
│   │   │   └── pricing/
│   │   │
│   │   ├── (auth)/               # Autentifikácia
│   │   │   ├── login/
│   │   │   ├── register/
│   │   │   ├── forgot-password/
│   │   │   └── layout.tsx        # Auth layout (centered card)
│   │   │
│   │   ├── (parish)/             # Farnostné stránky (verejné)
│   │   │   └── [slug]/           # dynamicky podľa slug farnosti
│   │   │       ├── page.tsx      # Hlavná stránka farnosti
│   │   │       ├── news/         # Aktuality
│   │   │       ├── events/       # Udalosti
│   │   │       ├── masses/       # Sv. omše
│   │   │       └── contact/      # Kontakt
│   │   │
│   │   ├── dashboard/            # Admin panel (chránené)
│   │   │   ├── layout.tsx        # Dashboard layout (sidebar)
│   │   │   ├── page.tsx          # Prehľad
│   │   │   ├── posts/            # Správa príspevkov
│   │   │   ├── events/           # Správa udalostí
│   │   │   ├── masses/           # Správa omší
│   │   │   ├── media/            # Galéria/Súbory
│   │   │   └── settings/         # Nastavenia farnosti
│   │   │
│   │   ├── api/                  # API Routes (ak potrebné)
│   │   ├── layout.tsx            # Root layout
│   │   └── globals.css           # Globálne štýly
│   │
│   ├── components/
│   │   ├── ui/                   # Základné UI (Button, Card, Input...)
│   │   ├── layout/               # Header, Footer, Sidebar, Nav
│   │   ├── forms/                # Formuláre
│   │   └── parish/               # Parish-specific komponenty
│   │
│   ├── lib/
│   │   ├── supabase/
│   │   │   ├── client.ts         # Browser client
│   │   │   ├── server.ts         # Server client
│   │   │   └── middleware.ts     # Auth middleware helper
│   │   ├── utils/                # Utility funkcie
│   │   └── constants/            # Konštanty
│   │
│   ├── hooks/                    # Custom React hooks
│   │
│   └── types/
│       ├── database.ts           # Supabase generated types
│       └── index.ts              # App-specific types
│
├── supabase/
│   ├── migrations/               # SQL migrácie
│   └── seed.sql                  # Seed dáta
│
├── public/
│   ├── images/
│   └── fonts/
│
└── docs/                         # Dokumentácia (existujúce)
```

---

## 🗄️ Databázový model (Supabase)

### Tabuľky

#### 1. `parishes` (Farnosti)
| Stĺpec | Typ | Popis |
|--------|-----|-------|
| id | UUID | PK |
| name | TEXT | Názov farnosti |
| slug | TEXT | URL slug (unique) |
| diocese | TEXT | Diecéza |
| address | JSONB | {street, city, zip, country} |
| contacts | JSONB | {phone, email, web} |
| settings | JSONB | Nastavenia (theme, features...) |
| logo_url | TEXT | URL loga |
| is_active | BOOLEAN | Aktívna? |
| created_at | TIMESTAMPTZ | Vytvorené |
| updated_at | TIMESTAMPTZ | Aktualizované |

#### 2. `profiles` (Používateľské profily)
> Prepojené s `auth.users` cez trigger

| Stĺpec | Typ | Popis |
|--------|-----|-------|
| id | UUID | PK = auth.users.id |
| parish_id | UUID | FK → parishes |
| role | ENUM | 'owner', 'admin', 'editor', 'viewer' |
| first_name | TEXT | Meno |
| last_name | TEXT | Priezvisko |
| avatar_url | TEXT | Avatar |
| created_at | TIMESTAMPTZ | |
| updated_at | TIMESTAMPTZ | |

#### 3. `posts` (Príspevky/Aktuality)
| Stĺpec | Typ | Popis |
|--------|-----|-------|
| id | UUID | PK |
| parish_id | UUID | FK → parishes |
| author_id | UUID | FK → profiles |
| title | TEXT | Nadpis |
| slug | TEXT | URL slug |
| content | TEXT | Obsah (HTML/Markdown) |
| excerpt | TEXT | Krátky popis |
| featured_image | TEXT | Titulný obrázok |
| type | ENUM | 'news', 'announcement', 'article' |
| status | ENUM | 'draft', 'published', 'archived' |
| published_at | TIMESTAMPTZ | Publikované |
| created_at | TIMESTAMPTZ | |
| updated_at | TIMESTAMPTZ | |

#### 4. `events` (Udalosti)
| Stĺpec | Typ | Popis |
|--------|-----|-------|
| id | UUID | PK |
| parish_id | UUID | FK → parishes |
| title | TEXT | Názov |
| description | TEXT | Popis |
| location | TEXT | Miesto |
| start_at | TIMESTAMPTZ | Začiatok |
| end_at | TIMESTAMPTZ | Koniec |
| all_day | BOOLEAN | Celodenná? |
| recurring | JSONB | Opakovanie (null = jednorazová) |
| created_at | TIMESTAMPTZ | |
| updated_at | TIMESTAMPTZ | |

#### 5. `masses` (Sv. omše)
| Stĺpec | Typ | Popis |
|--------|-----|-------|
| id | UUID | PK |
| parish_id | UUID | FK → parishes |
| day_of_week | SMALLINT | 0-6 (nedeľa-sobota) |
| time | TIME | Čas |
| location | TEXT | Miesto (kostol, kaplnka...) |
| language | TEXT | Jazyk |
| note | TEXT | Poznámka |
| is_active | BOOLEAN | Aktívna? |
| created_at | TIMESTAMPTZ | |

#### 6. `media` (Médiá)
| Stĺpec | Typ | Popis |
|--------|-----|-------|
| id | UUID | PK |
| parish_id | UUID | FK → parishes |
| uploader_id | UUID | FK → profiles |
| name | TEXT | Názov súboru |
| path | TEXT | Cesta v Storage |
| url | TEXT | Verejná URL |
| type | TEXT | MIME type |
| size | BIGINT | Veľkosť v bytes |
| created_at | TIMESTAMPTZ | |

---

## 🔐 Row Level Security (RLS)

### Pravidlá

1. **parishes**
   - SELECT: Všetci (verejné)
   - INSERT/UPDATE/DELETE: Len owner

2. **profiles**
   - SELECT: Všetci v rovnakej farnosti
   - UPDATE: Len vlastný profil
   - DELETE: Len owner môže odstrániť

3. **posts**
   - SELECT: published = verejné, draft = len autori
   - INSERT/UPDATE: editor+
   - DELETE: admin+

4. **events/masses**
   - SELECT: Verejné
   - INSERT/UPDATE/DELETE: editor+

5. **media**
   - SELECT: Verejné
   - INSERT/DELETE: editor+

---

## 🎨 UI/UX Štýl

### Farebná schéma (návrh)
| Účel | Farba | Hex |
|------|-------|-----|
| Primary | Burgundy/Wine | #722F37 |
| Secondary | Gold | #D4AF37 |
| Background | Warm White | #FAF9F6 |
| Text | Dark Gray | #333333 |
| Accent | Forest Green | #228B22 |

> **TODO:** Finalizovať farebný štýl - klasický sakrálny alebo moderný?

### Typografia (návrh)
- Nadpisy: **Playfair Display** (serif)
- Text: **Inter** (sans-serif)

### Komponenty
- [ ] Button (primary, secondary, outline, ghost)
- [ ] Card
- [ ] Input, Textarea, Select
- [ ] Modal / Dialog
- [ ] Toast / Notifications
- [ ] Table
- [ ] Tabs
- [ ] Sidebar navigation
- [ ] Calendar widget

---

## 📱 Responzívny dizajn

| Breakpoint | Šírka | Popis |
|------------|-------|-------|
| Mobile | < 640px | Hamburger menu, stack layout |
| Tablet | 640-1024px | Sidebar collapsed |
| Desktop | > 1024px | Full layout |

---

## 🔗 URL štruktúra

### Marketing stránky
| URL | Popis |
|-----|-------|
| `parochia.one` | Landing page |
| `parochia.one/features` | Funkcie |
| `parochia.one/pricing` | Cenník |
| `parochia.one/about` | O nás |

### Auth
| URL | Popis |
|-----|-------|
| `parochia.one/login` | Prihlásenie |
| `parochia.one/register` | Registrácia |

### Farnosti (verejné)
| URL | Popis |
|-----|-------|
| `parochia.one/[slug]` | Homepage farnosti |
| `parochia.one/[slug]/news` | Aktuality |
| `parochia.one/[slug]/events` | Udalosti |
| `parochia.one/[slug]/masses` | Sv. omše |
| `parochia.one/[slug]/contact` | Kontakt |

### Dashboard (admin)
| URL | Popis |
|-----|-------|
| `parochia.one/dashboard` | Prehľad |
| `parochia.one/dashboard/posts` | Príspevky |
| `parochia.one/dashboard/events` | Udalosti |
| `parochia.one/dashboard/masses` | Omše |
| `parochia.one/dashboard/media` | Médiá |
| `parochia.one/dashboard/settings` | Nastavenia |

---

## ❓ Otvorené otázky

> [!IMPORTANT]
> Prosím, odpovedz na tieto otázky:

### 1. Hosting
Kde bude produkcia hostovaná?
- [ ] Vercel (odporúčané pre Next.js)
- [ ] VPS/vlastný server
- [ ] Iné

### 2. Supabase
- Máš už Supabase projekt vytvorený?
- Ak áno, môžeš zdieľať credentials?

### 3. Umami Cloud
- Máš Umami účet?
- Website ID?

### 4. Multi-tenant model
Ako chceš riešiť viac farností?
- [ ] Subdomény: `svmartin.parochia.one`
- [ ] Path-based: `parochia.one/svmartin`
- [ ] Vlastné domény: `farnost.sk` → mapovanie

### 5. UI štýl
- [ ] Klasický / sakrálny (tmavé farby, serif fonty)
- [ ] Moderný / čistý (svetlé, sans-serif)
- [ ] Neutrálny (nech si farnosti vyberú)

### 6. Funkcie pre MVP
Ktoré sú must-have pre prvú verziu?
- [ ] Aktuality/Novinky
- [ ] Sv. omše
- [ ] Udalosti/Kalendár
- [ ] Kontaktný formulár
- [ ] Galéria
- [ ] Iné: ___

### 7. Editor obsahu
Aký editor pre písanie príspevkov?
- [ ] Jednoduchý (textarea + markdown)
- [ ] Rich text (TipTap, TinyMCE)
- [ ] Block editor (Notion-like)

### 8. Prepojenie s mobil_parochia
- Je to existujúca mobilná app?
- Potrebujeme API kompatibilitu?

---

**Čakám na tvoje odpovede pred pokračovaním!** 🙏
