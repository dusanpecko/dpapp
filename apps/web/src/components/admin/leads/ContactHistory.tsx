import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { format } from "date-fns"
import { sk } from "date-fns/locale"

// Define type for Contact
type Contact = {
    id: string
    contacted_at: string
    method: string
    subject?: string
    message?: string
    response_received: boolean
    response_text?: string
    response_sentiment?: string
    notes?: string
    contacted_by_user?: {
        email?: string
        first_name?: string
        last_name?: string
    }
}

export function ContactHistory({ contacts }: { contacts: Contact[] }) {
    if (!contacts || contacts.length === 0) {
        return (
            <Card>
                <CardHeader>
                    <CardTitle>História kontaktovania</CardTitle>
                </CardHeader>
                <CardContent>
                    <p className="text-muted-foreground text-sm">Zatiaľ žiadna história.</p>
                </CardContent>
            </Card>
        )
    }

    return (
        <Card>
            <CardHeader>
                <CardTitle>História kontaktovania</CardTitle>
            </CardHeader>
            <CardContent>
                <div className="space-y-8">
                    {contacts.map((contact) => (
                        <div key={contact.id} className="flex gap-4">
                            <Avatar className="h-9 w-9">
                                <AvatarFallback className="bg-primary/10 text-primary text-xs">
                                    {contact.contacted_by_user?.first_name?.[0] || 'A'}
                                </AvatarFallback>
                            </Avatar>
                            <div className="flex-1 space-y-1.5">
                                <div className="flex items-center justify-between">
                                    <div className="flex items-center gap-2">
                                        <span className="font-semibold text-sm">
                                            {contact.contacted_by_user?.first_name ? `${contact.contacted_by_user.first_name} ${contact.contacted_by_user.last_name || ''}` : 'Admin'}
                                        </span>
                                        <Badge variant="secondary" className="text-xs uppercase">
                                            {contact.method}
                                        </Badge>
                                        {contact.response_received && (
                                            <Badge variant="outline" className={
                                                contact.response_sentiment === 'positive' ? 'bg-green-50 text-green-700 border-green-200' :
                                                    contact.response_sentiment === 'negative' ? 'bg-red-50 text-red-700 border-red-200' :
                                                        'bg-gray-50 text-gray-700 border-gray-200'
                                            }>
                                                Odpoveď: {contact.response_sentiment || 'áno'}
                                            </Badge>
                                        )}
                                    </div>
                                    <span className="text-xs text-muted-foreground">
                                        {format(new Date(contact.contacted_at), "d. MMMM yyyy HH:mm", { locale: sk })}
                                    </span>
                                </div>

                                {contact.subject && (
                                    <p className="text-sm font-medium">{contact.subject}</p>
                                )}

                                {contact.message && (
                                    <p className="text-sm text-muted-foreground bg-muted/50 p-3 rounded-md whitespace-pre-wrap">
                                        {contact.message}
                                    </p>
                                )}

                                {contact.response_text && (
                                    <div className="mt-2 pl-4 border-l-2 border-primary/20">
                                        <p className="text-xs text-muted-foreground mb-1">Odpoveď:</p>
                                        <p className="text-sm italic text-foreground/80">
                                            "{contact.response_text}"
                                        </p>
                                    </div>
                                )}
                            </div>
                        </div>
                    ))}
                </div>
            </CardContent>
        </Card>
    )
}
