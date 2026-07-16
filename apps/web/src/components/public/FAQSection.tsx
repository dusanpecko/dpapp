'use client'

import React, { useState } from 'react'
import { Plus, Minus, HelpCircle, ChevronDown } from 'lucide-react'
import { motion, AnimatePresence } from 'framer-motion'
import { cn } from '@/lib/utils'

interface FAQItem {
    question: string
    answer: string
}

interface FAQSectionProps {
    title?: string
    items: FAQItem[]
    theme: {
        primaryColor: string
        primaryFont: string
        secondaryFont: string
    }
    background?: string
}

export function FAQSection({ title, items = [], theme, background }: FAQSectionProps) {
    const [openIndex, setOpenIndex] = useState<number | null>(0)

    return (
        <section
            className="py-24 px-6 overflow-hidden"
            style={{ backgroundColor: background }}
        >
            <div className="max-w-4xl mx-auto space-y-16">
                {title && (
                    <motion.div
                        initial={{ opacity: 0, y: 20 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        className="text-center space-y-4"
                    >
                        <h2 className="text-3xl md:text-5xl font-black text-slate-900 leading-tight" style={{ fontFamily: theme.primaryFont }}>
                            {title}
                        </h2>
                        <div className="w-24 h-1.5 mx-auto rounded-full" style={{ backgroundColor: theme.primaryColor }}></div>
                    </motion.div>
                )}

                <div className="space-y-4">
                    {items.length > 0 ? (
                        items.map((item, i) => {
                            const isOpen = openIndex === i
                            return (
                                <motion.div
                                    key={i}
                                    initial={{ opacity: 0, y: 20 }}
                                    whileInView={{ opacity: 1, y: 0 }}
                                    viewport={{ once: true }}
                                    transition={{ delay: i * 0.1 }}
                                    className={cn(
                                        "group bg-white rounded-[2rem] border transition-all duration-300 overflow-hidden",
                                        isOpen ? "border-slate-200 shadow-xl" : "border-slate-100 shadow-sm hover:border-slate-200"
                                    )}
                                >
                                    <button
                                        onClick={() => setOpenIndex(isOpen ? null : i)}
                                        className="w-full flex items-center justify-between p-8 md:p-10 text-left"
                                    >
                                        <div className="flex items-center gap-6">
                                            <div
                                                className={cn(
                                                    "w-12 h-12 rounded-2xl flex items-center justify-center transition-all duration-500",
                                                    isOpen ? "rotate-[360deg] shadow-lg" : "bg-slate-50 text-slate-400"
                                                )}
                                                style={{
                                                    backgroundColor: isOpen ? theme.primaryColor : undefined,
                                                    color: isOpen ? 'white' : undefined
                                                }}
                                            >
                                                <HelpCircle className="w-6 h-6" />
                                            </div>
                                            <span
                                                className={cn(
                                                    "text-xl font-bold tracking-tight transition-colors duration-300",
                                                    isOpen ? "text-slate-900" : "text-slate-600 group-hover:text-slate-900"
                                                )}
                                                style={{ fontFamily: theme.primaryFont }}
                                            >
                                                {item.question}
                                            </span>
                                        </div>
                                        <div className={cn(
                                            "w-8 h-8 rounded-full flex items-center justify-center transition-all duration-500 bg-slate-50",
                                            isOpen && "rotate-180 bg-slate-900 text-white"
                                        )}>
                                            <ChevronDown className="w-4 h-4" />
                                        </div>
                                    </button>

                                    <AnimatePresence>
                                        {isOpen && (
                                            <motion.div
                                                initial={{ height: 0, opacity: 0 }}
                                                animate={{ height: "auto", opacity: 1 }}
                                                exit={{ height: 0, opacity: 0 }}
                                                transition={{ duration: 0.4, ease: "easeInOut" }}
                                            >
                                                <div className="px-10 md:px-24 pb-10 md:pb-14">
                                                    <div className="h-px bg-slate-100 mb-8"></div>
                                                    <div
                                                        className="prose prose-slate prose-lg max-w-none text-slate-600 leading-relaxed"
                                                        style={{ fontFamily: theme.secondaryFont }}
                                                    >
                                                        {item.answer}
                                                    </div>
                                                </div>
                                            </motion.div>
                                        )}
                                    </AnimatePresence>
                                </motion.div>
                            )
                        })
                    ) : (
                        <div className="p-16 bg-slate-50 rounded-[3rem] border border-dashed border-slate-200 text-center italic text-slate-400">
                            Zatiaľ žiadne nahraté otázky.
                        </div>
                    )}
                </div>
            </div>
        </section>
    )
}
