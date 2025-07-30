
import React from 'react';
import {Grid, Paper ,Box} from '@material-ui/core';
import {useEffect} from 'react';
import { colors } from '@constants/colors';
import CustomInput from '@helpers/CustomInput';
import {useState} from 'react';
import Avatar from '@material-ui/core/Avatar';
import Button from '@material-ui/core/Button';
import CssBaseline from '@material-ui/core/CssBaseline';
import FormControlLabel from '@material-ui/core/FormControlLabel';
import Checkbox from '@material-ui/core/Checkbox';
import Typography from '@material-ui/core/Typography';
import Container from '@material-ui/core/Container';
import { useForm } from 'react-hook-form';
import Logo from '@assets/logos/ZzzGroup.svg';
import { PATH_ROUTE } from '@constants/pathRoute';
import openEmail from '@assets/icon/openEmailIcon.svg';
import NotificationHelper from '@helpers/NotificationDialog';
import useStyles from './styles';
import { useHistory } from 'react-router';

const labels = require('@constants/labels.json');

export default function FormLogin (props) {
    const {onSubmitSave, status,check} = props;
    let history = useHistory();
    const { handleSubmit , control } = useForm();
    const [sendMail, setSendMail] = useState(false);
    // const { onSubmitSave ,...otherProps } = props;
    const onSubmit = (data) => {
        onSubmitSave(data);
    };
    const classes = useStyles();

    useEffect(() => {
        setSendMail(check);
    }, [check]);

    // useEffect(() => {
    //     if (status?.isForgot) {
    //         setSendMail(true);
    //     }
    // }, [status]);

    const handleOnClick = () => {
        setSendMail(false);
        history.push(PATH_ROUTE.default);
    };
    return (  
        <>  
            {
                !sendMail ? (<Box className={classes.blockFormForgot}><Box 
                    display='flex'
                    bgcolor={colors.white}
                    borderRadius={4}
                    justifyContent="center"
                    className={classes.blockForm}
                >
                        
                    <Box className={classes.formLogin}>
                        <img src={Logo} />
                        
                        <Box className={classes.titleForgot}>
                            {labels.forgot.title}
                        </Box>
        
                        <Box className={classes.descriptionForgot}>
                            {labels.forgot.description}<br/>{labels.forgot.description_2}    
                        </Box>
                        
                        <form onSubmit={handleSubmit(onSubmit)} className={classes.formInput} >
                            <Box
                                className={classes.styleLabelLogin}
                            >
                                {labels.default.email_address}
                            </Box>
                            <CustomInput
                                label='Email'
                                name="email"
                                id="email"
                                type="email"
                                control={control}
                            />
                            <Button
                                type="submit"
                                fullWidth
                                variant="contained"
                                className={classes.submit}
                            >
                                <Box className={classes.labelLogin}>
                                    {labels.forgot.button}
                                </Box>
                            </Button>
                        </form>
                    </Box>
                </Box></Box>) : (
                    <Box className={classes.blockFormForgot}>
                    <NotificationHelper 
                        icon={openEmail}
                        content={'Bạn đã nhận được email từ hệ thống.Vui lòng kiểm tra email để hoàn tất, nếu sau 15 phút không nhận được email. Vui lòng liên hệ hỗ trợ' }
                        onClick={handleOnClick}
                    />
                    </Box>
                )
            }
    
        </>
               
    );

}
