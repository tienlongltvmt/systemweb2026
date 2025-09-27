import React, { useMemo, useState, useEffect } from 'react';
import { Box, Button } from '@material-ui/core';

import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';

import CommonDialog from '@newCommon/Dialog';
import { TextFieldDefault } from '@helpers/index';

export default function PopupDeliverKPI({
    open,
    onClose,
    onSave,
    selectedPerson,
    selectedKPI,
}) {
    const {
        formState: {},
        control,
        handleSubmit,
        getValues,
        reset,
    } = useForm({
        resolver: yupResolver({}),
        defaultValues: {
            assign_ratio: '',
            assign_amount: '',
            note: '',
        }
    });

    const handleDelivery = () => {
        const formData = getValues();
        // Gọi callback function từ component cha
        onSave && onSave({
            selectedPerson,
            selectedKPI,
            formData
        });
        onClose && onClose();
    };

    const handleCancel = () => {
        reset(); // Reset form về giá trị ban đầu
        onClose && onClose();
    };

    return (
        <CommonDialog
            open={open}
            onClose={onClose}
            nameDialog='Bổ sung thông tin'
            title=''
            maxWidth='md'
            paddingTitle='40px 44px 16px 44px'
            contentPadding='16px 44px'
            actionsPadding='0 44px 20px 44px'
            primaryButton={{
                text: 'Giao',
                variant: 'contained',
                onClick: handleDelivery,
                width: '118px',
                height: '44px'
            }}
            secondaryButton={{
                text: 'Hủy',
                variant: 'outlined',
                onClick: handleCancel,
                width: '118px',
                height: '44px'
            }}
        >
            <Box style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
                <Box style={{ display: 'flex', gap: 20 }}>
                    <Box flex={1}>
                        <TextFieldDefault
                            title='Trọng số'
                            control={control}
                            name='assign_ratio'
                            labelMarginBottom={8}
                            customTitleStyle={{
                                fontWeight: 500,
                                color: '#151515',
                                fontSize: 14,
                            }}
                            textFieldStyle={{
                                border: '1px solid #E3E3E3',
                                borderRadius: 8,
                                padding: '1px 12px',
                            }}
                            titleWrapperStyle={{ marginBottom: 8 }}
                            error={''}
                            defaultValue={''}
                            disabled={false}
                            require
                        />
                    </Box>
                    <Box flex={1}>
                        <TextFieldDefault
                            title='Chỉ tiêu giao'
                            control={control}
                            name='assign_amount'
                            labelMarginBottom={8}
                            customTitleStyle={{
                                fontWeight: 500,
                                color: '#151515',
                                fontSize: 14,
                            }}
                            textFieldStyle={{
                                border: '1px solid #E3E3E3',
                                borderRadius: 8,
                                padding: '1px 12px',
                            }}
                            titleWrapperStyle={{ marginBottom: 8 }}
                            error={''}
                            defaultValue={''}
                            disabled={false}
                            require
                        />
                    </Box>
                </Box>

                <Box flex={1}>
                    <TextFieldDefault
                        title='Ghi chú'
                        control={control}
                        name='note'
                        labelMarginBottom={8}
                        customTitleStyle={{
                            fontWeight: 500,
                            color: '#151515',
                            fontSize: 14,
                        }}
                        textFieldStyle={{
                            border: '1px solid #E3E3E3',
                            borderRadius: 8,
                            padding: '1px 12px',
                        }}
                        titleWrapperStyle={{ marginBottom: 8 }}
                        error={''}
                        defaultValue={''}
                        multiline
                        rows={4}
                    />
                </Box>
            </Box>
        </CommonDialog>
    );
}
