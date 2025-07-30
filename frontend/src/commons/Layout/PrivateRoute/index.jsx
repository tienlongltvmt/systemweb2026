import * as React from 'react';
import { Route, Redirect, useLocation } from 'react-router-dom';
import { getListApplicationDefault, getTokenAzure,getUserInfoAruze, setListApplication, setListApplicationDefault } from '@commons/storage';
import { PATH_ROUTE } from '@constants/pathRoute';
import { ADMIN_ROUTES } from '@constants/index';
import Header from '@components/Header';
import DashBoard from '@containers/Admin/DashBoard';
import AdminLayout from '@containers/Admin/index';
import { useIsAuthenticated } from '@azure/msal-react';
import useStyles from './styles';
import PermissionDenied from '@helpers/PermissionDenied';
import {listCheckPermission} from '@constants/defaultValue';
import { commonApi } from '@services/apis/common';

function PrivateRoute(props) {
    const { component: ChildrenAdminComponent, ...remainProps } = props;
    const classes = useStyles();
    const isAuthenticated = useIsAuthenticated();
	const userInfo = getUserInfoAruze();
	const location = useLocation();

	const listAppDefault = getListApplicationDefault();
	// const checkPermission =(path)=>{
	// 	let arrPath = path.split('/');
	// 	const isNeedCheck = listCheckPermission.findIndex(item=>item===path);
	// 	if(isNeedCheck!==-1){
	// 		return true
	// 	}
	// 	if (userInfo && Array.isArray(userInfo?.list_menu) && userInfo?.list_menu.length > 0 && path) {
	// 		const newPath = path.toString().slice(1)
	// 		const checkExist = userInfo?.list_menu.findIndex(item => item === newPath)
	// 		if (checkExist!==undefined && checkExist !== -1 || arrPath.length>2) {
	// 			return true
	// 		}
	// 		return false
	// 	}
	// 	return false
	// };
	React.useEffect(() => {
		if(!userInfo && location?.pathname) {
			localStorage.setItem('REDIRECT_UNLOGIN', location?.pathname)
		}
	}, [userInfo, location])

	const getListApplication = async () => {
        const payload = {
            data: { login: userInfo.login },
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
    };

	React.useEffect(() => {
		if(!listAppDefault){
			getListApplication();
		}
	},[listAppDefault])


	return (
        <Route
            {...remainProps}
            render={(routeProps) => (userInfo ? (
					// checkPermission(routeProps?.location?.pathname) ?
                <AdminLayout>
		            <ChildrenAdminComponent {...routeProps} />
	            </AdminLayout>
						// :
						// <PermissionDenied/>
	            ): (
		            <Redirect
			            to={{
				            pathname: '/',
			            }}
		            />
	            )
            )}
        />    
    );
}

export default React.memo(PrivateRoute);
