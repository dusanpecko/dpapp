import { S3Client, PutObjectCommand, DeleteObjectCommand, HeadObjectCommand } from '@aws-sdk/client-s3'

// Inicializácia S3 klienta pre Backblaze B2
const s3 = new S3Client({
    endpoint: process.env.B2_ENDPOINT,
    region: process.env.B2_REGION,
    credentials: {
        accessKeyId: process.env.B2_APPLICATION_KEY_ID!,
        secretAccessKey: process.env.B2_APPLICATION_KEY!,
    },
})

export interface UploadResult {
    url: string
    key: string
}

export async function uploadImage(file: File, folder: string = 'uploads'): Promise<UploadResult | null> {
    const fileBuffer = await file.arrayBuffer()
    const buffer = Buffer.from(fileBuffer)

    // Unikátny názov súboru s timestampom
    const timestamp = Date.now()
    const safeName = file.name.replace(/[^a-zA-Z0-9.]/g, '-').toLowerCase()
    const key = `${folder}/${timestamp}-${safeName}`

    try {
        await s3.send(new PutObjectCommand({
            Bucket: process.env.B2_BUCKET_NAME,
            Key: key,
            Body: buffer,
            ContentType: file.type,
            ACL: 'public-read',
        }))

        const baseUrl = process.env.B2_PUBLIC_URL || `${process.env.B2_ENDPOINT}/${process.env.B2_BUCKET_NAME}`
        return { url: `${baseUrl}/${key}`, key }
    } catch (error) {
        console.error('Upload failed:', error)
        return null
    }
}

export async function uploadBuffer(buffer: Buffer, mimeType: string, folder: string = 'generated'): Promise<UploadResult | null> {
    const timestamp = Date.now()
    const randomSuffix = Math.random().toString(36).substring(7)
    const ext = mimeType.split('/')[1] || 'png'
    const key = `${folder}/${timestamp}-${randomSuffix}.${ext}`

    try {
        await s3.send(new PutObjectCommand({
            Bucket: process.env.B2_BUCKET_NAME,
            Key: key,
            Body: buffer,
            ContentType: mimeType,
            ACL: 'public-read',
        }))

        const baseUrl = process.env.B2_PUBLIC_URL || `${process.env.B2_ENDPOINT}/${process.env.B2_BUCKET_NAME}`
        return { url: `${baseUrl}/${key}`, key }
    } catch (error) {
        console.error('Buffer upload failed:', error)
        return null
    }
}



export async function deleteImage(key: string): Promise<boolean> {
    console.log(`[Storage] Attempting to delete key: '${key}' from bucket: '${process.env.B2_BUCKET_NAME}'`)
    try {
        // Optional: Check if exists first to debug mismatch
        try {
            await s3.send(new HeadObjectCommand({
                Bucket: process.env.B2_BUCKET_NAME,
                Key: key,
            }))
            console.log(`[Storage] File confirmed exists in B2 before delete: ${key}`)
        } catch (headError) {
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
            const code = (headError as any).name || (headError as any).code
            if (code === 'NotFound' || code === '404') {
                console.warn(`[Storage] WARNING: File NOT FOUND in B2 before delete (Key might be wrong): ${key}`)
            } else {
                console.warn(`[Storage] HeadObject failed:`, headError)
            }
        }

        await s3.send(new DeleteObjectCommand({
            Bucket: process.env.B2_BUCKET_NAME,
            Key: key,
        }))
        console.log(`[Storage] Delete command sent successfully for: ${key}`)
        return true
    } catch (error) {
        console.error('[Storage] Delete failed with error:', error)
        return false
    }
}
