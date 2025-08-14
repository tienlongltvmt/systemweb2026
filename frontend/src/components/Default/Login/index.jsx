import Logo from '@assets/logos/ZzzGroup.svg';
import { LoadingHelper } from '@helpers/';
import { Box } from '@material-ui/core';
import Button from '@material-ui/core/Button';
import React from 'react';
import { logicLogin } from './logic';
import useStyles from './styles';

export default function FormLogin(props) {
    const { handleLoginAzure, loading, closeLoading, statusUserAzure } = logicLogin();
    const classes = useStyles();
    return (
        <Box className={classes.blockForm}>
            <LoadingHelper openDialog={loading} onCloseDialog={closeLoading} />
            <Box className={classes.formLogin}>
                <img style={{ width: '237px', height: '90px' }} src={Logo} />
                <Box
                    sx={{
                        height: '202px',
                        display: 'flex',
                        justifyContent: 'space-between',
                        flexDirection: 'column',
                    }}
                >
                    <Box className={classes.titleLogin}>Chào mừng bạn đến với hệ sinh thái EWH</Box>
                    <Button
                        variant='contained'
                        className={classes.submit}
                        onClick={handleLoginAzure}
                    >
                        <Box className={classes.labelLogin}>Đăng nhập với Azure</Box>
                    </Button>
                </Box>
            </Box>
            <Box className={classes.copyright}>
                Liên hệ tổng đài để được hỗ trợ: (024) 37 474 700
            </Box>
        </Box>
    );
}
