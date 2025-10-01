import React, { useState, useEffect } from 'react';
import { Box, Typography } from '@material-ui/core';

import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';

import SelectFieldSearch from '@commons/SelectFieldSearch';
import { DatePickerHelper, TextFieldDefault } from '@helpers/index';
import { RangeDatePicker } from '@commons/ReangeDatePicker';
import BoxStatus from '@helpers/BoxStatus';

export default function CreateJobEvaluation(props) {
    const { title } = props;

    const {
        formState: {},
        control,
        setValue,
        getValues,
    } = useForm({
        resolver: yupResolver(),
        defaultValues: {},
    });

    return (
        <Box className='page-header'>
            <Box mb={3}>
                <Typography component={'h1'} className='page-header-title'>
                    {title}
                </Typography>

                <BoxStatus status='draft' />
            </Box>

            <Box className='page-header-content'>
                <Box flex={1}>
                    <TextFieldDefault
                        title='Version Mục tiêu'
                        control={control}
                        name='targetVersion'
                        defaultValue={''}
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
                    />
                </Box>

                <Box flex={1}>
                    <SelectFieldSearch
                        name='unit'
                        error=''
                        control={control}
                        label='Đơn vị'
                        placeholder='Tất cả'
                        dataOption={[{ value: '1', label: 'Tất cả' }]}
                        labelMarginBottom={8}
                        defaultValue={''}
                    />
                </Box>
            </Box>
        </Box>
    );
}
