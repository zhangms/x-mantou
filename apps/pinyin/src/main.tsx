import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { App } from './App';
import './tokens.css';
import './base.css';
import './app.css';

function isEditableTarget(target: EventTarget | null): boolean {
  return target instanceof Element && target.closest('input, textarea, [contenteditable="true"]') !== null;
}

// Suppress Android WebView / mobile browser long-press menus inside the game UI.
document.addEventListener('contextmenu', (event) => {
  if (!isEditableTarget(event.target)) event.preventDefault();
});
document.addEventListener('dragstart', (event) => {
  event.preventDefault();
});
document.addEventListener('selectstart', (event) => {
  if (!isEditableTarget(event.target)) event.preventDefault();
});

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
