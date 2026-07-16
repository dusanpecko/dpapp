# Audit Projektu Web Parochia

Dátum: 3. Február 2026
Verzia: 1.0

Tento dokument slúži ako prehľad aktuálneho stavu projektu, zoznam odporúčaných vylepšení (feature requestov) a bezpečnostných opatrení.

---

## 1. Súčasný Stav (Čo už máme)

Projekt je vo fáze **pokročilého MVP (Minimum Viable Product)** s veľmi silným základom pre SaaS platformu pre farnosti.

### Implementované Moduly:
- **🛠️ Page Builder**: Drag & drop editor pre tvorbu podstránok (aktuálne cca 10%, vývoj pozastavený do dokončenia hlavných modulov).
- **📅 Rezervačný Systém**: Komplexný systém pre rezervácie (spovede, stretnutia) s podporou viacerých kňazov, miestností a typov udalostí.
- **✉️ Newsletter**: Zber odberateľov, odosielanie hromadných emailov, custom dizajn.
- **⛪ Liturgický Kalendár & Omše**: Správa časov bohoslužieb a úmyslov svätých omší.
- **📢 Farské Oznamy (Posts)**: Blogový systém pre oznamy a novinky.
- **🖼️ Galéria**: Správa fotografií a albumov.
- **🛡️ GDPR & Súkromie**: Implementovaný funkčný cookie banner a správa dokumentov (prevzaté a overené z projektu Lectio).
- **⚙️ Nastavenia & Branding**: Pokročilá customizácia farnosti (logo, farby, kontakty).
- **🙏 Adorácie (Prihlasovanie)**: Špecializovaný modul pre prihlasovanie sa na nepretržitú adoráciu (sloty po hodinách). Bulk nastavenia rozvrhu, správa slotov a registrácií.
- **❤️ Modlitbová stena**: Miesto, kde môžu farníci pridávať úmysly modlitieb a ostatní môžu vyjadriť podporu. Kompletná administrácia a moderovanie úmyslov.
- **🌍 Multi-tenancy**: Podpora pre subdomény a vlastné domény pre každú farnosť.

### UX/UI Stav:
- **Moderný Dizajn**: Využitie Shadcn/ui a Tailwind CSS.
- **Mobile-First**: Väčšina komponentov optimalizovaná pre mobily (viď dnešný fix kalendára).
- **Premium Feel**: Dark mode footre, glassmorphism efekty, animácie.

---

## 2. Plán Rozvoja (Roadmap & Odporúčania)

Aby bol projekt pripravený na škálovanie a produkčnú prevádzku pre stovky farností, odporúčam nasledujúce kroky:

### 🔒 Bezpečnosť & Infraštruktúra (Critical)

1.  **Redis (Upstash / vlastný)**:
    -   **Prečo**: Potrebné pre *Rate Limiting* (ochrana pred DDoS a spamom v rezervačných a kontaktných formulároch).
    -   **Zdroj**: Použijeme už vyladenú implementáciu z projektu Lectio.
    -   **Cache**: Cachovanie ťažkých DB dopytov (napr. verejné stránky farností), aby sa odľahčila databáza.
2.  **Middleware Security Headers**:
    -   Implementovať prísne CSP (Content Security Policy), X-Frame-Options, X-Content-Type-Options.
3.  **Zálohovanie (Backups)**:
    -   Automatizované denné zálohy Supabase databázy.
    -   Zálohovanie používateľských súborov (obrázky v Storage).
4.  **Audit Logy**:
    -   Zaznamenávať, kto (ktorý admin) urobil akú zmenu v systéme (napr. "Admin X zmazal rezerváciu Y").

### 🚀 Nové Moduly (Feature Requests)

1.  **Liturgický Kalendár API (Automatizácia)**:
    -   Napojenie na externé API (napr. breviar.sk alebo podobné), ktoré automaticky stiahne liturgické čítania na daný deň. Kňaz by nemusel ručne vypisovať, aký je sviatok.
2.  **Farská Kancelária / CRM**:
    -   Evidencia sviatostí (krsty, sobáše, pohreby) - digitálna matrika (s prísnym dôrazom na bezpečnosť dát).
    -   Správa milodarov a potvrdenia pre dane.
3.  **Mobilná Aplikácia (React Expo)**:
    -   Vytvoriť natívnu aplikáciu pomocou React Native / Expo pre iOS a Android.
    -   Umožniť farníkom dostávať **Push Notifikácie** (namiesto SMS/mailov) o nových oznamoch (tým sa ušetria náklady na SMS).
4.  **Diskusné Fórum / Komunita**:
    -   Voliteľný modul pre farnosti, ktoré chcú budovať online komunitu (modulárne, s možnosťou vypnutia).
5.  **AI Magisterium & Kazateľský asistent**:
    -   **Integrácia Magisteria.ai**: Prepojenie s oficiálnymi dokumentmi Cirkvi pre overené odpovede na otázky viery.
    -   **Custom AI Sermon Assistant (RAG)**: Vlastný systém (podobne ako NotebookLM), ktorý využíva špecifické zdroje farnosti (predchádzajúce kázne, knihy, archívy) na generovanie nových zamyslení a kázní, čím zaručuje kontinuitu štýlu a teologickú presnosť.

---

## 3. Hodnotenie Projektu

Na základe analýzy kódu a funkcionality:

### ✅ Silné stránky (Pros):
-   **Kvalitný Tech Stack**: Next.js 14+ (App Router), TypeScript, Supabase, Tailwind. Toto je "industry standard" pre moderné web apps.
-   **Modularita**: Systém je navrhnutý tak, že sa dajú ľahko pridávať nové moduly bez rozbitia starých.
-   **Dizajn**: Vizuálne veľmi atraktívne, prekonáva väčšinu existujúcich "farských webov", ktoré sú často zastarané.

### ⚠️ Body na pozornosť (Cons):
-   **Testovanie**: Chýbajú automatizované E2E testy (Cypress/Playwright). Pri raste projektu bude manuálne testovanie (ako robíme teraz) neudržateľné.
-   **Chýbajúci Caching**: Pri vyššej záťaži môže byť priame dopytovanie Supabase pomalé/drahé. Redis je must-have pre škálovanie.

### 💰 Odhad Hodnoty:
Tento projekt má potenciál byť **SaaS platformou**.
-   **Funkčná hodnota**: Pre farnosť nahrádza potrebu platiť webdizajnéra, hosting, rezervačný systém a mailchimp osobitne.
-   **Stav**: Je to "Production Ready" pre pilotnú prevádzku (Beta).

### Celkové hodnotenie: **8.5 / 10**
(Body strhnuté hlavne za chýbajúce testy a caching/Redis infraštruktúru, čo je bežné v tejto fáze).

---

## 🧱 Ďalšie kroky pre vývojára:

1.  [ ] Nastaviť **Upstash Redis** (free tier stačí na začiatok).
2.  [ ] Implementovať **Rate Limiting** na API routes (`/api/reservation`, `/api/newsletter`).
3.  [ ] Pridať **automatizované testy** aspoň na kritické cesty (vytvorenie rezervácie).
