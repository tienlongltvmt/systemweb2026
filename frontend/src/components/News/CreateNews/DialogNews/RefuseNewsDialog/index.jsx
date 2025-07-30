import { useRef } from 'react';
import validate from './validate';
import { useForm } from 'react-hook-form';
import { toastFail, toastSuccess } from '@commons/utils';
import { getUserInfoAruze } from '@commons/storage';
import { commonApi } from '@services/apis/common';
import { useTranslation } from 'react-i18next';
import { yupResolver } from '@hookform/resolvers/yup';
import React from 'react';
import DialogActionComponent from '@helpers/DialogActionComponent';
import ItemForm from '@helpers/DialogActionComponent/ItemForm';

const RefuseNewsDialog = (props) => {
    const { typeDialog, openDialog, closeDialog, id } = props;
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
    } = useForm({
        resolver: yupResolver(validate),
    });
    const ref = useRef();
    const login = getUserInfoAruze()?.login;
    const { t } = useTranslation();
    const onSendRefuse = (values) => {
        const payloadSendApprove = {
            data: {
                login,
                params: {
                    id: id ? +id : false,
                    reason_refuse: values?.reason || '',
                },
            },
            key: 'insider.news',
            method: 'refuse_insider_news',
        };

        commonApi(payloadSendApprove)
            .then((response) => {
                const { data = {} } = response;
                const { result = {} } = data;
                const { RESULT = '', STATUS_CODE = '', MESSAGE = '' } = result;

                if (RESULT === 'SUCCESS' && STATUS_CODE === '00') {
                    toastSuccess(MESSAGE ? MESSAGE : t('tu_choi_phe_duyet_thanh_cong'));
                } else {
                    toastFail(MESSAGE ? MESSAGE : t('tu_choi_phe_duyet_khong_thanh_cong'));
                }
            })
            .catch((error) => {
                toastFail(
                    error?.result?.MESSAGE
                        ? error.result.MESSAGE
                        : t('loi_xay_ra_khi_tu_choi_phe_duyet')
                );
                console.log(error, '<<<------error');
            })
            .finally(() => {
                closeDialog(true);
            });
    };

    return (
        <DialogActionComponent
            typeDialog={typeDialog}
            openDialog={openDialog}
            closeDialog={closeDialog}
            title={t('tu_choi_phe_duyet')}
            handleAction={(data) => onSendRefuse(data)}
            ref={ref}
            showUpload={false}
            {...{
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
                require={true}
                requireSignal={true}
                title={t('ly_do_tu_choi')}
                {...{
                    control,
                    register,
                    getValues,
                    setValue,
                    errors,
                    reset,
                }}
            />
        </DialogActionComponent>
    );
};
export default RefuseNewsDialog;
