import React from 'react';
import { Box, Grid, Input } from '@material-ui/core';
import useStyles from './styles';
import { compose } from 'redux';
import { memo } from 'react';
import DialogComponent from '@helpers/DialogComponent';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import validate from './validate';
import TinyMCEFieldCustom from '@helpers/CommonDialog/TinyMCEField';
import { useDispatch } from 'react-redux';
import { useParams } from 'react-router';

import UploadFile from '../uploadFile';
import { upLoadFileApprove } from '@services/actions/uploadFile';
import { getUserInfoAruze } from '@commons/storage';

function ExpertiseDialog (props) {
    const classes = useStyles();
    const dispatch = useDispatch();
    let params = useParams();
    let request_id =params?.id  ? parseInt(params?.id,10) :'';
    const {content, icon, onClick, onCloseDialog, openDialog, handleValidationWork} = props;
    const [listFile,setListFile]  = React.useState('');
    const {values, formState: { errors }, handleSubmit, control ,watch,
        register,reset, methods, getValues, setValue
    } = useForm({
        resolver: yupResolver(validate)
    });
    const userInfoAruze = getUserInfoAruze();

    const handleClickSave = (data)=>{
        handleValidationWork({
            reason:data?.reason,
            flag_ok:true
        });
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
        setValue('reason', '');
        onCloseDialog();
    };

    const handleClickCancel = (data)=>{
        const value = getValues();
        handleValidationWork({
            reason:value?.reason,
            flag_ok:false
        });
        setValue('reason', '');
        onCloseDialog();
    };

    const handleOnChangeText =(fielName, content, contentLengt) => {
        setValue('reason', content)
    }

    const handleChangeFile = (file) => {
        setListFile(file)
    }
  
    return (
        <>  
            <DialogComponent
                openDialog={openDialog}
                dialogTitle="Kết quả thẩm định"
                onCloseDialog={onCloseDialog}
                onClickSave={handleClickSave}
                actionBottom
                bottomLeftTitle='Trả lại'
                bottomRightTitle='Chuyển tiếp'
                onClickLeft={handleClickCancel}
                handleSubmit={handleSubmit}
            >
                <Grid item container className={classes.reAssignment} spacing={1}>
                    <Grid md={12} xs={12} item>
                        <Box className={classes.boxMargin}>
                          
                            <TinyMCEFieldCustom 
                            require
                            requireSignal
                            title ='Ý kiến chỉ đạo'
                            placeholder='Ý kiến chỉ đạo'
                            control={control}
                            handleOnChange={handleOnChangeText}
                            multiline
                            rows={4}
                            name='reason'
                            error={_.get(errors, 'reason', '')}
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
        </>
    );
}
export default compose(
    memo,
)(ExpertiseDialog);