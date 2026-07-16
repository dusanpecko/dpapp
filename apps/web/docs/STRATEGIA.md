# 🏛️ Parochia.one - Strategický dokument

> **Platforma pre farnosti a kresťanské komunity**

---

## 📋 Prehľad projektu

| Položka | Hodnota |
|---------|---------|
| **Názov projektu** | Parochia.one |
| **Typ** | Webová platforma pre farnosti |
| **Technológie** | Next.js, Supabase, Umami Analytics |
| **Dátum vytvorenia** | 25. január 2026 |
| **Status** | 🟡 V príprave |

---

## 🎨 Vizuálna Identita (Branding)

Zjednotená s ekosystémom **Lectio.one**.

|  | **Parochia.one** (Farnosť) | **Lectio.one** (Modlitba) |
|--|----------------------------|---------------------------|
| **Primárna farba** | `#7b2b3a` (Bordová) 🍷 | `#40467b` (Modrá) 📘 |
| **Sekundárna farba** | `#944453` | `#686ea3` |
| **Písmo** | Inter | Inter |

---

## 🎯 Vízia a ciele

### Hlavná vízia
Vytvoriť modernú, jednotnú platformu pre farnosti, ktorá zjednoduší správu komunity, komunikáciu s veriacimi a digitálnu prezentáciu farnosti.

### Kľúčové ciele
- [ ] Poskytnúť farostiam jednoduchú správu webu
- [ ] Zjednotiť komunikáciu s veriacimi
- [ ] Digitalizovať farské procesy
- [ ] Vytvoriť komunitu prepojených farností

---

## 🛠️ Technický stack

### Frontend
| Technológia | Verzia | Účel |
|-------------|--------|------|
| **Next.js** | 15.x | Framework pre React aplikácie |
| TypeScript | 5.x | Typová bezpečnosť |
| Tailwind CSS | 4.x | Styling |

### Backend & Databáza
| Technológia | Účel |
|-------------|------|
| **Supabase** | Databáza (PostgreSQL), Auth, Storage, Realtime |

### Analytika & Monitoring
| Technológia | Účel |
|-------------|------|
| **Umami** (Cloud) | Webová analytika (GDPR compliant) |

---

## 📦 Funkčné moduly

### Fáza 1 - MVP (Core funkcionalita)
- [ ] **Autentifikácia** - Prihlásenie pre administrátorov farnosti
- [ ] **Dashboard** - Prehľad aktivít farnosti
- [ ] **Správa obsahu** - Aktuality, oznamy, články
- [ ] **Kalendár** - Farské udalosti a sviatky
- [ ] **Kontakty** - Základné informácie o farnosti

### Fáza 2 - Rozšírenia
- [ ] **Omše a bohoslužby** - Správa časov svätých omší
- [ ] **Farské oznamy** - Newsletter systém
- [ ] **Galéria** - Fotografie z farských udalostí
- [ ] **Dokumenty** - Zdieľanie farských dokumentov

### Fáza 3 - Pokročilé funkcie
- [ ] **Multi-tenant** - Podpora viacerých farností
- [ ] **Subdomény** - farnost.parochia.one
- [ ] **Šablóny** - Preddefinované dizajny
- [ ] **Integrácie** - Externé služby (YouTube live, atď.)

---

## 🗄️ Databázová štruktúra (Supabase)

### Základné entity

```
📁 Parishes (Farnosti)
├── id: UUID
├── name: string
├── slug: string (unique)
├── domain: string?
├── diocese: string
├── address: JSONB
├── contacts: JSONB
├── settings: JSONB
├── created_at: timestamp
└── updated_at: timestamp

📁 Users (Používatelia)
├── id: UUID (auth.users)
├── parish_id: UUID (FK)
├── role: enum (admin, editor, viewer)
├── profile: JSONB
└── ...

📁 Posts (Príspevky)
├── id: UUID
├── parish_id: UUID (FK)
├── title: string
├── content: text
├── type: enum (news, announcement, article)
├── published_at: timestamp?
├── author_id: UUID (FK)
└── ...

📁 Events (Udalosti)
├── id: UUID
├── parish_id: UUID (FK)
├── title: string
├── description: text
├── start_date: timestamp
├── end_date: timestamp?
├── location: string?
├── recurring: JSONB?
└── ...

📁 Masses (Sv. omše)
├── id: UUID
├── parish_id: UUID (FK)
├── day_of_week: int
├── time: time
├── intention: string?
├── special_date: date?
└── ...
```

---

## 📊 Analytika (Umami Cloud)

### Sledované metriky
- Návštevnosť jednotlivých farností
- Najpopulárnejší obsah
- Zdroje návštevnosti
- Aktívny čas používateľov

### GDPR Compliance
- ✅ Bez cookies
- ✅ Anonymné dáta
- ✅ EU hosting

---

## 🚀 Roadmapa

```
Q1 2026
├── ✅ Strategický dokument
├── [ ] Dizajn systém (UI/UX)
├── [ ] Databázový model v Supabase
└── [ ] Základná autentifikácia

Q2 2026
├── [ ] MVP - Core moduly
├── [ ] Prvá farnosť (pilot)
└── [ ] Spätná väzba a iterácie

Q3 2026
├── [ ] Rozšírené funkcie
├── [ ] Multi-tenant podpora
└── [ ] Verejný launch

Q4 2026
├── [ ] Škálovanie
├── [ ] Marketing
└── [ ] Premium funkcie
```

---

## 💡 Otvorené otázky

1. **Monetizácia** - Freemium model? Donácie? Mesačné predplatné?
2. **Hosting** - Vercel? Self-hosted?
3. **Multi-jazyk** - Slovenčina, Čeština, Poľština?
4. **Mobile app** - PWA alebo natívna?
5. **Integrácia s existujúcim systémom** - Prepojenie s mobil_parochia?

---

## 📝 Poznámky

> Toto je živý dokument, ktorý budeme priebežne aktualizovať počas vývoja projektu.

---

**Posledná aktualizácia:** 25. január 2026
