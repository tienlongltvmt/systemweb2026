import * as React from 'react';
import { colors } from '@constants/colors';
import { Box, Button } from '@material-ui/core';
import backgroundNotfound from '@assets/images/404.png';
import useStyles from './styles';
// import CustomSubmit from '@helpers/CustomSubmit';
import { useHistory,Link } from 'react-router-dom';
import {images} from '@assets/index';
import {PATH_ROUTE} from '@constants/pathRoute';

function PermissionDenied(props) {
    const classes = useStyles();
    let history = useHistory();
    return (
        <Box className={classes.notFoundContainer}>
            <div>
                <img width={'60%'} src={images?.permissionDenied}/>
            </div>
            <div>
                <h1>BẠN KHÔNG CÓ QUYỀN TRUY CẬP TRANG NÀY.</h1>
            </div>
            <Button
                onClick={() => {
                    history.push(PATH_ROUTE.dashboard);
                }}
                fullWidth={false}
                className={classes.ButtonBack}
            >
                <p className={classes?.txtGoBack}>Quay lại trang thông tin chung</p>
            </Button>
        </Box>
    );
}
export default PermissionDenied;
