/**
 * Vytvorí HTMLImageElement z URL adresy obrázka
 */
export const createImage = (url: string): Promise<HTMLImageElement> =>
    new Promise((resolve, reject) => {
        const image = new Image()
        image.addEventListener('load', () => resolve(image))
        image.addEventListener('error', (error) => reject(error))
        image.setAttribute('crossOrigin', 'anonymous') // needed to avoid cross-origin issues on CodeSandbox
        image.src = url
    })

/**
 * Vráti orezaný obrázok ako Blob
 */
export async function getCroppedImg(
    imageSrc: string,
    pixelCrop: { x: number; y: number; width: number; height: number },
    imageType: string = 'image/webp',
    quality: number = 0.85,
    maxWidth: number = 1920
): Promise<Blob | null> {
    const image = await createImage(imageSrc)
    const canvas = document.createElement('canvas')
    const ctx = canvas.getContext('2d')

    if (!ctx) {
        return null
    }

    // Calculate dimensions with resizing
    let startX = 0, startY = 0
    let { width, height } = pixelCrop

    // If exceeding maxWidth, scale down
    if (width > maxWidth) {
        const ratio = maxWidth / width
        width = maxWidth
        height = height * ratio
    }

    canvas.width = width
    canvas.height = height

    // Draw the cropped image onto the canvas with scaling
    ctx.drawImage(
        image,
        pixelCrop.x,
        pixelCrop.y,
        pixelCrop.width,
        pixelCrop.height,
        0,
        0,
        width,
        height
    )

    // As Blob
    return new Promise((resolve, reject) => {
        canvas.toBlob((blob) => {
            if (!blob) {
                console.error('Canvas is empty')
                return
            }
            resolve(blob)
        }, imageType, quality)
    })
}
