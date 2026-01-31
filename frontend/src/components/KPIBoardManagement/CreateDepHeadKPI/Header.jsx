import React, { useEffect, useMemo, forwardRef, useImperativeHandle } from 'react';
import { Box, Typography } from '@material-ui/core';
import { useLocation } from 'react-router-dom';
import { getUserInfoAruze } from '@commons/storage';
import BoxStatus from '@helpers/BoxStatus';

import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';

import { DatePickerHelper } from '@helpers/';
import { TextFieldDefault } from '@helpers/index';
import { PATH_ROUTE } from '@constants/pathRoute';
import getDetailRequestIdFromChildren from '@helpers/getDetailRequestIdFromChildren';

export default forwardRef(function Header(props, ref) {
    const location = useLocation();
    const query = new URLSearchParams(location.search);
    const hook = query.get('hook');

    const schema = yup.object().shape({
        planning: yup.mixed().required('Vui lòng chọn kỳ lập bảng giao'),
    });

    const { control, reset, watch, getValues, setValue, setError, formState: { errors } } = useForm({
        resolver: yupResolver(schema),
        mode: 'onChange',
    });

    const { title, detailData, isDetail } = props;

    // Nhận detailData từ props và populate form khi ở chế độ edit/detail/copy
    useEffect(() => {
        if (!detailData) return;
        if (!(hook === 'edit' || hook === 'detail' || hook === 'copy')) return;

        const apiYear = Number(detailData.year);
        const apiMonth = Number(detailData.month);
        const planningDate = (Number.isFinite(apiYear) && Number.isFinite(apiMonth))
            ? new Date(apiYear, apiMonth - 1, 1)
            : null;
        
        reset({
            department: detailData?.department_id?.name,
            planning: planningDate,
            copyVersion: detailData?.old_version_id?.version || '',
            versionCode: detailData?.version || '',
        });
    }, [detailData, hook]);

    // Ở chế độ tạo mới: hiển thị Đơn vị và Kỳ lập bảng giao từ URL
    useEffect(() => {
        if (hook === 'add') {
            const userInfo = getUserInfoAruze();
            const deptName = userInfo?.department_name || '';
            setValue('department', deptName);
            const year = Number(query.get('year'));
            const month = Number(query.get('month'));
            const planningDate = (Number.isFinite(year) && Number.isFinite(month))
                ? new Date(year, month - 1, 1)
                : null;
            setValue('planning', planningDate);
        }
    }, [hook, location.search]);

    useImperativeHandle(ref, () => ({
        validatePlanning: () => {
            const v = getValues('planning');
            if (!v) {
                setError('planning', { type: 'manual', message: 'Vui lòng chọn kỳ lập bảng giao' });
                return false;
            }
            return true;
        },
    }));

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

            <Box style={{ display: 'flex', gap: 16, 'marginBottom': '16px'  }}>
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

            <Box className='header-info' style={{maxWidth: 1128}}>
                <Box flex={1}>
                    <TextFieldDefault
                        title='Đơn vị'
                        control={control}
                        name='department'
                        value={watch('department')}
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
                            width: '262px',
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
                        error={errors?.planning || ''}
                        placeholder='MM/YYYY'
                        FormatDateConfig='MM/YYYY'
                        labelMarginBottom={8}
                        onlyMonthPicker
                        isShowIcon={true}
                        defaultValue={getValues('planning')}
                        textFieldStyle={{
                            border: '1px solid #E3E3E3',
                            borderRadius: '8px',
                            paddingLeft: '12px',
                            width: '262px',
                        }}
                        styleTitle={{
                            fontWeight: 500,
                            color: '#151515',
                            lineHeight: 1.5,
                        }}
                        disabled={hook === 'detail'}
                    />
                </Box>

                <Box flex={1}>
                    <TextFieldDefault
                        title='Phiên bản sao chép'
                        control={control}
                        name='copyVersion'
                        value={watch('copyVersion')}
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
                            width: '262px',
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
                        value={watch('versionCode')}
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
                            width: '262px',
                        }}
                        error={''}
                        disabled
                        titleWrapperStyle={{ marginBottom: 8 }}
                    />
                </Box>
            </Box>
        </Box>
    );
});
