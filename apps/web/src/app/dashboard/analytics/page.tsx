import { Suspense } from 'react';
import { createClient } from '@/lib/supabase/server';
import { getParishAnalytics } from '@/actions/umami';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Users, Eye, MousePointer2, Globe, Lock } from 'lucide-react';

export default async function AnalyticsPage() {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();

    if (!user) return null;

    const { data: profile } = await supabase
        .from('profiles')
        .select('parish_id, parishes(subscription_tier)')
        .eq('id', user.id)
        .single();

    if (!profile?.parish_id) {
        return (
            <div className="flex flex-col items-center justify-center min-h-[400px]">
                <h1 className="text-2xl font-bold">Analytics</h1>
                <p className="text-muted-foreground">Nemáte priradenú žiadnu farnosť.</p>
            </div>
        );
    }

    const subscriptionTier = (profile.parishes as any)?.subscription_tier || 'free';

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <h1 className="text-3xl font-bold tracking-tight">Analytika</h1>
            </div>

            <Suspense fallback={<div>Načítavam štatistiky...</div>}>
                <AnalyticsContent parishId={profile.parish_id} subscriptionTier={subscriptionTier} />
            </Suspense>
        </div>
    );
}

async function AnalyticsContent({ parishId, subscriptionTier }: { parishId: string; subscriptionTier: string }) {
    const data = await getParishAnalytics(parishId);
    const isFree = subscriptionTier === 'free';

    if (!data) {
        return (
            <Card>
                <CardContent className="pt-6">
                    <div className="flex flex-col items-center justify-center py-12 text-center">
                        <Globe className="h-12 w-12 text-muted-foreground mb-4" />
                        <h3 className="text-lg font-medium">Pripravujeme analytiku</h3>
                        <p className="text-sm text-muted-foreground max-w-sm">
                            Umami tracking kód sme práve nastavili. Prvé dáta sa zobrazia hneď, ako niekto navštívi vašu stránku.
                        </p>
                    </div>
                </CardContent>
            </Card>
        );
    }

    const { summary, topPages, referrers } = data;

    return (
        <div className="relative space-y-6">
            {isFree && (
                <div className="absolute inset-0 z-10 flex flex-col items-center justify-center bg-white/50 dark:bg-black/50 backdrop-blur-[4px] rounded-xl border border-dashed border-[var(--color-border)] p-6 pt-16 text-center">
                    <div className="w-16 h-16 bg-[var(--color-primary)]/10 rounded-full flex items-center justify-center mb-4">
                        <Lock className="h-8 w-8 text-[var(--color-primary)]" />
                    </div>
                    <h3 className="text-2xl font-bold mb-2">Prémiová Analytika</h3>
                    <p className="text-[var(--color-muted)] max-w-md mb-6">
                        Detailné štatistiky návštevnosti sú dostupné len pre predplatiteľov.
                        Prejdite na balík Premium a sledujte úspech vášho webu.
                    </p>
                    <a
                        href="/dashboard/settings"
                        className="bg-[var(--color-primary)] text-white px-6 py-2 rounded-lg font-medium hover:opacity-90 transition"
                    >
                        Získať Premium
                    </a>
                </div>
            )}

            <div className={isFree ? 'opacity-50 pointer-events-none select-none' : ''}>
                <div className="space-y-6">
                    {/* Stats Cards */}
                    <div className="grid gap-4 md:grid-cols-3">
                        <Card>
                            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                                <CardTitle className="text-sm font-medium">Návštevníci Dnes</CardTitle>
                                <Users className="h-4 w-4 text-muted-foreground" />
                            </CardHeader>
                            <CardContent>
                                <div className="text-2xl font-bold">{summary.today}</div>
                            </CardContent>
                        </Card>
                        <Card>
                            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                                <CardTitle className="text-sm font-medium">Tento Týždeň</CardTitle>
                                <Eye className="h-4 w-4 text-muted-foreground" />
                            </CardHeader>
                            <CardContent>
                                <div className="text-2xl font-bold">{summary.week}</div>
                            </CardContent>
                        </Card>
                        <Card>
                            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                                <CardTitle className="text-sm font-medium">Tento Mesiac</CardTitle>
                                <MousePointer2 className="h-4 w-4 text-muted-foreground" />
                            </CardHeader>
                            <CardContent>
                                <div className="text-2xl font-bold">{summary.month}</div>
                            </CardContent>
                        </Card>
                    </div>

                    <div className="grid gap-4 md:grid-cols-2">
                        {/* Top Pages */}
                        <Card>
                            <CardHeader>
                                <CardTitle>Najnavštevovanejšie stránky</CardTitle>
                            </CardHeader>
                            <CardContent>
                                <div className="space-y-4">
                                    {topPages.length > 0 ? (
                                        topPages.map((page: any, i: number) => (
                                            <div key={i} className="flex items-center justify-between">
                                                <span className="text-sm truncate mr-2" title={page.x}>
                                                    {page.x}
                                                </span>
                                                <span className="text-sm font-bold">{page.y}</span>
                                            </div>
                                        ))
                                    ) : (
                                        <p className="text-sm text-muted-foreground">Zatiaľ žiadne dáta</p>
                                    )}
                                </div>
                            </CardContent>
                        </Card>

                        {/* Zdroje */}
                        <Card>
                            <CardHeader>
                                <CardTitle>Zdroje návštevnosti</CardTitle>
                            </CardHeader>
                            <CardContent>
                                <div className="space-y-4">
                                    {referrers.length > 0 ? (
                                        referrers.map((ref: any, i: number) => (
                                            <div key={i} className="flex items-center justify-between">
                                                <span className="text-sm truncate mr-2" title={ref.x}>
                                                    {ref.x || 'Priama návšteva'}
                                                </span>
                                                <span className="text-sm font-bold">{ref.y}</span>
                                            </div>
                                        ))
                                    ) : (
                                        <p className="text-sm text-muted-foreground">Zatiaľ žiadne dáta</p>
                                    )}
                                </div>
                            </CardContent>
                        </Card>
                    </div>
                </div>
            </div>
        </div>
    );
}
