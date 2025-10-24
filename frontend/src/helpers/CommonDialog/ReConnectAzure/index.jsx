import React from 'react';
import { colors } from '@constants/colors';
import { Box, Button, Grid, Divider,
} from '@material-ui/core';
import useStyles from './styles';
import { compose } from 'redux';
import { memo } from 'react';
import DialogComponent from '@helpers/DialogComponent';
import iconLoading from '@assets/icon/iconLoading.svg';
import { connect,useSelector, useDispatch } from 'react-redux';
import ButtonSubmit from '@helpers/ButtonSubmit';
import { getListApplication, getUserInfoAruze, setListApplication, setListApplicationDefault } from '@commons/storage';
import {
     clearToken, clearSession, getExpAzure
} from '@commons/storage';
import * as _ from 'lodash'
import moment from 'moment';
import { refreshToken } from '@hook/refreshToken';
import { getUserMenu } from '@services/actions/user';
import { commonApi } from '@services/apis/common';
import { toastFail} from '@commons/utils';
import { getListMenuLeft } from '@constants/shared';

const ReConnectAzureHelper = (props) => {
    const classes = useStyles();
    const [showDialog, setShowDialog] = React.useState(false)
    const userStatus = useSelector(state => state.user.status)
    const userInfoAzure = getUserInfoAruze();
    const dispatch  = useDispatch()
    const handleExpOn = async() => {
        // setShowDialog(true)
        const nowApplication = getListApplication()
        await refreshToken()
        await callApiListMenu(nowApplication)
    }

    const callApiListMenu = (nowApplication) => {
        const payload = {
            data:{ login: userInfoAzure.login },
            key: 'access.menu',
            method: 'get_menu_applications',
        }
        commonApi(payload)
        .then(response => {
            if(response?.data?.result?.RESULT === 'SUCCESS' && response?.data?.result?.STATUS_CODE === '00'){
                setListApplicationDefault(response?.data?.result?.DATA)
                getListMenuLeft(nowApplication?.code);
            }else{
                // toastFail(MESSAGE ? MESSAGE : 'Đã có lỗi xảy ra khi lấy danh sách ứng dụng')
            }
        })
        .catch(error => {
            // toastFail(error?.result?.MESSAGE ?error?.result?.MESSAGE  :'Đã có lỗi xảy ra khi lấy danh sách ứng dụng')
            console.error(error?.result)
        })
    };



    const handleClick = () => {
        refreshToken()
    }

    React.useEffect(() => {
        // _.debounce(handleExpOn, 5000)
        if (!_.isEmpty(getExpAzure())) {
            const expTime = moment(getExpAzure(), 'DD-MM-YYYY HH:mm:ss'); 
            const timeNow = moment(new Date())
            const timeExpOnDistance = moment.duration(expTime.diff(timeNow)).asSeconds();
            const disanceTime = timeExpOnDistance - 300 // alear before 5p
            if (expTime.isValid && timeNow.isBefore(expTime)) {
                if (disanceTime > 0) {
                    const timeOutId = setInterval(() => {
                        handleExpOn()
                    }, disanceTime * 1000);
                    return () => clearTimeout(timeOutId);
                } else {
                    handleExpOn()
                }
            }
            if (expTime.isValid && timeNow.isAfter(expTime)) {
                clearToken();
                clearSession();
                setTimeout(() => {
                    location.reload();
                }, 3000);
                toastFail('Phiên làm việc của bạn đã hết hạn. Vui lòng đăng nhập lại');
            }
        }
    }, [userStatus])

    React.useEffect(() => {
        if (showDialog) {
            setTimeout(() => {
                setShowDialog(false)
            }, 4000); // borred
        }
    },[showDialog]);

    // React.useEffect(() => {
    //     if (userStatus?.isGetInfoAruze && !_.isEmpty(getExpAzure())){
    //         const expTime = moment(getExpAzure(), 'DD-MM-YYYY HH:mm:ss'); 
    //         const timeNow = moment(new Date(), 'DD-MM-YYYY HH:mm:ss')
    //         const timeExpOnDistance = moment.duration(expTime.diff(timeNow)).asSeconds();
    //         const disanceTime = timeExpOnDistance - 300
    //         if (disanceTime > 0 ) {
    //             setShowDialog(false)
    //         }
    //     }
    // },[userStatus]);


    return (
        <>
            <DialogComponent
                openDialog={showDialog}
                noDialogHeader
                {...props}
            >
                {

                    <Box className={classes.container}>
                        <h2>Vui lòng chờ trong giây lát</h2>
                        <h3>Phiên làm việc hết hạn, tự động gia hạn</h3>
                        <img
                            className={classes.imageShow}
                            src={iconLoading}
                            alt="icon"
                            width={200}
                            height={160}
                        />
                    </Box>
                    // <Box className={classes.container}>
                    //     <h2>Phiên làm việc hết hạn ấn "Tiếp tục" để tiếp tục làm việc</h2>
                    //     <Box style={{ marginTop: 32, textAlign: 'center' , 
                    //         height: 40, display:'flex', justifyContent:'center'}}>
                    //         <Button className={classes.buttonRight} onClick={handleClick}>
                    //             <Box className={classes.titleButton}>
                    //                 Tiếp tục
                    //             </Box>
                    //         </Button>
                    //     </Box>
                    // </Box>

                }
            </DialogComponent>
        </>
    );
};
export default compose(
    memo,
)(ReConnectAzureHelper);