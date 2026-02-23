import React, { useEffect } from 'react';
import { Box, Button, Typography } from '@material-ui/core';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import { DatePickerHelper } from '@helpers/';
import { TextFieldDefault, TextFieldWithIcon } from '@helpers/index';
import BoxStatus from '@helpers/BoxStatus';
import { icons } from '@assets/index';
import { useSelector } from 'react-redux';
import { COMPONENT_TYPE } from '../constant';
import { convertMonthYearToDate } from '../helper';
import { PATH_ROUTE } from '@constants/pathRoute';
import { getUserInfoAruze } from '@commons/storage';
import getDetailRequestIdFromChildren from '@helpers/getDetailRequestIdFromChildren';
import moment from 'moment';

export default function Header(props) {
    const {
        componentType,
        isReadOnly,
        isEdit,
        planDataFromQuery,
        departmentNameFromQuery,
        planTimeFromQuery,
        monthlyPeriodIdFromQuery,
        monthlyPeriodCodeFromQuery,
        monthlyPeriodNameFromQuery,
        yearlyPeriodNameFromQuery,
        yearlyPeriodCodeFromQuery,
        id,
        isCollapsed = false
    } = props;
    const detailData = useSelector((state) => state?.planList?.detailData);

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
        if (detailData && id) {
            // Case 1: Có id và detailData từ API get_detail
            // Kỳ năm: Lấy từ yearly_period_id.description
            const yearlyPeriod = detailData?.yearly_period_id?.description || '';
            setValue('yearlyPeriod', yearlyPeriod);
            
            // Kỳ lập kế hoạch: Kết hợp yearly_period_id.description và monthly_period_id.description
            const monthlyPeriodDescription = detailData?.monthly_period_id?.description || '';
            const planningValue = [yearlyPeriod, monthlyPeriodDescription]
                .filter(v => v !== null && v !== undefined && v !== '')
                .join(', ');
            setValue('planning', planningValue);
            
            // Mã version: Lấy từ version
            setValue('oldVersion', detailData?.version || '');
            
            // Version đã sao chép: Lấy từ old_version_id.version
            setValue('cloneVersion', detailData?.old_version_id?.version || '');
            
            // Đơn vị: Lấy từ department_id.name
            setValue('department', detailData?.department_id?.name || '');

            setValue('objectiveVersion', detailData?.kpi_objective_main_id?.version || '');
            
            // Status
            setValue('boxStatus', detailData?.state);
        } else if (!id && (departmentNameFromQuery || planTimeFromQuery)) {
            // Case 2: Không có id (tạo mới) và có query params
            // Fill data từ query params
            
            // Kỳ năm: Lấy từ yearlyPeriodNameFromQuery
            setValue('yearlyPeriod', yearlyPeriodNameFromQuery || '');
            
            // Kỳ lập kế hoạch: Kết hợp yearlyPeriodNameFromQuery và monthlyPeriodNameFromQuery
            const planningValue = [yearlyPeriodNameFromQuery, monthlyPeriodNameFromQuery || planTimeFromQuery]
                .filter(Boolean)
                .join(', ');
            setValue('planning', planningValue);
            
            // Mã version: Tự động tính theo format KH.[2_số_cuối_monthly_period_code][năm].01
            // Ví dụ: monthly_period_code có 2 số cuối là "57", plan_time="11/Năm 2027" → KH.572027.01
            let autoVersion = '';
            
            if (planTimeFromQuery && (monthlyPeriodCodeFromQuery || monthlyPeriodIdFromQuery)) {
                // Extract năm từ plan_time (format: "MM/Năm YYYY" hoặc "MM/YYYY")
                let year = '';
                const yearMatch = planTimeFromQuery.match(/\d{4}/);
                if (yearMatch) {
                    year = yearMatch[0];
                } else if (yearlyPeriodNameFromQuery) {
                    // Fallback: tìm năm trong yearlyPeriodNameFromQuery
                    const yearMatchInYearly = yearlyPeriodNameFromQuery.match(/\d{4}/);
                    if (yearMatchInYearly) {
                        year = yearMatchInYearly[0];
                    }
                }
                
                // Lấy 2 số cuối: ưu tiên monthly_period_code, fallback monthly_period_id
                let last2Digits = '';
                if (monthlyPeriodCodeFromQuery) {
                    last2Digits = String(monthlyPeriodCodeFromQuery).slice(-2).padStart(2, '0');
                } else if (monthlyPeriodIdFromQuery) {
                    const periodId = Number(monthlyPeriodIdFromQuery);
                    last2Digits = String(periodId).slice(-2).padStart(2, '0');
                }
                
                if (year && last2Digits) {
                    autoVersion = `KH.${last2Digits}${year}.01`;
                }
            }
            
            setValue('oldVersion', autoVersion);
            
            // Force trigger re-render để đảm bảo giá trị được hiển thị
            if (autoVersion) {
                // Sử dụng setTimeout để đảm bảo setValue được thực hiện sau khi component đã render
                setTimeout(() => {
                    setValue('oldVersion', autoVersion, { shouldValidate: true, shouldDirty: true });
                }, 0);
            }
            
            // Version đã sao chép: Trống
            setValue('cloneVersion', '');
            
            // Đơn vị: Lấy từ departmentNameFromQuery
            setValue('department', departmentNameFromQuery || '');
            
            // Mã phiên bản mục tiêu: Lấy từ planDataFromQuery
            setValue('objectiveVersion', planDataFromQuery?.kpi_objective_main_id?.version || '');
            
            // Status: draft
            setValue('boxStatus', 'draft');
        }
    }, [id, detailData, componentType, departmentNameFromQuery, planTimeFromQuery, monthlyPeriodIdFromQuery, monthlyPeriodCodeFromQuery, yearlyPeriodNameFromQuery, planDataFromQuery]);

    const getHeaderTitle = () => {
        return isReadOnly
            ? `${detailData?.name ?? ''}` : isEdit ? `${detailData?.name ?? ''}`
            :  departmentNameFromQuery &&
               monthlyPeriodNameFromQuery &&
               yearlyPeriodNameFromQuery
                ? `Kế hoạch ${departmentNameFromQuery} ${monthlyPeriodNameFromQuery}/${yearlyPeriodNameFromQuery}`
                : `${detailData?.name ?? ''}`;
    };


    return (
        <Box className='header-area' style={{
            transition: 'all 0.3s ease-in-out'
        }}>
            <Box style={{ 
                marginBottom: isCollapsed ? '10px' : '22px',
                transition: 'margin-bottom 0.3s ease-in-out'
            }}>
                <Typography component={'h1'} className='header-title'>
                    {getHeaderTitle()}
                </Typography>

                <Box style={{ display: 'flex', gap: 16,  }}>
                    <BoxStatus status={getValues('boxStatus')} />

                    {detailData?.request_id?.id > 0 && (() => {
                        const parentId = detailData?.request_id?.id;
                        const children = detailData?.request_id?.children || [];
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
            </Box>

            <Box className='flex-elm' style={{
                maxHeight: isCollapsed ? '0px' : '500px',
                opacity: isCollapsed ? 0 : 1,
                overflow: 'hidden',
                transition: 'max-height 0.3s ease-in-out, opacity 0.3s ease-in-out',
                display: 'flex'
            }}>
                <Box className='flex-input'>
                    <TextFieldWithIcon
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
                        isShowIcon={false}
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
                        value={getValues('oldVersion')} // Sử dụng value thay vì defaultValue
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

                    <Box>
                        <TextFieldDefault
                            title="Mã phiên bản mục tiêu"
                            control={control}
                            name="objectiveVersion"
                            defaultValue={getValues('objectiveVersion')}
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
                </Box>

                <Box className='flex-btn'>
                    {/* BA confirm ẩn tạm đi vì chưa define chức năng */}
                    {/* <Button className='btn-elm'>
                        <img src={icons?.widget4} alt='widget' />
                    </Button>

                    <Button className='btn-elm'>Xem chart</Button> */}
                </Box>
            </Box>
        </Box>
    );
}
