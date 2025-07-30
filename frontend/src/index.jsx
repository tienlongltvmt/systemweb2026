import React from 'react';
import ReactDOM from 'react-dom';
import App from './containers/App/App';
import { PublicClientApplication } from '@azure/msal-browser';
import { MsalProvider } from '@azure/msal-react';
import { msalConfig } from './authConfig';
const ROOT = document.getElementById('root');
export const msalInstance = new PublicClientApplication(msalConfig);
ReactDOM.render(
    <MsalProvider instance={msalInstance}>
        <App />
    </MsalProvider>
    , ROOT);
