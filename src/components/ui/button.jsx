import * as React from 'react';
import { Slot } from '@radix-ui/react-slot';
import { cva } from 'class-variance-authority';
/* Primitive animate-ui: scale al tocco e al passaggio, con rispetto di
 * prefers-reduced-motion. Il DOM resta un <button>. */
import { Button as AnimateButton } from '@animate-ui/react/primitives/buttons/button';
import { cn } from '../../lib/utils';

const buttonVariants = cva(
  'inline-flex cursor-pointer items-center justify-center gap-2 whitespace-nowrap rounded-md text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50 disabled:pointer-events-none disabled:opacity-50',
  {
    variants: {
      variant: {
        default: 'bg-primary text-primary-foreground shadow-xs hover:bg-primary/90',
        secondary: 'border bg-secondary text-secondary-foreground shadow-xs hover:bg-secondary/80',
        outline: 'border bg-background shadow-xs hover:bg-accent hover:text-accent-foreground',
        ghost: 'hover:bg-accent hover:text-accent-foreground',
        destructive: 'bg-destructive text-destructive-foreground shadow-xs hover:bg-destructive/90',
        link: 'text-primary underline-offset-4 hover:underline'
      },
      size: {
        default: 'h-10 px-4 py-2 [&_svg]:size-4 [&_svg]:shrink-0',
        sm: 'h-8 rounded-md px-3 text-xs [&_svg]:size-4 [&_svg]:shrink-0',
        lg: 'h-11 rounded-md px-8 [&_svg]:size-4 [&_svg]:shrink-0',
        icon: 'size-9 [&_svg]:size-4 [&_svg]:shrink-0'
      }
    },
    defaultVariants: {
      variant: 'default',
      size: 'default'
    }
  }
);

const Button = React.forwardRef(({ className, variant, size, asChild = false, ...props }, ref) => {
  /* Sempre le varianti e le utility shadcn/ui; le classi storiche
   * dell'involucro (non a livelli) restano prioritarie dove servono. */
  const classi = cn(buttonVariants({ variant, size, className }));
  if (asChild) {
    return <Slot ref={ref} className={classi || undefined} {...props} />;
  }
  return <AnimateButton ref={ref} data-slot="button" className={classi || undefined} {...props} />;
});
Button.displayName = 'Button';

export { Button, buttonVariants };
