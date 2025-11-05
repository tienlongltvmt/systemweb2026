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
import { commonApi } from '@services/apis/common';
import { toastFail } from '@commons/utils';

const RefuseWorkDialogComponent = (props) => {
        const { typeDialog, openDialog, closeDialog ,listFile ,setListFile, id, dataNew, allowPublicAttachment } = props
        const {
            formState: { errors },
            control,
            register,
            reset,
            watch,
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
        const userInfoAruze = getUserInfoAruze(); 
        const dispatch = useDispatch()

        const [listProtectFileAttchments, setListProtectFileAttchments] = React.useState([])
        const getProtectRequestAttchments = () => {
            const payload = {
                data:{
                    id: id,   
                },    
                key:"request.request",
                method:"get_protected_request_attachments_info",
            }
            commonApi(payload)
            .then((res)=>{
                const { data = {} } = res
                const { result = {} } = data
                const { MESSAGE  } = result
                if(res.status === 200 && result.RESULT === 'SUCCESS'){
                    setListProtectFileAttchments(result?.DATA);
                }else{
                    toastFail(MESSAGE ? MESSAGE :`Lấy danh sách thất bại`)
                }
            })
            .catch((err)=>{
                toastFail(err?.result?.MESSAGE ? err?.result?.MESSAGE : `Lấy danh sách thất bại`)
            })
        }

        const handleChangeProtectedAttachment = (data) => {
            listProtectFileAttchments.map(item => {
                if(item?.id === data) {
                    item.public = !item.public;
                }
            });
            setListProtectFileAttchments([...listProtectFileAttchments]);
        }

        useEffect(() => {
            if(typeDialog === "action_refuse") {
                allowPublicAttachment && getProtectRequestAttchments();
            }
        }, [])

        const updateProtectRequestAttchments = (data) => {
            const payload = {
                data:{
                    id: +id,
                    params: {
                        attachment_vals: data?.length > 0 ? data.map(item => ({
                            id: item?.id,
                            public: item?.public,
                        })) : [],
                    }   
                },    
                key:"request.request",
                method:"update_protected_request_attachments",
            }
            commonApi(payload)
            .then((res)=>{
                const { data = {} } = res
                const { result = {} } = data
                const { MESSAGE  } = result
                if(res.status === 200 && result.RESULT === 'SUCCESS'){
                }else{
                    toastFail(MESSAGE ? MESSAGE :`Cập nhật thất bại`)
                }
            })
            .catch((err)=>{
                toastFail(err?.result?.MESSAGE ? err?.result?.MESSAGE : `Cập nhật thất bại`)
            })
        }
        // add action reload popup action success

        const getDataUploadFile = (files) => {
                    if (files.length === 0) {
                        return `Don't have any file to upload`;
                    }
                    const formDataUploadFile = new FormData();
                    formDataUploadFile.append("request_id", id);
                    formDataUploadFile.append("login", userInfoAruze?.login);
                    formDataUploadFile.append("request_action",'action_refuse');
                    for (let i = 0; i < files.length; i++) {
                        formDataUploadFile.append("file", files[i]);
                    }
                    return formDataUploadFile
        }

        const actionHandler = async(data, files, typeDialog) => {
            if(Array.isArray(data?.listProtectFileAttchments) && data?.listProtectFileAttchments?.length > 0) {
                updateProtectRequestAttchments(data?.listProtectFileAttchments);
            }
            if(files?.length > 0) {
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
                return
            }
                const { rejectWorkAction } = workActions; 
                    const payload = {
                        login: userInfoAruze?.login,
                        request_id: id
                    };
                dispatch(rejectWorkAction({ ...payload, reason: data?.reason }));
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
                allowPublicAttchment={allowPublicAttachment}
                handleChangeProtectedAttachment={handleChangeProtectedAttachment}
                listProtectFileAttchments={listProtectFileAttchments}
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