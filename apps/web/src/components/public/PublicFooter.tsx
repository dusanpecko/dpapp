'use client'

import Link from 'next/link'
import { motion } from 'framer-motion'
import { MapPin, Phone, Mail, FileText, ShieldCheck, Heart, Facebook, Instagram, Twitter, MessageCircle } from 'lucide-react'

export function PublicFooter() {
    return (
        <footer className="relative bg-slate-900 overflow-hidden">
            {/* Background Decoration */}
            <div className="absolute inset-0 opacity-5 pointer-events-none">
                <div className="absolute top-20 left-10 w-64 h-64 rounded-full blur-3xl bg-[var(--color-primary)]"></div>
                <div className="absolute bottom-20 right-10 w-80 h-80 rounded-full blur-3xl bg-[var(--color-primary-dark)]"></div>
            </div>

            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 relative z-10">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12">

                    {/* Brand & Mission */}
                    <div className="space-y-6">
                        <Link href="/" className="flex items-center gap-2 group">
                            <span className="text-3xl group-hover:scale-110 transition-transform">⛪</span>
                            <span className="font-bold text-2xl text-white">parochia.one</span>
                        </Link>
                        <p className="text-slate-400 text-sm leading-relaxed">
                            Moderná platforma pre farnosti, ktoré chcú budovať živé spoločenstvá v digitálnom veku.
                        </p>
                        <div className="flex items-center gap-4">
                            <a href="https://facebook.com" className="text-slate-400 hover:text-white transition-colors">
                                <Facebook className="w-5 h-5" />
                            </a>
                            <a href="https://instagram.com" className="text-slate-400 hover:text-white transition-colors">
                                <Instagram className="w-5 h-5" />
                            </a>
                            <a href="https://x.com" className="text-slate-400 hover:text-white transition-colors">
                                <Twitter className="w-5 h-5" />
                            </a>
                        </div>
                    </div>

                    {/* Contact Info */}
                    <div className="space-y-6">
                        <h4 className="text-lg font-bold text-white relative inline-block">
                            Kontakt
                            <div className="absolute -bottom-1 left-0 w-1/2 h-0.5 bg-[var(--color-primary)] rounded-full"></div>
                        </h4>
                        <div className="space-y-4 text-slate-400 text-sm">
                            <div className="flex items-start gap-3">
                                <MapPin className="w-5 h-5 text-[var(--color-primary)] shrink-0" />
                                <div>
                                    <p className="font-semibold text-white">parochia.one / lectio.one</p>
                                    <p>Jána Kalinčiaka 1</p>
                                    <p>010 01 Žilina</p>
                                </div>
                            </div>
                            <div className="flex items-center gap-3">
                                <Phone className="w-5 h-5 text-[var(--color-primary)] shrink-0" />
                                <a href="tel:+421903982982" className="hover:text-white transition-colors">+421 903 982 982</a>
                            </div>
                            <div className="flex items-center gap-3">
                                <Mail className="w-5 h-5 text-[var(--color-primary)] shrink-0" />
                                <a href="mailto:info@lectio.one" className="hover:text-white transition-colors">info@lectio.one</a>
                            </div>
                        </div>
                    </div>

                    {/* Legal Info */}
                    <div className="space-y-6">
                        <h4 className="text-lg font-bold text-white relative inline-block">
                            Právne informácie
                            <div className="absolute -bottom-1 left-0 w-1/2 h-0.5 bg-[var(--color-primary)] rounded-full"></div>
                        </h4>
                        <div className="space-y-3 text-slate-400 text-sm">
                            <p><span className="font-medium text-white">IČO:</span> 55 97 15 21</p>
                            <p><span className="font-medium text-white">DIČ:</span> -</p>
                            <div className="space-y-2">
                                <p className="font-medium text-white">IBAN:</p>
                                <p className="font-mono text-[10px] bg-slate-800 p-2 rounded border border-slate-700 select-all">
                                    SK42 7500 0000 0040 3515 6222
                                </p>
                            </div>
                        </div>
                    </div>

                    {/* Links */}
                    <div className="space-y-6">
                        <h4 className="text-lg font-bold text-white relative inline-block">
                            Užitočné odkazy
                            <div className="absolute -bottom-1 left-0 w-1/2 h-0.5 bg-[var(--color-primary)] rounded-full"></div>
                        </h4>
                        <ul className="space-y-3 text-sm">
                            <li>
                                <Link href="/contact" className="text-slate-400 hover:text-white transition-colors flex items-center gap-2 group">
                                    <MessageCircle className="w-4 h-4 text-slate-600 group-hover:text-[var(--color-primary)]" />
                                    Kontakt
                                </Link>
                            </li>
                            <li>
                                <Link href="/privacy-policy" className="text-slate-400 hover:text-white transition-colors flex items-center gap-2 group">
                                    <ShieldCheck className="w-4 h-4 text-slate-600 group-hover:text-[var(--color-primary)]" />
                                    Ochrana súkromia
                                </Link>
                            </li>
                            <li>
                                <Link href="/terms" className="text-slate-400 hover:text-white transition-colors flex items-center gap-2 group">
                                    <FileText className="w-4 h-4 text-slate-600 group-hover:text-[var(--color-primary)]" />
                                    Podmienky používania
                                </Link>
                            </li>
                            <li className="pt-4">
                                <div className="flex items-center gap-2 text-[var(--color-primary)] font-semibold italic">
                                    <Heart className="w-4 h-4 fill-current" />
                                    <span>LECTIO DIVINA</span>
                                </div>
                            </li>
                        </ul>
                    </div>
                </div>
            </div>

            {/* Bottom Bar */}
            <div className="border-t border-slate-800 bg-black/20">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
                    <div className="flex flex-col md:flex-row justify-between items-center gap-4">
                        <p className="text-[var(--color-muted)] text-xs">
                            © 2025 - {new Date().getFullYear()} Parochia.one | Všetky práva vyhradené
                        </p>
                        <div className="flex items-center gap-6">
                            <span className="text-[var(--color-muted)] text-[10px] uppercase tracking-widest">
                                Made with ❤️ in Žilina
                            </span>
                        </div>
                    </div>
                </div>
            </div>
        </footer>
    )
}
