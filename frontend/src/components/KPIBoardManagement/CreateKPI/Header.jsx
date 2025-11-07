import React, { useState, useEffect } from 'react';
import { Box, Typography } from '@material-ui/core';

import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';

import { DatePickerHelper } from '@helpers/';
import { TextFieldDefault } from '@helpers/index';
import TypographySystem from '@newCommon/Typography';
import ButtonContainer from '@commons/Button/ButtonContainer';

export default function Header(props) {
    const {
        formState: {},
        control,
        setValue,
        getValues
    } = useForm({
        resolver: yupResolver(),
    });
 

    return (
        <Box className='header-area' mb={3}>
            <Box className='flex-elm'>
                <TypographySystem
                    variant="h1" tag="h1">
                    Khai báo bảng giao KPI
                </TypographySystem>

                <ButtonContainer
                    styleTitle={{ fontWeight: 600, fontSize: '16px', color: '#fff' }}
                    style={{
                        backgroundColor: '#005FAF',
                        borderRadius: '50px',
                        padding: '10px 24px',
                        height: 'auto',
                        alignSelf: 'start',
                    }}
                    title='Tổng quan'
                    // onClick={handleOpenOverview}
                />
            </Box>

            <Box className='flex-input'>
                <Box flex={1}>
                    <DatePickerHelper
                        title='Kỳ lập bảng giao'
                        control={control}
                        name='planning'
                        error=''
                        placeholder='MM/YYYY'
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
                    />
                </Box>

                <Box flex={1}>
                    <TextFieldDefault
                        title='Phiên bản đã sao chép'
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
            </Box>
        </Box>
    );
}
