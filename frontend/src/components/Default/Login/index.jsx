import Logo from '@assets/logos/ZzzGroup.svg';
import { LoadingHelper } from '@helpers/';
import { Box } from '@material-ui/core';
import Button from '@material-ui/core/Button';
import React from 'react';
import { logicLogin } from './logic';
import useStyles from './styles';

export default function FormLogin(props) {
    const { handleLoginAzure, loading, closeLoading,statusUserAzure } = logicLogin();
    const classes = useStyles();
    return (
        <Box className={classes.blockForm}>
            <LoadingHelper openDialog={loading} onCloseDialog={closeLoading} />
            <Box className={classes.formLogin}>
                <img src={Logo} />
                <Box className={classes.titleLogin}>Đăng nhập tài khoản</Box>
                <Button
                    fullWidth
                    variant="contained"
                    className={classes.submit}
                    onClick={handleLoginAzure}
                >
                    <Box className={classes.labelLogin}>Login With Azure</Box>
                </Button>
                <Box className={classes.copyright}>
                    © Bản quyền website thuộc về Tập đoàn Zzz Group
                </Box>
            </Box>
        </Box>
    );
}
