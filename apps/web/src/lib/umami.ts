/**
 * Umami Cloud API Helper
 */

const UMAMI_API_URL = 'https://api.umami.is/v1';
const UMAMI_API_KEY = process.env.UMAMI_API_KEY;

export interface UmamiStats {
    pageviews: number;
    visitors: number;
    visits: number;
    bounces: number;
    totaltime: number;
    comparison?: {
        pageviews: number;
        visitors: number;
        visits: number;
        bounces: number;
        totaltime: number;
    };
}

export interface UmamiMetric {
    x: string;
    y: number;
}

async function umamiFetch(endpoint: string, options: RequestInit = {}) {
    if (!UMAMI_API_KEY) {
        console.error('UMAMI_API_KEY is not defined');
        return null;
    }

    const url = `${UMAMI_API_URL}${endpoint}`;
    const response = await fetch(url, {
        ...options,
        headers: {
            'x-umami-api-key': UMAMI_API_KEY,
            'Content-Type': 'application/json',
            ...options.headers,
        },
    });

    if (!response.ok) {
        const error = await response.text();
        console.error(`Umami API error (${endpoint}): Status ${response.status} ${response.statusText}`, error);
        return null;
    }

    return response.json();
}

/**
 * Creates a new website in Umami Cloud
 */
export async function createUmamiWebsite(slug: string, name: string): Promise<string | null> {
    const data = await umamiFetch('/websites', {
        method: 'POST',
        body: JSON.stringify({
            domain: `${slug}.parochia.one`,
            name: `Farnosť ${name}`,
        }),
    });

    return data?.id || null;
}

/**
 * Gets stats for a website
 */
export async function getUmamiStats(
    websiteId: string,
    startAt: number,
    endAt: number
): Promise<UmamiStats | null> {
    return umamiFetch(`/websites/${websiteId}/stats?startAt=${startAt}&endAt=${endAt}`);
}

/**
 * Gets metrics for a website (e.g., url, referrer, browser, device, country)
 */
export async function getUmamiMetrics(
    websiteId: string,
    type: 'url' | 'referrer' | 'browser' | 'device' | 'country',
    startAt: number,
    endAt: number,
    limit: number = 10
): Promise<UmamiMetric[] | null> {
    return umamiFetch(`/websites/${websiteId}/metrics?type=${type}&startAt=${startAt}&endAt=${endAt}&limit=${limit}`);
}

/**
 * Gets pageviews for a website (for graph)
 */
export async function getUmamiPageviews(
    websiteId: string,
    startAt: number,
    endAt: number,
    unit: 'day' | 'hour' = 'day'
): Promise<{ pageviews: UmamiMetric[]; sessions: UmamiMetric[] } | null> {
    return umamiFetch(`/websites/${websiteId}/pageviews?startAt=${startAt}&endAt=${endAt}&unit=${unit}`);
}
