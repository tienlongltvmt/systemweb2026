import { Box, Button } from '@material-ui/core';
import * as React from 'react';
import useStyles from './styles';
// import CustomSubmit from '@helpers/CustomSubmit';
import { clearSession, clearToken, deleteListApplication, getTokenAzure } from '@commons/storage';
import { PATH_ROUTE } from '@constants/pathRoute';
import { useHistory } from 'react-router-dom';
import { useIsAuthenticated, useMsal } from '@azure/msal-react';
import { cleanReducer, deleteTokenAzure } from '@services/actions/user';
import { useDispatch } from 'react-redux';
import { logoutRocket } from '@services/actions/chat';
import icons from '@assets/icon';

function PermissionLogin(props) {
    const classes = useStyles();
    const isAuthenticated = useIsAuthenticated();
    const { instance } = useMsal();
    let history = useHistory();
    const dispatch = useDispatch();

    const handleDeleteToken = (accessToken) => {
        dispatch(deleteTokenAzure({ access_token: accessToken }));
    };
    const logout = () => {
        const xAccessToken = getTokenAzure() ? getTokenAzure() : '';
        handleDeleteToken(xAccessToken);
        dispatch(logoutRocket({}));
        if (isAuthenticated) {
            instance
                .logoutRedirect()
                .then((e) => {
                    if (!e) {
                        dispatch(cleanReducer());
                        history.push(PATH_ROUTE.default);
                        clearToken();
                        clearSession();
                        window.location.reload();
                    }
                })
                .catch((e) => {
                    console.error(e);
                })
                .finally(() => {
                    deleteListApplication();
                });
        }
    };
    return (
        <Box className={classes.notFoundContainer}>
            <Box style={{
                textAlign: 'center',
            }}>
                <Box mb={4}>
                    <img src={icons.permisionLogin} alt="#" />
                </Box>


                <Box mb={2} style={{
                    fontWeight: 600,
                    fontSize: 24,
                    color: '#151515'
                }}>Bạn không có quyền truy cập</Box>

                <Button onClick={() => logout()} fullWidth={false} className={classes.ButtonBack}>
                    <p className={classes?.txtGoBack}>Đăng nhập bằng tài khoản khác</p>
                </Button>
            </Box>
        </Box>
    );
}
export default PermissionLogin;
