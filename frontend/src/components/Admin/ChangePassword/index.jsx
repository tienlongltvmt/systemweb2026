import React, { useRef, useState } from 'react';

import iconLeader from '@assets/icon/iconLeader.svg';
import iconMember from '@assets/icon/iconMember.svg';
import iconDate from '@assets/icon/iconDate.svg';
import iconPM from '@assets/icon/iconPM.svg';
import iconCategory from '@assets/icon/iconCategory.svg';
import iconChart from '@assets/icon/iconChart.svg';
import iconComplete from '@assets/icon/iconComplete.svg';
import iconNoComplete from '@assets/icon/iconNoComplete.svg';
import iconDueDate from '@assets/icon/iconDueDate.svg';
import iconEmergency from '@assets/icon/iconEmergency.svg';
import iconWarning from '@assets/icon/iconWarning.svg';
import iconProgess from '@assets/icon/iconProgess.svg';
import arrowRightIcon from '@assets/icon/arrowRightIcon.svg';
import iconRight from '@assets/icon/iconRight.svg';
import iconClose from '@assets/icon/iconClose.svg';
import borderCheckBox from '@assets/icon/borderCheckBox.svg';
import iconPlus from '@assets/icon/iconPlus.svg';
import iconMinus from '@assets/icon/iconMinus.svg';
import iconChecked from '@assets/icon/iconChecked.svg';
import iconMinusActive from '@assets/icon/iconMinusActive.svg';
import iconAttachment from '@assets/icon/iconAttachment.svg';
import iconPDFActive from '@assets/icon/iconPDFActive.svg';
import iconDownloadFile from '@assets/icon/iconDownloadFile.svg';
import iconAccount from '@assets/icon/iconAccount.svg';
import iconExcelActive from '@assets/icon/iconExcelActive.svg';
import iconWordActive from '@assets/icon/iconWordActive.svg';
import iconAttachActive from '@assets/icon/iconAttachActive.svg';
import iconUploadFileActive from '@assets/icon/iconUploadFileActive.svg';
import iconPlusActive from '@assets/icon/iconPlusActive.svg';
import folderIcon from '@assets/icon/iconFolder.svg';
import iconTick from '@assets/icon/iconTick.svg';
import iconAccountRight from '@assets/icon/iconAccountRight.svg';
import iconAccountLeft from '@assets/icon/iconAccountLeft.svg';
import iconClock from '@assets/icon/iconClock.svg';
import iconCheckedBlue from '@assets/icon/iconCheckedBlue.svg';
import iconCheckBlue from '@assets/icon/iconCheckBlue.svg';
import iconTickBlue from '@assets/icon/iconTickBlue.svg';
import iconEdit from '@assets/icon/iconEdit.svg';
import iconDelete from '@assets/icon/iconDelete.svg';
import iconVisibility from '@assets/icon/iconVisibility.svg';
import iconVisibilityOff from '@assets/icon/iconVisibilityOff.svg';
import useStyles from './styles';
import { Box, Divider, Grid, IconButton, InputAdornment, LinearProgress, TextField, Typography } from '@material-ui/core';
import BoxHeader from '@helpers/BoxHeader';
import PageComponent from '@helpers/PageComponent';
import ProcessTextInside from '@helpers/ProcessTextInside';
import SelectFieldDefault from '@helpers/SelectFieldDefault';
import FormControlLabel from '@material-ui/core/FormControlLabel';
import Checkbox from '@material-ui/core/Checkbox';
import Input from '@material-ui/core/Input';
import ButtonActions from '@helpers/ButtonAction';
import Tabs from '@material-ui/core/Tabs';
import Tab from '@material-ui/core/Tab';
import clsx from 'clsx';
const currencies = [
    {
        value: 'hihi',
        label: 'HIHI',
    },
    {
        value: 'hehe',
        label: 'HEHE',
    },
    {
        value: 'huhu',
        label: 'HUHU',
    },
    {
        value: 'kaka',
        label: 'KAKA',
    },
];
const ChangePasswordComponent = (props) => {
    const classes = useStyles();
    const [passwordOld, setPasswordOld] = React.useState({
        passwordOld: '',
        showPasswordOld: true,
    });
    const [passwordNew, setPasswordNew] = React.useState({
        passwordNew: '',
        showPasswordNew: true,
    });
    const [passwordConfirm, setPasswordConfirm] = React.useState({
        passwordConfirm: '',
        showPasswordConfirm: false,
    });
    const handleClickShowPasswordOld = ()=>{
        setPasswordOld({ ...passwordOld, showPasswordOld: !passwordOld.showPasswordOld });
    };
    const handleChangePassOld =()=>(event)=>{
        setPasswordOld({ ...passwordOld, passwordOld:  event.target.value });
    };
    const handleClickShowPasswordNew = ()=>{
        setPasswordNew({ ...passwordNew, showPasswordNew: !passwordNew.showPasswordNew });
    };
    const handleChangePassNew =()=>(event)=>{
        setPasswordNew({ ...passwordNew, passwordNew:  event.target.value });
    };
   
    const handleClickShowPasswordConfirm = ()=>{
        setPasswordConfirm({ ...passwordConfirm, showPasswordConfirm: !passwordConfirm.showPasswordConfirm });
    };
    const handleChangePassConfirm =()=>(event)=>{
        setPasswordConfirm({ ...passwordConfirm, passwordConfirm:  event.target.value });
    };
  
    return (
        <PageComponent showAll>
            <Box className={classes.titlePage}>
        Đổi mật khẩu
            </Box>
            <Box className={classes.contentPage}>
                <Box className={classes.groupFlex}>
                    <Box className={classes.boxLeft}>
                        <Box className={classes.contentBoxLeft}>
              Mật khẩu cũ
                        </Box>

                    </Box>
                    <Box className={classes.boxRight}>
                        <fieldset className={classes.fieldsetCustom}>

                            <Input
                                type={passwordOld.showPasswordOld ? 'text' : 'password'}
                                disableUnderline={true}
                                id="old-password"
                                name="old-password"
                                autoComplete="off"
                                notched={false}
                                value={passwordOld.passwordOld}
                                onChange={handleChangePassOld()}
                                className={classes.inputPassWord}
                                endAdornment={
                                    <InputAdornment position="end">
                                        <IconButton
                                            onClick={handleClickShowPasswordOld}
                                            style={{height: 35,  backgroundColor: 'transparent'}}
                                        >
                                            {passwordOld.showPasswordOld ? <img src={iconVisibility} /> 
                                                : <img src={iconVisibilityOff} />}
                                        </IconButton>
                                    </InputAdornment>
                                }
                            />

                        </fieldset>
                    </Box>
                </Box>

                <Box style={{display:'flex', marginTop: 20}}>
                    <Box className={classes.boxLeft}>
                        <Box className={classes.contentBoxLeft}>
              Mật khẩu mới
                        </Box>

                    </Box>
                    <Box className={classes.boxRight}>
                        <fieldset className={classes.fieldsetCustom}>

                            <Input
                                type={passwordNew.showPasswordNew ? 'text' : 'password'}
                                disableUnderline={true}
                                id="new-password"
                                name="new-password"
                                autoComplete="off"
                                notched={false}
                                value={passwordNew.passwordNew}
                                onChange={handleChangePassNew()}
                                className={classes.inputPassWord}
                                endAdornment={
                                    <InputAdornment position="end">
                                        <IconButton
                                            onClick={handleClickShowPasswordNew}
                                            style={{height: 35,  backgroundColor: 'transparent'}}
                                        >
                                            {passwordNew.showPasswordNew ? 
                                                <img src={iconVisibility} /> : <img src={iconVisibilityOff} />}
                                        </IconButton>
                                    </InputAdornment>
                                }
                            />

                        </fieldset>
                    </Box>
                </Box>

                <Box style={{display:'flex', marginTop: 20}}>
                    <Box className={classes.boxLeft}>
                        <Box className={classes.contentBoxLeft}>
              Xác nhận mật khẩu mới
                        </Box>

                    </Box>
                    <Box className={classes.boxRight}>
                        <fieldset className={classes.fieldsetCustom}>

                            <Input
                                type={passwordConfirm.showPasswordConfirm ? 'text' : 'password'}
                                disableUnderline={true}
                                id="confirm-password"
                                name="confirm-password"
                                autoComplete="off"
                                notched={false}
                                value={passwordConfirm.passwordConfirm}
                                onChange={handleChangePassConfirm()}
                                className={classes.inputPassWord}
                                endAdornment={
                                    <InputAdornment position="end">
                                        <IconButton
                                            onClick={handleClickShowPasswordConfirm}
                                            style={{height: 35,  backgroundColor: 'transparent'}}
                                        >
                                            {passwordConfirm.showPasswordConfirm ? <img src={iconVisibility} /> 
                                                : <img src={iconVisibilityOff} />}
                                        </IconButton>
                                    </InputAdornment>
                                }
                            />

                        </fieldset>
                    </Box>
                </Box>
                <Box style={{marginTop: 28,marginLeft: 207, display:'flex',backgroundColor:'#007FFF',
                    borderRadius:5,width:165, height: 40}}>
                    <Box style={{ padding:'12px 40px', 
                        fontWeight:500, fontSize: 14, color:'#FFFFFF'
                    }}>
  Đổi mật khẩu
                    </Box>
                </Box>
            </Box>

        </PageComponent>
    );
};

export default ChangePasswordComponent;