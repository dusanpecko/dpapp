'use client'

import { useState } from 'react'

interface TabsWrapperProps {
    generalTab: React.ReactNode
    addressTab: React.ReactNode
    billingTab: React.ReactNode
    structureTab: React.ReactNode
    peopleTab: React.ReactNode
    appearanceTab: React.ReactNode
    securityTab: React.ReactNode
    localizationTab: React.ReactNode
    smtpTab: React.ReactNode
    newsletterTab: React.ReactNode
    maintenanceTab: React.ReactNode
    reservationsTab: React.ReactNode
}

export function TabsWrapper({
    generalTab,
    addressTab,
    billingTab,
    structureTab,
    peopleTab,
    appearanceTab,
    securityTab,
    localizationTab,
    smtpTab,
    maintenanceTab,
    newsletterTab,
    reservationsTab,
}: TabsWrapperProps) {
    const [activeTab, setActiveTab] = useState('general')

    const tabBtnClass = (id: string) => `inline-flex items-center justify-center whitespace-nowrap rounded-sm px-3 py-1.5 text-sm font-medium transition-all ${activeTab === id ? 'bg-white text-black shadow-sm' : 'hover:text-black'}`

    return (
        <div className="space-y-6">
            <div className="overflow-x-auto pb-2">
                <div className="inline-flex h-10 items-center justify-center rounded-md bg-[var(--color-secondary)]/10 p-1 text-[var(--color-muted)]">
                    <button onClick={() => setActiveTab('general')} className={tabBtnClass('general')}>
                        Všeobecné
                    </button>
                    <button onClick={() => setActiveTab('address')} className={tabBtnClass('address')}>
                        Adresa
                    </button>
                    <button onClick={() => setActiveTab('structure')} className={tabBtnClass('structure')}>
                        Štruktúra
                    </button>
                    <button onClick={() => setActiveTab('people')} className={tabBtnClass('people')}>
                        Kňazi
                    </button>

                    <button onClick={() => setActiveTab('appearance')} className={tabBtnClass('appearance')}>
                        Vzhľad
                    </button>
                    <button onClick={() => setActiveTab('security')} className={tabBtnClass('security')}>
                        Bezpečnosť
                    </button>
                    <button onClick={() => setActiveTab('localization')} className={tabBtnClass('localization')}>
                        Lokalizácia
                    </button>
                    <button onClick={() => setActiveTab('smtp')} className={tabBtnClass('smtp')}>
                        Email / SMTP
                    </button>
                    <button onClick={() => setActiveTab('newsletter')} className={tabBtnClass('newsletter')}>
                        Newsletter
                    </button>
                    <button onClick={() => setActiveTab('billing')} className={tabBtnClass('billing')}>
                        Predplatné
                    </button>
                    <button onClick={() => setActiveTab('reservations')} className={tabBtnClass('reservations')}>
                        Rezervácie
                    </button>
                    <button onClick={() => setActiveTab('maintenance')} className={tabBtnClass('maintenance')}>
                        Údržba
                    </button>
                </div>
            </div>

            <div className={activeTab === 'general' ? 'block' : 'hidden'}>{generalTab}</div>
            <div className={activeTab === 'localization' ? 'block' : 'hidden'}>{localizationTab}</div>
            <div className={activeTab === 'address' ? 'block' : 'hidden'}>{addressTab}</div>
            <div className={activeTab === 'structure' ? 'block' : 'hidden'}>{structureTab}</div>
            <div className={activeTab === 'people' ? 'block' : 'hidden'}>{peopleTab}</div>
            <div className={activeTab === 'billing' ? 'block' : 'hidden'}>{billingTab}</div>
            <div className={activeTab === 'appearance' ? 'block' : 'hidden'}>{appearanceTab}</div>
            <div className={activeTab === 'security' ? 'block' : 'hidden'}>{securityTab}</div>
            <div className={activeTab === 'smtp' ? 'block' : 'hidden'}>{smtpTab}</div>
            <div className={activeTab === 'newsletter' ? 'block' : 'hidden'}>{newsletterTab}</div>
            <div className={activeTab === 'reservations' ? 'block' : 'hidden'}>{reservationsTab}</div>
            <div className={activeTab === 'maintenance' ? 'block' : 'hidden'}>{maintenanceTab}</div>
        </div>
    )
}
