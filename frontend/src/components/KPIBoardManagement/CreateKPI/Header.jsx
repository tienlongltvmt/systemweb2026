import React, { useState, useEffect } from 'react';
import { Box, Typography } from '@material-ui/core';

import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';

import { DatePickerHelper } from '@helpers/';
import { TextFieldDefault } from '@helpers/index';
import TypographySystem from '@newCommon/Typography';
import ButtonContainer from '@commons/Button/ButtonContainer';
import { COMPONENT_TYPE } from '../constant';

export default function Header(props) {
    const { planningPeriod = '', componentType = '', versionCode: versionCodeProp = '', oldVersionCode = '' } = props;
    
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

    // Generate mã version theo rule: KH.[YYYYMM].[01]
    const generateVersionCode = () => {
        if (planningPeriod && componentType === COMPONENT_TYPE.CREATE) {
            const [month, year] = planningPeriod.split('/');
            if (year && month) {
                // Format: KH.YYYYMM.01
                return `BG.${year}${month.padStart(2, '0')}.01`;
            }
        }
        return '';
    };

    // Update form value khi planningPeriod hoặc versionCodeProp thay đổi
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
    }, [planningPeriod, componentType, versionCodeProp, oldVersionCode, reset]);

    // Update copyVersion khi oldVersionCode thay đổi
    useEffect(() => {
        if (oldVersionCode) {
            setValue('copyVersion', oldVersionCode);
        }
    }, [oldVersionCode, setValue]);

    return (
        <Box className='header-area' mb={3}>
            <TypographySystem
                variant="h1" 
                tag="h1"
                style={{marginBottom: '22px'}}
            >
                Khai báo bảng giao kết quả công việc
            </TypographySystem>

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
