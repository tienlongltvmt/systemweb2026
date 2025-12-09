import React, { useEffect, useMemo } from 'react';
import { Box } from '@material-ui/core';

import { useForm } from 'react-hook-form';

import { DatePickerHelper } from '@helpers/';
import { TextFieldDefault } from '@helpers/index';

export default function ViewInfo(props) {
    const { 
        dataSrc
    } = props;
    
    const getDepartmentDisplayValue = () => {
        if (!dataSrc?.department_id?.name && !dataSrc?.department_id?.code) return '';
        if (dataSrc?.department_id?.code && dataSrc?.department_id?.name) {
            return `[${dataSrc.department_id.code}] - ${dataSrc.department_id.name}`;
        }
        // Nếu chỉ có một trong hai, hiển thị giá trị có sẵn
        return dataSrc.department_id?.name || dataSrc.department_id?.code || '';
    };

    const defaultValues = useMemo(() => ({
        yearly: dataSrc?.code || '',
        reportPeriod: dataSrc?.report_period_id?.description || '',
        planPeriod: dataSrc?.monthly_period_id?.description || '',
        yearPeriod: dataSrc?.yearly_period_id?.year || '',
        department: getDepartmentDisplayValue(),
    }), [dataSrc]);

    const {
        control,
        reset,
    } = useForm({
        defaultValues,
    });

    useEffect(() => {
        reset(defaultValues);
    }, [defaultValues, reset]);

    return (
        <Box className='view-info'>
            <Box flex={1}>
                <TextFieldDefault
                    title='Mã bảng'
                    control={control}
                    name='yearly'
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
                />
            </Box>

            <Box flex={1}>
                <TextFieldDefault
                    title='Kỳ báo cáo'
                    control={control}
                    name='reportPeriod'
                    error=''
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
                />
            </Box>

            <Box flex={1}>
                <TextFieldDefault
                    title='Kỳ kế hoạch'
                    control={control}
                    name='planPeriod'
                    error=''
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
                />
            </Box>

            <Box flex={1}>
                <TextFieldDefault
                    title='Kỳ năm'
                    control={control}
                    name='yearPeriod'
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
                />
            </Box>


            <Box flex={1}>
                <TextFieldDefault
                    title='Đơn vị'
                    control={control}
                    name='department'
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
                />
            </Box>
        </Box>
    );
}
