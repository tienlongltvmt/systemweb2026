import React, { useState, useEffect } from 'react';
import { Box, Typography } from '@material-ui/core';
import { useHistory } from 'react-router-dom';

import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';

import { DatePickerHelper } from '@helpers/';
import { TextFieldDefault } from '@helpers/index';
import TypographySystem from '@newCommon/Typography';
import { COMPONENT_TYPE } from '../constant';
import BoxStatus from '@helpers/BoxStatus';
import { PATH_ROUTE } from '@constants/pathRoute';

export default function Header(props) {
    const history = useHistory();
    const { 
        planningPeriod = '', 
        componentType = '', 
        versionCode: versionCodeProp = '', 
        oldVersionCode = '', 
        stateAssign = '',
        departmentName = '', // Tên đơn vị sử dụng để sinh mã phiên bản
        requestId = null, // ID của request (tờ trình)
        requestName = '' // Tên của request (mã tờ trình)
    } = props;
    
    // Convert planningPeriod string "mm/yyyy" thành Date object cho defaultValues
    const getDefaultDate = () => {
        if (planningPeriod) {
            const [month, year] = planningPeriod.split('/');
            if (month && year) {
                return new Date(parseInt(year), parseInt(month) - 1, 1);
            }
        }
        return '';
    };

    const {
        formState: {},
        control,
        setValue,
        getValues,
        reset
    } = useForm({
        resolver: yupResolver(),
        defaultValues: {
            planning: getDefaultDate(),
            versionCode: versionCodeProp || '',
            copyVersion: oldVersionCode || ''
        }
    });

    const normalizeDepartmentName = (value) => {
        if (!value) return '';
        return value
            .toString()
            .normalize('NFD')
            .replace(/[\u0300-\u036f]/g, '')
            .replace(/[^0-9a-zA-Z]/g, '')
            .toUpperCase();
    };

    // Generate mã version theo rule: BG.[Tên đơn vị].[đuôi năm].[tháng].[số thứ tự]
    // Ví dụ: BG.CNTT.25.10.01
    const generateVersionCode = () => {
        if (planningPeriod && componentType === COMPONENT_TYPE.CREATE) {
            const [month, year] = planningPeriod.split('/');
            if (year && month) {
                const yearSuffix = year.slice(-2);
                const normalizedDept = normalizeDepartmentName(departmentName);
                if (!normalizedDept) return '';
                return `BG.${normalizedDept}.${yearSuffix}.${month.padStart(2, '0')}.01`;
            }
        }
        return '';
    };

    // Update form value khi planningPeriod, versionCodeProp hoặc departmentName thay đổi
    useEffect(() => {
        if (planningPeriod) {
            const [month, year] = planningPeriod.split('/');
            if (month && year) {
                const date = new Date(parseInt(year), parseInt(month) - 1, 1);
                const versionCode = versionCodeProp || generateVersionCode();
                reset({
                    planning: date,
                    versionCode: versionCode,
                    copyVersion: oldVersionCode || ''
                });
            }
        }
    }, [planningPeriod, componentType, versionCodeProp, oldVersionCode, departmentName, reset]);

    // Update copyVersion khi oldVersionCode thay đổi
    useEffect(() => {
        if (oldVersionCode) {
            setValue('copyVersion', oldVersionCode);
        }
    }, [oldVersionCode, setValue]);

    return (
        <Box className='header-area' mb={3}>
            <Box style={{marginBottom: '22px'}}>
                <TypographySystem
                    variant="h1" 
                    tag="h1"
                    style={{marginBottom: '10px'}}
                >
                    Bảng giao chỉ tiêu (KPI)
                </TypographySystem>
                
                <Box style={{ display: 'flex', gap: 16, alignItems: 'center' }}>
                    {stateAssign && (
                        <BoxStatus status={stateAssign} />
                    )}

                    {/* Mã tờ trình - CHỈ hiển thị khi KHÔNG phải "Đang soạn thảo" VÀ có request_id.id > 0 */}
                    {stateAssign !== 'draft' && requestId && requestId > 0 && (
                        <Box display="flex" alignItems="center">
                            <Typography
                                style={{ 
                                    fontFamily: 'Inter',
                                    color: '#677383', 
                                    fontWeight: 400, 
                                    fontSize: '14px',
                                    lineHeight: '150%',
                                    marginRight: 4 
                                }}
                            >
                                Mã tờ trình:
                            </Typography>
                            <Typography
                                onClick={() => {
                                    if (requestId) {
                                        window.open(`${process.env.REDIRECT_URL}${PATH_ROUTE.detailRequestNew.slice(1)}/${requestId}`, '_blank');
                                    }
                                }}
                                style={{
                                    fontFamily: 'Inter',
                                    color: '#005FAF',
                                    fontWeight: 600,
                                    fontSize: '14px',
                                    lineHeight: '150%',
                                    cursor: requestId ? 'pointer' : 'default',
                                }}
                            >
                                {requestName}
                            </Typography>
                        </Box>
                    )}
                </Box>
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
                        defaultValue={getDefaultDate()}
                        onlyMonthPicker
                        isShowIcon={true}
                        key={planningPeriod || 'empty'}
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
                        title='Phiên bản đã sao chép'
                        control={control}
                        name='copyVersion'
                        defaultValue={oldVersionCode}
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
                        defaultValue={versionCodeProp || generateVersionCode()}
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
