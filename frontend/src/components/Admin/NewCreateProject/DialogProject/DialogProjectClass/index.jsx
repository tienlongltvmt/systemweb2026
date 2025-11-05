import React, { useEffect, useRef } from 'react';
import DialogActionComponent from '@helpers/DialogActionComponent';
import ItemForm from '@helpers/DialogActionComponent/ItemForm';
import validate from './validate';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import { useDispatch, useSelector } from 'react-redux';
import { getUserInfoAruze } from '@commons/storage';
import { Exception } from 'sass';
import { toastFail, toastSuccess } from '@commons/utils';
import { addCommentProject } from '@services/apis/comment';
import { getTextMessageComment } from '../../contant';

class DialogProjectClass {
    constructor(title, id , titleItemForm) {
        this.title = title
        this.dispatch = useDispatch();
        this.login = getUserInfoAruze()?.login
        this.id = id
        this.titleItemForm = titleItemForm
    }

    async actionCommentAndUploadFile(files, comment, type) {
        const formData = new FormData();
        formData.append("project_id", this.id);
        formData.append("login", this.login);
        formData.append('comment', comment);
        if(type){
        formData.append('type',String(type))
        }
        for (let i = 0; i < files.length; i++) {
            formData.append("files", files[i]);
        }
        return addCommentProject(formData);
    }
    async run() {
        throw new Exception('Function is not implemented yet!');
    }
    // action submit form
    actionHandler(data, files, typeDialog ,closeDialog) {
        const { reason = ''} = data
        const textMessage = getTextMessageComment(typeDialog)
        this.run().then((res) => {
            const { data = {} } = res
            const { result = {} } = data
            const { MESSAGE } = result
            if(res.status === 200 && result.RESULT === 'SUCCESS'){
                toastSuccess(MESSAGE ? MESSAGE : `${textMessage} dự án thành công`)
                this.actionCommentAndUploadFile(files, reason, typeDialog)
            }else{
                toastSuccess(MESSAGE ? MESSAGE : `${textMessage} dự án thất bại`)
            }
        }).catch((error) => {
            toastFail(error?.result?.MESSAGE ? error?.result?.MESSAGE : `${textMessage} dự án thất bại`)
        }).finally(()=>{
            closeDialog(true)
        })
    }
    render(props) {
        const { typeDialog, openDialog, closeDialog ,listFile ,setListFile } = props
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
        const statusWork = useSelector((state) => state?.work?.status);

        // add action reload popup action success
        useEffect(() => {
            if (statusWork.isReload) {
                ref.current.onVisible()
            }
        }, [statusWork])
              
        useEffect(() =>{
            if(!listContinue.includes(typeDialog)){
                setValue('continue',true)
            }else{
                setValue('continue',false)
            }
        },[openDialog,typeDialog])

        return (
            <DialogActionComponent
                typeDialog={typeDialog}
                openDialog={openDialog}
                closeDialog={closeDialog}
                setListFile={setListFile}
                listFile={listFile}
                title={this.title}
                handleAction={(data, files) => this.actionHandler(data, files,typeDialog,closeDialog)}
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
                    require={ !listContinue.includes(typeDialog) ? true : false}
                    requireSignal={ !listContinue.includes(typeDialog) ? true : false}
                    title={this.titleItemForm}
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
}

export default DialogProjectClass; 
const listContinue =['hold_to_doing','continue_doing'];