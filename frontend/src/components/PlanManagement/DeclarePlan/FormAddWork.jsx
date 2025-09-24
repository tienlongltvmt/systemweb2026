import React, { useState } from 'react';
import { Box, Typography } from '@material-ui/core';
import SelectFieldSearch from '@commons/SelectFieldSearch';
import { TextFieldDefault } from '@helpers/index';
import { DatePickerHelper } from '@helpers/';

import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import { RangeDatePicker } from '@commons/ReangeDatePicker';

import ButtonIconText from '@commons/Button/ButtomIconText';
import ButtonContainer from '@commons/Button/ButtonContainer';

export default function FormAddWork({ onSave, onCancel }) {
        const {
        formState: { errors },
        control,
        clearErrors,
        handleSubmit,
        setValue,
        getValues,
    } = useForm({
        resolver: yupResolver(),
        defaultValues: {
            workType: '',
            executingUnit: '',
            workTitle: '',
            executionTime: [],
            deadline: '',
            workContent: '',
        },
    });

    // Fake options
    const workTypeOptions = [
        { value: 'task', label: 'Công việc thường' },
        { value: 'project', label: 'Dự án' },
        { value: 'issue', label: 'Vấn đề/Incident' },
        { value: 'request', label: 'Yêu cầu/Service request' },
    ];

    const executingUnitOptions = [
        { value: 'it', label: 'Ban CNTT' },
        { value: 'hr', label: 'Ban Nhân Sự' },
        { value: 'finance', label: 'Ban Tài Chính' },
        { value: 'sale', label: 'Khối Kinh Doanh' },
        { value: 'mkt', label: 'Khối Marketing' },
    ];

    // No need to watch - react-hook-form handles value automatically

    const handleSaveClick = () => {
        const formValues = getValues();
        
        let formattedExecutionTime = null;
        if (Array.isArray(formValues.executionTime) && formValues.executionTime.length === 2) {
            const [start, end] = formValues.executionTime;
            if (start && end && start.isValid && end.isValid) {
                formattedExecutionTime = {
                    start: start.format('DD/MM/YYYY'),
                    end: end.format('DD/MM/YYYY'),
                };
            }
        }

        const formData = {
            workType: formValues.workType,
            executingUnit: formValues.executingUnit,
            workTitle: formValues.workTitle,
            executionTime: formattedExecutionTime,
            deadline: formValues.deadline,
            workContent: formValues.workContent,
        };
        onSave && onSave(formData);
    };

    const handleCancelClick = () => {
        onCancel && onCancel();
    };

    return (
        <Box className='view-target'>
            <Typography
                style={{
                    fontSize: '12px',
                    color: '#677383',
                    fontWeight: '500',
                    marginBottom: '12px',
                }}
            >
                Công việc
            </Typography>

            <Typography
                mb={2}
                component={'h2'}
                style={{
                    fontSize: '24px',
                    fontWeight: '600',
                    color: '#000',
                    marginBottom: 8,
                }}
            >
                Thêm mới công việc
            </Typography>

            <Box className='form-add-work'>
                <Box className='r-input'>
                    <Box flex={1}>
                        <SelectFieldSearch
                            name='workType'
                            error={''}
                            control={control}
                            label='Loại công việc'
                            placeholder='Chọn loại công việc'
                            dataOption={workTypeOptions}
                            labelMarginBottom={12}
                            require
                        />
                    </Box>

                    <Box flex={1}>
                        <SelectFieldSearch
                            name='executingUnit'
                            error={''}
                            control={control}
                            label='Đơn vị thực hiện'
                            placeholder='Chọn đơn vị thực hiện'
                            dataOption={executingUnitOptions}
                            labelMarginBottom={12}
                            require
                        />
                    </Box>
                </Box>

                <Box className='r-input'>
                    <Box flex={1}>
                        <TextFieldDefault
                            title='Tiêu đề công việc'
                            control={control}
                            name='workTitle'
                            labelMarginBottom={12}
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
                            placeholder='Nhập tiêu đề công việc'
                            require
                        />
                    </Box>
                </Box>

                <Box className='r-input'>
                    <Box flex={1}>
                        <RangeDatePicker
                            onChange={(value) => {
                                setValue('executionTime', value);
                            }}
                            placeHolder='dd/mm/yyyy - dd/mm/yyyy'
                            labelMarginBottom={12}
                            title='Thời gian thực hiện'
                            require
                            error={''}
                        />
                    </Box>

                    <Box flex={1}>
                        <DatePickerHelper
                            title='Deadline'
                            control={control}
                            name='deadline'
                            error={''}
                            placeholder='dd/mm/yyyy hh:mm'
                            FormatDateConfig='DD/MM/YYYY HH:mm'
                            defaultValue={''}
                            isShowIcon={true}
                            textFieldStyle={{
                                border: '1px solid #E3E3E3',
                                borderRadius: '8px',
                                paddingLeft: '12px',
                            }}
                            styleTitle={{
                                fontWeight: 500,
                                color: '#151515',
                                lineHeight: 1.5,
                                marginBottom: 12,
                            }}
                            requireSignal
                            require
                        />
                    </Box>
                </Box>

                <Box className='r-input'>
                    <Box flex={1}>
                        <TextFieldDefault
                            title='Nội dung công việc'
                            control={control}
                            name='workContent'
                            labelMarginBottom={12}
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
                            error={''}
                            
                            placeholder='Nhập nội dung công việc cần thực hiện'
                            multiline
                            rows={4}
                        />
                    </Box>
                </Box>

                <Box className='b-btn'>
                    <ButtonIconText
                        style={{
                            alignTtems: 'center',
                            width: '118px',
                            height: 'unset',
                            padding: '9px 28px',
                            background: 'transparent',
                            borderRadius: '50px',
                            border: '1px solid #005FAF',
                            justifyContent: 'center',
                        }}
                        styleTitle={{
                            color: '#005FAF',
                            fontSize: '16px',
                            fontWeight: '600',
                        }}
                        title='Hủy'
                        onClick={handleCancelClick}
                    />

                    <ButtonContainer
                        styleTitle={{ fontWeight: 600, fontSize: '16px', color: '#fff' }}
                        style={{
                            backgroundColor: '#005FAF',
                            borderRadius: '50px',
                            padding: '10px 24px',
                            height: 'auto',
                            width: '118px',
                        }}
                        title='Lưu'
                        onClick={handleSaveClick}
                    />
                </Box>
            </Box>
        </Box>
    );
}
