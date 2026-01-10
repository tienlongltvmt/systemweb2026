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
import moment from 'moment';
import { useTranslation } from 'react-i18next';

const ChangeSLADialogComponent = (props) => {
    const { typeDialog, openDialog, closeDialog, dataNew, id, setLoadingAction } = props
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
    const {t} = useTranslation();
    const handleChangeSLA = async (data) => {
        // Validate holiday before submit
        // try {
        //     if (data?.picker_SLA) {
        //         const deadlineUtc = convertDateStringLocalToISOUTC(data?.picker_SLA);
        //         const validatePayload = {
        //             data: {
        //                 login: userInfo.login,
        //                 params: { deadline_date: deadlineUtc },
        //             },
        //             key: 'request.request',
        //             method: 'validate_deadline_date_holiday',
        //         };
        //         const res = await commonApi(validatePayload);
        //         const result = res?.data?.result;
                
        //         if (result?.DATA?.error === true) {
        //             toastFail(result?.DATA?.message_error);
        //             return; // stop submitting action_offer_change_deadline
        //         }
        //         // Defensive: if API signals general ERROR
        //         if (result?.RESULT === 'ERROR') {
        //             toastFail(result?.MESSAGE || 'Deadline không hợp lệ');
        //             return;
        //         }
        //     }
        // } catch (e) {
        //     toastFail('Không kiểm tra được ngày nghỉ');
        //     return;
        // }

        setLoadingAction(true)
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
            if(res?.status === 200 && res?.data?.result?.RESULT === 'SUCCESS'){
                toastSuccess(res?.data?.result?.MESSAGE ? res?.data?.result?.MESSAGE : t('de_xuat_dieu_chinh_sla_thanh_cong'))
            }else{
                toastFail(res?.data?.result?.MESSAGE ? res?.data?.result?.MESSAGE :t('de_xuat_dieu_chinh_sla_that_bai'))
            }
        })
        .catch((err)=>{
            toastFail(err?.result?.DATA?.MESSAGE ? err?.result?.DATA?.MESSAGE : t('de_xuat_dieu_chinh_sla_that_bai'))
        })
        .finally(()=>{
            setLoadingAction(false)
            closeDialog(true)
        })

    };
    const minDatePicker = new Date(dataNew?.bas_from_date);
    return (
        <DialogActionComponent
            typeDialog={typeDialog}
            openDialog={openDialog}
            closeDialog={closeDialog}
            title='Điều chỉnh Deadline'
            handleAction={handleChangeSLA}
            showUpload={false}
            defaultWidthHeight={{overflowY: 'auto'}}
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