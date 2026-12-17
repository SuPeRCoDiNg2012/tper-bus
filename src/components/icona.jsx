import * as React from 'react';
import { percorso } from '../../icone.js';

/* Icona Lucide in React: stesso markup SVG di Icone.svg (set unico in
 * icone.js), senza segnaposto [data-icona] da idratare dopo il montaggio. */
function Icona({ nome, dim = 24, classe = '', fill, stroke, strokeWidth, ...rest }) {
  const misura = Number(dim) > 0 ? Number(dim) : 24;
  const classi = 'lucide lucide-' + nome + (classe ? ' ' + classe : '');
  return (
    <svg
      className={classi}
      width={misura}
      height={misura}
      viewBox="0 0 24 24"
      fill={fill || 'none'}
      stroke={stroke || 'currentColor'}
      strokeWidth={strokeWidth || 2}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      style={{ '--icona-dim': misura + 'px' }}
      dangerouslySetInnerHTML={{ __html: percorso(nome) }}
      {...rest}
    />
  );
}

export { Icona };
