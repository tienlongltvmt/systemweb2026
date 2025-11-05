import React, { useEffect, useRef } from 'react';
import DialogActionComponent from '@helpers/DialogActionComponent';
import ItemForm from './ItemForm';
import validate from './validate';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import { useSelector } from 'react-redux';
import { getUserInfoAruze } from '@commons/storage';
import * as _ from 'lodash';
import { commonApi } from '@services/apis/common';
import { toastFail, toastSuccess } from '@commons/utils';

const CreateBidingValidationDialog = (props) => {
    const { typeDialog, openDialog, closeDialog, id, filterEdit } = props;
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
    const itemRef = useRef();
    const createBids = (data) => {
        const payload = {
            data: {
                login: userInfo.login,
                params: {
                   data:{
                    service_id: data?.service_id?.id ?? false,
                    request_type_id: data?.request_type_id?.id ?? false,
                    request_category_id: data?.request_category_id?.id ?? false,
                    department_id: data?.department_id?.id ?? false,
                   },
                   ids: filterEdit && filterEdit?.id ? [filterEdit?.id] : undefined
                }
            },
            key: 'request.bid',
            method: filterEdit ? 'action_update' : 'action_create',
        };
        ref.current.onVisible();
        commonApi(payload)
            .then((res) => {
                const { data = {} } = res;
                const { result = {} } = data;
                const { MESSAGE } = result;
                if (res.status === 200 && result.RESULT === 'SUCCESS') {
                    toastSuccess(MESSAGE ? MESSAGE : filterEdit ? `Cập nhật thành công` : `Tạo mới thành công`);
                    closeDialog(true);
                } else {
                    toastFail(MESSAGE ? MESSAGE : filterEdit ? `Đã có lỗi xảy ra khi cập nhật đấu thầu thẩm định` : `Đã có lỗi xảy ra khi tạo mới đấu thầu thẩm định`);
                }
            })
            .catch((err) => {
                toastFail(err?.result?.MESSAGE ? err?.result?.MESSAGE:  filterEdit ? `Đã có lỗi xảy ra khi cập nhật đấu thầu thẩm định` : `Đã có lỗi xảy ra khi tạo mới đấu thầu thẩm định`);
            })
    };
 
    const handleSubmitForm = (data) => {
            createBids(data);
    };

    useEffect(() => {
          if(openDialog){
            itemRef.current.resetData()
            if(filterEdit) {
                itemRef.current.setFilter(filterEdit)
            }
          }
    },[openDialog])

    return (
        <DialogActionComponent
            typeDialog={typeDialog}
            openDialog={openDialog}
            closeDialog={closeDialog}
            title={filterEdit ? 'Chỉnh sửa đấu thầu thẩm định' : id ? 'Chuyển thầu' : 'Khai báo đấu thầu thẩm định'}
            handleAction={handleSubmitForm}
            showUpload={false}
            unsetOverflow={true}
            ref={ref}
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
                ref={itemRef}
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
};

export default CreateBidingValidationDialog;
