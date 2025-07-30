import React, { useEffect, useRef, useState } from 'react';
import DialogActionComponent from '@helpers/DialogActionComponent';
import ItemForm from '@helpers/DialogActionComponent/ItemForm';
import validate from './validate';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import { useSelector } from 'react-redux';
import { getUserInfoAruze } from '@commons/storage';
import * as _ from 'lodash';
import { commonApi } from '@services/apis/common';
import { toastFail, toastSuccess } from '@commons/utils';
import { LoadingHelper } from '@helpers/';
import { Box, Typography } from '@material-ui/core';

const ApproveStepDialog = (props) => {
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
    const userInfo = getUserInfoAruze();
    const ref = useRef();

    const [isLoading,setIsLoading] = useState();
    const handleApprove = async (params) => {
        setIsLoading(true)
        const payload = {
            data: {
                id: +id,
                params: {
                    reason: "",
                },
            },
            key: 'request.tracking.profile.step',
            method: 'action_approve',
        };
        const res = await commonApi(payload);

        const { data = {} } = res;
        const { result = {} } = data;
        const { MESSAGE } = result;
        if (res.status === 200 && result.RESULT === 'SUCCESS') {
            toastSuccess(MESSAGE ? MESSAGE : `Phê duyệt yêu cầu thành công`);
            closeDialog(true)
            setIsLoading(false)
        } else {
            toastFail(MESSAGE ? MESSAGE : `Phê duyệt yêu cầu thất bại`);
            setIsLoading(false)
        }
    };

    return (
        <>
        <LoadingHelper openDialog={isLoading} onCloseDialog={() => setIsLoading(false)}/>
        <DialogActionComponent
            typeDialog={typeDialog}
            openDialog={openDialog}
            closeDialog={closeDialog}
            title="Phê duyệt yêu cầu"
            handleAction={handleApprove}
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
            <Box minHeight={100} minWidth={400}>
                <Typography>Bạn có chắc chắn muốn phê duyệt phiếu yêu cầu này?</Typography>
            </Box>
        </DialogActionComponent>
        </>
    );
};

export default ApproveStepDialog;
