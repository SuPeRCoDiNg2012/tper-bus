import * as React from 'react';
import { createRoot } from 'react-dom/client';
import '../legale.css';
import Legale from './Legale.jsx';

const radice = document.getElementById('radice-legale');
if (radice) {
  createRoot(radice).render(<Legale pagina={radice.dataset.pagina || 'privacy'} />);
}
