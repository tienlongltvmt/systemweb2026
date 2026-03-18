import React, { useEffect, useRef } from 'react';
import DialogActionComponent from '@helpers/DialogActionComponent';
import ItemForm from '@helpers/DialogActionComponent/ItemForm';
import validate from './validate';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import { useDispatch, useSelector } from 'react-redux';
import { getUserInfoAruze } from '@commons/storage';
import { uploadFileApproveApi, uploadFileApproveWFPrivateApi } from '@services/apis/uploadFile';
import { Exception } from 'sass';
import { commonApi } from '@services/apis/common';
import { toastFail } from '@commons/utils';

const checkTypeAction = (type) => {
    switch (type) {
        case 'action_reject':
            return 'action_refuse';
        case 'action_execute_done':
            return 'action_done';
        case 'add-reason':
            return null;
        default:
            return type;
    }
};
class DialogClassCommon {
    constructor(title, request_id, closeDialog, privateWF = false, titleTxtArea = '', placeHolderTxtArea = '') {
        this.title = title;
        this.dispatch = useDispatch();
        this.login = getUserInfoAruze()?.login;
        this.request_id = request_id;
        this.closeDialog = closeDialog;
        this.privateWF = privateWF; // Trường hợp public, private wf
        this.titleTxtArea = titleTxtArea;
        this.placeHolderTxtArea = placeHolderTxtArea;
    }

    async actionUploadFile(files, type, allowPublicAttachment, listFilePublic) {
        if (files.length === 0) {
            return `Don't have any file to upload`;
        }
        const forrmatValuePublic = listFilePublic?.length > 0 ? listFilePublic?.map((i) => i.value) : [];
        const formDataUploadFile = new FormData();
        formDataUploadFile.append('request_id', this.request_id);
        formDataUploadFile.append('login', this.login);
        formDataUploadFile.append('request_action', checkTypeAction(type));
        allowPublicAttachment && forrmatValuePublic?.length > 0 && formDataUploadFile.append('protected_attachments', forrmatValuePublic);
        for (let i = 0; i < files.length; i++) {
            formDataUploadFile.append('file', files[i]);
        }
        return uploadFileApproveApi(formDataUploadFile);
    }

    async actionUploadFilePrivateWF(files, reasonWFPrivate, type, allowPublicAttachment, listFilePublic) {
        // if (files.length === 0) {
        //     return `Don't have any file to upload`;
        // }
        const forrmatValuePublic = listFilePublic?.length > 0 ? listFilePublic?.map((i) => i.value) : [];
        const formDataUploadFile = new FormData();
        formDataUploadFile.append('request_id', this.request_id);
        formDataUploadFile.append('login', this.login);
        formDataUploadFile.append('public_done_reason', reasonWFPrivate);
        allowPublicAttachment && forrmatValuePublic?.length > 0 && formDataUploadFile.append('protected_attachments', forrmatValuePublic);
        for (let i = 0; i < files.length; i++) {
            formDataUploadFile.append('files', files[i]);
        }
        return uploadFileApproveWFPrivateApi(formDataUploadFile);
    }

    async updateProtectRequestAttchments(data,setLoadingAction) {
        setLoadingAction(true)
        const payload = {
            data: {
                id: this.request_id,
                params: {
                    attachment_vals:
                        data?.length > 0
                            ? data.map((item) => ({
                                  id: item?.id,
                                  public: item?.public,
                              }))
                            : [],
                },
            },
            key: 'request.request',
            method: 'update_protected_request_attachments',
        };
        commonApi(payload)
            .then((res) => {
                const { data = {} } = res;
                const { result = {} } = data;
                const { MESSAGE } = result;
                if (res.status === 200 && result.RESULT === 'SUCCESS') {
                } else {
                    toastFail(MESSAGE ? MESSAGE : `Cập nhật thất bại`);
                }
            })
            .catch((err) => {
                toastFail(err?.result?.MESSAGE ? err?.result?.MESSAGE : `Cập nhật thất bại`);
            }).finally(() => setLoadingAction(false));
    }

    run() {
        throw new Exception('Function is not implemented yet!');
    }
    
    actionHandler(data, files, typeDialog,setLoadingAction,filesWFPrivate,reasonWFPrivate, listFilePublic, allowPublicAttachment, setReload ) {
        if((typeDialog === "action_done" || typeDialog === "action_execute_done") && Array.isArray(data?.listProtectFileAttchments) && data?.listProtectFileAttchments?.length > 0) {
            this.updateProtectRequestAttchments(data?.listProtectFileAttchments,setLoadingAction);
        }
        if (this.privateWF) {
            setLoadingAction(true)
            Promise.all([
                this.actionUploadFile(files, typeDialog, allowPublicAttachment, listFilePublic),
                this.actionUploadFilePrivateWF(filesWFPrivate, reasonWFPrivate, typeDialog, allowPublicAttachment, listFilePublic),
            ])
                .then((result) => {
                    this.run(data, typeDialog, listFilePublic, setLoadingAction, setReload);
                })
                .catch((error) => {
                    console.log(error);
        }       ).finally(() => setLoadingAction(false));
        } else {
            setLoadingAction(true)
            this.actionUploadFile(files, typeDialog, allowPublicAttachment, listFilePublic)
                .then((result) => {
                    this.run(data, typeDialog, result, listFilePublic,setLoadingAction, setReload);
                })
                .catch((error) => {
                    console.log(error);
                }).finally(() => setLoadingAction(false));
        }
    }

    render(props) {
        const { typeDialog, openDialog, closeDialog, listFile, setListFile, id, allowPublicAttachment ,setLoadingAction, setReload} = props;
        const {
            formState: { errors },
            control,
            register,
            reset,
            getValues,
            setValue,
            clearErrors,
            handleSubmit,
            setError,
            watch,
        } = useForm({
            resolver: yupResolver(validate),
        });
        const ref = useRef();
        const statusWork = useSelector((state) => state?.work?.status);

        const [listProtectFileAttchments, setListProtectFileAttchments] = React.useState([]);
        const getProtectRequestAttchments = () => {
            const payload = {
                data: {
                    id: id,
                },
                key: 'request.request',
                method: 'get_protected_request_attachments_info',
            };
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
            listProtectFileAttchments.map((item) => {
                if (item?.id === data) {
                    item.public = !item.public;
                }
            });
            setListProtectFileAttchments([...listProtectFileAttchments]);
        };

        useEffect(() => {
            if(typeDialog === "action_done" || typeDialog === "action_execute_done") {
                allowPublicAttachment && getProtectRequestAttchments();
            }
        }, []);
        // add action reload popup action success
        const handleClose = () => {
            ref.current.onVisible();
        };

        useEffect(() => {
            if (this.privateWF) {
                setValue('isRequirePrivateWF', true);
            } else {
                setValue('isRequirePrivateWF', false);
            }
        }, [this.privateWF]);

        useEffect(() => {
            if (typeDialog) {
                if (typeDialog === 'confirm_done') {
                    setValue('isRequire', true);
                } else {
                    setValue('isRequire', true);
                    if (typeDialog === 'action_wait_done' || typeDialog === 'action_done') {
                        setValue('isActionWaitDoneRequire', true);
                    } else {
                        setValue('isActionWaitDoneRequire', false);
                    }
                }
            }
        }, [typeDialog]);

        const isRequire = watch('isRequire');
        return (
            <DialogActionComponent
                typeDialog={typeDialog}
                openDialog={openDialog}
                closeDialog={closeDialog}
                setListFile={setListFile}
                listFile={listFile}
                title={this.title}
                showPrivate={this.privateWF}
                handleChangeProtectedAttachment={handleChangeProtectedAttachment}
                listProtectFileAttchments={listProtectFileAttchments}
                allowPublicAttchment={allowPublicAttachment}
                require={isRequire}
                requireSignal={isRequire}
                overFlowVisible
                handleAction={(data, files, filesWFPrivate, editorWFPrivate, listFilePublic) => {
                    handleClose();
                    this.actionHandler(data, files, typeDialog, setLoadingAction, filesWFPrivate, editorWFPrivate, listFilePublic, allowPublicAttachment,setReload);
                }}
                ref={ref}
                {...{
                    control,
                    handleSubmit,
                    reset,
                    getValues,
                    setValue,
                    clearErrors,
                    setError,
                    errors,
                }}
            >
                <ItemForm
                    openDialog={openDialog}
                    type={typeDialog}
                    require={isRequire}
                    requireSignal={isRequire}
                    isTextArea
                    maxLength={5000}
                    title={this.titleTxtArea}
                    placeholder={this.placeHolderTxtArea}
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
        );
    }
}

export default DialogClassCommon;
