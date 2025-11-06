import React, { useRef, useState } from 'react';
import DialogActionComponent from '@helpers/DialogActionComponent';
import ItemForm from '@helpers/DialogActionComponent/ItemForm';
import validate from './validate';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as _ from 'lodash';
import { commonApi } from '@services/apis/common';
import { toastFail, toastSuccess } from '@commons/utils';
import { LoadingHelper } from '@helpers/';

const RejectStepDialog = (props) => {
    const { typeDialog, openDialog, closeDialog, id } = props;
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
    const [isLoading,setIsLoading] = useState(false);
    const handleReject = async (params) => {
        clearErrors("reason_validate");
        if(_.isEmpty(getValues()?.reason_validate)){
            setError('reason_validate',{
                message:'Điền lý do'
            })
            return;
        }
        if(getValues()?.reason_validate.length > 700){
            setError('reason_validate',{
                message:'Điền lý do  không quá 700 ký tự'
            })
            return;
        }
        setIsLoading(true);
        const payload = {
            data: {
                id: +id,
                params: {
                    reason: getValues()?.reason_validate,
                },
            },
            key: 'request.tracking.profile.step',
            method: 'action_reject',
        };
        const res = await commonApi(payload);

        const { data = {} } = res;
        const { result = {} } = data;
        const { MESSAGE } = result;
        if (res.status === 200 && result.RESULT === 'SUCCESS') {
            toastSuccess(MESSAGE ? MESSAGE : `Từ chối yêu cầu thành công`);
            closeDialog(true);
            setIsLoading(false);
        } else {
            toastFail(MESSAGE ? MESSAGE : `Từ chối yêu cầu thất bại`);
            setIsLoading(false);
        }
    };

    return (
        <>
            <LoadingHelper openDialog={isLoading} onCloseDialog={() => setIsLoading(false)} />

            <DialogActionComponent
                typeDialog={typeDialog}
                openDialog={openDialog}
                closeDialog={closeDialog}
                title="Từ chối yêu cầu "
                handleAction={handleReject}
                showUpload={false}
                ref={ref}
                isNotSubmit={true}
                {...{
                    handleSubmit,
                    reset,
                    getValues,
                    setValue,
                    clearErrors,
                }}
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
                    title="Lý do"
                />
            </DialogActionComponent>
        </>
    );
};

export default RejectStepDialog;
