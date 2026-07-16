import { Badge } from '@/components/ui/badge'

interface StatusBadgeProps {
    status: string
}

export function StatusBadge({ status }: StatusBadgeProps) {
    const variants: Record<string, { label: string, color: string }> = {
        new: { label: 'Nový', color: 'bg-blue-100 text-blue-700 hover:bg-blue-100' },
        contacted: { label: 'Kontaktovaný', color: 'bg-yellow-100 text-yellow-700 hover:bg-yellow-100' },
        followup: { label: 'Follow-up', color: 'bg-orange-100 text-orange-700 hover:bg-orange-100' },
        interested: { label: 'Záujem', color: 'bg-purple-100 text-purple-700 hover:bg-purple-100' },
        demo: { label: 'Demo', color: 'bg-indigo-100 text-indigo-700 hover:bg-indigo-100' },
        registered: { label: 'Registrovaný', color: 'bg-green-100 text-green-700 hover:bg-green-100' },
        rejected: { label: 'Odmietol', color: 'bg-red-100 text-red-700 hover:bg-red-100' },
    }

    const config = variants[status] || { label: status, color: 'bg-gray-100 text-gray-700' }

    return (
        <Badge variant="outline" className={`border-0 ${config.color}`}>
            {config.label}
        </Badge>
    )
}
