import { getParishPages } from './actions'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Plus, FileText, Globe, MoreVertical, Trash2, Home as HomeIcon } from 'lucide-react'
import Link from 'next/link'
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger
} from '@/components/ui/dropdown-menu'
import { formatDate } from '@/lib/utils'

export default async function PagesPage() {
    const pages = await getParishPages()

    return (
        <div className="space-y-6">
            <div className="flex justify-between items-center">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight">Moje Stránky</h1>
                    <p className="text-[var(--color-muted)]">
                        Spravujte obsah a štruktúru vašej webstránky.
                    </p>
                </div>
                <Button asChild className="bg-[var(--color-primary)] hover:bg-[var(--color-primary-dark)]">
                    <Link href="/dashboard/pages/new">
                        <Plus className="mr-2 h-4 w-4" /> Vytvoriť stránku
                    </Link>
                </Button>
            </div>

            <Card>
                <CardHeader>
                    <CardTitle>Zoznam stránok</CardTitle>
                    <CardDescription>
                        Všetky podstránky, ktoré ste vytvorili pre vašu farnosť.
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    <div className="divide-y divide-[var(--color-border)]">
                        {pages.length === 0 ? (
                            <div className="py-12 text-center text-[var(--color-muted)]">
                                <FileText className="mx-auto h-12 w-12 opacity-20 mb-4" />
                                <p>Zatiaľ ste nevytvorili žiadne stránky.</p>
                                <Button variant="link" asChild className="mt-2 text-[var(--color-primary)]">
                                    <Link href="/dashboard/pages/new">Vytvorte svoju prvú stránku</Link>
                                </Button>
                            </div>
                        ) : (
                            pages.map((page) => (
                                <div key={page.id} className="py-4 flex items-center justify-between group">
                                    <div className="flex items-center gap-4">
                                        <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${page.is_homepage ? 'bg-amber-100 text-amber-600' : 'bg-slate-100 text-slate-500'}`}>
                                            {page.is_homepage ? <HomeIcon className="h-5 w-5" /> : <FileText className="h-5 w-5" />}
                                        </div>
                                        <div>
                                            <div className="flex items-center gap-2">
                                                <h3 className="font-semibold text-slate-900">{page.title}</h3>
                                                {page.is_homepage && (
                                                    <span className="text-[10px] bg-amber-100 text-amber-700 px-1.5 py-0.5 rounded font-bold uppercase tracking-wider">
                                                        Domovská
                                                    </span>
                                                )}
                                                {!page.is_published && (
                                                    <span className="text-[10px] bg-slate-100 text-slate-600 px-1.5 py-0.5 rounded font-bold uppercase tracking-wider">
                                                        Draft
                                                    </span>
                                                )}
                                            </div>
                                            <div className="flex items-center gap-3 text-xs text-[var(--color-muted)]">
                                                <span className="flex items-center gap-1">
                                                    <Globe className="h-3 w-3" /> /{page.slug}
                                                </span>
                                                <span>•</span>
                                                <span>Upravené {formatDate(page.updated_at)}</span>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="flex items-center gap-2">
                                        <Button variant="ghost" size="sm" asChild>
                                            <Link href={`/dashboard/pages/${page.id}`}>Upraviť</Link>
                                        </Button>
                                        <DropdownMenu>
                                            <DropdownMenuTrigger asChild>
                                                <Button variant="ghost" size="icon">
                                                    <MoreVertical className="h-4 w-4" />
                                                </Button>
                                            </DropdownMenuTrigger>
                                            <DropdownMenuContent align="end">
                                                <DropdownMenuItem asChild>
                                                    <Link href={`/dashboard/pages/${page.id}`}>
                                                        Otvoriť v editore
                                                    </Link>
                                                </DropdownMenuItem>
                                                {!page.is_homepage && (
                                                    <DropdownMenuItem>
                                                        Nastaviť ako domovskú
                                                    </DropdownMenuItem>
                                                )}
                                                <DropdownMenuItem className="text-red-600">
                                                    <Trash2 className="mr-2 h-4 w-4" /> Vymazať
                                                </DropdownMenuItem>
                                            </DropdownMenuContent>
                                        </DropdownMenu>
                                    </div>
                                </div>
                            ))
                        )}
                    </div>
                </CardContent>
            </Card>
        </div>
    )
}
