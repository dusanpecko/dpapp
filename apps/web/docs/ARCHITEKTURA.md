# 🏗️ Parochia.one - Architektúra systému

## Systémový prehľad

```mermaid
graph TB
    subgraph "Frontend (Next.js)"
        LP[Landing Page]
        PW[Parish Websites]
        DASH[Dashboard/Admin]
    end

    subgraph "Backend (Supabase)"
        AUTH[Authentication]
        DB[(PostgreSQL)]
        STORAGE[Storage]
        RT[Realtime]
    end

    subgraph "Analytics"
        UMAMI[Umami Cloud]
    end

    subgraph "Hosting"
        VERCEL[Vercel Edge]
    end

    LP --> VERCEL
    PW --> VERCEL
    DASH --> VERCEL
    
    VERCEL --> AUTH
    VERCEL --> DB
    VERCEL --> STORAGE
    
    LP -.-> UMAMI
    PW -.-> UMAMI
```

---

## Vrstvy aplikácie

### 1. Prezentačná vrstva (Frontend)
- **Next.js 15** s App Router
- Server Components pre SEO a výkon
- Client Components pre interaktivitu
- Tailwind CSS pre styling

### 2. Aplikačná vrstva (API)
- Next.js Route Handlers
- Server Actions pre formuláre
- Middleware pre auth a redirecty

### 3. Dátová vrstva (Supabase)
- PostgreSQL databáza
- Row Level Security (RLS)
- Realtime subscriptions
- Storage pre obrázky

### 4. Analytická vrstva
- Umami Cloud
- Privacy-friendly tracking
- Žiadne cookies

---

## Dátový model

```mermaid
erDiagram
    PARISHES ||--o{ USERS : has
    PARISHES ||--o{ POSTS : contains
    PARISHES ||--o{ EVENTS : schedules
    PARISHES ||--o{ MASSES : offers
    USERS ||--o{ POSTS : creates
    
    PARISHES {
        uuid id PK
        string name
        string slug UK
        string diocese
        jsonb address
        jsonb contacts
        jsonb settings
        timestamp created_at
    }
    
    USERS {
        uuid id PK
        uuid parish_id FK
        string email
        enum role
        jsonb profile
    }
    
    POSTS {
        uuid id PK
        uuid parish_id FK
        uuid author_id FK
        string title
        text content
        enum type
        timestamp published_at
    }
    
    EVENTS {
        uuid id PK
        uuid parish_id FK
        string title
        text description
        timestamp start_date
        timestamp end_date
    }
    
    MASSES {
        uuid id PK
        uuid parish_id FK
        int day_of_week
        time time
        string intention
    }
```

---

## Multi-tenant stratégia

### Prístup: Schema-based isolation
- Všetky farnosti v jednej schéme
- Izolácia cez `parish_id` a RLS
- Efektívne pre stovky farností

### URL štruktúra
| Typ | Príklad |
|-----|---------|
| Subdoména | `svmartin.parochia.one` |
| Cesta | `parochia.one/svmartin` |
| Vlastná doména | `farnost-svmartin.sk` |

---

## Bezpečnosť

### Authentication
- Supabase Auth (email/password, OAuth)
- JWT tokeny
- Secure HTTP-only cookies

### Authorization
- Row Level Security na úrovni DB
- Middleware kontrola v Next.js
- Role-based access (admin, editor, viewer)

### Príklad RLS policy
```sql
CREATE POLICY "Users can view own parish"
ON posts FOR SELECT
USING (parish_id = (
  SELECT parish_id FROM users WHERE id = auth.uid()
));
```

---

## Deployment

```mermaid
graph LR
    DEV[Development] --> |git push| GH[GitHub]
    GH --> |auto deploy| VERCEL[Vercel]
    VERCEL --> PROD[Production]
    
    subgraph "Environments"
        DEV
        STAGING[Staging]
        PROD
    end
```

### Environment premenné
```env
# Supabase
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=

# Umami
NEXT_PUBLIC_UMAMI_WEBSITE_ID=
NEXT_PUBLIC_UMAMI_URL=

# App
NEXT_PUBLIC_APP_URL=https://parochia.one
```

---

## Škálovateľnosť

| Metrika | Cieľ |
|---------|------|
| Farnosti | 100+ |
| Používatelia | 10,000+ |
| Denné návštevy | 50,000+ |
| Response time | < 200ms |

### Stratégie
- Edge caching (Vercel)
- ISR pre statický obsah
- Connection pooling (Supabase)
- CDN pre obrázky

---

**Posledná aktualizácia:** 25. január 2026
