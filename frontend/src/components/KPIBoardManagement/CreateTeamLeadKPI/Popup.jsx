import React, { useMemo, useState } from 'react';
import { Grid } from '@material-ui/core';

import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';

import CommonDialog from '@newCommon/Dialog';
import { TextFieldDefault } from '@helpers/index';


export default function Popup({ open, onClose, onSave, data }) {
    const {
        formState: { errors },
        handleSubmit,
        control,
        getValues,
        setValue
    } = useForm({
        resolver: yupResolver({}),
    });

    useMemo(() => {
        if (data) {
            setValue('weight', data?.assign_ratio || '');
            setValue('target', data?.assign_amount || '');
            setValue('note', data?.note || '');
        }
    }, [data, setValue]);

    const onSubmit = (formData) => {
        onSave(formData);
    };

    const handleSave = () => {
        const formData = getValues();
        onSave(formData);
    };

    return (
        <CommonDialog
            open={open}
            onClose={onClose}
            nameDialog='Bổ sung thông tin'
            title=''
            maxWidth='md'
            paddingTitle='24px 24px 16px 24px'
            contentPadding='16px 28px'
            actionsPadding='0 24px 20px 24px'
            primaryButton={{
                text: 'Lưu',
                variant: 'contained',
                onClick: handleSave,
                width: '128px',
            }}
            secondaryButton={{
                text: 'Hủy',
                variant: 'outlined',
                onClick: onClose,
                width: '128px',
            }}
        >
            <Grid container spacing={2}>
                <Grid item md={6} xs={12}>
                    <TextFieldDefault
                        title='Trọng số'
                        control={control}
                        name={`weight`}
                        placeholder='Nhập trọng số'
                        type='number'
                        error={''}
                        require
                        labelMarginBottom={12}
                        customTitleStyle={{
                            fontWeight: 500,
                            color: '#151515',
                            fontSize: 14,
                        }}
                    />
                </Grid>

                <Grid item md={6} xs={12}>
                    <TextFieldDefault
                        title='Chỉ tiêu giao'
                        control={control}
                        name={`target`}
                        placeholder='Nhập chỉ tiêu giao'
                        type='number'
                        error={''}
                        require
                        labelMarginBottom={12}
                        customTitleStyle={{
                            fontWeight: 500,
                            color: '#151515',
                            fontSize: 14,
                        }}
                    />
                </Grid>
                
                <Grid item md={12} xs={12}>
                    <TextFieldDefault
                        title='Thông tin tham chiếu/Ghi chú'
                        control={control}
                        name={`note`}
                        placeholder='Nhập thông tin tham chiếu/ghi chú'
                        multiline
                        rows={4}
                        labelMarginBottom={12}
                        customTitleStyle={{
                            fontWeight: 500,
                            color: '#151515',
                            fontSize: 14,
                        }}
                    />
                </Grid>
            </Grid>
        </CommonDialog>
    );
}
