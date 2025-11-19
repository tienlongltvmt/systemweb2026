import React from 'react';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';

import { Box } from '@material-ui/core';

import { DatePickerHelper, TextFieldDefault } from '@helpers/index';

export default function Filter() {
    const { control, setValue, getValues } = useForm({
        resolver: yupResolver(),
        defaultValues: {},
    });

    return (
        <Box className='filter-area'>
            <Box flex={1}>
                <DatePickerHelper
                    title='Kỳ kế hoạch'
                    control={control}
                    name='planning'
                    FormatDateConfig='MM/YYYY'
                    labelMarginBottom={8}
                    defaultValue={''}
                    onlyMonthPicker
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
                    }}
                    disabled
                />
            </Box>

            <Box flex={1}>
                <TextFieldDefault
                    title='Phiên bản sao chép'
                    control={control}
                    name='copyVersion'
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
                    disabled
                    titleWrapperStyle={{ marginBottom: 8 }}
                />
            </Box>

            <Box flex={1}>
                <TextFieldDefault
                    title='Mã phiên bản'
                    control={control}
                    name='versionCode'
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
                    error={''}
                    disabled
                    titleWrapperStyle={{ marginBottom: 8 }}
                />
            </Box>

            <Box flex={1}>
                <TextFieldDefault
                    title='Đơn vị'
                    control={control}
                    name='department'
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
                    error={''}
                    disabled
                    titleWrapperStyle={{ marginBottom: 8 }}
                />
            </Box>
        </Box>
    );
}
