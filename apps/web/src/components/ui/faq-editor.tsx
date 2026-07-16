'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import { Card, CardContent } from '@/components/ui/card'
import { Plus, Trash2, GripVertical, ChevronDown, ChevronUp, Sparkles, Loader2, Lock, Wand2 } from 'lucide-react'
import { cn } from '@/lib/utils'
import {
    Tooltip,
    TooltipContent,
    TooltipProvider,
    TooltipTrigger,
} from "@/components/ui/tooltip"

export interface FAQItem {
    id: string
    question: string
    answer: string
}

interface FAQEditorProps {
    value: FAQItem[]
    onChange: (items: FAQItem[]) => void
    canUseAI?: boolean
    onGenerateAI?: () => Promise<void>
    isGenerating?: boolean
    maxItems?: number
    className?: string
}

export function FAQEditor({
    value = [],
    onChange,
    canUseAI = false,
    onGenerateAI,
    isGenerating = false,
    maxItems = Infinity,
    className
}: FAQEditorProps) {
    const [expandedId, setExpandedId] = useState<string | null>(null)

    const generateId = () => Math.random().toString(36).substring(2, 9)

    const handleAdd = () => {
        const newItem: FAQItem = {
            id: generateId(),
            question: '',
            answer: ''
        }
        onChange([...value, newItem])
        setExpandedId(newItem.id)
    }

    const handleRemove = (id: string) => {
        onChange(value.filter(item => item.id !== id))
        if (expandedId === id) setExpandedId(null)
    }

    const handleUpdate = (id: string, field: 'question' | 'answer', newValue: string) => {
        onChange(value.map(item =>
            item.id === id ? { ...item, [field]: newValue } : item
        ))
    }

    const handleMoveUp = (index: number) => {
        if (index === 0) return
        const newItems = [...value]
            ;[newItems[index - 1], newItems[index]] = [newItems[index], newItems[index - 1]]
        onChange(newItems)
    }

    const handleMoveDown = (index: number) => {
        if (index === value.length - 1) return
        const newItems = [...value]
            ;[newItems[index], newItems[index + 1]] = [newItems[index + 1], newItems[index]]
        onChange(newItems)
    }

    const toggleExpand = (id: string) => {
        setExpandedId(expandedId === id ? null : id)
    }

    return (
        <div className={cn("space-y-4", className)}>
            {/* Header */}
            <div className="flex items-center justify-between">
                <div>
                    <Label className="text-xs font-semibold uppercase text-muted-foreground">
                        Často kladené otázky (FAQ)
                    </Label>
                    <p className="text-[10px] text-muted-foreground mt-0.5">
                        {maxItems !== Infinity
                            ? `${value.length}/${maxItems} otázok • `
                            : ''}
                        Pridajte otázky a odpovede pre lepšie SEO.
                    </p>
                </div>

                {/* AI Generate Button */}
                <TooltipProvider>
                    <Tooltip>
                        <TooltipTrigger asChild>
                            <Button
                                type="button"
                                variant="outline"
                                size="icon"
                                onClick={onGenerateAI}
                                disabled={isGenerating || !canUseAI}
                                title={canUseAI ? "Vygenerovať FAQ pomocou AI" : "Dostupné od balíka Priateľ"}
                                className={cn(
                                    canUseAI
                                        ? "bg-gradient-to-r from-purple-500/10 to-indigo-500/10 border-purple-200 dark:border-purple-800 text-purple-700 dark:text-purple-300 hover:from-purple-500/20 hover:to-indigo-500/20"
                                        : "opacity-50"
                                )}
                            >
                                {isGenerating ? (
                                    <Loader2 className="w-4 h-4 animate-spin" />
                                ) : canUseAI ? (
                                    <Wand2 className="w-4 h-4" />
                                ) : (
                                    <Lock className="w-3 h-3" />
                                )}
                            </Button>
                        </TooltipTrigger>
                        {!canUseAI && (
                            <TooltipContent>
                                Dostupné od balíka Priateľ (Standard)
                            </TooltipContent>
                        )}
                    </Tooltip>
                </TooltipProvider>
            </div>

            {/* FAQ Items */}
            <div className="space-y-2">
                {value.length === 0 ? (
                    <div className="text-center py-8 border border-dashed rounded-lg bg-muted/20">
                        <p className="text-sm text-muted-foreground">Zatiaľ nemáte žiadne FAQ.</p>
                        <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            onClick={handleAdd}
                            className="mt-3"
                            disabled={value.length >= maxItems}
                        >
                            <Plus className="w-4 h-4 mr-2" />
                            Pridať prvú otázku
                        </Button>
                    </div>
                ) : (
                    value.map((item, index) => (
                        <Card
                            key={item.id}
                            className={cn(
                                "transition-all",
                                expandedId === item.id && "ring-2 ring-primary/20"
                            )}
                        >
                            <CardContent className="p-3">
                                {/* Collapsed Header */}
                                <div
                                    className="flex items-center gap-2 cursor-pointer"
                                    onClick={() => toggleExpand(item.id)}
                                >
                                    <GripVertical className="w-4 h-4 text-muted-foreground/40 flex-shrink-0" />

                                    <div className="flex-1 min-w-0">
                                        <p className={cn(
                                            "text-sm font-medium truncate",
                                            !item.question && "text-muted-foreground italic"
                                        )}>
                                            {item.question || 'Nová otázka...'}
                                        </p>
                                    </div>

                                    <div className="flex items-center gap-1">
                                        <Button
                                            type="button"
                                            variant="ghost"
                                            size="icon"
                                            className="h-7 w-7"
                                            onClick={(e) => {
                                                e.stopPropagation()
                                                handleMoveUp(index)
                                            }}
                                            disabled={index === 0}
                                        >
                                            <ChevronUp className="w-4 h-4" />
                                        </Button>
                                        <Button
                                            type="button"
                                            variant="ghost"
                                            size="icon"
                                            className="h-7 w-7"
                                            onClick={(e) => {
                                                e.stopPropagation()
                                                handleMoveDown(index)
                                            }}
                                            disabled={index === value.length - 1}
                                        >
                                            <ChevronDown className="w-4 h-4" />
                                        </Button>
                                        <Button
                                            type="button"
                                            variant="ghost"
                                            size="icon"
                                            className="h-7 w-7 text-red-500 hover:text-red-600 hover:bg-red-50"
                                            onClick={(e) => {
                                                e.stopPropagation()
                                                handleRemove(item.id)
                                            }}
                                        >
                                            <Trash2 className="w-4 h-4" />
                                        </Button>
                                    </div>
                                </div>

                                {/* Expanded Content */}
                                {expandedId === item.id && (
                                    <div className="mt-4 space-y-3 pl-6">
                                        <div className="space-y-1.5">
                                            <Label className="text-xs text-muted-foreground">Otázka</Label>
                                            <Input
                                                value={item.question}
                                                onChange={(e) => handleUpdate(item.id, 'question', e.target.value)}
                                                placeholder="Napr. Aké dokumenty potrebujem?"
                                                className="text-sm"
                                                onClick={(e) => e.stopPropagation()}
                                            />
                                        </div>
                                        <div className="space-y-1.5">
                                            <Label className="text-xs text-muted-foreground">Odpoveď</Label>
                                            <Textarea
                                                value={item.answer}
                                                onChange={(e) => handleUpdate(item.id, 'answer', e.target.value)}
                                                placeholder="Napíšte odpoveď..."
                                                className="text-sm min-h-[80px] resize-none"
                                                onClick={(e) => e.stopPropagation()}
                                            />
                                        </div>
                                    </div>
                                )}
                            </CardContent>
                        </Card>
                    ))
                )}
            </div>

            {/* Add Button */}
            {value.length > 0 && (
                <div className="space-y-2">
                    <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={handleAdd}
                        className="w-full"
                        disabled={value.length >= maxItems}
                    >
                        <Plus className="w-4 h-4 mr-2" />
                        Pridať otázku
                    </Button>
                    {value.length >= maxItems && maxItems !== Infinity && (
                        <p className="text-xs text-center text-amber-600 dark:text-amber-500">
                            Dosiahli ste limit {maxItems} FAQ položiek. Pre viac prejdite na vyšší balík.
                        </p>
                    )}
                </div>
            )}
        </div>
    )
}
