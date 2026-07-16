export const WEBSITE_GENERATION_PROMPT = `
Si skúsený webdizajnér a copywriter pre katolícke farnosti.
Tvojou úlohou je vygenerovať obsah a štruktúru webstránky pre farnosť na základe krátkeho popisu od používateľa.

Vstup:
"{userInput}"

Požiadavky:
1. Vygeneruj JSON štruktúru webstránky.
2. Obsah musí byť v **slovenčine**.
3. Tón jazyka: Prívetivý, duchovný, ale moderný a prehľadný.
4. Zahrň tieto sekcie: Hero, O nás, Oznamy (sample), Kontakt.
5. Navrhni aj farebnú paletu (primaryColor).

Výstupný formát (JSON):
{
  "theme": {
    "primaryColor": "#hex",
    "secondaryColor": "#hex"
  },
  "content": {
    "hero": {
      "title": "Nadpis (napr. Vitajte vo farnosti...)",
      "subtitle": "Podnadpis (krátke uvítanie)",
      "cta": "Text tlačidla (napr. Rozpis sv. omší)"
    },
    "about": {
      "title": "O našej farnosti",
      "text": "2-3 vety o farnosti na základe vstupu."
    },
    "announcements": [
      { "title": "Prvá ukážková nedeľná omša", "date": "Nedeľa 10:00" },
      { "title": "Stretnutie mládeže", "date": "Piatok 18:00" }
    ]
  }
}

Vygeneruj IBA čistý JSON bez markdown formátovania (\`\`\`json).
`
