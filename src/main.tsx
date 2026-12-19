
import React from 'react';
import ReactDOM from 'react-dom/client';
import { ClerkProvider } from '@clerk/react';

import { App } from './app/App';
import { AUTH_ENABLED, CLERK_KEY } from './auth/clerkKey';

import '@fontsource/playfair-display/600.css';
import '@fontsource/dm-mono/400.css';
import '@fontsource/dm-mono/500.css';
import './app/styles.css';

const app = <App />;

const tree = AUTH_ENABLED ? (
  <ClerkProvider publishableKey={CLERK_KEY}>
    {app}
  </ClerkProvider>
) : (
  app
);

ReactDOM.createRoot(
  document.getElementById('root')!,
).render(
  <React.StrictMode>
    {tree}
  </React.StrictMode>,
);
