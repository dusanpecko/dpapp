'use client'

import { useState, useCallback } from 'react'
import Cropper from 'react-easy-crop'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Slider } from '@/components/ui/slider'
import { getCroppedImg } from '@/lib/canvasUtils'

interface AvatarUploadProps {
    currentUrl?: string | null
    onUpload: (file: File) => Promise<{ url?: string; error?: string }>
    label?: string
}

export function AvatarUpload({ currentUrl, onUpload, label = 'Profilová fotka' }: AvatarUploadProps) {
    const [isLoading, setIsLoading] = useState(false)
    const [preview, setPreview] = useState<string | null>(null)
    const [error, setError] = useState<string | null>(null)

    // Crop State
    const [imageSrc, setImageSrc] = useState<string | null>(null)
    const [crop, setCrop] = useState({ x: 0, y: 0 })
    const [zoom, setZoom] = useState(1)
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const [croppedAreaPixels, setCroppedAreaPixels] = useState<any>(null)
    const [isCropOpen, setIsCropOpen] = useState(false)
    const [selectedFile, setSelectedFile] = useState<File | null>(null)

    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const onCropComplete = useCallback((croppedArea: any, croppedAreaPixels: any) => {
        setCroppedAreaPixels(croppedAreaPixels)
    }, [])

    const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files.length > 0) {
            const file = e.target.files[0]
            setSelectedFile(file)
            const reader = new FileReader()
            reader.addEventListener('load', () => {
                setImageSrc(reader.result?.toString() || null)
                setIsCropOpen(true)
            })
            reader.readAsDataURL(file)
            // Reset input value to allow re-selection same file
            e.target.value = ''
        }
    }

    const handleCropSave = async () => {
        if (!imageSrc || !croppedAreaPixels || !selectedFile) return

        setIsCropOpen(false)
        setIsLoading(true)
        setError(null)

        try {
            const croppedBlob = await getCroppedImg(imageSrc, croppedAreaPixels, selectedFile.type)
            if (!croppedBlob) throw new Error('Orezanie zlyhalo')

            // Create File from Blob
            const croppedFile = new File([croppedBlob], selectedFile.name, { type: selectedFile.type })

            // Preview
            const objectUrl = URL.createObjectURL(croppedBlob)
            setPreview(objectUrl)

            // Upload
            const res = await onUpload(croppedFile)
            if (res.error) {
                setError(res.error)
                setPreview(null)
            }
        } catch (e) {
            console.error(e)
            setError('Nepodarilo sa spracovať obrázok')
            setPreview(null)
        } finally {
            setIsLoading(false)
            setImageSrc(null) // Cleanup source
        }
    }

    const displayUrl = preview || currentUrl

    return (
        <div className="space-y-4">
            <Label>{label}</Label>
            <div className="flex items-center gap-6">
                <div className="relative h-24 w-24 shrink-0 overflow-hidden rounded-full bg-gray-100 border border-gray-200 flex items-center justify-center">
                    {displayUrl ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={displayUrl} alt="Avatar" className="h-full w-full object-cover" />
                    ) : (
                        <span className="text-2xl text-gray-400">👤</span>
                    )}
                    {isLoading && (
                        <div className="absolute inset-0 bg-black/20 flex items-center justify-center">
                            <div className="h-5 w-5 animate-spin rounded-full border-2 border-white border-t-transparent" />
                        </div>
                    )}
                </div>
                <div className="space-y-2">
                    <Input
                        type="file"
                        accept="image/*"
                        onChange={handleFileChange}
                        disabled={isLoading}
                        className="max-w-[250px]"
                    />
                    <p className="text-xs text-gray-500">
                        Max. 2MB. Formáty: JPG, PNG.
                    </p>
                    {error && <p className="text-xs text-red-500">{error}</p>}
                </div>
            </div>

            {/* Crop Dialog */}
            <Dialog open={isCropOpen} onOpenChange={setIsCropOpen}>
                <DialogContent className="sm:max-w-md">
                    <DialogHeader>
                        <DialogTitle>Orezať fotku</DialogTitle>
                        <DialogDescription>
                            Upravte výrez fotky posúvaním a priblížením.
                        </DialogDescription>
                    </DialogHeader>

                    <div className="relative w-full h-64 bg-black rounded-md overflow-hidden">
                        {imageSrc && (
                            <Cropper
                                image={imageSrc}
                                crop={crop}
                                zoom={zoom}
                                aspect={1} // 1:1 aspect ratio for avatar
                                onCropChange={setCrop}
                                onCropComplete={onCropComplete}
                                onZoomChange={setZoom}
                            />
                        )}
                    </div>

                    <div className="space-y-2 py-4">
                        <Label>Priblíženie</Label>
                        <Slider
                            defaultValue={[1]}
                            min={1}
                            max={3}
                            step={0.1}
                            value={[zoom]}
                            onValueChange={(val) => setZoom(val[0])}
                        />
                    </div>

                    <DialogFooter>
                        <Button variant="outline" onClick={() => setIsCropOpen(false)}>Zrušiť</Button>
                        <Button onClick={handleCropSave}>Použiť a nahrať</Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </div>
    )
}
