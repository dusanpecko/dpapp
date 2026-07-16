# Parochia.one - Upresňujúce rozhodnutia

## Nové rozhodnutia (25.1.2026 - update)

| Rozhodnutie | Hodnota |
|-------------|---------|
| **Editor** | Plate (free, neskôr možno Pro) |
| **Supabase** | Nová databáza v lectio projekte |
| **Backblaze B2** | Nový účet - vytvoríme |
| **Pilot** | Žilinská diecéza (*.dcza.sk) |
| **Jazyky** | sk, en, es (primárne) |
| **Priorita** | Web platforma → potom mobile |

---

## 🌐 Architektúra domén

### Odporúčanie: Jedna app, routing cez Next.js

```
parochia.one/                    → Marketing landing page
parochia.one/login               → Prihlásenie
parochia.one/dashboard           → Dashboard (admin panel)
parochia.one/dashboard/posts     → Správa článkov
parochia.one/dashboard/...       → Ďalšie sekcie

farnost-svmartin.dcza.sk         → Verejná stránka farnosti
farnost-teplice.dcza.sk          → Ďalšia farnosť
```

### Prečo NIE dashboard.parochia.one?

| Variant | Výhody | Nevýhody |
|---------|--------|----------|
| **Jedna doména** (odporúčam) | Jednoduchšie cookies/auth, menej DNS, lacnejšie SSL | - |
| Subdoména pre dashboard | Vizuálne oddelenie | Komplikovanejšie auth, CORS, cookies |

**Záver:** Všetko na `parochia.one`, dashboard je len `/dashboard` route.

---

## 🏛️ Multi-tenant domény

### Hierarchia

```
Úroveň 1: Diecéza
├── *.dcza.sk (Žilinská diecéza)
├── *.abke.sk (Košická arcidiecéza)
└── ...

Úroveň 2: Farnosť  
├── farnost-svmartin.dcza.sk (subdoména diecézy)
├── farasilinenka.sk (vlastná doména farnosti)
└── svmartin.parochia.one (fallback subdoména)
```

### Ako to funguje technicky

```
Vercel projekt: parochia.one
├── Wildcard doména: *.parochia.one
├── Vlastná doména: dcza.sk (+ wildcard *.dcza.sk)
└── Vlastné domény farností: farasilinenka.sk

Next.js middleware:
→ Rozpozná hostname
→ Načíta parish config z DB
→ Renderuje správnu stránku
```

### Databázový model

```sql
-- Diecézy
CREATE TABLE dioceses (
  id UUID PRIMARY KEY,
  name TEXT NOT NULL,          -- "Žilinská diecéza"
  slug TEXT UNIQUE NOT NULL,   -- "dcza"
  domain TEXT,                 -- "dcza.sk"
  settings JSONB
);

-- Farnosti
CREATE TABLE parishes (
  id UUID PRIMARY KEY,
  diocese_id UUID REFERENCES dioceses(id),
  name TEXT NOT NULL,
  slug TEXT NOT NULL,          -- "farnost-svmartin"
  subdomain TEXT,              -- "farnost-svmartin" (pre *.dcza.sk)
  custom_domain TEXT,          -- "farasilinenka.sk"
  settings JSONB,
  UNIQUE(diocese_id, slug)
);
```

---

## 💰 Spravodlivé financovanie

### Návrh: PPP (Purchasing Power Parity)

| Krajina | Cenový koeficient | Pro cena |
|---------|-------------------|----------|
| Švajčiarsko, Nemecko | 1.0 | 9.99€ |
| Slovensko, Česko | 0.5 | 4.99€ |
| Poľsko, Maďarsko | 0.4 | 3.99€ |
| Afrika, Ázia | 0.2 | 1.99€ |

### Implementácia
- Stripe supports multiple prices per product
- Geo-lokácia podľa IP alebo billing address
- Možnosť manuálneho override pre diecézy

---

## 🎯 Jednoduché pre kňazov

### Princípy UX

1. **Minimum kliknutí** - Všetko dôležité max 2 kliky
2. **Wizards** - Krokové sprievodcovia pre setup
3. **Predvolby** - Smart defaults (liturgické farby, sviatky...)
4. **Vizuálne** - Drag-drop, WYSIWYG, nie kód
5. **Mobilné** - Dashboard použiteľný aj na telefóne
6. **Pomoc** - Kontextové tipy, video tutoriály

### Dashboard štruktúra (jednoduchá)

```
📊 Prehľad           ← Jedna stránka so všetkým dôležitým
📝 Obsah             ← Články, oznamy
⛪ Omše              ← Rozvrh sv. omší  
📅 Udalosti          ← Kalendár
📸 Galéria           ← Fotky
📧 Newsletter        ← Emaily
⚙️ Nastavenia        ← Config farnosti
```

---

## ✅ Aktualizovaný súhrn

| Aspekt | Rozhodnutie |
|--------|-------------|
| App architektúra | Jedna doména (parochia.one) |
| Farnostné stránky | Wildcard subdomény + vlastné domény |
| Pilot | *.dcza.sk (Žilinská diecéza) |
| Jazyky | sk, en, es → potom ďalšie |
| Pricing | PPP model (fair pricing) |
| UX | Maximum jednoduchost pre kňazov |
| Priorita | Web → Mobile |

---

**Ďalší krok:** Vytvoríme databázový model v Supabase?
