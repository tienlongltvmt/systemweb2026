import React, { useEffect, useRef } from 'react'
import DialogActionComponent from '@helpers/DialogActionComponent';
import ItemFormSLA from '@helpers/DialogActionComponent/ItemFormSLA';
import validate from './validate';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import { useSelector } from 'react-redux';
import { getUserInfoAruze } from '@commons/storage';
import * as _ from 'lodash'
import { convertDateStringToLocal, convertDateStringLocalToISOUTC } from '@constants/shared';
import { commonApi } from '@services/apis/common';
import { getWorkDetailApiV2 } from '@services/apis/work';
import { toastFail ,toastSuccess } from '@commons/utils';

const ChangeSLADialogComponent = (props) => {
    const { typeDialog, openDialog, closeDialog, dataNew, id } = props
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
    const ref = useRef();
    const userInfo = getUserInfoAruze();
    const deadlineDate = convertDateStringToLocal(dataNew?.deadline_date);
    
    const handleChangeSLA = (data) => {
        ref.current.onVisible();
        const payload = {
            data:{
                login: userInfo.login,
                params: {
                    request_id: id,
                    reason: data?.reason_validate,
                    deadline_date: convertDateStringLocalToISOUTC(data?.picker_SLA),
                }
            },    
            key:"request.request",
            method:"action_offer_change_deadline",
        }
        commonApi(payload)
        .then((res)=>{
            const { data = {} } = res
            const { result = {} } = data
            const { DATA  } = result
            if(res.status === 200 && result.RESULT === 'SUCCESS'){
                toastSuccess(DATA?.MESSAGE ? DATA?.MESSAGE : `Đề xuất điều chỉnh SLA thành công`)
            }else{
                toastFail(DATA?.MESSAGE ? DATA?.MESSAGE :`Đề xuất điều chỉnh SLA thất bại`)
            }
        })
        .catch((err)=>{
            toastFail(err?.result?.DATA?.MESSAGE ? err?.result?.DATA?.MESSAGE : `Đề xuất điều chỉnh SLA thất bại`)
        })
        .finally(()=>{
            closeDialog(true)
        })

    };
    const minDatePicker = convertDateStringToLocal(dataNew?.bas_from_date)
    return (
        <DialogActionComponent
            typeDialog={typeDialog}
            openDialog={openDialog}
            closeDialog={closeDialog}
            title='Điều chỉnh SLA'
            handleAction={handleChangeSLA}
            showUpload={false}
            ref={ref}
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
            <ItemFormSLA
                openDialog={openDialog}
                type={typeDialog}
                {...{
                    control,
                    register,
                    getValues,
                    setValue,
                    errors,
                    reset,
                }}
                deadlineDate={deadlineDate}
                minDatePicker={minDatePicker}
            />
        </DialogActionComponent>
    )
}


export default ChangeSLADialogComponent