import Link from 'next/link'
import { MapPin, Phone, Mail, Facebook, Instagram, Youtube, Twitter, MessageCircle, FileText, ShieldCheck, ExternalLink, Calendar, Heart } from 'lucide-react'
import { UpcomingEvents } from '@/components/public/UpcomingEvents'

interface ParishFooterProps {
    parish: any // TODO: Type with Parish from DB
}

export async function ParishFooter({ parish }: ParishFooterProps) {
    const settings = parish.settings || {}
    const socialLinks = settings.socialLinks || {}
    const footerConfig = settings.footer || {
        enabled: true,
        layout: 'columns',
        columns: []
    }
    const theme = settings.theme || { primaryColor: '#000000' }

    if (!footerConfig.enabled) return null

    const renderItemContent = (item: any) => {
        switch (item.type) {
            case 'contact':
                return (
                    <div className="space-y-4 text-sm text-slate-400">
                        <div className="flex items-start gap-3">
                            <MapPin className="w-5 h-5 mt-0.5 shrink-0 text-[var(--color-primary)]" />
                            <div>
                                <p className="font-semibold text-white">{parish.name}</p>
                                <p>
                                    {parish.address?.street}<br />
                                    {parish.address?.zip} {parish.address?.city}
                                </p>
                            </div>
                        </div>
                        {parish.phone && (
                            <div className="flex items-center gap-3">
                                <Phone className="w-5 h-5 shrink-0 text-[var(--color-primary)]" />
                                <a href={`tel:${parish.phone}`} className="hover:text-white transition-colors">{parish.phone}</a>
                            </div>
                        )}
                        {parish.email && (
                            <div className="flex items-center gap-3">
                                <Mail className="w-5 h-5 shrink-0 text-[var(--color-primary)]" />
                                <a href={`mailto:${parish.email}`} className="hover:text-white transition-colors">{parish.email}</a>
                            </div>
                        )}
                    </div>
                )
            case 'links':
                return (
                    <ul className="space-y-3 text-sm text-slate-400">
                        <li>
                            <Link href="/announcements" className="hover:text-white transition-colors flex items-center gap-2 group">
                                <div className="w-1.5 h-1.5 rounded-full bg-[var(--color-primary)] group-hover:scale-150 transition-transform" />
                                Farské oznamy
                            </Link>
                        </li>
                        <li>
                            <Link href="/schedule" className="hover:text-white transition-colors flex items-center gap-2 group">
                                <div className="w-1.5 h-1.5 rounded-full bg-[var(--color-primary)] group-hover:scale-150 transition-transform" />
                                Bohoslužby
                            </Link>
                        </li>
                        <li>
                            <Link href="/history" className="hover:text-white transition-colors flex items-center gap-2 group">
                                <div className="w-1.5 h-1.5 rounded-full bg-[var(--color-primary)] group-hover:scale-150 transition-transform" />
                                O farnosti
                            </Link>
                        </li>
                    </ul>
                )
            case 'social':
                const hasSocial = Object.values(socialLinks).some(v => !!v)
                if (!hasSocial) return null
                return (
                    <div className="flex flex-wrap gap-2">
                        {socialLinks.facebook && (
                            <a href={socialLinks.facebook} target="_blank" rel="noopener noreferrer" className="p-2 rounded-lg bg-slate-800 text-slate-400 hover:bg-[var(--color-primary)] hover:text-white transition-all">
                                <Facebook className="w-5 h-5" />
                            </a>
                        )}
                        {socialLinks.instagram && (
                            <a href={socialLinks.instagram} target="_blank" rel="noopener noreferrer" className="p-2 rounded-lg bg-slate-800 text-slate-400 hover:bg-[var(--color-primary)] hover:text-white transition-all">
                                <Instagram className="w-5 h-5" />
                            </a>
                        )}
                        {socialLinks.youtube && (
                            <a href={socialLinks.youtube} target="_blank" rel="noopener noreferrer" className="p-2 rounded-lg bg-slate-800 text-slate-400 hover:bg-[var(--color-primary)] hover:text-white transition-all">
                                <Youtube className="w-5 h-5" />
                            </a>
                        )}
                        {socialLinks.twitter && (
                            <a href={socialLinks.twitter} target="_blank" rel="noopener noreferrer" className="p-2 rounded-lg bg-slate-800 text-slate-400 hover:bg-[var(--color-primary)] hover:text-white transition-all">
                                <Twitter className="w-5 h-5" />
                            </a>
                        )}
                        {socialLinks.whatsapp && (
                            <a href={`https://wa.me/${socialLinks.whatsapp.replace(/\+/g, '')}`} target="_blank" rel="noopener noreferrer" className="p-2 rounded-lg bg-slate-800 text-slate-400 hover:bg-[var(--color-primary)] hover:text-white transition-all">
                                <MessageCircle className="w-5 h-5" />
                            </a>
                        )}
                    </div>
                )
            case 'legal':
                return (
                    <div className="space-y-3 text-sm text-slate-400">
                        <div className="flex flex-col gap-2">
                            <Link href="/privacy-policy" className="flex items-center gap-2 hover:text-white transition-colors">
                                <ShieldCheck className="w-4 h-4 text-[var(--color-primary)]" /> Ochrana súkromia
                            </Link>
                            <Link href="/terms" className="flex items-center gap-2 hover:text-white transition-colors">
                                <FileText className="w-4 h-4 text-[var(--color-primary)]" /> Podmienky používania
                            </Link>
                        </div>
                    </div>
                )
            case 'text':
                return <p className="text-sm text-slate-400 leading-relaxed">{item.content}</p>
            case 'events':
                return (
                    <div className="opacity-90 grayscale hover:grayscale-0 transition-all">
                        <UpcomingEvents
                            parishId={parish.id}
                            parishSlug={parish.slug}
                            maxEvents={item.count || 3}
                            showSubscribe={false}
                            isCompact={true}
                        />
                    </div>
                )
            default:
                return null
        }
    }

    return (
        <footer
            className="relative bg-slate-900 overflow-hidden border-t border-slate-800"
            style={{ '--color-primary': theme.primaryColor } as React.CSSProperties}
        >
            {/* Decorative background blobs */}
            <div className="absolute inset-0 pointer-events-none overflow-hidden">
                <div className="absolute top-0 left-1/4 w-96 h-96 rounded-full mix-blend-screen filter blur-[100px] opacity-10 bg-[var(--color-primary)] translate-y-[-50%]"></div>
                <div className="absolute bottom-0 right-1/4 w-96 h-96 rounded-full mix-blend-screen filter blur-[100px] opacity-10 bg-[var(--color-primary)] translate-y-[50%]"></div>
            </div>

            <div className="relative z-10 max-w-7xl mx-auto px-4 pt-16 pb-8">
                {footerConfig.layout === 'columns' ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12 mb-16">
                        {(footerConfig.columns || []).slice(0, 4).map((col: any, colIdx: number) => (
                            <div key={colIdx} className="space-y-6">
                                {col.title && (
                                    <h4 className="text-lg font-bold text-white relative inline-block">
                                        {col.title}
                                        <div className="absolute -bottom-2 left-0 w-12 h-1 rounded-full bg-[var(--color-primary)]"></div>
                                    </h4>
                                )}
                                <div className="space-y-6 pt-2">
                                    {col.items?.map((item: any, itemIdx: number) => (
                                        <div key={itemIdx} className="space-y-2">
                                            {item.title && <h5 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">{item.title}</h5>}
                                            {renderItemContent(item)}
                                        </div>
                                    ))}
                                </div>
                            </div>
                        ))}
                    </div>
                ) : (
                    <div className="flex flex-col md:flex-row justify-between items-center gap-8 mb-16">
                        <div className="font-bold text-2xl flex items-center gap-3 text-white">
                            {settings.theme?.logoUrl ? (
                                <img
                                    src={settings.theme.logoUrl}
                                    alt={parish.name}
                                    className="h-12 w-auto object-contain"
                                />
                            ) : (
                                <span className="text-3xl">⛪</span>
                            )}
                            <span>{parish.name}</span>
                        </div>
                        <p className="text-sm text-slate-400">
                            © {new Date().getFullYear()} {parish.name} | Všetky práva vyhradené
                        </p>
                    </div>
                )}

                {/* Bottom Bar */}
                <div className="border-t border-slate-800 pt-8 flex flex-col md:flex-row justify-between items-center gap-4 text-xs text-slate-500">
                    <p>© {new Date().getFullYear()} {parish.name} | Všetky práva vyhradené</p>
                    <div className="flex items-center gap-2">
                        <span>Beží na</span>
                        <Link href="https://parochia.one" className="font-bold text-white hover:text-[var(--color-primary)] transition-colors flex items-center gap-1">
                            parochia.one <ExternalLink className="w-3 h-3" />
                        </Link>
                    </div>
                </div>
            </div>
        </footer>
    )
}
