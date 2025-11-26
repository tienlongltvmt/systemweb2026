import React, { useState, useEffect } from 'react';
import { Box, Typography } from '@material-ui/core';

import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';

import { DatePickerHelper } from '@helpers/';
import { TextFieldDefault } from '@helpers/index';

export default function Header(props) {
    const {
        formState: {},
        control,
        setValue,
        getValues
    } = useForm({
        resolver: yupResolver(),
    });

    const { title, month, year, dataParent, version, isDetail } = props;

    const defaultPlanningDate = month && year 
    ? new Date(year, month - 1, 1)   // month - 1 vì JS Date tính tháng từ 0
    : new Date();

    useEffect(() => {
            setValue('versionCode', version);
            setValue('copyVersion', dataParent.old_version_id?.version);
        }, [version, dataParent]);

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
                {`${isDetail && dataParent?.name ? `${dataParent.name}` : `${title}`}`}
            </Typography>

            <Box className='header-info'>
                <Box flex={1}>
                    <DatePickerHelper
                        title='Kỳ lập bảng giao'
                        control={control}
                        name='planning'
                        error=''
                        placeholder='MM/YYYY'
                        FormatDateConfig='MM/YYYY'
                        labelMarginBottom={8}
                        defaultValue={defaultPlanningDate}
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
                        title='Phiên bản sao chép sao chép'
                        control={control}
                        name='copyVersion'
                        defaultValue={getValues('copyVersion')}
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
                        title='Mã Phiên bản'
                        control={control}
                        name='versionCode'
                        defaultValue={getValues('versionCode')}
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
