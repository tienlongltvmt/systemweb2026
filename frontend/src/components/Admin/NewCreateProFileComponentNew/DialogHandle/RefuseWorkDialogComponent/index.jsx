import React, { useEffect, useRef } from 'react';
import DialogActionComponent from '@helpers/DialogActionComponent';
import ItemForm from '@helpers/DialogActionComponent/ItemForm';
import validate from './validate';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import { useDispatch, useSelector } from 'react-redux';
import { getUserInfoAruze } from '@commons/storage';
import {uploadFileApproveApi} from '@services/apis/uploadFile';
import { Exception } from 'sass';
import * as workActions from '@actions/work'; 
import ConfirmRefuseSLAComponent from "@components/Admin/NewCreateProFileComponentNew/DialogHandle/ConfirmRefuseSLAComponent";

const RefuseWorkDialogComponent = (props) => {
        const { typeDialog, openDialog, closeDialog ,listFile ,setListFile, id } = props
        const {
            formState: { errors },
            control,
            register,
            watch,
            reset,
            getValues,
            setValue,
            clearErrors,
            handleSubmit,
            setError
        } = useForm({
            resolver: yupResolver(validate),
        });
        const ref = useRef()
        const refConfirm = useRef()
        const statusWork = useSelector((state) => state?.work?.status);
        const dataWorkDetailNewV2 = useSelector((state) => state?.work?.dataWorkDetailNewV2) || {};
        const { DATA = {} } = dataWorkDetailNewV2;
        const { DATA: dataNew = {}, VIEW: dataView = {} } = DATA;
        const userInfoAruze = getUserInfoAruze(); 
        const dispatch = useDispatch()
        // add action reload popup action success

        const getDataUploadFile = (files) => {
                    if (files.length === 0) {
                        return `Don't have any file to upload`;
                    }
                    const formDataUploadFile = new FormData();
                    formDataUploadFile.append("request_id", id);
                    formDataUploadFile.append("login", userInfoAruze?.login);
                    for (let i = 0; i < files.length; i++) {
                        formDataUploadFile.append("file", files[i]);
                    }
                    return formDataUploadFile
        }

        const actionHandler = async(data, files, typeDialog) => {
                const dataUpload = await getDataUploadFile(files)
                uploadFileApproveApi(dataUpload).then((result) => {
                    const { rejectWorkAction } = workActions; 
                    const payload = {
                        login: userInfoAruze?.login,
                        request_id: id
                    };
                    dispatch(rejectWorkAction({ ...payload, reason: data?.reason }));
                }).catch((error) => {
                    console.log(error)
            })
            
        }

        const handleCheckAction = (data, files, typeDialog ,dataDetail) => {
                if(dataNew.flag_wait_approve){
                    refConfirm.current.getDataSubmit({data, files, typeDialog ,dataDetail})
                    return refConfirm.current.onVisible()
                }
                    return actionHandler(data, files, typeDialog)
        }

        useEffect(() => {
            if (statusWork.isReload) {
                ref.current.onVisible()
            }
        }, [statusWork])

        return (
            <DialogActionComponent
                typeDialog={typeDialog}
                openDialog={openDialog}
                closeDialog={closeDialog}
                setListFile={setListFile}
                listFile={listFile}
                title="Ý kiến từ chối"
                handleAction={(data, files) => handleCheckAction(data, files,typeDialog,dataNew)}
                ref={ref}
                {
                ...{
                    handleSubmit,
                    reset,
                    getValues,
                    setValue,
                    clearErrors,
                    setError,
                    errors
                }
                }
            >
                <ItemForm
                    openDialog={openDialog}
                    type={typeDialog}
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
                <ConfirmRefuseSLAComponent
                  ref={refConfirm}
                  id={id}
                />
            </DialogActionComponent>
        )
    }
// }

export default RefuseWorkDialogComponent; 