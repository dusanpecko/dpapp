'use client'

import { Card, CardContent } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import {
    Edit,
    Droplet,
    UserCheck,
    CheckCircle,
    HeartHandshake,
    Shield,
    Crown,
    Users,
    ArrowRight,
    FileText,
    Image as ImageIcon
} from 'lucide-react'
import { useRouter } from 'next/navigation'
import Image from 'next/image'

// Map types to Icons, Labels and Gradient Colors
const SACRAMENT_CONFIG: Record<string, {
    label: string
    shortLabel: string
    icon: any
    gradient: string
    iconBg: string
}> = {
    baptism: {
        label: 'Sviatosť krstu',
        shortLabel: 'Krst',
        icon: Droplet,
        gradient: 'from-blue-500/10 to-cyan-500/5',
        iconBg: 'bg-gradient-to-br from-blue-500 to-cyan-500'
    },
    confirmation: {
        label: 'Sviatosť birmovania',
        shortLabel: 'Birmovanie',
        icon: Shield,
        gradient: 'from-red-500/10 to-orange-500/5',
        iconBg: 'bg-gradient-to-br from-red-500 to-orange-500'
    },
    eucharist: {
        label: 'Sviatosť eucharistie',
        shortLabel: 'Eucharistia',
        icon: Crown,
        gradient: 'from-amber-500/10 to-yellow-500/5',
        iconBg: 'bg-gradient-to-br from-amber-500 to-yellow-500'
    },
    penance: {
        label: 'Sviatosť zmierenia',
        shortLabel: 'Zmierenie',
        icon: HeartHandshake,
        gradient: 'from-purple-500/10 to-violet-500/5',
        iconBg: 'bg-gradient-to-br from-purple-500 to-violet-500'
    },
    anointing: {
        label: 'Sviatosť pomazania chorých',
        shortLabel: 'Pomazanie',
        icon: ActivityIcon,
        gradient: 'from-emerald-500/10 to-green-500/5',
        iconBg: 'bg-gradient-to-br from-emerald-500 to-green-500'
    },
    orders: {
        label: 'Sviatosť kňazstva',
        shortLabel: 'Kňazstvo',
        icon: UserCheck,
        gradient: 'from-slate-500/10 to-gray-500/5',
        iconBg: 'bg-gradient-to-br from-slate-600 to-gray-500'
    },
    matrimony: {
        label: 'Sviatosť manželstva',
        shortLabel: 'Manželstvo',
        icon: Users,
        gradient: 'from-pink-500/10 to-rose-500/5',
        iconBg: 'bg-gradient-to-br from-pink-500 to-rose-500'
    },
    marriage: {
        label: 'Sviatosť manželstva',
        shortLabel: 'Manželstvo',
        icon: Users,
        gradient: 'from-pink-500/10 to-rose-500/5',
        iconBg: 'bg-gradient-to-br from-pink-500 to-rose-500'
    },
    first_communion: {
        label: 'Prvé sväté prijímanie',
        shortLabel: 'Prijímanie',
        icon: Crown,
        gradient: 'from-amber-600/10 to-yellow-600/5',
        iconBg: 'bg-gradient-to-br from-amber-600 to-yellow-600'
    },
}

function ActivityIcon(props: any) {
    return (
        <svg
            {...props}
            xmlns="http://www.w3.org/2000/svg"
            width="24"
            height="24"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
        >
            <path d="M22 12h-4l-3 9L9 3l-3 9H2" />
        </svg>
    )
}

interface SacramentsListProps {
    sacraments: any[]
}

export function SacramentsList({ sacraments }: SacramentsListProps) {
    const router = useRouter()

    const handleEdit = (type: string) => {
        router.push(`/dashboard/sacraments/${type}`)
    }

    // Define main canonical types
    const mainTypes = ['baptism', 'confirmation', 'eucharist', 'penance', 'anointing', 'orders', 'matrimony']

    // Filter config entries to what will actually be rendered
    const visibleEntries = Object.entries(SACRAMENT_CONFIG).filter(([type]) => {
        // Alias logic: only show alias if it has data
        if (type === 'marriage' || type === 'first_communion') {
            return sacraments.some(s => s.type === type)
        }
        // Special case: if 'marriage' has data, hide the placeholder 'matrimony' to avoid duplicates
        if (type === 'matrimony') {
            const hasAliasData = sacraments.some(s => s.type === 'marriage')
            const hasMainData = sacraments.some(s => s.type === 'matrimony')
            // Show matrimony only if it has its own data, or if marriage also has NO data (as a placeholder)
            if (hasAliasData && !hasMainData) return false
        }
        return true
    })

    // Calculate stats based on visible items
    const totalCount = visibleEntries.length
    const configuredCount = sacraments.filter(s => s.is_active).length

    return (
        <div className="space-y-6">
            {/* Stats Header */}
            <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                        <CheckCircle className="w-4 h-4 text-green-500" />
                        <span><strong className="text-foreground">{configuredCount}</strong> / {totalCount} sviatostí vygenerovaných</span>
                    </div>
                </div>
            </div>

            {/* Sacraments Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
                {visibleEntries.map(([type, config]) => {
                    const sacrament = sacraments.find(s => s.type === type)
                    const Icon = config.icon
                    const hasImage = !!sacrament?.image_url
                    const hasContent = !!sacrament?.content?.length

                    return (
                        <Card
                            key={type}
                            className={`
                                group relative overflow-hidden cursor-pointer
                                border-0 shadow-sm hover:shadow-xl
                                transition-all duration-300 ease-out
                                hover:-translate-y-1
                                bg-gradient-to-br ${config.gradient}
                                dark:bg-gradient-to-br dark:from-slate-900/50 dark:to-slate-800/30
                            `}
                            onClick={() => handleEdit(type)}
                        >
                            {/* Background Pattern */}
                            <div className="absolute inset-0 opacity-[0.03] dark:opacity-[0.02]">
                                <div className="absolute -right-8 -top-8 w-32 h-32 rounded-full bg-current" />
                                <div className="absolute -right-4 -bottom-4 w-24 h-24 rounded-full bg-current" />
                            </div>

                            <CardContent className="p-5 relative">
                                {/* Top Row: Icon + Status */}
                                <div className="flex items-start justify-between mb-4">
                                    <div className={`
                                        p-3 rounded-2xl shadow-lg
                                        ${config.iconBg}
                                        text-white
                                        group-hover:scale-110 transition-transform duration-300
                                    `}>
                                        <Icon className="w-6 h-6" />
                                    </div>

                                    {sacrament?.is_active ? (
                                        <Badge className="bg-green-500/10 text-green-600 border-0 text-xs font-medium">
                                            <CheckCircle className="w-3 h-3 mr-1" />
                                            Aktívne
                                        </Badge>
                                    ) : (
                                        <Badge variant="outline" className="text-muted-foreground border-dashed text-xs">
                                            Návrh
                                        </Badge>
                                    )}
                                </div>

                                {/* Title + Description */}
                                <div className="space-y-2 mb-4">
                                    <h3 className="font-semibold text-lg group-hover:text-primary transition-colors">
                                        {config.shortLabel}
                                    </h3>
                                    <p className="text-sm text-muted-foreground line-clamp-2 min-h-[40px]">
                                        {sacrament?.description || 'Kliknite pre pridanie informácií.'}
                                    </p>
                                </div>

                                {/* Content Indicators */}
                                <div className="flex items-center gap-3 mb-4">
                                    <div className={`flex items-center gap-1.5 text-xs ${hasContent ? 'text-foreground' : 'text-muted-foreground/50'}`}>
                                        <FileText className="w-3.5 h-3.5" />
                                        <span>{hasContent ? 'Obsah' : 'Bez obsahu'}</span>
                                    </div>
                                    <div className={`flex items-center gap-1.5 text-xs ${hasImage ? 'text-foreground' : 'text-muted-foreground/50'}`}>
                                        <ImageIcon className="w-3.5 h-3.5" />
                                        <span>{hasImage ? 'Obrázok' : 'Bez obrázka'}</span>
                                    </div>
                                </div>

                                {/* Image Preview (if exists) */}
                                {hasImage && (
                                    <div className="relative h-24 -mx-5 -mb-5 mt-2 overflow-hidden">
                                        <div className="absolute inset-0 bg-gradient-to-t from-background/80 to-transparent z-10" />
                                        <Image
                                            src={sacrament.image_url}
                                            alt={config.label}
                                            fill
                                            className="object-cover"
                                        />
                                    </div>
                                )}

                                {/* Hover Arrow */}
                                <div className="absolute bottom-4 right-4 opacity-0 group-hover:opacity-100 transition-opacity">
                                    <ArrowRight className="w-5 h-5 text-primary" />
                                </div>
                            </CardContent>
                        </Card>
                    )
                })}
            </div>
        </div>
    )
}
