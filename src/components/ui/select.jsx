import * as React from 'react';
import { cn } from '../../lib/utils';

const Select = React.forwardRef(({ className, children, shell = false, ...props }, ref) => {
  /* shell: le tendine dell'involucro restano con le classi storiche
   * (.menu-select, .feriale-riga select), già con i token shadcn/ui. */
  const classi = shell ? cn(className) : cn(
    'flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm text-foreground shadow-xs transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50 disabled:cursor-not-allowed disabled:opacity-50',
    className
  );
  return (
    <select
      ref={ref}
      className={classi || undefined}
      {...props}
    >
      {children}
    </select>
  );
});
Select.displayName = 'Select';

export { Select };
