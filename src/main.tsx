import { createRoot } from 'react-dom/client';
import { registerSW } from 'virtual:pwa-register';
import App from './App.tsx';
import './index.css';

const updateSW = registerSW({
  immediate: true,
  onOfflineReady() {
    window.dispatchEvent(new CustomEvent('morita-pwa-offline-ready'));
  },
  onNeedRefresh() {
    window.dispatchEvent(
      new CustomEvent('morita-pwa-need-refresh', {
        detail: { update: () => updateSW(true) },
      })
    );
  },
});

createRoot(document.getElementById('root')!).render(<App />);
