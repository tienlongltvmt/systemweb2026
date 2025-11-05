import React, { useEffect, useRef } from 'react';
import DialogActionComponent from '@helpers/DialogActionComponent';
import ItemForm from '@helpers/DialogActionComponent/ItemForm';
import validate from './validate';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import { useSelector } from 'react-redux';
import { getUserInfoAruze } from '@commons/storage';
import * as _ from 'lodash';
import { commonApi } from '@services/apis/common';
import { toastFail ,toastSuccess } from '@commons/utils';
import { useTranslation } from 'react-i18next';

const RejectChangeSLAComponent = (props) => {
    const { typeDialog, openDialog, closeDialog, idSLA } = props;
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
    const {t} = useTranslation();
    const userInfo = getUserInfoAruze();
    const ref = useRef();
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
            key:'request.request',
            method:'action_confirm_offer',
        };
        ref.current.onVisible();
        commonApi(payload)
        .then((res)=>{
            const { data = {} } = res;
            const { result = {} } = data;
            const { MESSAGE  } = result;
            if(res.status === 200 && result.RESULT === 'SUCCESS'){
                toastSuccess(MESSAGE ? MESSAGE : t('tu_choi_phe_duyet_sla_thanh_cong'));
            }else{
                toastFail(MESSAGE ? MESSAGE :t('tu_choi_phe_duyet_sla_that_bai'));
            }
        })
        .catch((err)=>{
            toastFail(err?.result?.MESSAGE ? err?.result?.MESSAGE : t('tu_choi_phe_duyet_sla_that_bai'));
        })
        .finally(()=>{
            closeDialog(true);
        });
    };

    return (
        <DialogActionComponent
            typeDialog={typeDialog}
            openDialog={openDialog}
            closeDialog={closeDialog}
            title={'Từ chối phê duyệt'}
            handleAction={handleChangeRejectSLA}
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
                title={t('ly_do_tu_choi')}
                placeholder={'Nhập lý do từ chối'}
                isTextArea
            />
        </DialogActionComponent>
    );
};


export default RejectChangeSLAComponent;