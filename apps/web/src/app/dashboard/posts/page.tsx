import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Plus, Newspaper, Calendar, FileText, Globe } from 'lucide-react'
import { formatDate } from '@/lib/utils'
import { Badge } from '@/components/ui/badge'

import type { Post } from '@/types/database'

export default async function PostsPage() {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()

    if (!user) redirect('/login')

    const { data: rawProfile } = await supabase
        .from('profiles')
        .select('parish_id')
        .eq('id', user.id)
        .single()

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const profile = rawProfile as any
    const parishId = profile?.parish_id

    if (!parishId) redirect('/dashboard')

    // Fetch posts of type 'news'
    const { data: rawPosts, error } = await supabase
        .from('posts')
        .select('*')
        .eq('parish_id', parishId)
        .eq('type', 'news')
        .order('created_at', { ascending: false })

    const posts = rawPosts as Post[]

    if (error) {
        console.error(error)
    }

    return (
        <div className="p-6 max-w-7xl mx-auto space-y-8">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <div className="space-y-1">
                    <h1 className="text-3xl font-bold bg-gradient-to-r from-slate-900 to-slate-600 dark:from-white dark:to-slate-400 bg-clip-text text-transparent flex items-center gap-2">
                        <Newspaper className="w-8 h-8 text-blue-500" />
                        Príspevky (Blog)
                    </h1>
                    <p className="text-muted-foreground">Správa aktualít a článkov farnosti.</p>
                </div>
                <Link href="/dashboard/posts/new">
                    <Button className="rounded-xl shadow-lg shadow-blue-500/20">
                        <Plus className="w-4 h-4 mr-2" />
                        Pridať príspevok
                    </Button>
                </Link>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {(posts || []).map((post) => (
                    <Link
                        key={post.id}
                        href={`/dashboard/posts/${post.id}`}
                        className="group block"
                    >
                        <div className="h-full bg-white dark:bg-slate-900/50 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 transition-all duration-300 hover:shadow-xl hover:scale-[1.02] hover:border-blue-500/50 relative overflow-hidden">
                            <div className="absolute top-0 right-0 p-4 opacity-50 group-hover:opacity-100 transition-opacity">
                                <FileText className="w-24 h-24 text-slate-100 dark:text-slate-800 -mr-8 -mt-8 rotate-12" />
                            </div>

                            <div className="relative z-10 space-y-4">
                                <div className="flex justify-between items-start">
                                    <div className="space-y-1">
                                        <h3 className="font-bold text-lg leading-tight group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors line-clamp-2">
                                            {post.title}
                                        </h3>
                                        <div className="flex items-center gap-2 text-xs text-muted-foreground">
                                            <Calendar className="w-3.5 h-3.5" />
                                            {post.published_at ? formatDate(post.published_at) : 'Koncept'}
                                        </div>
                                    </div>
                                    <Badge variant={post.status === 'published' ? 'default' : 'secondary'} className={post.status === 'published' ? 'bg-green-500/10 text-green-600 dark:text-green-400 hover:bg-green-500/20 border-green-200 dark:border-green-800' : ''}>
                                        {post.status === 'published' ? 'Zverejnené' : 'Koncept'}
                                    </Badge>
                                </div>

                                <p className="text-sm text-muted-foreground line-clamp-3 min-h-[3rem]">
                                    {post.excerpt || 'Bez popisu...'}
                                </p>

                                <div className="pt-4 mt-auto border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
                                    <div className="flex -space-x-2">
                                        <div className="w-6 h-6 rounded-full bg-slate-100 dark:bg-slate-800 border-2 border-white dark:border-slate-900 flex items-center justify-center text-[10px] font-bold">
                                            🇸🇰
                                        </div>
                                        {post.translations && Object.keys(post.translations as any).length > 0 && (
                                            <div className="w-6 h-6 rounded-full bg-blue-100 dark:bg-blue-900 border-2 border-white dark:border-slate-900 flex items-center justify-center text-[10px] font-bold text-blue-600">
                                                <Globe className="w-3 h-3" />
                                            </div>
                                        )}
                                    </div>
                                    <span className="text-xs font-semibold text-blue-600 dark:text-blue-400 opacity-0 group-hover:opacity-100 transition-opacity translate-x-2 group-hover:translate-x-0 duration-300">
                                        Upraviť →
                                    </span>
                                </div>
                            </div>
                        </div>
                    </Link>
                ))}

                {/* Empty State */}
                {(!posts || posts.length === 0) && (
                    <div className="col-span-full py-12 text-center border-2 border-dashed border-slate-200 dark:border-slate-800 rounded-3xl bg-slate-50/50 dark:bg-slate-900/50">
                        <div className="bg-white dark:bg-slate-800 w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-sm">
                            <Newspaper className="w-8 h-8 text-muted-foreground" />
                        </div>
                        <h3 className="text-xl font-bold mb-2">Zatiaľ žiadne príspevky</h3>
                        <p className="text-muted-foreground mb-6 max-w-md mx-auto">
                            Vaše príspevky a články sa zobrazia na webovej stránke v sekcii novinky.
                        </p>
                        <Link href="/dashboard/posts/new">
                            <Button variant="outline" className="rounded-xl">
                                <Plus className="w-4 h-4 mr-2" />
                                Vytvoriť prvý príspevok
                            </Button>
                        </Link>
                    </div>
                )}
            </div>
        </div>
    )
}
