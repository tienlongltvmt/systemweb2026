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

class DialogClassCommon {
    constructor(title, request_id) {
        this.title = title
        this.dispatch = useDispatch();
        this.login = getUserInfoAruze()?.login
        this.request_id = request_id
    }

    async actionUploadFile(files) {
        if (files.length === 0) {
            return `Don't have any file to upload`;
        }
        const formDataUploadFile = new FormData();
        formDataUploadFile.append("request_id", this.request_id);
        formDataUploadFile.append("login", this.login);
        for (let i = 0; i < files.length; i++) {
            formDataUploadFile.append("file", files[i]);
        }
        return uploadFileApproveApi(formDataUploadFile);
    }

    run() {
        throw new Exception('Function is not implemented yet!');
    }

    actionHandler(data, files, typeDialog) {
        this.actionUploadFile(files).then((result) => {
            this.run(data, typeDialog);
        }).catch((error) => {
            console.log(error)
        })
    }

    render(props) {
        const { typeDialog, openDialog, closeDialog ,listFile ,setListFile } = props
        const {
            formState: { errors },
            control,
            register,
            reset,
            getValues,
            setValue,
            watch,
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

        return (
            <DialogActionComponent
                typeDialog={typeDialog}
                openDialog={openDialog}
                closeDialog={closeDialog}
                setListFile={setListFile}
                listFile={listFile}
                title={this.title}
                handleAction={(data, files) => this.actionHandler(data, files,typeDialog)}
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
            </DialogActionComponent>
        )
    }
}

export default DialogClassCommon; 