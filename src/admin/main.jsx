import * as React from 'react';
import { createRoot } from 'react-dom/client';
import '../index.css';
import AdminApp from './AdminApp.jsx';

const radice = document.getElementById('radice-admin');
if (radice) {
  createRoot(radice).render(<AdminApp />);
}
