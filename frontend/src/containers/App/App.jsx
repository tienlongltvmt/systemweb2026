import React, { useEffect,useState } from 'react';
import { BrowserRouter, Route, Switch,Redirect, useLocation } from 'react-router-dom';
import { Slide, ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import ThemeRoute from '@constants/Theme';
import { Provider } from 'react-redux';
import configureStore from '@services/redux/configureStore';
import {ThemeProvider} from '@material-ui/core/styles';
import CssBaseline from '@material-ui/core/CssBaseline';
import PrivateRoute from '@commons/Layout/PrivateRoute';
import NotFoundRoute from '@commons/Layout/NotFoundRoute';
import DefaultLayoutRoute from '@commons/Layout/DefaultRoute';
import HelpOnlineRoute from '@commons/Layout/HelpOnlineRoute';
import { ADMIN_ROUTES } from '@constants/index';
import { DEFAULT_ROUTES } from '@constants/index';
import firebase from '../../firebase';
import { setTokenFireBase,getNumberNoti,getListNoti,setListNoti,setNumberNoti, getLanguageStorage } from '@commons/storage';
import { toast } from 'react-toastify';
import * as _ from 'lodash';
import {toastNoti} from '@commons/utils';
import { Msg } from '@commons/utils';
import './styles.css';
// import IframeNone from '@components/Header/ChatBoxComponent/iframeNone';
import ChatBox from '@components/Header/ChatBoxComponent';
import { PATH_ROUTE } from '../../constants/pathRoute';
import { handleTransLang, isIOS } from '@constants/shared';
import { useMsal } from '@azure/msal-react';
import LoadingPageComponent from '@helpers/LoadingPageComponent';

const store = configureStore();

function AppContent() {
    const location = useLocation();

    useEffect(() => {
        const skipPaths = [
            '/request/personal-report',
            '/request/detail-review',
            '/request/department-report',
            '/request/personal-review',
            '/request/kpi-review',
            // '/request/create-employee-assign-config',
        ];

        const shouldSkip = skipPaths.some(path => {
            const pathname = location.pathname;
            return pathname.startsWith(path);
        });
        if (shouldSkip) return;

        const baseWidth = 1920;
        const minWidth = 1024;

        let raf = 0;
        let lastScale = -1;

        const isFirefox = typeof navigator !== 'undefined' && /firefox/i.test(navigator.userAgent);

        const applyScale = (scale) => {
            if (scale === lastScale) return;
            lastScale = scale;

            if (!isFirefox) {
                document.body.style.zoom = String(scale);
                document.body.style.transform = '';
                document.body.style.transformOrigin = '';
                document.body.style.width = '';
                document.body.style.height = '';
            } else {
                document.body.style.transform = `scale(${scale})`;
                document.body.style.transformOrigin = 'top left';
                document.body.style.zoom = '';
                // Adjust body dimensions to prevent scrollbars and layout issues
                if (scale < 1) {
                    document.body.style.width = `${100 / scale}%`;
                    document.body.style.height = `${100 / scale}%`;
                } else {
                    document.body.style.width = '';
                    document.body.style.height = '';
                }
            }
        };

        const handleScale = () => {
            cancelAnimationFrame(raf);
            raf = requestAnimationFrame(() => {
            const currentWidth = window.innerWidth;

            const raw = currentWidth / baseWidth;
            const scale = currentWidth > minWidth ? Math.min(raw, 1) : 1;

            applyScale(scale);
            });
        };

        handleScale();

        window.addEventListener('resize', handleScale, { passive: true });
        window.addEventListener('orientationchange', handleScale);

        return () => {
            window.removeEventListener('resize', handleScale);
            window.removeEventListener('orientationchange', handleScale);
            cancelAnimationFrame(raf);
            document.body.style.zoom = '';
            document.body.style.transform = '';
            document.body.style.transformOrigin = '';
            document.body.style.width = '';
            document.body.style.height = '';
        };
    }, [location.pathname]); // Chạy lại mỗi khi pathname thay đổi

    return null;
}

function App() {
    const { instance } = useMsal();
    const [isLoading, setIsLoading] = useState(true);

    const ADMIN_ROUTES_TEMP = [...ADMIN_ROUTES];

    // notice - hide function temporarily
    // const getToken = async () => {
    //     if(!isIOS){
    //         try {
    //             const messaging = firebase.messaging();
    //             const token = await messaging.getToken();
    //             setTokenFireBase(token);
    //         } catch (error) {
    //             console.error(error);
    //         }
    //     }
    // };
    // React.useEffect(()=>{
    //     getToken();
    // },[]);

    useEffect(() => {
        const initMsal = async () => {
            try {
                const response = await instance.handleRedirectPromise();
                if (response && response.account) {
                    instance.setActiveAccount(response.account);
                } else {
                    const currentAccounts = instance.getAllAccounts();
                    if (currentAccounts.length > 0) {
                        instance.setActiveAccount(currentAccounts[0]);
                    }
                }
            } catch (err) {
                console.error('MSAL init error:', err);
            } finally {
                setIsLoading(false);
            }
        };
        initMsal();
    }, [instance]);


    const renderAdminRoutes = () => {
        const xhtml = ADMIN_ROUTES_TEMP.map((route) => (
            route.pathRoute === PATH_ROUTE.helpOnline ?
            <HelpOnlineRoute
                key={route.id}
                path={route.pathRoute}
                component={route.component}
                exact={route.exact}
                name={route.name}
            /> :
            <PrivateRoute
                key={route.id}
                path={route.pathRoute}
                component={route.component}
                exact={route.exact}
                name={route.name}
            />
        ));
        return xhtml;
    };
    const renderDefaultRoutes = () => {
        const xhtml = DEFAULT_ROUTES.map((route) => (
            <DefaultLayoutRoute
                key={route.id}
                path={route.pathRoute}
                component={route.component}
                exact={route.exact}
                name={route.name}
            />
        ));
        return xhtml;
    };
    console.disableYellowBox = true;
    console.error = () => {};
    const renderNotFoundRoute = () => <NotFoundRoute />;

    useEffect(() => {
        const lang = getLanguageStorage();
        handleTransLang(lang);
    }, []);

    if (isLoading) {
        return (
            <LoadingPageComponent />
        );
    }

    return (
        <Provider store={store}>
            <BrowserRouter>
                <AppContent />
                <ThemeProvider theme={ThemeRoute}>
                    <CssBaseline/>
                    <ToastContainer
                        position="top-right"
                        autoClose={2000}
                        limit={1}
                        hideProgressBar={false}
                        newestOnTop={false}
                        closeOnClick
                        rtl={false}
                        pauseOnFocusLoss
                        draggable
                        pauseOnHover={false}
                        transition={Slide}
                    /> 
                    <Switch>
                        {renderDefaultRoutes()}
                        {renderAdminRoutes()}
                        {renderNotFoundRoute()}
                    </Switch>
                    <ChatBox/>
                    {/* <IframeNone/> */}
                </ThemeProvider>
            </BrowserRouter>
        </Provider>
    );
}

export default React.memo(App);
