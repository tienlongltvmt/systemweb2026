import React, { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';

import { Box } from '@material-ui/core';

import { TextFieldDefault } from '@helpers/index';

export default function Filter({ 
    periodName = '', 
    departmentName = '', 
    copyVersion = '', 
    versionCode = '',
    kpiAssignName = ''
}) {
    const { control, setValue, getValues } = useForm({
        resolver: yupResolver(),
        defaultValues: {
            planning: periodName,
            department: departmentName,
            copyVersion: copyVersion,
            versionCode: versionCode,
            kpiAssign: kpiAssignName,
        },
    });

    // Set giá trị từ props khi component mount hoặc props thay đổi
    useEffect(() => {
        if (periodName) {
            setValue('planning', periodName);
        }
        if (departmentName) {
            setValue('department', departmentName);
        }
        if (copyVersion) {
            setValue('copyVersion', copyVersion);
        }
        if (versionCode) {
            setValue('versionCode', versionCode);
        }
        if (kpiAssignName !== undefined) {
            setValue('kpiAssign', kpiAssignName);
        }
    }, [periodName, departmentName, copyVersion, versionCode, kpiAssignName, setValue]);

    return (
        <Box className='filter-area'>
            <Box flex={1}>
                <TextFieldDefault
                    title='Kỳ kế hoạch'
                    control={control}
                    name='planning'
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

            <Box flex={1}>
                <div style={{ color: '#151515', fontSize: 14, marginTop: 24 }}>
                    {kpiAssignName}
                </div>
            </Box>
        </Box>
    );
}
