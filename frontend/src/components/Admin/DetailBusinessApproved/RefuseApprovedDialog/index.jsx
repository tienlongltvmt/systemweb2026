import React from 'react';
import { colors } from '@constants/colors';
import { Box, Button, Grid } from '@material-ui/core';
import useStyles from './styles';
import { compose } from 'redux';
import { memo } from 'react';
import DialogComponent from '@helpers/DialogComponent';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import validate from './validate';
import * as _ from 'lodash';
import TinyMCEFieldCustom from '@helpers/CommonDialog/TinyMCEField';
import { useDispatch } from 'react-redux';
import { useParams } from 'react-router';
import { getUserInfoAruze } from '@commons/storage';
import {  upLoadFileApprove } from '@services/actions/uploadFile';
import UploadFile from '@helpers/CommonDialog/uploadFile';

function RefuseApprovedDialog (props) {
    const classes = useStyles();
    const { onCloseDialog, openDialog, handleCancelWork, handleRejectWork} = props;
    const [listFile,setListFile]  = React.useState('');
    const dispatch = useDispatch();
    let params = useParams();
    let request_id =params?.id  ? parseInt(params?.id,10) :'';
    const userInfoAruze =getUserInfoAruze();
    const {values, formState: { errors }, handleSubmit, control ,watch,
        register,reset, methods, getValues, setValue
    } = useForm({
        resolver: yupResolver(validate)
    });

    const handleClickSave = (data)=>{
        if (listFile && listFile.length > 0) {
            const transactionObjId = request_id;
            const emailLogin = userInfoAruze?.login;
            const formDataUploadFile = new FormData();
            formDataUploadFile.append('request_id', transactionObjId);
            formDataUploadFile.append('login', emailLogin);
    
            for (let i = 0; i < listFile.length; i++) {
                formDataUploadFile.append('file', listFile[i]);
            }
            dispatch(upLoadFileApprove(formDataUploadFile));
        } 
            handleRejectWork(data?.reason);
    
        setValue('reason', '');
        onCloseDialog();
    };

    const handleCloseDialog=()=>{
        reset();
        onCloseDialog();
    };

    const handleOnChangeText =(fielName, content, contentLengt) => {
        setValue('reason', content)
    }
    const handleChangeFile = (file) => {
        setListFile(file)
    }
  

    return (
        <DialogComponent
            openDialog={openDialog}
            dialogTitle="Từ chối phê duyệt"
            onCloseDialog={handleCloseDialog}
            onClickSave={handleClickSave}
            actionBottom
            bottomLeftTitle='Hủy bỏ'
            bottomRightTitle='Lưu'
            onClickLeft={handleCloseDialog}
            handleSubmit={handleSubmit}
        >
            <Grid item container className={classes.reAssignment} spacing={1}>
                <Grid md={12} xs={12} item>
                    <Box className={classes.boxMargin}>
                        <TinyMCEFieldCustom
                            title ='Lý do từ chối'
                            placeholder='Nhập vào lý do từ chối'
                            control={control}
                            handleOnChange={handleOnChangeText}
                            multiline
                            rows={3}
                            name='reason'
                            error={_.get(errors, 'reason', '')}
                            require
                            requireSignal
                        />
                    </Box>
                    <Box style={{marginTop: 24}}>
                        <UploadFile
                            gridCustomMD={12}
                            handleChangeFile={handleChangeFile}
                           
                        />
                    </Box>
                </Grid>
            </Grid>
        </DialogComponent>
    );
}
export default compose(
    memo,
)(RefuseApprovedDialog);