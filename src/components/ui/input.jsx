import * as React from 'react';
import { cn } from '../../lib/utils';

const Input = React.forwardRef(({ className, type, shell = false, ...props }, ref) => {
  /* shell: i campi dell'involucro mantengono le classi storiche (.qm-campo
   * input, .cerca-campo input, .feriale-riga input...), già con i token
   * shadcn/ui; niente utility che ne cambino misure o bordi. */
  const classi = shell ? cn(className) : cn(
    'flex h-10 w-full min-w-0 rounded-md border border-input bg-background px-3 py-2 text-sm text-foreground shadow-xs transition-colors placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50 disabled:cursor-not-allowed disabled:opacity-50 file:border-0 file:bg-transparent file:text-sm file:font-medium',
    className
  );
  return (
    <input
      ref={ref}
      type={type}
      className={classi || undefined}
      {...props}
    />
  );
});
Input.displayName = 'Input';

export { Input };
