'use client'

import { motion } from 'framer-motion'
import { useState } from 'react'
import { Phone, Mail, MapPin, Send, MessageSquare, ShieldCheck, Heart, Users, Headphones } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Card } from '@/components/ui/card'
import { toast } from 'sonner'
import Link from 'next/link'

export default function ContactPage() {
    const [isSubmitting, setIsSubmitting] = useState(false)
    const [formData, setFormData] = useState({
        firstName: '',
        lastName: '',
        email: '',
        message: '',
        privacyConsent: false
    })

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        if (!formData.privacyConsent) {
            toast.error('Prosím, potvrďte súhlas so spracovaním osobných údajov.')
            return
        }

        setIsSubmitting(true)
        // Simulate API call
        await new Promise(resolve => setTimeout(resolve, 1500))
        setIsSubmitting(false)

        toast.success('Správa bola úspešne odoslaná! Odpovieme vám čo najskôr.')
        setFormData({
            firstName: '',
            lastName: '',
            email: '',
            message: '',
            privacyConsent: false
        })
    }

    const contactInfo = [
        {
            icon: <MapPin className="w-5 h-5" />,
            title: 'Adresa',
            details: (
                <>
                    <p className="font-semibold text-[var(--color-foreground)]">Parochia.one / lectio.one</p>
                    <p className="text-[var(--color-muted)] text-sm">
                        Jána Kalinčiaka 1<br />
                        010 01 Žilina
                    </p>
                </>
            )
        },
        {
            icon: <Phone className="w-5 h-5" />,
            title: 'Telefón',
            details: (
                <a href="tel:+421903982982" className="text-[var(--color-primary)] hover:underline font-medium">
                    +421 903 982 982
                </a>
            )
        },
        {
            icon: <Mail className="w-5 h-5" />,
            title: 'Email',
            details: (
                <a href="mailto:info@lectio.one" className="text-[var(--color-primary)] hover:underline font-medium">
                    info@lectio.one
                </a>
            )
        }
    ]

    const quickContacts = [
        {
            icon: <Headphones className="w-6 h-6" />,
            title: 'Technická podpora',
            description: 'Problémy s aplikáciou, chyby, návrhy na zlepšenie'
        },
        {
            icon: <Heart className="w-6 h-6" />,
            title: 'Duchovné poradenstvo',
            description: 'Otázky o modlitbe, duchovnom raste'
        },
        {
            icon: <Users className="w-6 h-6" />,
            title: 'Partnerstvá',
            description: 'Spolupráca s farnosťami a organizáciami'
        },
        {
            icon: <MessageSquare className="w-6 h-6" />,
            title: 'Spätná väzba',
            description: 'Vaše skúsenosti a príbehy z modlitby'
        }
    ]

    return (
        <div className="min-h-screen bg-[var(--color-background)]">
            {/* Hero Section */}
            <section className="relative py-20 overflow-hidden bg-[var(--color-primary)] text-white">
                <div className="absolute inset-0 opacity-10">
                    <div className="absolute inset-0" style={{
                        backgroundImage: 'radial-gradient(circle at 2px 2px, white 1px, transparent 0)',
                        backgroundSize: '40px 40px'
                    }}></div>
                </div>

                <div className="relative max-w-4xl mx-auto px-4 text-center">
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.6 }}
                    >
                        <h1 className="text-4xl md:text-5xl font-bold mb-6">Kontakt</h1>
                        <p className="text-xl text-white/90 mb-8 max-w-2xl mx-auto">
                            Či už potrebujete technickú pomoc, máte otázky o modlitbe alebo chcete zdieľať svoju skúsenosť - neváhajte nás kontaktovať.
                        </p>
                    </motion.div>
                </div>
            </section>

            <div className="max-w-7xl mx-auto px-4 py-16 -mt-10">
                <div className="grid lg:grid-cols-3 gap-8">
                    {/* Left Column - Contact Info */}
                    <div className="lg:col-span-1 space-y-6">
                        <motion.div
                            initial={{ opacity: 0, x: -20 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ duration: 0.6, delay: 0.2 }}
                            className="space-y-6"
                        >
                            {/* Contact Details Card */}
                            <Card className="p-6 border-[var(--color-border)] shadow-xl bg-white/50 backdrop-blur-md">
                                <h3 className="text-xl font-bold text-[var(--color-foreground)] mb-6 flex items-center gap-2">
                                    <span className="text-[var(--color-primary)]">📍</span> Kontaktné informácie
                                </h3>
                                <div className="space-y-6">
                                    {contactInfo.map((item, i) => (
                                        <div key={i} className="flex gap-4">
                                            <div className="w-10 h-10 rounded-lg bg-[var(--color-primary)]/10 flex items-center justify-center text-[var(--color-primary)] shrink-0">
                                                {item.icon}
                                            </div>
                                            <div>
                                                <p className="text-xs font-semibold uppercase tracking-wider text-[var(--color-muted)] mb-1">
                                                    {item.title}
                                                </p>
                                                {item.details}
                                            </div>
                                        </div>
                                    ))}
                                </div>

                                <div className="mt-8 pt-6 border-t border-[var(--color-border)]">
                                    <div className="grid grid-cols-2 gap-4 text-sm">
                                        <div>
                                            <p className="text-[var(--color-muted)]">IČO</p>
                                            <p className="font-medium">55 97 15 21</p>
                                        </div>
                                        <div>
                                            <p className="text-[var(--color-muted)]">IBAN</p>
                                            <p className="font-medium text-[10px] break-all">SK42 7500 0000 0040 3515 6222</p>
                                        </div>
                                    </div>
                                </div>
                            </Card>

                            {/* Quick Contact Options */}
                            <div className="grid grid-cols-1 gap-4">
                                {quickContacts.map((item, i) => (
                                    <Card key={i} className="p-4 border-[var(--color-border)] hover:border-[var(--color-primary)]/50 transition bg-white/50 backdrop-blur-md flex gap-4 items-center">
                                        <div className="text-[var(--color-primary)] shrink-0">
                                            {item.icon}
                                        </div>
                                        <div>
                                            <h4 className="font-semibold text-sm">{item.title}</h4>
                                            <p className="text-xs text-[var(--color-muted)]">{item.description}</p>
                                        </div>
                                    </Card>
                                ))}
                            </div>
                        </motion.div>
                    </div>

                    {/* Right Column - Contact Form */}
                    <div className="lg:col-span-2">
                        <motion.div
                            initial={{ opacity: 0, x: 20 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ duration: 0.6, delay: 0.4 }}
                        >
                            <Card className="p-8 border-[var(--color-border)] shadow-xl bg-white">
                                <div className="mb-8">
                                    <h2 className="text-3xl font-bold text-[var(--color-foreground)] mb-2">Napíšte nám</h2>
                                    <p className="text-[var(--color-muted)]">Máte otázku alebo pripomienku? Radi vám odpovieme.</p>
                                </div>

                                <form onSubmit={handleSubmit} className="space-y-6">
                                    <div className="grid md:grid-cols-2 gap-6">
                                        <div className="space-y-2">
                                            <label className="text-sm font-medium">Meno</label>
                                            <Input
                                                placeholder="Meno"
                                                required
                                                value={formData.firstName}
                                                onChange={e => setFormData({ ...formData, firstName: e.target.value })}
                                                className="border-[var(--color-border)] focus:ring-[var(--color-primary)]"
                                            />
                                        </div>
                                        <div className="space-y-2">
                                            <label className="text-sm font-medium">Priezvisko</label>
                                            <Input
                                                placeholder="Priezvisko"
                                                required
                                                value={formData.lastName}
                                                onChange={e => setFormData({ ...formData, lastName: e.target.value })}
                                                className="border-[var(--color-border)] focus:ring-[var(--color-primary)]"
                                            />
                                        </div>
                                    </div>

                                    <div className="space-y-2">
                                        <label className="text-sm font-medium">Email na odpoveď</label>
                                        <Input
                                            type="email"
                                            placeholder="vas@email.sk"
                                            required
                                            value={formData.email}
                                            onChange={e => setFormData({ ...formData, email: e.target.value })}
                                            className="border-[var(--color-border)] focus:ring-[var(--color-primary)]"
                                        />
                                    </div>

                                    <div className="space-y-2">
                                        <label className="text-sm font-medium">Správa</label>
                                        <Textarea
                                            placeholder="Ako vám môžeme pomôcť?"
                                            rows={6}
                                            required
                                            value={formData.message}
                                            onChange={e => setFormData({ ...formData, message: e.target.value })}
                                            className="border-[var(--color-border)] focus:ring-[var(--color-primary)] resize-none"
                                        />
                                    </div>

                                    <div className="flex items-start gap-3">
                                        <input
                                            type="checkbox"
                                            id="privacy"
                                            required
                                            checked={formData.privacyConsent}
                                            onChange={e => setFormData({ ...formData, privacyConsent: e.target.checked })}
                                            className="mt-1 accent-[var(--color-primary)]"
                                        />
                                        <label htmlFor="privacy" className="text-sm text-[var(--color-muted)]">
                                            Súhlasím so spracovaním osobných údajov podľas{' '}
                                            <Link href="/privacy-policy" className="text-[var(--color-primary)] hover:underline font-medium">
                                                Zásad ochrany osobných údajov
                                            </Link>
                                            .*
                                        </label>
                                    </div>

                                    <Button
                                        type="submit"
                                        disabled={isSubmitting}
                                        className="w-full h-12 bg-[var(--color-primary)] hover:bg-[var(--color-primary-dark)] text-white font-bold text-lg rounded-xl shadow-lg shadow-[var(--color-primary)]/20 transition-all active:scale-95"
                                    >
                                        {isSubmitting ? (
                                            <motion.div
                                                animate={{ rotate: 360 }}
                                                transition={{ repeat: Infinity, duration: 1, ease: 'linear' }}
                                                className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full"
                                            />
                                        ) : (
                                            <>
                                                Odoslať správu <Send className="ml-2 w-5 h-5" />
                                            </>
                                        )}
                                    </Button>
                                </form>
                            </Card>
                        </motion.div>
                    </div>
                </div>
            </div>
        </div>
    )
}
