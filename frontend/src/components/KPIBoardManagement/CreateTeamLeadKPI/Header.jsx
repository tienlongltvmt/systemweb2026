import React, { useEffect, useState } from 'react';
import { Box, Typography } from '@material-ui/core';

import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';

import { DatePickerHelper } from '@helpers/';
import { TextFieldDefault } from '@helpers/index';
import { convertMonthYearToDate } from '@components/PlanManagement/helper';
import { useSelector } from 'react-redux';
import BoxStatus from '@helpers/BoxStatus';
import { PATH_ROUTE } from '@constants/pathRoute';
import { getUserInfoAruze } from '@commons/storage';
import getDetailRequestIdFromChildren from '@helpers/getDetailRequestIdFromChildren';

export default function Header(props) {
    const {
        formState: {},
        control,
        setValue,
        getValues,
    } = useForm({
        resolver: yupResolver(),
    });

    const { title, year, month, version, oldVersion, state, hook, unit, detailData, isDetail } = props;

    useEffect(() => {
        setValue('dateTime',convertMonthYearToDate(Number(month), Number(year)));
        setValue('versionCode', version);
        setValue('copyVersion', oldVersion);
        setValue('unit', unit);
    }, []);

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
                {`${isDetail && detailData?.name ? `${detailData.name}` : `${title}`}`}
            </Typography>

            <Box style={{ display: 'flex', gap: 16, marginBottom: '16px' }}>
                <BoxStatus status={detailData?.state} />

                {detailData?.request_id?.id > 0 && (() => {
                    const parentId = detailData?.request_id?.id;
                    const children = detailData?.children ?? detailData?.request_id?.children ?? [];
                    const userInfo = getUserInfoAruze();
                    const idUserLogin = userInfo?.id ?? userInfo?.uid;
                    const targetId = getDetailRequestIdFromChildren(children, parentId, idUserLogin);
                    const basePath = PATH_ROUTE.detailRequestNew.slice(1);
                    const detailUrl = `${process.env.REDIRECT_URL}${basePath}/${targetId}`;
                    return (
                        <Box display="flex" alignItems="center">
                            <Typography
                                style={{ color: '#151515', fontWeight: 400, marginRight: 4 }}
                            >
                                Mã tờ trình:
                            </Typography>
                            <Typography
                                style={{
                                    color: '#005FAF',
                                    cursor: 'pointer',
                                    fontWeight: 600,
                                }}
                                onClick={() => window.open(detailUrl, '_blank')}
                            >
                                {detailData?.request_id?.name}
                            </Typography>
                        </Box>
                    );
                })()}
            </Box>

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
                        name='dateTime'
                        error=''
                        FormatDateConfig='MM/YYYY'
                        labelMarginBottom={8}
                        defaultValue={getValues('dateTime')}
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
