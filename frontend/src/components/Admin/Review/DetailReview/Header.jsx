import React, { useEffect, useState } from 'react';
import { Box, Typography } from '@material-ui/core';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import { TextFieldDefault } from '@helpers/index';
import BoxStatus from '@helpers/BoxStatus';
import { useSelector } from 'react-redux';
import { getUserInfoAruze } from '@commons/storage';

export default function Header(props) {
    const { requestAssignDetail, isCollapsed = false } = props;
    const userInfo = getUserInfoAruze();
    const [employeeAssignVersion, setEmployeeAssignVersion] = useState('');
    const [planConfigVersion, setPlanConfigVersion] = useState('');

    const {
        formState: { errors },
        control,
        setValue,
        getValues,
        clearErrors,
    } = useForm({
        resolver: yupResolver(),
    });

    useEffect(() => {
        if (requestAssignDetail) {
            // Kỳ năm: Lấy từ yearly_period_id.description
            const yearlyPeriod = requestAssignDetail?.yearly_period_id?.description || '';
            setValue('yearlyPeriod', yearlyPeriod);
            
            // Kỳ kế hoạch: Lấy từ monthly_period_id.description
            const monthlyPeriodDescription = requestAssignDetail?.monthly_period_id?.description || '';
            setValue('planning', monthlyPeriodDescription);
            
            // Mã version: Lấy từ version
            setValue('oldVersion', requestAssignDetail?.version || '');
            
            // Version đã sao chép: Lấy từ old_version_id.version
            setValue('cloneVersion', requestAssignDetail?.old_version_id?.version || '');
            
            // Đơn vị: Lấy từ department_id.name
            setValue('department', requestAssignDetail?.department_id?.name || '');
            
            // Status
            setValue('boxStatus', requestAssignDetail?.state);
            
            // Mã phiên bản bảng phân bổ chỉ tiêu cá nhân: Lấy từ kpi_employee_data.code
            console.log('requestAssignDetail', requestAssignDetail)
            const employeeAssignCode = requestAssignDetail?.kpi_employee_data?.code || '';
            setEmployeeAssignVersion(employeeAssignCode);
            setValue('employeeAssignVersion', employeeAssignCode);
            
            // Mã phiên bản kế hoạch đơn vị: Lấy từ kpi_plan_data.code
            const planConfigCode = requestAssignDetail?.kpi_plan_data?.code || '';
            setPlanConfigVersion(planConfigCode);
            setValue('planConfigVersion', planConfigCode);
        }
    }, [requestAssignDetail, setValue]);

    const getHeaderTitle = () => {
        return requestAssignDetail?.name ?? '';
    };

    return (
        <Box className='header-area' style={{
            transition: 'all 0.3s ease-in-out',
            marginBottom: '24px'
        }}>
            <Box style={{ 
                marginBottom: isCollapsed ? '10px' : '22px',
                transition: 'margin-bottom 0.3s ease-in-out'
            }}>
                <Typography component={'h1'} className='header-title'>
                    {getHeaderTitle()}
                </Typography>

                <Box style={{ display: 'flex', gap: 16 }}>
                    <BoxStatus status={getValues('boxStatus')} />
                </Box>
            </Box>

            <Box className='flex-elm' style={{
                maxHeight: isCollapsed ? '0px' : '500px',
                opacity: isCollapsed ? 0 : 1,
                overflow: 'hidden',
                transition: 'max-height 0.3s ease-in-out, opacity 0.3s ease-in-out',
                display: 'flex'
            }}>
                <Box className='flex-input'>
                    <TextFieldDefault
                        title='Kỳ năm'
                        control={control}
                        name='yearlyPeriod'
                        defaultValue={getValues('yearlyPeriod')}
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
                        titleWrapperStyle={{ marginBottom: 8 }}
                        disabled
                    />

                    <TextFieldDefault
                        title='Kỳ kế hoạch'
                        control={control}
                        name='planning'
                        defaultValue={getValues('planning')}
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
                        titleWrapperStyle={{ marginBottom: 8 }}
                        disabled
                    />

                    <Box>
                        <TextFieldDefault
                            title='Phiên bản sao chép'
                            control={control}
                            name='cloneVersion'
                            defaultValue={getValues('cloneVersion')}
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
                            titleWrapperStyle={{ marginBottom: 8 }}
                            disabled
                        />
                    </Box>

                    <TextFieldDefault
                        title='Mã phiên bản'
                        control={control}
                        name='oldVersion'
                        defaultValue={getValues('oldVersion')}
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
                        titleWrapperStyle={{ marginBottom: 8 }}
                        error={''}
                        disabled
                    />

                    <Box>
                        <TextFieldDefault
                            title='Đơn vị'
                            control={control}
                            name='department'
                            defaultValue={getValues('department')}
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
                            titleWrapperStyle={{ marginBottom: 8 }}
                            disabled
                        />
                    </Box>

                    <Box style={{ width: '320px' }}>
                        <TextFieldDefault
                            title='Mã phiên bản bảng phân bổ chỉ tiêu cá nhân'
                            control={control}
                            name='employeeAssignVersion'
                            defaultValue={getValues('employeeAssignVersion')}
                            labelMarginBottom={8}
                            customTitleStyle={{
                                fontWeight: 500,
                                color: '#151515',
                                fontSize: 14,
                                whiteSpace: 'nowrap',
                                paddingRight: '8px',
                            }}
                            textFieldStyle={{
                                border: '1px solid #E3E3E3',
                                borderRadius: 8,
                                padding: '1px 12px',
                            }}
                            titleWrapperStyle={{ marginBottom: 8 }}
                            disabled
                        />
                    </Box>

                    <Box style={{ width: '280px' }}>
                        <TextFieldDefault
                            title='Mã phiên bản kế hoạch đơn vị'
                            control={control}
                            name='planConfigVersion'
                            defaultValue={getValues('planConfigVersion')}
                            labelMarginBottom={8}
                            customTitleStyle={{
                                fontWeight: 500,
                                color: '#151515',
                                fontSize: 14,
                                whiteSpace: 'normal',
                                wordWrap: 'break-word',
                                lineHeight: '1.4',
                                paddingRight: '8px',
                            }}
                            textFieldStyle={{
                                border: '1px solid #E3E3E3',
                                borderRadius: 8,
                                padding: '1px 12px',
                            }}
                            titleWrapperStyle={{ marginBottom: 8 }}
                            disabled
                        />
                    </Box>
                </Box>

                <Box className='flex-btn'>
                    {/* Reserved for future buttons */}
                </Box>
            </Box>
        </Box>
    );
}

