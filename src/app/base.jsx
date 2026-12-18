import * as React from 'react';
import { Icona } from '../components/icona.jsx';
import { Button } from '../components/ui/button.jsx';
import { Input } from '../components/ui/input.jsx';
import { Select } from '../components/ui/select.jsx';

/* Variante e misura shadcn/ui per i pulsanti storici delle viste: le classi
 * dell'app restano quelle che danno l'aspetto finale nell'involucro. */
export function variantePulsante(classe) {
  const c = ' ' + (classe || '') + ' ';
  const ha = (re) => re.test(c);
  if (ha(/\b(btn-primario|ob-scelta-primaria)\b/)) return { variant: 'default', size: 'default' };
  if (ha(/\b(btn-tenue|chip-pref|chip-filtro|chip-suggerimento|chip-avviso|stato-dati-riprova|live-azione)\b/)) {
    return { variant: 'secondary', size: 'sm' };
  }
  if (ha(/\b(icona|btn-aggiorna|linea-freccia|menu-pref-icona|menu-pref-rimuovi)\b/)) {
    return { variant: 'ghost', size: 'icon' };
  }
  if (ha(/\b(link-mini|qm-adesso|home-vedi|menu-sezione-azione|linea-tutti-orari|torna-soluzioni)\b/)) {
    return { variant: 'ghost', size: 'sm' };
  }
  if (ha(/\bvoce-menu\b/)) return { variant: 'ghost', size: 'lg' };
  if (ha(/\bavviso-banner\b/)) return { variant: 'outline', size: 'default' };
  return { variant: 'ghost', size: 'default' };
}

export function Pulsante({ className, children, variant, size, type = 'button', ...props }) {
  const stile = variantePulsante(className);
  return (
    <Button
      type={type}
      variant={variant || stile.variant}
      size={size || stile.size}
      className={className}
      {...props}
    >
      {children}
    </Button>
  );
}

export { Icona, Button, Input, Select };
