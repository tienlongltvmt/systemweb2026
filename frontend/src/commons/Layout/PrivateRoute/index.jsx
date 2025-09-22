import * as React from 'react';
import { Route, Redirect, useLocation } from 'react-router-dom';
import {
    getListApplicationDefault,
    getUserInfoAruze,
    setListApplication,
    setListApplicationDefault
} from '@commons/storage';
import AdminLayout from '@containers/Admin/index';
import { useIsAuthenticated } from '@azure/msal-react';
import { commonApi } from '@services/apis/common';
import LoadingPageComponent from '@helpers/LoadingPageComponent';

function PrivateRoute(props) {
    const { component: ChildrenAdminComponent, ...remainProps } = props;
    const isAuthenticated = useIsAuthenticated();
    const userInfo = getUserInfoAruze();
    const location = useLocation();

    const [isLoading, setIsLoading] = React.useState(true);

    const listAppDefault = getListApplicationDefault();

    const getListApplication = async () => {
        try {
            const payload = {
                data: { login: userInfo?.login },
                key: 'access.menu',
                method: 'get_menu_applications',
            };

            const response = await commonApi(payload);
            if (response?.data?.result?.RESULT === 'SUCCESS') {
                const data = response?.data?.result?.DATA;
                const defaultApp = data?.length > 0 ? data.find((i) => i.default) : [];
                setListApplication(defaultApp);
                setListApplicationDefault(data);
            }
        } catch (err) {
            console.error('Error fetching applications:', err);
        }
    };

    React.useEffect(() => {
        const init = async () => {
            if (!userInfo && location?.pathname) {
                localStorage.setItem('REDIRECT_UNLOGIN', location?.pathname);
            }
            if (!listAppDefault && userInfo) {
                await getListApplication();
            }
            setIsLoading(false);
        };
        init();
    }, [userInfo]);

    if (isLoading) {
        return (
            <LoadingPageComponent />
        );
    }

    return (
        <Route
            {...remainProps}
            render={(routeProps) =>
                isAuthenticated && userInfo ? (
                    <AdminLayout>
                        <ChildrenAdminComponent {...routeProps} />
                    </AdminLayout>
                ) : (
                    <Redirect
                        to={{
                            pathname: '/',
                        }}
                    />
                )
            }
        />
    );
}

export default React.memo(PrivateRoute);
