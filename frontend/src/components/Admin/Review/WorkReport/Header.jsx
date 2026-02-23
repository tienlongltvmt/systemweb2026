import React, { useEffect } from 'react';
import { Box, Typography } from '@material-ui/core';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import { TextFieldDefault } from '@helpers/index';
import BoxStatus from '@helpers/BoxStatus';

const generateClamp = (value) => {
  const min = value * 0.5;
  const mid = `calc(100vw * ${value} / 1920)`;
  const max = value;
  return `clamp(${min}px, ${mid}, ${max}px)`;
};

export default function Header({ reportData, title, reportType = 'personal', isFromCreateNewPeriod = false }) {
    const {
        control,
        setValue,
        getValues,
        watch,
    } = useForm({
        resolver: yupResolver({}),
        defaultValues: {},
    });

    // Map state từ API sang giá trị mà showPlanStatus hiểu được
    const mapStateToStatus = (state) => {
        const stateMap = {
            'sent': 'wait',        // Chờ phê duyệt
            'approve': 'active',   // Hiệu lực (Phê duyệt)
            'reject': 'refuse',    // Từ chối
            'draft': 'draft',      // Đang soạn thảo
        };
        return stateMap[state] || state;
    };

    // Watch boxStatus để component re-render khi giá trị thay đổi
    const boxStatus = watch('boxStatus');

    // Set giá trị header từ reportData
    useEffect(() => {
        if (reportData) {
            const detailData = reportData?.detailData;
            const formData = reportData?.formData;
            const checkResponseData = reportData?.checkResponseData;
            const sourceRowData = reportData?.sourceRowData;

            // Mã bảng - xử lý tăng số cuối cùng nếu là flow "Tạo mới kỳ sau"
            let reportCode = detailData?.code 
                || formData?.code 
                || checkResponseData?.current_version_data?.code 
                || checkResponseData?.code 
                || '';
            
            if (isFromCreateNewPeriod && sourceRowData?.report_code) {
                // Tách mã bảng theo dấu chấm: BCCN.2025.t1.43 -> ['BCCN', '2025', 't1', '43']
                const parts = sourceRowData.report_code.split('.');
                if (parts.length > 0) {
                    // Lấy số cuối cùng và tăng lên 1
                    const lastPart = parts[parts.length - 1];
                    const lastNumber = parseInt(lastPart, 10);
                    if (!isNaN(lastNumber)) {
                        parts[parts.length - 1] = String(lastNumber + 1).padStart(lastPart.length, '0');
                        reportCode = parts.join('.');
                    }
                }
            }
            
            setValue('reportCode', reportCode, { shouldValidate: false });

            const reportPeriodDesc = (isFromCreateNewPeriod && sourceRowData?.report_period)
                || detailData?.report_period_id?.description 
                || formData?.report_period_name 
                || checkResponseData?.current_version_data?.report_period_id?.description
                || checkResponseData?.report_period_name 
                || '';
            setValue('reportPeriod', reportPeriodDesc, { shouldValidate: false });

            const monthlyPeriodDesc = (isFromCreateNewPeriod && sourceRowData?.monthly_period)
                || detailData?.monthly_period_id?.description 
                || formData?.monthly_period_name 
                || checkResponseData?.current_version_data?.monthly_period_id?.description
                || checkResponseData?.monthly_period_name 
                || '';
            setValue('monthlyPeriod', monthlyPeriodDesc, { shouldValidate: false });

            const yearlyPeriodDesc = (isFromCreateNewPeriod && sourceRowData?.yearly_period)
                || detailData?.yearly_period_id?.description 
                || (formData?.yearly_period_year ? `Năm ${formData.yearly_period_year}` : '')
                || checkResponseData?.current_version_data?.yearly_period_id?.description
                || (checkResponseData?.yearly_period_year ? `Năm ${checkResponseData.yearly_period_year}` : '')
                || '';
            setValue('yearlyPeriod', yearlyPeriodDesc, { shouldValidate: false });

            if (reportType === 'department') {
                // Kiểm tra từng nguồn dữ liệu, chỉ tạo template string khi có đủ code và name
                let departmentName = '';
            
                if (detailData?.department_id?.code && detailData?.department_id?.name) {
                    departmentName = `[${detailData.department_id.code}] - ${detailData.department_id.name}`;
                } else if (formData?.department_code && formData?.department_name) {
                    departmentName = `[${formData.department_code}] - ${formData.department_name}`;
                } else if (checkResponseData?.department_code && checkResponseData?.department_name) {
                    departmentName = `[${checkResponseData.department_code}] - ${checkResponseData.department_name}`;
                } else if (checkResponseData?.current_version_data?.department_id?.code && 
                          checkResponseData?.current_version_data?.department_id?.name) {
                    departmentName = `[${checkResponseData.current_version_data.department_id.code}] - ${checkResponseData.current_version_data.department_id.name}`;
                }
                
                setValue('department', departmentName, { shouldValidate: false });
            }
            
            // Trạng thái - map từ API state sang status cho BoxStatus
            const apiState = detailData?.state || formData?.state || '';
            const mappedStatus = mapStateToStatus(apiState);
            setValue('boxStatus', mappedStatus, { shouldValidate: false });
            
            // Mã phiên bản bảng giao việc (chỉ cho báo cáo cá nhân)
            // Chỉ lấy từ sourceRowData nếu là flow "Tạo mới kỳ sau"
            if (reportType === 'personal') {
                const version = (isFromCreateNewPeriod && sourceRowData?.version_code)
                    || detailData?.kpi_assign_target_data?.version 
                    || checkResponseData?.kpi_assign_target_data?.version || checkResponseData?.current_version_data?.kpi_assign_target_data?.version // SUAP-2498
                    || '';
                setValue('version', version, { shouldValidate: false });
            }
        }
    }, [reportData, reportType, isFromCreateNewPeriod, setValue]);

    return (
        <Box className='work-report-header' style={{
            marginBottom: 30
        }}>
            <Box style={{ marginBottom: 22 }}>
                <Typography component={'h1'} style={{
                    color: '#151515',
                    fontSize: 24,
                    fontWeight: 600,
                    marginBottom: 12
                }}>
                    {title}
                </Typography>
                <Box style={{ display: 'flex', gap: 16 }}>
                    <BoxStatus status={boxStatus} />
                </Box>
            </Box>

            <Box className='header-info-fields' style={{
                display: 'flex',
                flexWrap: 'wrap',
                gap: '16px'
            }}>
                <Box flex={1}>
                    <TextFieldDefault
                        title='Mã bảng'
                        control={control}
                        name='reportCode'
                        defaultValue={getValues('reportCode')}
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
                        inputStyle={{
                            overflow: 'hidden',
                            textOverflow: 'ellipsis',
                            whiteSpace: 'nowrap',
                        }}
                        titleWrapperStyle={{ marginBottom: 8 }}
                        disabled
                    />
                </Box>
                    
                <Box flex={1}>
                    <TextFieldDefault
                        title='Kỳ báo cáo'
                        control={control}
                        name='reportPeriod'
                        defaultValue={getValues('reportPeriod')}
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
                        inputStyle={{
                            overflow: 'hidden',
                            textOverflow: 'ellipsis',
                            whiteSpace: 'nowrap',
                        }}
                        titleWrapperStyle={{ marginBottom: 8 }}
                        disabled
                    />
                </Box>

                <Box flex={1}>
                    <TextFieldDefault
                        title='Kỳ kế hoạch'
                        control={control}
                        name='monthlyPeriod'
                        defaultValue={getValues('monthlyPeriod')}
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
                        inputStyle={{
                            overflow: 'hidden',
                            textOverflow: 'ellipsis',
                            whiteSpace: 'nowrap',
                        }}
                        titleWrapperStyle={{ marginBottom: 8 }}
                        disabled
                    />
                </Box>

                <Box flex={1}>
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
                        inputStyle={{
                            overflow: 'hidden',
                            textOverflow: 'ellipsis',
                            whiteSpace: 'nowrap',
                        }}
                        titleWrapperStyle={{ marginBottom: 8 }}
                        disabled
                    />
                </Box>

                {reportType === 'department' && (
                    <Box flex={1}>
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
                            inputStyle={{
                                overflow: 'hidden',
                                textOverflow: 'ellipsis',
                                whiteSpace: 'nowrap',
                            }}
                            titleWrapperStyle={{ marginBottom: 8 }}
                            disabled
                        />
                    </Box>
                )}

                {reportType === 'personal' && (
                    <Box flex={1}>
                        <TextFieldDefault
                            title='Mã phiên bản bảng giao việc'
                            control={control}
                            name='version'
                            defaultValue={getValues('version')}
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
                            inputStyle={{
                                overflow: 'hidden',
                                textOverflow: 'ellipsis',
                                whiteSpace: 'nowrap',
                            }}
                            titleWrapperStyle={{ marginBottom: 8 }}
                            disabled
                        />
                    </Box>
                )}
            </Box>
        </Box>
    );
}

