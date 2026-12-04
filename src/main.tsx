import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import { MotionConfig } from 'framer-motion';
import App from './App';
import { ShopProvider } from './context/ShopContext';
import { loadContent } from './lib/content';
import './index.css';

/** Fetch the published content first so the page never flashes the default images. */
void loadContent().finally(() => createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <BrowserRouter>
      <MotionConfig reducedMotion="user">
        <ShopProvider>
          <App />
        </ShopProvider>
      </MotionConfig>
    </BrowserRouter>
  </StrictMode>,
));
