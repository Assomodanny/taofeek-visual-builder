import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { EditorLayout } from './editor/EditorLayout';
import './index.css';

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <EditorLayout />
  </StrictMode>,
);