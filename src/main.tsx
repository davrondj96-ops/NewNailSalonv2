import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import './index.css';
import { registerServiceWorker } from './lib/pwa';
import { initTelegram } from './lib/telegram';
import { initNativeApp } from './lib/native';

initTelegram();
initNativeApp();
createRoot(document.getElementById('root')!).render(<App />);
registerServiceWorker();
