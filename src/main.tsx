import React from 'react';
import ReactDOM from 'react-dom/client';
import { App } from './app/App';
import { ClerkProvider } from '@clerk/react';
import { AUTH_ENABLED, CLERK_KEY } from './auth/clerkKey';
import '@fontsource/playfair-display/600.css';
import '@fontsource/dm-mono/400.css';
import '@fontsource/dm-mono/500.css';
import './app/styles.css';

const tree = <App />;

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    {AUTH_ENABLED ? <ClerkProvider publishableKey={CLERK_KEY}>{tree}</ClerkProvider> : tree}
  </React.StrictMode>,
);
