import * as React from 'react';
import { colors } from '@constants/colors';
import { Box, Button } from '@material-ui/core';
import backgroundNotfound from '@assets/images/404.png';
import useStyles from './styles';
// import CustomSubmit from '@helpers/CustomSubmit';
import { useHistory,Link } from 'react-router-dom';
import {PATH_ROUTE} from '@constants/pathRoute';

function NotFoundComponent(props) {
    const classes = useStyles();
    let history = useHistory();
    return (
        <Box className={classes.notFoundContainer}>
            <div>
                <img src={backgroundNotfound}/>
            </div>
            <div>
                <h1>XIN LỖI NHƯNG TRANG BẠN ĐANG TÌM KIẾM KHÔNG TỒN TẠI</h1>
            </div>
            <Button
                onClick={() => {
                    history.push(PATH_ROUTE.dashboard);
                }}
                fullWidth={false}
                className={classes.ButtonBack}
            >
           Quay lại trang thông tin chung
            </Button>
        </Box>
    );
}
export default NotFoundComponent;
 