import Link from 'next/link'

export default function HomePage() {
  return (
    <div className="min-h-screen bg-[var(--color-background)]">
      {/* Hero */}
      <section className="py-20 md:py-32">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h1 className="text-4xl md:text-6xl font-bold mb-6">
            Moderná platforma pre vašu{' '}
            <span className="text-[var(--color-primary)]">farnosť</span>
          </h1>
          <p className="text-xl text-[var(--color-muted)] mb-8 max-w-2xl mx-auto">
            Vytvorte profesionálnu webstránku pomocou AI za pár minút.
            Aktuality, sv. omše, udalosti, galéria a viac.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link
              href="/register"
              className="px-8 py-4 bg-[var(--color-primary)] text-white rounded-lg text-lg font-semibold hover:bg-[var(--color-primary-dark)] transition shadow-lg"
            >
              Začať zadarmo →
            </Link>
            <Link
              href="#demo"
              className="px-8 py-4 border border-[var(--color-border)] rounded-lg text-lg font-semibold hover:bg-[var(--color-border)] transition"
            >
              Pozrieť demo
            </Link>
          </div>
        </div>
      </section>

      {/* Features */}
      <section id="features" className="py-20 bg-white dark:bg-[#1A1A1A]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-3xl md:text-4xl font-bold text-center mb-12">
            Všetko pre vašu farnosť
          </h2>
          <div className="grid md:grid-cols-3 gap-8">
            {/* AI Builder */}
            <div className="p-6 rounded-xl border border-[var(--color-border)] hover:shadow-lg transition">
              <div className="w-12 h-12 bg-[var(--color-primary)]/10 rounded-lg flex items-center justify-center mb-4">
                <span className="text-2xl">🤖</span>
              </div>
              <h3 className="text-xl font-bold mb-2">AI generovanie stránok</h3>
              <p className="text-[var(--color-muted)]">
                Popíšte svoju farnosť a AI vytvorí krásnu profesionálnu stránku za pár sekúnd.
              </p>
            </div>

            {/* Simple */}
            <div className="p-6 rounded-xl border border-[var(--color-border)] hover:shadow-lg transition">
              <div className="w-12 h-12 bg-[var(--color-secondary)]/10 rounded-lg flex items-center justify-center mb-4">
                <span className="text-2xl">✨</span>
              </div>
              <h3 className="text-xl font-bold mb-2">Jednoduché ovládanie</h3>
              <p className="text-[var(--color-muted)]">
                Navrhnuté pre kňazov a dobrovoľníkov. Žiadne IT znalosti nie sú potrebné.
              </p>
            </div>

            {/* Modules */}
            <div className="p-6 rounded-xl border border-[var(--color-border)] hover:shadow-lg transition">
              <div className="w-12 h-12 bg-[var(--color-accent)]/10 rounded-lg flex items-center justify-center mb-4">
                <span className="text-2xl">🧩</span>
              </div>
              <h3 className="text-xl font-bold mb-2">Modulárny systém</h3>
              <p className="text-[var(--color-muted)]">
                Aktuality, sv. omše, udalosti, galéria, newsletter, birmovanci a viac.
              </p>
            </div>

            {/* Masses */}
            <div className="p-6 rounded-xl border border-[var(--color-border)] hover:shadow-lg transition">
              <div className="w-12 h-12 bg-[var(--color-primary)]/10 rounded-lg flex items-center justify-center mb-4">
                <span className="text-2xl">⛪</span>
              </div>
              <h3 className="text-xl font-bold mb-2">Rozvrh sv. omší</h3>
              <p className="text-[var(--color-muted)]">
                Prehľadný rozvrh bohoslužieb. Možnosť špeciálnych oznamov a zmien.
              </p>
            </div>

            {/* Multilang */}
            <div className="p-6 rounded-xl border border-[var(--color-border)] hover:shadow-lg transition">
              <div className="w-12 h-12 bg-[var(--color-secondary)]/10 rounded-lg flex items-center justify-center mb-4">
                <span className="text-2xl">🌍</span>
              </div>
              <h3 className="text-xl font-bold mb-2">Viacjazyčnosť</h3>
              <p className="text-[var(--color-muted)]">
                Slovenčina, angličtina, španielčina a ďalšie jazyky.
              </p>
            </div>

            {/* Mobile */}
            <div className="p-6 rounded-xl border border-[var(--color-border)] hover:shadow-lg transition">
              <div className="w-12 h-12 bg-[var(--color-accent)]/10 rounded-lg flex items-center justify-center mb-4">
                <span className="text-2xl">📱</span>
              </div>
              <h3 className="text-xl font-bold mb-2">Mobilná aplikácia</h3>
              <p className="text-[var(--color-muted)]">
                Natívna Flutter aplikácia pre iOS a Android (coming soon).
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl md:text-4xl font-bold mb-6">
            Pripravení začať?
          </h2>
          <p className="text-xl text-[var(--color-muted)] mb-8">
            Vytvorte webstránku pre vašu farnosť ešte dnes. Zadarmo.
          </p>
          <Link
            href="/register"
            className="inline-block px-8 py-4 bg-[var(--color-primary)] text-white rounded-lg text-lg font-semibold hover:bg-[var(--color-primary-dark)] transition shadow-lg"
          >
            Začať zadarmo →
          </Link>
        </div>
      </section>
    </div>
  )
}
