export interface Subscriber {
    id: string
    email: string
    name?: string
    status: 'active' | 'unsubscribed' | 'unconfirmed' | 'bounced' | 'junk'
    subscribed_at: string
}

export interface CampaignData {
    subject: string
    body: string // HTML content
    groupIds: string[]
    from: string
    fromName: string
}

export interface Stats {
    sent: number
    opened: number
    clicked: number
}

const BASE_URL = 'https://connect.mailerlite.com/api'

export async function validateApiKey(apiKey: string): Promise<boolean> {
    try {
        const res = await fetch(`${BASE_URL}/subscribers?limit=1`, {
            headers: {
                Authorization: `Bearer ${apiKey}`,
                'Content-Type': 'application/json',
            },
        })
        return res.ok
    } catch (e) {
        return false
    }
}

export async function createGroup(apiKey: string, name: string): Promise<{ id: string }> {
    const res = await fetch(`${BASE_URL}/groups`, {
        method: 'POST',
        headers: {
            Authorization: `Bearer ${apiKey}`,
            'Content-Type': 'application/json',
        },
        body: JSON.stringify({ name }),
    })

    if (!res.ok) {
        const errorText = await res.text()
        console.error('MailerLite createGroup error:', errorText)
        throw new Error(`Failed to create group: ${errorText}`)
    }

    const data = await res.json()
    return { id: data.data.id }
}

export async function findGroupByName(apiKey: string, name: string): Promise<{ id: string } | null> {
    const res = await fetch(`${BASE_URL}/groups?limit=100`, {
        headers: {
            Authorization: `Bearer ${apiKey}`,
        },
    })

    if (!res.ok) return null

    const data = await res.json()
    const group = data.data.find((g: any) => g.name === name)

    return group ? { id: group.id } : null
}

export async function addSubscriber(
    apiKey: string,
    groupId: string,
    email: string,
    name?: string
): Promise<{ id: string }> {
    const res = await fetch(`${BASE_URL}/subscribers`, {
        method: 'POST',
        headers: {
            Authorization: `Bearer ${apiKey}`,
            'Content-Type': 'application/json',
        },
        body: JSON.stringify({
            email,
            fields: name ? { name } : undefined,
            groups: [groupId],
        }),
    })

    if (!res.ok) {
        // MailerLite returns 422 if subscriber exists but we might want to update groups
        // For simple MVP we throw, but later we can handle update
        throw new Error('Failed to add subscriber')
    }

    const data = await res.json()
    return { id: data.data.id }
}

export async function removeSubscriber(apiKey: string, subscriberId: string): Promise<void> {
    await fetch(`${BASE_URL}/subscribers/${subscriberId}`, {
        method: 'DELETE',
        headers: {
            Authorization: `Bearer ${apiKey}`,
        },
    })
}

export async function getSubscribers(apiKey: string, groupId: string): Promise<Subscriber[]> {
    // Note: Pagination not implemented for MVP
    const res = await fetch(`${BASE_URL}/groups/${groupId}/subscribers?limit=100`, {
        headers: {
            Authorization: `Bearer ${apiKey}`,
        },
    })

    if (!res.ok) return []

    const data = await res.json()
    return data.data.map((sub: any) => ({
        id: sub.id,
        email: sub.email,
        name: sub.fields?.name,
        status: sub.status,
        subscribed_at: sub.subscribed_at,
    }))
}

export async function createCampaign(apiKey: string, data: CampaignData): Promise<{ id: string }> {
    // 1. Create campaign
    const res = await fetch(`${BASE_URL}/campaigns`, {
        method: 'POST',
        headers: {
            Authorization: `Bearer ${apiKey}`,
            'Content-Type': 'application/json',
        },
        body: JSON.stringify({
            name: data.subject, // Internal name
            type: 'regular',
            emails: [{
                subject: data.subject,
                from_name: data.fromName,
                from: data.from,
                content: data.body,
            }],
            groups: data.groupIds,
        }),
    })

    if (!res.ok) {
        const err = await res.json()
        console.error('MailerLite create campaign error:', err)
        throw new Error(err.message || 'Failed to create campaign')
    }

    const resData = await res.json()
    return { id: resData.data.id }
}

export async function scheduleCampaign(apiKey: string, campaignId: string): Promise<void> {
    // For MVP we just send immediately
    const res = await fetch(`${BASE_URL}/campaigns/${campaignId}/schedule`, {
        method: 'POST',
        headers: {
            Authorization: `Bearer ${apiKey}`,
            'Content-Type': 'application/json',
        },
        body: JSON.stringify({
            delivery: 'instant',
        }),
    })

    if (!res.ok) {
        throw new Error('Failed to send campaign')
    }
}

export async function getCampaignStats(apiKey: string, campaignId: string): Promise<Stats> {
    const res = await fetch(`${BASE_URL}/campaigns/${campaignId}`, {
        headers: {
            Authorization: `Bearer ${apiKey}`,
        },
    })

    if (!res.ok) return { sent: 0, opened: 0, clicked: 0 }

    const data = await res.json()
    const stats = data.data.stats

    return {
        sent: stats.sent,
        opened: stats.opened,
        clicked: stats.clicked
    }
}
