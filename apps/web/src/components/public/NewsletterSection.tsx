import { NewsletterSubscribe } from '../NewsletterSubscribe'

interface NewsletterSectionProps {
    title?: string
    subtitle?: string
    parishId: string
    theme: any
    background?: string
}

export function NewsletterSection({ title, subtitle, parishId, theme, background }: NewsletterSectionProps) {
    return (
        <section className="py-24 px-6" style={{ backgroundColor: background || 'white' }}>
            <div className="max-w-4xl mx-auto text-center space-y-8">
                <div className="space-y-4">
                    <h2 className="text-3xl md:text-5xl font-bold text-slate-900" style={{ fontFamily: theme.primaryFont }}>
                        {title || 'Prihláste sa na odber noviniek'}
                    </h2>
                    {subtitle && (
                        <p className="text-xl text-slate-600 max-w-2xl mx-auto" style={{ fontFamily: theme.secondaryFont }}>
                            {subtitle}
                        </p>
                    )}
                    <div className="w-24 h-1 mx-auto rounded-full" style={{ backgroundColor: theme.primaryColor }}></div>
                </div>

                <div className="flex justify-center pt-8">
                    <div className="w-full max-w-2xl">
                        <NewsletterSubscribe parishId={parishId} variant="card" primaryColor={theme.primaryColor} />
                    </div>
                </div>
            </div>
        </section>
    )
}
