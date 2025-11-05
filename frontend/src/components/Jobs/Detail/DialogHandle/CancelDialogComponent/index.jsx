// created by vandao on 24/03/2022
import React, { useEffect, useRef, useState } from 'react';
import DialogActionComponent from '@helpers/DialogActionComponent';
import useStyles from './styles';
import icons from '@assets/icon';
import * as workActions from '@actions/work';
import { useDispatch, useSelector } from 'react-redux';
import { getUserInfoAruze } from '@commons/storage';
import { Typography } from '@material-ui/core';
import ItemForm from '@helpers/DialogActionComponent/ItemForm';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import validate from './validate';
import { fileToBase64 } from '@commons/utils';
import { useTranslation } from 'react-i18next';
// import {  upLoadFileApprove } from '@services/actions/uploadFile';

const CancelDialogComponent = (props) => {
    const {
        values,
        formState: { errors },
        handleSubmit,
        control,
        watch,
        register,
        reset,
        methods,
        getValues,
        setValue,
        clearErrors,
        setError,
        resetField,
    } = useForm({
        resolver: yupResolver(validate),
    });
    const classes = useStyles(); 
    const {t} = useTranslation();
    const { typeDialog, openDialog, closeDialog ,id ,dataNew} = props; 
    const dispatch = useDispatch(); 
    const workStatus = useSelector((state) => state.work.status); 
    const userInfoAruze = getUserInfoAruze(); 
    const handleCancelWork = (data, files) => {
        var listFileData = [];
        var promises = [];
        if (files.length > 0) {
            files.forEach(fileInfo => {
                var p = fileToBase64(fileInfo).then((b64data) => {
                    listFileData.push([fileInfo.name, b64data]);
                })
                promises.push(p);
            })
        }
        const { workCancel } = workActions; 
        const payload = {
            login: userInfoAruze.login,
            request_id: +id,
            reason: data?.reason_validate,
            files: listFileData
        }
        Promise.all(promises).then(() => {
            dispatch(workCancel(payload));
            closeDialog();
        });
    };
    const ref = useRef();
    // action close popup    
    // useEffect(() => {
    //     if (workStatus.isWorkCancel) return ref.current.onVisible(); 
    // }, [workStatus]);

    const renderTitle = () =>{
        switch(dataNew?.type?.code){
            case 'cms':
            return ('hồ sơ')
            case 'task':
            return ('giao việc')
            case 'service_desk':
            return ('dịch vụ hỗ trợ')
            default:
            return
        }
    }
    return (
        <DialogActionComponent
            typeDialog={typeDialog}
            openDialog={openDialog}
            closeDialog={closeDialog}
            showUpload={true}
            handleAction={(data, files) => handleCancelWork(data, files,typeDialog)}
            isNotSubmit={false}
            titleButtonLeft={'Huỷ'}
            titleButtonRight={'Đồng ý hủy'}
            title={`Hủy ${renderTitle()}`}
            ref={ref}
            {
                ...{
                    handleSubmit,
                    reset,
                    getValues,
                    setValue,
                    clearErrors,
                    setError,
                }
            }
        >
                <ItemForm
                    openDialog={openDialog}
                    type={typeDialog}
                    title={t('ly_do_huy')}
                    isTextArea
                    {...{
                        control,
                        register,
                        watch,
                        getValues,
                        setValue,
                        errors,
                        reset,
                    }}
                />
        </DialogActionComponent>
    )
}

export default CancelDialogComponent; 