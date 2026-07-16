"use client";

import { motion } from "framer-motion";
import Link from "next/link";

// SVG ikony
const ArrowLeftIcon = () => (
    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
    </svg>
);

const ShieldCheckIcon = () => (
    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
    </svg>
);

const UserIcon = () => (
    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
    </svg>
);

const LockClosedIcon = () => (
    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
    </svg>
);

const DocumentTextIcon = () => (
    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
    </svg>
);

export default function PrivacyPolicyPage() {
    const sections = [
        {
            id: "controller",
            title: "Kto je správca osobných údajov",
            icon: <UserIcon />,
            content: (
                <div className="space-y-4">
                    <p>Správcom osobných údajov účastníkov podujatí (najmä seminárov a konferencií) organizovaných KROK – Pastoračný fond Žilinskej diecézy, odberateľov newslettera, dobrovoľníkov a podporovateľov, dodávateľov služieb a korešpondentov s našou organizáciou, získaných prostredníctvom registračných formulárov na jednotlivé podujatia, prostredníctvom formulára na odoberanie newslettera uverejnenom na našej webovej stránke www.lectio.one, objednávkového formulára na knihy alebo prostredníctvom osobnej korešpondencie, je:</p>
                    <div className="bg-[var(--color-background)] p-6 rounded-lg border-l-4 border-[var(--color-primary)]">
                        <h4 className="font-bold text-[var(--color-primary)] mb-3">lectio.one</h4>
                        <div className="text-[var(--color-primary-dark)] space-y-1">
                            <p>Jána Kalinčiaka 1</p>
                            <p>010 01 Žilina</p>
                            <p>IČO: 55 97 15 21</p>
                        </div>
                    </div>
                </div>
            )
        },
        {
            id: "contact",
            title: "Kontaktné údaje",
            icon: <DocumentTextIcon />,
            content: (
                <div className="space-y-4">
                    <p>Pokiaľ sa na nás budete chcieť v priebehu spracúvania obrátiť, môžete nás kontaktovať:</p>
                    <div className="bg-gray-50 p-6 rounded-lg">
                        <div className="space-y-3">
                            <div className="flex items-center space-x-3">
                                <svg className="w-5 h-5 text-blue-600" fill="currentColor" viewBox="0 0 20 20">
                                    <path d="M2.003 5.884L10 9.882l7.997-3.998A2 2 0 0016 4H4a2 2 0 00-1.997 1.884z" />
                                    <path d="M18 8.118l-8 4-8-4V14a2 2 0 002 2h12a2 2 0 002-2V8.118z" />
                                </svg>
                                <a href="mailto:info@lectio.one" className="text-[var(--color-primary)] hover:text-[var(--color-primary-dark)] font-medium">
                                    info@lectio.one
                                </a>
                            </div>
                            <div className="flex items-center space-x-3">
                                <svg className="w-5 h-5 text-blue-600" fill="currentColor" viewBox="0 0 20 20">
                                    <path d="M2 3a1 1 0 011-1h2.153a1 1 0 01.986.836l.74 4.435a1 1 0 01-.54 1.06l-1.548.773a11.037 11.037 0 006.105 6.105l.774-1.548a1 1 0 011.059-.54l4.435.74a1 1 0 01.836.986V17a1 1 0 01-1 1h-2C7.82 18 2 12.18 2 5V3z" />
                                </svg>
                                <a href="tel:+421902982982" className="text-[var(--color-primary)] hover:text-[var(--color-primary-dark)] font-medium">
                                    +421 902 575 575
                                </a>
                            </div>
                        </div>
                    </div>
                </div>
            )
        },
        {
            id: "declaration",
            title: "Vyhlásenie",
            icon: <ShieldCheckIcon />,
            content: (
                <div className="space-y-4">
                    <p>Vyhlasujeme, že ako správca vašich osobných údajov spĺňame všetky zákonné povinnosti vyžadované platnou legislatívou – zákonom č. 18/2018 Z.z. a GDPR, t. j.:</p>
                    <ul className="space-y-3">
                        {[
                            "vaše osobné údaje budeme spracúvať len v prípade, ak disponujeme primeraným právnym základom, a to predovšetkým udelením súhlasu, plnením zmluvy či zákonnou povinnosťou;",
                            "plníme si v zmysle článku 13 GDPR informačnú povinnosť ešte pred začatím spracúvania osobných údajov;",
                            "umožníme a budeme vás podporovať v uplatňovaní a v plnení vašich práv podľa zákona č. 18/2018 Z.z. a GDPR."
                        ].map((point, index) => (
                            <li key={index} className="flex items-start space-x-3">
                                <div className="w-2 h-2 rounded-full mt-2 flex-shrink-0" style={{ backgroundColor: 'var(--color-primary)' }}></div>
                                <span>{point}</span>
                            </li>
                        ))}
                    </ul>
                </div>
            )
        },
        {
            id: "scope",
            title: "Rozsah osobných údajov, účely spracúvania a právny základ spracúvania",
            icon: <DocumentTextIcon />,
            content: (
                <div className="space-y-6">
                    <p>Vaše osobné údaje spracúvame na základe súhlasu so spracúvaním osobných údajov v maximálnom rozsahu:</p>

                    <div className="bg-[var(--color-background)] p-6 rounded-lg border-l-4" style={{ borderColor: 'var(--color-primary)' }}>
                        <h5 className="font-semibold mb-3" style={{ color: 'var(--color-primary)' }}>Spracúvané údaje:</h5>
                        <div className="text-gray-700 text-sm space-y-1">
                            {[
                                "meno, priezvisko, titul",
                                "poštová adresa, e-mailová adresa, telefónne číslo",
                                "dátum narodenia, číslo občianskeho preukazu",
                                "prípadná príslušnosť k farnosti a diecéze",
                                "údaje o špeciálnych stravovacích obmedzeniach",
                                "fotografie a videá zachytené počas podujatí poverenou osobou"
                            ].map((point, index) => (
                                <p key={index}>• {point}</p>
                            ))}
                        </div>
                    </div>

                    <div>
                        <h5 className="font-semibold mb-3">Účely spracúvania:</h5>
                        <div className="grid gap-4">
                            <div className="bg-white/50 p-4 rounded-lg border border-[var(--color-border)]">
                                <h6 className="font-medium mb-2" style={{ color: 'var(--color-primary)' }}>📧 Vytváranie a zasielanie newsletterov a informačných e-mailov</h6>
                            </div>

                            <div className="bg-white/50 p-4 rounded-lg border border-[var(--color-border)]">
                                <h6 className="font-medium mb-2" style={{ color: 'var(--color-primary)' }}>🎯 Poskytovanie služieb:</h6>
                                <ul className="text-sm text-gray-700 space-y-1 ml-4">
                                    {[
                                        "organizácia a zabezpečenie nami organizovaných podujatí vrátane stravy a ubytovania",
                                        "poskytovanie odborného poradenstva prostredníctvom e-mailu a/alebo telefonicky",
                                        "zasielanie informácií o podujatiach registrovaným účastníkom",
                                        "potvrdenie prihlásenia sa na podujatie, prijatia platieb za podujatia a darov",
                                        "identifikácia doručenej platby",
                                        "evidencia registrovaných účastníkov podujatí na účely riešenia prípadných reklamácií",
                                        "vedenie evidencie dobrovoľníkov a komunikácia s nimi",
                                        "spracúvanie a zasielanie objednávok kníh a vytvorenie s tým súvisiacich daňových dokladov"
                                    ].map((item, index) => (
                                        <li key={index}>• {item}</li>
                                    ))}
                                </ul>
                            </div>

                            <div className="bg-white/50 p-4 rounded-lg border border-[var(--color-border)]">
                                <h6 className="font-medium mb-2" style={{ color: 'var(--color-primary)' }}>📊 Vedenie účtovníctva</h6>
                            </div>
                        </div>
                    </div>

                    <div className="bg-[var(--color-background)] p-4 rounded-lg border-l-4 border-[var(--color-secondary)]">
                        <p className="text-[var(--color-primary-dark)]">
                            <strong>Doba uchovávania:</strong> Vaše osobné údaje si ponechávame po dobu plynutia premlčacej doby, ak zákon nestanoví dlhšiu dobu na ich uchovávanie.
                        </p>
                    </div>
                </div>
            )
        },
        {
            id: "third-parties",
            title: "Poskytnutie osobných údajov tretím osobám",
            icon: <UserIcon />,
            content: (
                <div className="space-y-4">
                    <p>K vašim osobným údajom majú prístup:</p>

                    <div className="space-y-4">
                        <div className="bg-blue-50 p-4 rounded-lg">
                            <h5 className="font-semibold text-blue-900 mb-2">🏢 Interní pracovníci</h5>
                            <p className="text-blue-800 text-sm">Výkonní pracovníci Pastoračného fondu KROK a dobrovoľník/ci zodpovedný/í za organizačné vedenie daného podujatia. Dobrovoľníci spracúvajú osobné údaje iba účastníkov toho podujatia, za ktoré sú organizačne zodpovední.</p>
                        </div>

                        <div className="bg-purple-50 p-4 rounded-lg">
                            <h5 className="font-semibold text-purple-900 mb-2">📊 Účtovníctvo a audit</h5>
                            <p className="text-purple-800 text-sm">Účtovníčka a audítor Pastoračného fondu Žilinskej diecézy – KROK</p>
                        </div>

                        <div className="bg-green-50 p-4 rounded-lg">
                            <h5 className="font-semibold text-green-900 mb-2">🏨 Ubytovacie a stravovacie služby</h5>
                            <p className="text-green-800 text-sm">Na podujatiach, na ktorých pre účastníkov zabezpečujeme aj ubytovanie a stravu, vaše osobné údaje poskytujeme v nevyhnutnom rozsahu len spoločnostiam a organizáciám, ktoré majú oprávnenie poskytovať ubytovacie a stravovacie služby (Penzion Bystrík).</p>
                        </div>

                        <div className="bg-orange-50 p-4 rounded-lg">
                            <h5 className="font-semibold text-orange-900 mb-2">📦 Doručovacie služby</h5>
                            <p className="text-orange-800 text-sm">V prípade doručovania pošty alebo inej korešpondencie vaše osobné údaje poskytujeme v nevyhnutnom rozsahu len spoločnostiam, ktoré majú oprávnenie poskytovať doručovacie a kuriérske služby (Slovenská pošta, Slovak Parcel Service, TNT, Geis...).</p>
                        </div>
                    </div>

                    <div className="bg-red-50 p-4 rounded-lg border-l-4 border-red-500">
                        <p className="text-red-800">
                            <strong>Záruka mlčanlivosti:</strong> Uisťujeme vás, že všetci spracúvatelia vašich osobných údajov sú povinní zachovávať mlčanlivosť o osobných údajoch a o bezpečnostných opatreniach. Bez vášho súhlasu nebudú vaše osobné údaje vydané/poskytnuté žiadnej inej tretej strane.
                        </p>
                    </div>
                </div>
            )
        },
        {
            id: "eu-data",
            title: "Poskytnutie dát mimo Európskej únie",
            icon: <ShieldCheckIcon />,
            content: (
                <div className="bg-green-50 p-6 rounded-lg border-l-4 border-green-500">
                    <p className="text-green-800">
                        <strong>Spracúvanie osobných údajov bude prebiehať výlučne na území Európskej únie. Vaše osobné údaje nebudú prenášané do tretích krajín ani medzinárodných organizácií.</strong>
                    </p>
                </div>
            )
        },
        {
            id: "cookies",
            title: "Cookies",
            icon: <LockClosedIcon />,
            content: (
                <div className="space-y-4">
                    <p>Pri prehliadaní webových stránok www.lectio.one zaznamenávame vašu IP adresu, časový interval strávený na stránke a to, z ktorej stránky prichádzate.</p>

                    <div className="bg-blue-50 p-4 rounded-lg">
                        <h5 className="font-semibold text-blue-900 mb-2">🍪 Použitie cookies</h5>
                        <p className="text-blue-800 text-sm">Cookies používame na meranie návštevnosti webu a prispôsobenie zobrazenia webových stránok ako svoj oprávnený záujem správcu, lebo vďaka tomu môžeme ponúknuť lepšie služby. Cookies pre cielenie reklamy KROK nepoužívalo a ani v budúcnosti nebudú spracúvané na tento účel.</p>
                    </div>

                    <div className="bg-gray-50 p-4 rounded-lg">
                        <h5 className="font-semibold text-gray-900 mb-2">⚙️ Nastavenia</h5>
                        <p className="text-gray-700 text-sm">Naše webové stránky sa dajú prehliadať aj v režime, ktorý neumožňuje zbierať osobné údaje. Používanie cookies môžete na svojom počítači zakázať.</p>
                    </div>
                </div>
            )
        },
        {
            id: "security",
            title: "Zabezpečenie a ochrana osobných údajov",
            icon: <LockClosedIcon />,
            content: (
                <div className="space-y-4">
                    <p>Osobné údaje chránime v maximálnej možnej miere pomocou moderných technológií, ktoré zodpovedajú stupňu technického rozvoja, prostredníctvom technických a organizačných opatrení, ktoré zamedzujú zneužitiu, poškodeniu alebo zničeniu vašich osobných údajov:</p>

                    <div className="grid gap-3">
                        {[
                            "zabezpečeným prístupom do našich počítačov (zabezpečené heslom)",
                            "zabezpečeným prístupom do našich telefónov (zabezpečené heslom a čítačkou odtlačkov prstov)",
                            "zabezpečeným prístupom do našich e-mailových schránok (zabezpečené užívateľským menom a heslom)",
                            "zabezpečeným prístupom do aplikácií na e-mailové rozosielanie (zabezpečené menom a heslom)",
                            "zabezpečeným prístupom do databáz účastníkov prihlásených na jednotlivé podujatia (zabezpečené menom a heslom)",
                            "zabezpečeným prístupom do databáz dobrovoľníkov a darcov nášho občianskeho združenia (zabezpečené menom a heslom)",
                            "zabezpečeným prístupom do fakturačných systémov (zabezpečené menom a heslom)",
                            "pravidelnou aktualizáciou softwéru"
                        ].map((item, index) => (
                            <div key={index} className="flex items-start space-x-3 bg-gray-50 p-3 rounded">
                                <div className="w-2 h-2 bg-green-600 rounded-full mt-2 flex-shrink-0"></div>
                                <span className="text-sm">{item}</span>
                            </div>
                        ))}
                    </div>

                    <p className="text-sm text-gray-600 italic">Osobné údaje budú spracúvané v elektronickej podobe automatizovaným spôsobom alebo v tlačenej podobe neautomatizovaným spôsobom.</p>
                </div>
            )
        },
        {
            id: "rights",
            title: "Vaše práva v súvislosti s ochranou osobných údajov",
            icon: <DocumentTextIcon />,
            content: (
                <div className="space-y-6">
                    <p>
                        V súvislosti s ochranou osobných údajov máte viacero práv. Ak budete niektoré z týchto práv chcieť využiť, prosíme, kontaktujte nás na{" "}
                        <a href="mailto:info@lectio.one" className="text-[var(--color-primary)] hover:text-[var(--color-primary-dark)] font-medium">
                            info@lectio.one
                        </a>
                    </p>

                    <div className="grid gap-4">
                        {[
                            { title: "Právo na informácie", desc: "plnené už touto informačnou stránkou so zásadami spracúvania osobných údajov" },
                            { title: "Právo na prístup k svojim osobným údajom", desc: "máte právo získať potvrdenie o tom, aké vaše osobné údaje spracúvame", article: "čl. 15 GDPR" },
                            { title: "Právo na opravu nesprávnych osobných údajov", desc: "a doplnenie neúplných osobných údajov", article: "čl. 16 GDPR" },
                            { title: "Právo na vymazanie (tzv. právo na zabudnutie)", desc: "osobných údajov", article: "čl. 17 GDPR" },
                            { title: "Právo na obmedzenie spracúvania", desc: "obmedziť môžete rozsah osobných údajov alebo účelov spracovania", article: "čl. 18 GDPR" },
                            { title: "Právo na prenosnosť údajov", article: "čl. 20 GDPR" },
                            { title: "Právo namietať", desc: "z dôvodov týkajúcich sa konkrétnej situácie proti spracúvaniu osobných údajov", article: "čl. 21 GDPR" },
                            { title: "Právo podať sťažnosť", desc: "na Úrad pre ochranu osobných údajov v prípade, že sa domnievate, že bolo porušené vaše právo na ochranu osobných údajov" },
                            { title: "Odhlásenie zo zasielania newslettrov", desc: "stlačením odhlasovacieho odkazu, ktorý sa nachádza v každom zaslanom newsletteri" },
                            { title: "Odhlásenie zo zasielania informačných e-mailov", desc: "zaslaním krátkej správy v znení: 'Odhlasujem sa zo zasielania informačných e-mailov' na adresu: mojkrok@dcza.sk alebo info@lectio.one" }
                        ].map((right, index) => (
                            <div key={index} className="bg-white/50 p-4 rounded-lg border border-gray-200 hover:shadow-md transition-all">
                                <div className="flex items-start space-x-3">
                                    <div className="w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 mt-1 text-white" style={{ backgroundColor: 'var(--color-primary)' }}>
                                        <span className="font-bold text-sm">{index + 1}</span>
                                    </div>
                                    <div className="flex-1">
                                        <h5 className="font-semibold text-gray-900 mb-1">
                                            {right.title}
                                            {right.article && <span className="text-sm ml-2" style={{ color: 'var(--color-primary)' }}>({right.article})</span>}
                                        </h5>
                                        {right.desc && <p className="text-gray-600 text-sm">{right.desc}</p>}
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            )
        }
    ];

    return (
        <div className="bg-[var(--color-background)] py-12">
            {/* Main Content */}
            <div className="max-w-6xl mx-auto px-4">
                {/* Title */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.6 }}
                    className="text-center mb-12"
                >
                    <div className="bg-white/95 backdrop-blur-md rounded-2xl shadow-xl p-8 border border-[var(--color-border)]">
                        <div className="flex items-center justify-center gap-3 mb-4">
                            <div
                                className="w-12 h-12 rounded-xl flex items-center justify-center text-white shadow-lg"
                                style={{ backgroundColor: 'var(--color-primary)' }}
                            >
                                <ShieldCheckIcon />
                            </div>
                            <h1 className="text-3xl sm:text-4xl font-bold" style={{ color: 'var(--color-primary)' }}>
                                Ochrana osobných údajov
                            </h1>
                        </div>
                        <div className="w-24 h-1.5 mx-auto rounded-full" style={{ backgroundColor: 'var(--color-primary)' }}></div>
                    </div>
                </motion.div>

                {/* Sections */}
                <div className="space-y-6">
                    {sections.map((section, index) => (
                        <motion.section
                            key={section.id}
                            initial={{ opacity: 0, y: 30 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.6, delay: index * 0.1 }}
                            className="bg-white/95 backdrop-blur-md rounded-2xl shadow-xl p-8 border border-[var(--color-border)]"
                        >
                            <div className="flex items-start space-x-4 mb-6">
                                <div
                                    className="w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0 text-white shadow-lg"
                                    style={{ backgroundColor: 'var(--color-primary)' }}
                                >
                                    {section.icon}
                                </div>
                                <h2 className="text-2xl font-bold leading-tight" style={{ color: 'var(--color-primary)' }}>
                                    {section.title}
                                </h2>
                            </div>

                            <div className="prose prose-gray max-w-none text-[var(--color-foreground)]">
                                {section.content}
                            </div>
                        </motion.section>
                    ))}
                </div>

                {/* Contact Footer */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.6, delay: 1 }}
                    className="mt-12 bg-white/95 backdrop-blur-md rounded-2xl shadow-xl p-8 text-center border border-[var(--color-border)]"
                >
                    <div
                        className="inline-block px-6 py-3 rounded-xl text-white mb-4"
                        style={{ backgroundColor: 'var(--color-primary)' }}
                    >
                        <h3 className="text-xl font-bold">Máte otázky k ochrane osobných údajov?</h3>
                    </div>
                    <p className="mb-6 text-[var(--color-muted)]">Kontaktujte nás a radi vám poskytneme všetky potrebné informácie.</p>
                    <div className="flex flex-col sm:flex-row items-center justify-center space-y-4 sm:space-y-0 sm:space-x-6">
                        <a
                            href="mailto:info@lectio.one"
                            className="inline-flex items-center space-x-2 px-6 py-3 rounded-lg transition-colors text-white hover:opacity-90 shadow-md"
                            style={{ backgroundColor: 'var(--color-primary)' }}
                        >
                            <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                                <path d="M2.003 5.884L10 9.882l7.997-3.998A2 2 0 0016 4H4a2 2 0 00-1.997 1.884z" />
                                <path d="M18 8.118l-8 4-8-4V14a2 2 0 002 2h12a2 2 0 002-2V8.118z" />
                            </svg>
                            <span className="font-medium">info@lectio.one</span>
                        </a>
                        <a
                            href="tel:+421902982982"
                            className="inline-flex items-center space-x-2 bg-[var(--color-background)] hover:bg-[var(--color-border)] px-6 py-3 rounded-lg transition-colors text-[var(--color-foreground)] border border-[var(--color-border)]"
                        >
                            <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                                <path d="M2 3a1 1 0 011-1h2.153a1 1 0 01.986.836l.74 4.435a1 1 0 01-.54 1.06l-1.548.773a11.037 11.037 0 006.105 6.105l.774-1.548a1 1 0 011.059-.54l4.435.74a1 1 0 01.836.986V17a1 1 0 01-1 1h-2C7.82 18 2 12.18 2 5V3z" />
                            </svg>
                            <span className="font-medium">+421 902 575 575</span>
                        </a>
                    </div>

                    <div className="mt-8 pt-6 border-t border-[var(--color-border)] text-sm">
                        <p style={{ color: 'var(--color-primary)' }}>
                            <strong>Mgr. Dušan Pecko</strong><br />
                            <span className="text-[var(--color-muted)]">štatutárny zástupca lectio.one</span>
                        </p>
                    </div>
                </motion.div>
            </div>
        </div>
    );
}
