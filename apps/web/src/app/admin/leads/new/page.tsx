import { LeadForm } from '@/components/admin/leads/LeadForm'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'

export default function NewLeadPage() {
    return (
        <div className="max-w-4xl mx-auto py-6">
            <div className="mb-8">
                <h1 className="text-3xl font-bold">Pridať novú farnosť</h1>
                <p className="text-muted-foreground mt-1">
                    Vytvorte záznam pre potenciálnu alebo existujúcu farnosť.
                </p>
            </div>

            <LeadForm />
        </div>
    )
}
