import React, { useEffect, useRef } from 'react'
import DialogActionComponent from '@helpers/DialogActionComponent';
import ItemForm from '@helpers/DialogActionComponent/ItemForm';
import validate from './validate';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import { useSelector } from 'react-redux';
import { getUserInfoAruze } from '@commons/storage';
import * as _ from 'lodash'
import { commonApi } from '@services/apis/common';
import { toastFail ,toastSuccess } from '@commons/utils';

const RejectChangeSLAComponent = (props) => {
    const { typeDialog, openDialog, closeDialog, dataNew, id, idSLA } = props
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
    const userInfo = getUserInfoAruze();

    const handleChangeRejectSLA = (data) => {
        const payload = {
            data:{
               login: userInfo.login,
                 params: {
                   offer_id: idSLA,
                   reason: data?.reason_validate,
                   type: 'refuse',
               },  
            },  
            key:"request.request",
            method:"action_confirm_offer",
        }
        commonApi(payload)
        .then((res)=>{
            const { data = {} } = res
            const { result = {} } = data
            const { MESSAGE  } = result
            if(res.status === 200 && result.RESULT === 'SUCCESS'){
                toastSuccess(MESSAGE ? MESSAGE : `Từ chối phê duyệt SLA thành công`)
            }else{
                toastFail(MESSAGE ? MESSAGE :`Từ chối phê duyệt SLA thất bại`)
            }
        })
        .catch((err)=>{
            toastFail(err?.result?.MESSAGE ? err?.result?.MESSAGE : `Từ chối phê duyệt SLA thất bại`)
        })
        .finally(()=>{
            closeDialog(true)
        })
    };

    return (
        <DialogActionComponent
            typeDialog={typeDialog}
            openDialog={openDialog}
            closeDialog={closeDialog}
            title='Từ chối SLA'
            handleAction={handleChangeRejectSLA}
            showUpload={false}
            {
            ...{
                handleSubmit,
                reset,
                getValues,
                setValue,
                clearErrors,
            }
            }
        >
            <ItemForm
                openDialog={openDialog}
                type={typeDialog}
                {...{
                    control,
                    register,
                    getValues,
                    watch,
                    setValue,
                    errors,
                    reset,
                }}
                title="Lý do từ chối"
            />
        </DialogActionComponent>
    )
}


export default RejectChangeSLAComponent