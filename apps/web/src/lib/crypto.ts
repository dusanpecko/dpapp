import { createCipheriv, createDecipheriv, randomBytes, scryptSync } from 'crypto'

const ALGORITHM = 'aes-256-cbc'
const PASSWORD = process.env.ENCRYPTION_KEY || process.env.NEXT_PUBLIC_APP_URL || 'default-insecure-password-change-me'

// Derive a 32-byte key from the password
const key = scryptSync(PASSWORD, 'salt', 32)
const iv = randomBytes(16) // Initial IV for new encryptions

export function encrypt(text: string): string {
    const freshIv = randomBytes(16)
    const cipher = createCipheriv(ALGORITHM, key, freshIv)
    let encrypted = cipher.update(text, 'utf8', 'hex')
    encrypted += cipher.final('hex')
    return `${freshIv.toString('hex')}:${encrypted}`
}

export function decrypt(text: string): string {
    const [ivHex, encryptedHex] = text.split(':')
    if (!ivHex || !encryptedHex) throw new Error('Invalid encrypted text format')

    const decipher = createDecipheriv(ALGORITHM, key, Buffer.from(ivHex, 'hex'))
    let decrypted = decipher.update(encryptedHex, 'hex', 'utf8')
    decrypted += decipher.final('utf8')
    return decrypted
}
