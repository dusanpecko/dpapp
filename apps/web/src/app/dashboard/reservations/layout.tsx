import { Metadata } from 'next'

export const metadata: Metadata = {
    title: 'Rezervácie | Dashboard',
    description: 'Správa rezervácií a termínov',
}

export default function ReservationsLayout({
    children,
}: {
    children: React.ReactNode
}) {
    return (
        <div className="flex flex-col gap-6 p-6">
            <div>
                <h1 className="text-3xl font-bold tracking-tight">Rezervačný systém</h1>
                <p className="text-muted-foreground">Správa termínov, miestností a kňazov.</p>
            </div>

            {/* Future: Add main navigation tabs here if needed (Calendar, List, Settings) */}
            {/* For now, we rely on sidebar or sub-pages navigation */}

            <div className="flex-1">
                {children}
            </div>
        </div>
    )
}
