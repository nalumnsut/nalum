import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import App from './App.tsx';
import './index.css';
import { ThemeProvider } from "@/components/theme-provider";

// Register service worker early so browsers can fire beforeinstallprompt on signup/login
if (typeof window !== 'undefined' && 'serviceWorker' in navigator) {
	window.addEventListener('load', () => {
		navigator.serviceWorker.register('/sw.js', { scope: '/' }).catch(() => {
			// Ignore registration errors on unsupported origins (e.g. non-HTTPS LAN IPs)
		});
	});
}

ReactDOM.createRoot(document.getElementById('root')!).render(
		<BrowserRouter>
			<ThemeProvider defaultTheme="light" forcedTheme="light" storageKey="vite-ui-theme">
				<App />
			</ThemeProvider>
		</BrowserRouter>
);
