import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Home, PlusCircle, Search } from 'lucide-react'

export default function NotFound() {
    return (
        <div className="min-h-screen bg-[#FAF9F6] flex flex-col items-center justify-center p-4 text-center">
            <div className="max-w-md w-full space-y-8 animate-in fade-in zoom-in duration-500">
                {/* Decorative Element */}
                <div className="relative mx-auto w-24 h-24 bg-white rounded-2xl shadow-xl flex items-center justify-center rotate-3 scale-110">
                    <span className="text-5xl">⛪</span>
                    <div className="absolute -top-2 -right-2 w-8 h-8 bg-[#7b2b3a] text-white rounded-full flex items-center justify-center font-bold text-sm shadow-lg">
                        404
                    </div>
                </div>

                <div className="space-y-4">
                    <h1 className="text-4xl font-bold text-[#1A1A1A] tracking-tight">
                        Stránka nenájdená
                    </h1>
                    <p className="text-lg text-muted-foreground leading-relaxed">
                        Zdá sa, že farnosť, ktorú hľadáte, ešte nemá vytvorený svoj web na našej platforme, alebo ste zadali nesprávnu adresu.
                    </p>
                </div>

                <div className="grid gap-3 pt-4">
                    <Button asChild className="bg-[#7b2b3a] hover:bg-[#5e212d] text-white h-12 text-md shadow-lg shadow-[#7b2b3a]/20">
                        <Link href="/" className="flex items-center gap-2">
                            <Home className="w-5 h-5" />
                            Späť na hlavnú stránku
                        </Link>
                    </Button>

                    <Button asChild variant="outline" className="h-12 text-md border-[#7b2b3a]/20 hover:bg-[#7b2b3a]/5 hover:text-[#7b2b3a]">
                        <Link href="/register" className="flex items-center gap-2">
                            <PlusCircle className="w-5 h-5" />
                            Vytvoriť web pre moju farnosť
                        </Link>
                    </Button>
                </div>

                <div className="pt-8 flex justify-center items-center gap-2 text-sm text-muted-foreground">
                    <Search className="w-4 h-4" />
                    <span>Skontrolujte preklepy v adrese (napr. zilina.parochia.one)</span>
                </div>

                <p className="text-xs text-muted-foreground/60 pt-12">
                    &copy; {new Date().getFullYear()} Parochia.one • Moderná platforma pre farnosti
                </p>
            </div>
        </div>
    )
}
