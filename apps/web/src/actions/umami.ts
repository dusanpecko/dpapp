'use server'

import { createClient } from '@/lib/supabase/server';
import { createUmamiWebsite, getUmamiMetrics, getUmamiPageviews, getUmamiStats } from '@/lib/umami';

/**
 * Gets analytics data for a parish
 */
export async function getParishAnalytics(parishId: string) {
    const supabase = await createClient();

    const { data: parish, error } = await supabase
        .from('parishes')
        .select('umami_website_id, name, subdomain')
        .eq('id', parishId)
        .single();

    if (error || !parish) {
        throw new Error('Farnosť nenájdená');
    }

    // If no Umami ID, try to create it
    let websiteId = parish.umami_website_id;
    if (!websiteId) {
        websiteId = await createParishUmami(parishId);
        if (!websiteId) {
            return null;
        }
    }

    const now = Date.now();
    const thirtyDaysAgo = now - 30 * 24 * 60 * 60 * 1000;
    const startOfDay = new Date().setHours(0, 0, 0, 0);

    const [stats, dailyStats, weeklyStats, monthlyStats, pageviews, topPages, referrers] = await Promise.all([
        getUmamiStats(websiteId, thirtyDaysAgo, now),
        getUmamiStats(websiteId, startOfDay, now),
        getUmamiStats(websiteId, now - 7 * 24 * 60 * 60 * 1000, now),
        getUmamiStats(websiteId, now - 30 * 24 * 60 * 60 * 1000, now),
        getUmamiPageviews(websiteId, thirtyDaysAgo, now),
        getUmamiMetrics(websiteId, 'url', thirtyDaysAgo, now),
        getUmamiMetrics(websiteId, 'referrer', thirtyDaysAgo, now),
    ]);

    return {
        stats,
        summary: {
            today: dailyStats?.visitors || 0,
            week: weeklyStats?.visitors || 0,
            month: monthlyStats?.visitors || 0,
        },
        pageviews: pageviews?.pageviews || [],
        topPages: topPages || [],
        referrers: referrers || [],
    };
}

/**
 * Gets global analytics for the main platform (parochia.one)
 */
export async function getGlobalAnalytics() {
    const websiteId = process.env.NEXT_PUBLIC_UMAMI_WEBSITE_ID || '19084d45-d8ee-47bf-8e73-b7947b67dd5b';

    const now = Date.now();
    const thirtyDaysAgo = now - 30 * 24 * 60 * 60 * 1000;
    const startOfDay = new Date().setHours(0, 0, 0, 0);

    const [stats, dailyStats, weeklyStats, monthlyStats] = await Promise.all([
        getUmamiStats(websiteId, thirtyDaysAgo, now),
        getUmamiStats(websiteId, startOfDay, now),
        getUmamiStats(websiteId, now - 7 * 24 * 60 * 60 * 1000, now),
        getUmamiStats(websiteId, now - 30 * 24 * 60 * 60 * 1000, now),
    ]);

    return {
        stats,
        summary: {
            today: dailyStats?.visitors || 0,
            week: weeklyStats?.visitors || 0,
            month: monthlyStats?.visitors || 0,
        }
    };
}

/**
 * Creates Umami website for a parish if it doesn't exist
 */
export async function createParishUmami(parishId: string) {
    const supabase = await createClient();

    const { data: parish, error } = await supabase
        .from('parishes')
        .select('id, name, slug, umami_website_id')
        .eq('id', parishId)
        .single();

    if (error || !parish) {
        console.error('Parish not found for Umami creation');
        return null;
    }

    if (parish.umami_website_id) {
        return parish.umami_website_id;
    }

    const websiteId = await createUmamiWebsite(parish.slug, parish.name);

    if (websiteId) {
        await supabase
            .from('parishes')
            .update({ umami_website_id: websiteId })
            .eq('id', parishId);

        return websiteId;
    }

    return null;
}
