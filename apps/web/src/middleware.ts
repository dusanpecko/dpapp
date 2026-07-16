import { type NextRequest, NextResponse } from 'next/server'
import { updateSession } from '@/lib/supabase/middleware'
import { createServerClient } from '@supabase/ssr'

export async function middleware(request: NextRequest) {
    const { supabaseResponse, user } = await updateSession(request)
    const url = request.nextUrl
    const host = request.headers.get('host') || ''
    const pathname = url.pathname

    // Skip password check for:
    // - password page itself
    // - public assets
    // - login page (optional, but good for admin)
    const isPublicAsset = pathname.includes('.') || pathname.startsWith('/_next') || pathname.startsWith('/public')
    const isPasswordPage = pathname === '/password'

    // Clean hostname from port
    const domain = host.split(':')[0]
    const rootDomain = process.env.NEXT_PUBLIC_ROOT_DOMAIN || 'parochia.one'

    const mainDomains = [
        'localhost',
        rootDomain,
        `www.${rootDomain}`,
        'parochia.local',
        'parochia.one',
        'api.parochia.one',
    ]

    const isMainDomain = mainDomains.includes(domain) ||
        domain.endsWith('.vercel.app') ||
        domain.endsWith('.vercel.dev') ||
        domain.endsWith('.localhost')

    const authCookie = request.cookies.get('site-auth')?.value

    if (!isPublicAsset && !isPasswordPage) {
        // Create a temporary supabase client for metadata checks
        const supabase = createServerClient(
            process.env.NEXT_PUBLIC_SUPABASE_URL!,
            process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
            {
                cookies: {
                    getAll() { return request.cookies.getAll() },
                    setAll(cookiesToSet) {
                        cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value))
                    },
                },
            }
        )

        // 1. GLOBAL PLATFORM MAINTENANCE CHECK
        const { data: globalSettings } = await supabase
            .from('platform_settings')
            .select('maintenance_mode, maintenance_password')
            .eq('id', 'global')
            .single()

        if (globalSettings?.maintenance_mode) {
            if (authCookie !== globalSettings.maintenance_password && authCookie !== process.env.SITE_PASSWORD) {
                console.log(`[Middleware] Global maintenance active, redirecting to /password`)
                return NextResponse.redirect(new URL('/password', request.url))
            }
        }

        // 2. PARISH-SPECIFIC MAINTENANCE CHECK
        if (!isMainDomain) {
            // Fetch maintenance settings for this parish
            const { data: parish } = await supabase
                .from('parishes')
                .select('maintenance_mode, maintenance_password')
                .or(`subdomain.eq.${domain.split('.')[0]},custom_domain.eq.${domain}`)
                .single()

            if (parish?.maintenance_mode) {
                const requiredPassword = parish.maintenance_password || process.env.SITE_PASSWORD

                if (requiredPassword && authCookie !== requiredPassword) {
                    console.log(`[Middleware] Parish maintenance mode active for ${domain}, redirecting to /password`)
                    return NextResponse.redirect(new URL('/password', request.url))
                }
            }
        }
    }

    console.log(`[Middleware] Host: ${host}, Domain: ${domain}, Path: ${pathname}, IsMain: ${isMainDomain}`)

    // 3. Tenant Routing (Subdomains/Custom Domains)
    if (!isMainDomain && !isPasswordPage) {
        // Exclude API routes from rewriting (they are global)
        if (pathname.startsWith('/api')) {
            return supabaseResponse
        }

        // Rewrite to /sites/[site]
        const searchParams = request.nextUrl.searchParams.toString()
        const path = `${pathname}${searchParams.length > 0 ? `?${searchParams}` : ''}`

        // Pass the full domain as the [site] parameter
        const rewriteUrl = new URL(`/sites/${domain}${path}`, request.url)
        console.log(`[Middleware] Rewriting to: ${rewriteUrl.pathname}`)

        return NextResponse.rewrite(rewriteUrl)
    }

    // 4. Main Domain Logic (Auth protection for Dashboard/Admin)
    if (pathname.startsWith('/dashboard') || pathname.startsWith('/admin')) {
        if (!user) {
            console.log(`[Middleware] Redirecting to login: ${pathname}`)
            const redirectUrl = new URL('/login', request.url)
            redirectUrl.searchParams.set('redirect', pathname)
            return NextResponse.redirect(redirectUrl)
        }
    }

    // Login/Register - ak už je prihlásený, presmeruj na dashboard
    if (pathname === '/login' || pathname === '/register') {
        if (user) {
            return NextResponse.redirect(new URL('/dashboard', request.url))
        }
    }

    return supabaseResponse
}

export const config = {
    matcher: [
        /*
         * Match all request paths except for the ones starting with:
         * - _next/static (static files)
         * - _next/image (image optimization files)
         * - favicon.ico (favicon file)
         * - public folder
         */
        '/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)',
    ],
}
