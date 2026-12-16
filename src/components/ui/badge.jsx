import * as React from 'react';
import { cva } from 'class-variance-authority';
import { cn } from '../../lib/utils';

const badgeVariants = cva(
  'inline-flex items-center justify-center gap-1.5 whitespace-nowrap rounded-full border px-2.5 py-0.5 text-xs font-semibold transition-colors',
  {
    variants: {
      variant: {
        default: 'border-transparent bg-primary text-primary-foreground',
        secondary: 'border-transparent bg-secondary text-secondary-foreground',
        outline: 'bg-background text-foreground',
        soft: 'bg-secondary/70 text-muted-foreground',
        'soft-attenzione': 'border-transparent bg-att-sfondo text-att',
        neutro: 'border-border bg-secondary text-muted-foreground',
        'neutro-attenzione': 'border-att-bordo bg-att-sfondo text-att',
        'neutro-urgente': 'border-err-bordo bg-err-sfondo text-err',
        ok: 'border-ok-bordo bg-ok-sfondo text-ok',
        attenzione: 'border-transparent bg-att-sfondo text-att',
        urgente: 'border-transparent bg-err-sfondo text-err'
      }
    },
    defaultVariants: {
      variant: 'default'
    }
  }
);

function Badge({ className, variant, ...props }) {
  return <span className={cn(badgeVariants({ variant }), className)} {...props} />;
}

export { Badge, badgeVariants };
