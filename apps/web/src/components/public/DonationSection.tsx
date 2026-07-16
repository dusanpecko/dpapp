'use client'

import React from 'react'
import { motion } from 'framer-motion'
import { Heart, Landmark, Copy, Check, QrCode } from 'lucide-react'
import { cn } from '@/lib/utils'
import { toast } from 'sonner'

interface DonationSectionProps {
    title?: string
    description?: string
    iban?: string
    bic?: string
    bankName?: string
    qrCodeUrl?: string
    theme: {
        primaryColor: string
        primaryFont: string
        secondaryFont: string
    }
    background?: string
}

export function DonationSection({
    title,
    description,
    iban,
    bic,
    bankName,
    qrCodeUrl,
    theme,
    background
}: DonationSectionProps) {

    const copyToClipboard = (text: string, label: string) => {
        navigator.clipboard.writeText(text)
        toast.success(`${label} skopírovaný do schránky`)
    }

    return (
        <section
            className="py-24 px-6 overflow-hidden"
            style={{ backgroundColor: background }}
        >
            <div className="max-w-7xl mx-auto space-y-16">
                <div className="text-center space-y-6 max-w-3xl mx-auto">
                    {title && (
                        <motion.h2
                            initial={{ opacity: 0, y: 20 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true }}
                            className="text-4xl md:text-6xl font-black text-slate-900 leading-tight"
                            style={{ fontFamily: theme.primaryFont }}
                        >
                            {title}
                        </motion.h2>
                    )}
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        transition={{ delay: 0.1 }}
                        className="w-24 h-1.5 mx-auto rounded-full"
                        style={{ backgroundColor: theme.primaryColor }}
                    ></motion.div>
                    {description && (
                        <motion.p
                            initial={{ opacity: 0, y: 20 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true }}
                            transition={{ delay: 0.2 }}
                            className="text-xl text-slate-500 leading-relaxed font-medium"
                            style={{ fontFamily: theme.secondaryFont }}
                        >
                            {description}
                        </motion.p>
                    )}
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
                    {/* Bank Details Card */}
                    <motion.div
                        initial={{ opacity: 0, x: -30 }}
                        whileInView={{ opacity: 1, x: 0 }}
                        viewport={{ once: true }}
                        className="bg-white rounded-[3rem] p-10 md:p-14 shadow-xl border border-slate-100 space-y-10 relative overflow-hidden"
                    >
                        <div className="absolute top-0 right-0 w-64 h-64 bg-slate-50 rounded-full -mr-32 -mt-32 blur-3xl opacity-50"></div>

                        <div className="relative z-10 flex items-center gap-6 mb-4">
                            <div className="w-16 h-16 rounded-2xl bg-slate-50 flex items-center justify-center shadow-inner" style={{ color: theme.primaryColor }}>
                                <Landmark className="w-8 h-8" />
                            </div>
                            <div>
                                <h3 className="text-2xl font-bold text-slate-900 tracking-tight">Bankové spojenie</h3>
                                <p className="text-slate-400 text-xs font-bold uppercase tracking-widest leading-none mt-1">Podporte život našej farnosti</p>
                            </div>
                        </div>

                        <div className="relative z-10 space-y-6">
                            {bankName && (
                                <div className="space-y-1">
                                    <span className="text-xs font-bold text-slate-400 uppercase tracking-widest">Názov banky</span>
                                    <p className="text-xl font-bold text-slate-800">{bankName}</p>
                                </div>
                            )}

                            {iban && (
                                <div className="space-y-1 group">
                                    <span className="text-xs font-bold text-slate-400 uppercase tracking-widest flex items-center justify-between">
                                        IBAN
                                        <button
                                            onClick={() => copyToClipboard(iban, 'IBAN')}
                                            className="text-[var(--color-primary)] hover:underline flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity"
                                            style={{ color: theme.primaryColor }}
                                        >
                                            <Copy className="w-3 h-3" /> Kopírovať
                                        </button>
                                    </span>
                                    <div
                                        className="text-xl md:text-2xl font-black text-slate-900 tabular-nums break-all cursor-pointer p-6 bg-slate-50 rounded-3xl border border-slate-100 group-hover:bg-slate-100 transition-colors"
                                        onClick={() => copyToClipboard(iban, 'IBAN')}
                                    >
                                        {iban.match(/.{1,4}/g)?.join(' ')}
                                    </div>
                                </div>
                            )}

                            {bic && (
                                <div className="space-y-1 group inline-block pr-12">
                                    <span className="text-xs font-bold text-slate-400 uppercase tracking-widest flex items-center justify-between">
                                        SWIFT / BIC
                                    </span>
                                    <p
                                        className="text-xl font-bold text-slate-800 tabular-nums cursor-pointer hover:text-slate-900 transition-colors"
                                        onClick={() => copyToClipboard(bic, 'BIC')}
                                    >
                                        {bic}
                                    </p>
                                </div>
                            )}
                        </div>

                        <div className="relative z-10 pt-10 border-t border-slate-50 flex gap-4">
                            <div className="w-12 h-12 rounded-full bg-slate-50 flex items-center justify-center shrink-0">
                                <Heart className="w-6 h-6 animate-pulse" style={{ color: theme.primaryColor }} />
                            </div>
                            <p className="text-sm text-slate-400 leading-relaxed italic">
                                Úprimne ďakujeme za každý váš milodar, ktorý nám pomáha rozvíjať farské spoločenstvo a udržiavať naše chrámy. "Veselého darcu Boh miluje." (2 Kor 9, 7)
                            </p>
                        </div>
                    </motion.div>

                    {/* QR Code Card */}
                    <motion.div
                        initial={{ opacity: 0, x: 30 }}
                        whileInView={{ opacity: 1, x: 0 }}
                        viewport={{ once: true }}
                        className="bg-slate-900 rounded-[3rem] p-10 md:p-14 shadow-2xl relative overflow-hidden group h-full flex flex-col items-center justify-center text-center"
                    >
                        <div className="absolute inset-0 bg-gradient-to-br from-white/5 to-transparent pointer-events-none"></div>

                        <div className="relative z-10 space-y-12">
                            <div className="space-y-4">
                                <div className="w-20 h-20 rounded-3xl bg-white/10 flex items-center justify-center text-white mx-auto shadow-inner backdrop-blur-sm group-hover:scale-110 transition-transform duration-500">
                                    <QrCode className="w-10 h-10" />
                                </div>
                                <div>
                                    <h3 className="text-3xl font-bold text-white tracking-tight">QR Platba</h3>
                                    <p className="text-white/40 text-sm font-bold uppercase tracking-widest leading-none mt-2">Naskenujte v aplikácii vašej banky</p>
                                </div>
                            </div>

                            <div className="bg-white p-8 rounded-[2.5rem] shadow-2xl relative group-hover:rotate-1 transition-transform duration-500">
                                {qrCodeUrl ? (
                                    <img src={qrCodeUrl} alt="QR platba" className="w-48 h-48 mx-auto" />
                                ) : (
                                    <div className="w-48 h-48 bg-slate-50 rounded-2xl flex items-center justify-center text-slate-200 border-2 border-dashed border-slate-100">
                                        <QrCode className="w-24 h-24 opacity-20" />
                                    </div>
                                )}
                                <div className="absolute -top-4 -right-4 w-12 h-12 rounded-full bg-green-500 flex items-center justify-center shadow-lg text-white border-4 border-white">
                                    <Check className="w-6 h-6" />
                                </div>
                            </div>

                            <p className="text-white/50 text-sm max-w-xs mx-auto leading-relaxed">
                                Platba pomocou QR kódu je rýchla, bezpečná a šetrí vám čas s prepisovaním údajov.
                            </p>
                        </div>
                    </motion.div>
                </div>
            </div>
        </section>
    )
}
