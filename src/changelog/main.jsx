import * as React from 'react';
import { createRoot } from 'react-dom/client';
import '../changelog.css';
import Changelog from './Changelog.jsx';

const radice = document.getElementById('radice-changelog');
if (radice) {
  createRoot(radice).render(<Changelog />);
}
