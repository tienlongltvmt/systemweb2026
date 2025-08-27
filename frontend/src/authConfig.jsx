import { LogLevel } from '@azure/msal-browser';
import { toastSuccess,toastFail} from '@commons/utils';
export const msalConfig = {
    auth: {
        clientId: process.env.CLIENT_ID,
        authority: `https://login.microsoftonline.com/${process.env.TENANT_ID}/`,
        postLogoutRedirectUri:window.location.origin,
        redirectUri: window.location.href !== 'http://localhost:4600/' ? 
            process.env.REDIRECT_URL : 'http://localhost:4600/'
    },
    cache: {
        cacheLocation: 'localStorage', 
        storeAuthStateInCookie: false, 
    },
    system: {
        loggerOptions: {
            loggerCallback: (level, message, containsPii) => {
                if (containsPii) {
                    return;
                }
                switch (level) {
                case LogLevel.Error:
                    // toastFail(message);
                    return;
                case LogLevel.Info:
                    return;
                case LogLevel.Verbose:
                    return;
                case LogLevel.Warning:
                    return;
                }
            }
        }
    }
};

export const loginRequest = {
    scopes: ['email','https://analysis.windows.net/powerbi/api/Report.Read.All'],
    prompt: 'select_account'
};

export const graphConfig = {
    graphMeEndpoint: 'https://graph.microsoft.com/v1.0/me'
};