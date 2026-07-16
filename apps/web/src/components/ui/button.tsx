import * as React from "react"
import { Slot } from "@radix-ui/react-slot"
import { cn } from "@/lib/utils"

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
    variant?: 'default' | 'destructive' | 'outline' | 'secondary' | 'ghost' | 'link'
    size?: 'default' | 'sm' | 'lg' | 'icon'
    asChild?: boolean
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
    ({ className, disabled, variant = 'default', size = 'default', asChild = false, ...props }, ref) => {
        const Comp = asChild ? Slot : "button"

        let variantClasses = ""
        switch (variant) {
            case 'default':
                variantClasses = "bg-[var(--color-primary)] text-white hover:opacity-90 shadow-sm"
                break
            case 'destructive':
                variantClasses = "bg-red-500 text-white hover:bg-red-600 shadow-sm"
                break
            case 'outline':
                variantClasses = "border border-[var(--color-border)] bg-transparent hover:bg-[var(--color-secondary)]/10 text-[var(--color-foreground)]"
                break
            case 'secondary':
                variantClasses = "bg-[var(--color-secondary)]/10 text-[var(--color-secondary)] hover:bg-[var(--color-secondary)]/20"
                break
            case 'ghost':
                variantClasses = "hover:bg-[var(--color-secondary)]/10 text-[var(--color-foreground)]"
                break
            case 'link':
                variantClasses = "text-[var(--color-primary)] underline-offset-4 hover:underline"
                break
        }

        let sizeClasses = ""
        switch (size) {
            case 'default':
                sizeClasses = "h-10 px-4 py-2"
                break
            case 'sm':
                sizeClasses = "h-9 rounded-md px-3"
                break
            case 'lg':
                sizeClasses = "h-11 rounded-md px-8"
                break
            case 'icon':
                sizeClasses = "h-10 w-10"
                break
        }

        return (
            <Comp
                className={cn(
                    "inline-flex items-center justify-center rounded-md text-sm font-medium ring-offset-background transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50",
                    variantClasses,
                    sizeClasses,
                    className
                )}
                ref={ref}
                disabled={disabled}
                {...props}
            />
        )
    }
)
Button.displayName = "Button"

export { Button }
