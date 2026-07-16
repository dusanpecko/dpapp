'use client'

import { useState } from 'react'
import { PostEditor } from '@/components/dashboard/posts/PostEditor'
import { Button } from '@/components/ui/button'
import { PRIVACY_POLICY_SK } from '@/lib/templates/privacy-policy'
import { FileText, Wand2 } from 'lucide-react'
import { toast } from 'sonner'

interface PrivacyEditorProps {
    parishId: string
    postId?: string
    initialContent?: any[]
    initialStatus?: 'draft' | 'published'
    canUseAI?: boolean
    supportedLanguages?: string[]
    primaryLanguage?: string
    initialTranslations?: Record<string, any>
}

export function PrivacyEditor({
    parishId,
    postId,
    initialContent,
    initialStatus = 'draft',
    canUseAI = false,
    supportedLanguages = ['sk'],
    primaryLanguage = 'sk',
    initialTranslations = {}
}: PrivacyEditorProps) {
    const [editorKey, setEditorKey] = useState(0)
    const [content, setContent] = useState(initialContent)

    const handleGenerateTemplate = (lang: 'sk') => {
        if (lang === 'sk') {
            setContent(PRIVACY_POLICY_SK)
            setEditorKey(prev => prev + 1)
            toast.success('Šablóna (SK) bola úspešne aplikovaná.')
        }
    }

    return (
        <div className="space-y-6">
            {/* Template generator toolbar */}
            <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4 flex items-center justify-between shadow-sm">
                <div className="flex items-center gap-3">
                    <div className="p-2 bg-blue-100 dark:bg-blue-900/30 rounded-lg text-blue-600 dark:text-blue-400">
                        <Wand2 className="w-5 h-5" />
                    </div>
                    <div>
                        <h3 className="font-semibold text-sm">Generátor obsahu</h3>
                        <p className="text-xs text-muted-foreground">Rýchle vytvorenie pomocou šablóny</p>
                    </div>
                </div>

                <div className="flex items-center gap-2">
                    <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleGenerateTemplate('sk')}
                        className="bg-slate-50 dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700"
                    >
                        <span className="mr-2 text-lg leading-none">🇸🇰</span>
                        Vygenerovať (SK)
                    </Button>
                    {/* Placeholder for future languages */}
                    <Button
                        variant="ghost"
                        size="sm"
                        disabled
                        className="opacity-50"
                    >
                        <span className="mr-2 text-lg leading-none grayscale">🇬🇧</span>
                        EN (Coming soon)
                    </Button>
                </div>
            </div>

            {/* Editor Wrapper */}
            <PostEditor
                key={editorKey} // Force re-render when template is applied
                parishId={parishId}
                // We use 'article' type as a generic type for pages since 'page' is not in enum
                postType="article"
                postId={postId}
                initialTitle="Ochrana osobných údajov"
                initialSlug="privacy-policy"
                initialExcerpt="Informácie o spracúvaní osobných údajov v našej farnosti."
                initialContent={content}
                initialStatus={initialStatus}
                initialIcon="https://utfs.io/f/8a6e6e2b-2a7e-4028-a8e3-5477cc35492d-1vjs.png" // Shield icon default

                // Hide some fields to keep it simple? No, let them edit SEO etc.
                canUseAI={canUseAI}
                supportedLanguages={supportedLanguages}
                primaryLanguage={primaryLanguage}
                initialTranslations={initialTranslations}
                redirectUrl="/dashboard/privacy"
            />
        </div>
    )
}
