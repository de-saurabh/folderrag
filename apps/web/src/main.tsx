import { createRoot } from 'react-dom/client';
import { App } from './App';

document.body.style.cssText = "margin:0;background:#F7F7F5;color:#18181B;font-family:Inter,system-ui,sans-serif";
createRoot(document.getElementById('root')!).render(<App />);
