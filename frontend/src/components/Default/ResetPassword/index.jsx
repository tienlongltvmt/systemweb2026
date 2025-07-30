
import React from 'react';
import {Grid, Paper ,Box} from '@material-ui/core';
import { colors } from '@constants/colors';
import CustomInput from '@helpers/CustomInput';
//
import Avatar from '@material-ui/core/Avatar';
import Button from '@material-ui/core/Button';
import CssBaseline from '@material-ui/core/CssBaseline';
import FormControlLabel from '@material-ui/core/FormControlLabel';
import Checkbox from '@material-ui/core/Checkbox';
import Typography from '@material-ui/core/Typography';
import Container from '@material-ui/core/Container';
//
import { useForm } from 'react-hook-form';
import Logo from '@assets/logos/ZzzGroup.svg';
import useStyles from './styles';
export default function FormLogin (props) {
    const { handleSubmit , control } = useForm();
    const {onSubmitSave} = props;
    // const { onSubmitSave ,...otherProps } = props;
    const onSubmit = (data) => {
        onSubmitSave(data);
    };
    const classes = useStyles();
    return (    
        <Box className={classes.blockFormResetForgot}>
        <Box 
            display='flex'
            bgcolor={colors.white}
            borderRadius={4}
            justifyContent="center"
            className={classes.blockForm}
        >
                
            <Box className={classes.formLogin}>
                <img src={Logo} />
                <Box 
                    className={classes.titleLogin}
                >
                    Đổi mật khẩu
                </Box>
                <form onSubmit={handleSubmit(onSubmit)} className={classes.formInput} >
                    <Box
                        className={classes.styleLabelLogin}
                    >
                        Mật khẩu cũ
                    </Box>
                    <CustomInput
                        label='oldPassword'
                        name="old_password"
                        id="old_password"
                        type="password"
                        control={control}
                    />
                    <Box display='flex' flexDirection='row'>
                        <Box
                            className={classes.styleLabelLogin}
                        >
                                Mật khẩu mới
                        </Box>
                    </Box>
                    <CustomInput
                        label='Mật khẩu mới'
                        name="new_password"
                        type="password"
                        id="new_password"
                        control={control}
                    />
                    <Box display='flex' flexDirection='row'>
                        <Box
                            className={classes.styleLabelLogin}
                        >
                                Nhập lại mật khẩu mới
                        </Box>
                    </Box>
                    <CustomInput
                        label='Nhập lại mật khẩu mới'
                        name="renew_password"
                        type="password"
                        id="renew_password"
                        control={control}
                    />

                    <Button
                        type="submit"
                        fullWidth
                        variant="contained"
                        className={classes.submit}
                    >
                        <Box className={classes.labelResetPassword}>
                            Đổi mật khẩu
                        </Box>
                    </Button>
                </form>
            </Box>
        </Box>
        </Box>     
    );

}
