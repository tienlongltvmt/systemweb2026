import React, { useState } from 'react';
import { Box, Typography } from '@material-ui/core';

import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';

import { DatePickerHelper } from '@helpers/';
import { TextFieldDefault } from '@helpers/index';

export default function Header(props) {
    const {
        formState: {},
        control,
    } = useForm({
        resolver: yupResolver(),
    });

    const { title } = props;

    return (
        <Box className='header-area' mb={3}>
            <Typography
                component={'h1'}
                style={{
                    fontSize: '24px',
                    fontWeight: 600,
                    color: '#151515',
                    lineHeight: '1.2',
                    marginBottom: '22px',
                }}
            >
                {title}
            </Typography>

            <Box className='header-info'>
                <Box flex={1}>
                    <TextFieldDefault
                        title='Đơn vị'
                        control={control}
                        name='unit'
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
                    <DatePickerHelper
                        title='Kỳ lập bảng giao'
                        control={control}
                        name='planning'
                        error=''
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
                        title='Version sao chép'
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
                        error={''}
                        disabled
                        titleWrapperStyle={{ marginBottom: 8 }}
                    />
                </Box>

                <Box flex={1}>
                    <TextFieldDefault
                        title='Mã version'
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
            </Box>
        </Box>
    );
}
