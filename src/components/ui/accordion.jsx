import * as React from 'react';
import { Icona } from '../icona.jsx';
import { cn } from '../../lib/utils';

/* Accordion leggero per le FAQ: un'apertura alla volta, senza primitive
 * animate da fuori. Il DOM resta quello di sempre: pulsante con aria-expanded
 * e risposta collegata da aria-controls. */
const AccordionCtx = React.createContext(null);
const VoceCtx = React.createContext(null);

function Accordion({ type = 'single', collapsible = false, value, defaultValue, onValueChange, children, ...props }) {
  const [aperto, setAperto] = React.useState(value !== undefined ? value : (defaultValue || ''));
  const valore = value !== undefined ? value : aperto;
  const scegli = (voce) => {
    const prossimo = valore === voce && collapsible ? '' : voce;
    if (value === undefined) setAperto(prossimo);
    if (onValueChange) onValueChange(prossimo);
  };
  return (
    <AccordionCtx.Provider value={{ valore, scegli }}>
      <div data-orientation="vertical" {...props}>{children}</div>
    </AccordionCtx.Provider>
  );
}

function AccordionItem({ value, children, ...props }) {
  const ctx = React.useContext(AccordionCtx);
  const base = React.useId();
  const aperto = !!ctx && ctx.valore === value;
  return (
    <div data-state={aperto ? 'open' : 'closed'} data-value={value} {...props}>
      <VoceCtx.Provider value={{ aperto, scegli: () => ctx && ctx.scegli(value), base }}>
        {children}
      </VoceCtx.Provider>
    </div>
  );
}

function AccordionTrigger({ className, children, ...props }) {
  const voce = React.useContext(VoceCtx);
  return (
    <h3 className="flex">
      <button
        type="button"
        id={voce.base + '-trigger'}
        aria-expanded={voce.aperto ? 'true' : 'false'}
        aria-controls={voce.base + '-content'}
        data-state={voce.aperto ? 'open' : 'closed'}
        className={cn('group flex flex-1 cursor-pointer items-center justify-between gap-3 rounded-md py-3.5 text-left text-[14px] font-medium text-foreground transition-colors hover:text-rosso focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50 [&[data-state=open]>svg]:rotate-180', className)}
        onClick={() => voce.scegli()}
        {...props}
      >
        {children}
        <Icona nome="chevron-down" dim={16} classe="pointer-events-none shrink-0 text-muted-foreground transition-transform duration-200" />
      </button>
    </h3>
  );
}

function AccordionContent({ className, children, ...props }) {
  const voce = React.useContext(VoceCtx);
  return (
    <div
      id={voce.base + '-content'}
      role="region"
      aria-labelledby={voce.base + '-trigger'}
      data-state={voce.aperto ? 'open' : 'closed'}
      hidden={!voce.aperto}
      className={cn('overflow-hidden text-[13px]', className)}
      {...props}
    >
      <div className="pb-4 pt-0 leading-relaxed text-muted-foreground">{children}</div>
    </div>
  );
}

export { Accordion, AccordionItem, AccordionTrigger, AccordionContent };
