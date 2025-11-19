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
        requestName = '', // Tên của request (mã tờ trình)
        departmentCode = '', // Mã đơn vị
        yearly, // Kỳ năm
        request,
        orgName,
        termData = null, // Thông tin kỳ năm
        planningPeriodData = null, // Thông tin kỳ kế hoạch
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

    // Format hiển thị đơn vị: [departmentCode] - departmentName
    const getDepartmentDisplayValue = () => {
        if (!departmentCode && !departmentName) return '';
        if (departmentCode && departmentName) {
            return `[${departmentCode}] - ${departmentName}`;
        }
        // Nếu chỉ có một trong hai, hiển thị giá trị có sẵn
        return departmentCode || departmentName;
    };

    const normalizeDepartmentName = (value) => {
        if (!value) return '';
        return value
            .toString()
            .normalize('NFD')
            .replace(/[\u0300-\u036f]/g, '')
            .replace(/[^0-9a-zA-Z]/g, '')
            .toUpperCase();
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
            copyVersion: oldVersionCode || '',
            request: request || '',
            department: getDepartmentDisplayValue(),
            yearly: yearly || ''
        }
    });

    // Generate mã version theo rule: BG.[Kỳ kế hoạch][Kỳ năm].[YY]
    // YY là số thứ tự tăng dần, bắt đầu từ 01
    // Ví dụ: BG.012025.01, BG.012025.02
    const generateVersionCode = () => {
        if (componentType === COMPONENT_TYPE.CREATE && termData && planningPeriodData) {
            // Lấy kỳ kế hoạch từ 2 ký tự cuối cùng của ID Kỳ kế hoạch
            const planningPeriodId = planningPeriodData?.id || '';
            const planningSequenceFormatted = planningPeriodId 
                ? String(planningPeriodId).slice(-2).padStart(2, '0') 
                : '';
            // Lấy kỳ năm từ termData
            const termYear = termData?.year || termData?.code || '';
            
            if (planningSequenceFormatted && termYear) {
                // Format: BG.[Kỳ kế hoạch][Kỳ năm].[01]
                // Nối kỳ kế hoạch + kỳ năm thành một chuỗi (ví dụ: 012025)
                // Số thứ tự mặc định là 01 (có thể cần API để lấy số thứ tự thực tế sau)
                return `BG.${planningSequenceFormatted}${termYear}.01`;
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
                    copyVersion: oldVersionCode || '',
                    request: request || '',
                    department: getDepartmentDisplayValue(),
                    yearly: yearly || ''
                });
            }
        }
    }, [planningPeriod, componentType, versionCodeProp, oldVersionCode, departmentName, departmentCode, yearly, request, termData, planningPeriodData, reset]);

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
                    {componentType === COMPONENT_TYPE.CREATE 
                        ? 'Khai báo bảng giao chỉ tiêu (KPI)' 
                        : orgName}
                </TypographySystem>
                
                {(stateAssign || request) && (
                    <Box display="flex" alignItems="center" style={{ gap: '8px'}}>
                        {stateAssign && <BoxStatus status={stateAssign} />}

                        {request && (
                            <Box display="flex" alignItems="center" style={{ gap: '4px' }}>
                                <TypographySystem variant="label" tag="p">
                                    Mã tờ trình:
                                </TypographySystem>

                                <TypographySystem
                                    variant="label"
                                    tag="p"
                                    style={{
                                        color: '#005FAF',
                                        fontWeight: 600,
                                        cursor: 'pointer',
                                    }}
                                    onClick={() => window.open(`${process.env.REDIRECT_URL}${PATH_ROUTE.detailRequestNew.slice(1)}/${requestId}`, '_blank')}
                                >
                                    {request}
                                </TypographySystem>
                            </Box>
                        )}
                    </Box>
                )}
            </Box>
            

            <Box className='flex-input'>
                <Box flex={1}>
                    <TextFieldDefault
                        title='Kỳ năm'
                        control={control}
                        name='yearly'
                        defaultValue={yearly}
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
                        title='Kỳ kế hoạch'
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
                        title='Phiên bản sao chép'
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

                <Box flex={1}>
                    <TextFieldDefault
                        title='Đơn vị'
                        control={control}
                        name='department'
                        defaultValue={getDepartmentDisplayValue()}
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
