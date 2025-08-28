// import "slick-carousel/slick/slick.css";
// import "slick-carousel/slick/slick-theme.css";

import React from 'react';
import ReactDOM from 'react-dom';
import App from './containers/App/App';
import { PublicClientApplication } from '@azure/msal-browser';
import { MsalProvider } from '@azure/msal-react';
import { msalConfig } from './authConfig';
const ROOT = document.getElementById('root');
export const msalInstance = new PublicClientApplication(msalConfig);

// Đảm bảo initialize chạy xong trước khi render
msalInstance.initialize().then(() => {
    ReactDOM.render(
        <MsalProvider instance={msalInstance}>
            <App />
        </MsalProvider>
        , ROOT);
});
