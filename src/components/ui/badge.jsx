// shadcn badge (new-york), converted to JSX. Only the outline variant is kept.
import { cva } from 'class-variance-authority'
import { cn } from 'cn'
import { Slot } from 'radix-ui'

const badgeVariants = cva(
  'inline-flex w-fit shrink-0 items-center justify-center gap-1 overflow-hidden rounded-full border border-transparent px-2 py-0.5 text-xs font-medium whitespace-nowrap transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-current [&>svg]:pointer-events-none [&>svg]:size-3',
  {
    variants: { variant: { outline: 'border-border' } },
    defaultVariants: { variant: 'outline' },
  },
)

function Badge({ className, variant = 'outline', asChild = false, ...props }) {
  const Comp = asChild ? Slot.Root : 'span'

  return (
    <Comp
      data-slot="badge"
      data-variant={variant}
      className={cn(badgeVariants({ variant }), className)}
      {...props}
    />
  )
}

export { Badge }
