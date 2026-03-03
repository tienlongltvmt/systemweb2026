import React, { useState } from 'react';
import { Box, Typography } from '@material-ui/core';
import { useForm } from 'react-hook-form';
import { useHistory } from 'react-router-dom';
import CommonDialog from '@newCommon/Dialog';
import SelectFieldSearch from '@commons/SelectFieldSearch';
import SelectWithPagination from '@commons/Pagination/components/SelectWithPagination';
import { getUserInfoAruze } from '@commons/storage';
import { icons } from '@assets/index';
import { toastFail } from '@commons/utils';
import { convertDataListDescriptionYear, convertPlanningPeriod } from '@constants/shared';
import { buildPlanReportView } from '@services/plan-report.service';
import { PATH_ROUTE } from '@constants/pathRoute';

const REPORT_TYPE_OPTION = {
    id: 1,
    value: 'department',
    label: 'Đơn vị',
    code: 'department',
};

export default function PopupPlanReport(props) {
    const { open, onClose } = props;
    const history = useHistory();
    const userInfo = getUserInfoAruze();
    const [loading, setLoading] = useState(false);

    const {
        formState: { errors },
        control,
        handleSubmit,
        watch,
        setValue,
    } = useForm({
        defaultValues: {
            reportType: REPORT_TYPE_OPTION,
            yearPeriod: null,
            planPeriod: null,
        },
    });

    const yearPeriod = watch('yearPeriod');

    const handleClose = () => {
        if (loading) return;
        onClose && onClose();
    };

    const onSubmit = async (values) => {
        const { yearPeriod, planPeriod } = values;

        if (!yearPeriod || !planPeriod) {
            toastFail('Vui lòng chọn đầy đủ Kỳ năm và Kỳ kế hoạch');
            return;
        }

        try {
            setLoading(true);
            const monthly_period_id = planPeriod.id;
            const department_id = userInfo?.department_id;

            const data = await buildPlanReportView({
                login: userInfo.login,
                monthly_period_id,
                department_id,
            });

            onClose && onClose();
            history.push(PATH_ROUTE.planReport, {
                planReportData: {
                    filter: {
                        yearPeriod,
                        planPeriod,
                    },
                    data,
                },
            });
        } catch (error) {
            const message = error?.message || 'Không thể tải báo cáo kế hoạch';
            toastFail(message);
        } finally {
            setLoading(false);
        }
    };

    const buildPlanParams = (page, limit, search) => {
        const yearlyPeriodId = yearPeriod?.value || yearPeriod?.id;
        if (!yearlyPeriodId) return null;
        return {
            yearly_period_id: yearlyPeriodId,
        };
    };

    return (
        <CommonDialog
            open={open}
            onClose={handleClose}
            nameDialog=''
            title='Xem báo cáo kế hoạch'
            icon={icons?.bigNoti}
            maxWidth='sm'
            paddingTitle='16px 16px 0 16px'
            contentPadding='0 24px 24px 24px'
            actionsPadding='0 24px 20px 24px'
            titleStyle={{
                margin: '20px 0 10px 0',
            }}
            primaryButton={{
                text: loading ? 'Đang xử lý...' : 'Xem báo cáo',
                variant: 'contained',
                onClick: () => handleSubmit(onSubmit)(),
                width: '128px',
                disabled: loading,
            }}
            secondaryButton={{
                text: 'Đóng',
                variant: 'outlined',
                onClick: handleClose,
                width: '128px',
                disabled: loading,
            }}
        >
            <Box style={{ width: '100%', paddingTop: 8, paddingBottom: 8 }}>
                <Box style={{ marginBottom: 16 }}>
                    <SelectFieldSearch
                        name='reportType'
                        error=''
                        control={control}
                        label='Loại báo cáo'
                        placeholder=''
                        value={REPORT_TYPE_OPTION}
                        dataOption={[REPORT_TYPE_OPTION]}
                        labelMarginBottom={12}
                        disabled
                    />
                </Box>

                <Box style={{ marginBottom: 16 }}>
                    <SelectWithPagination
                        name='yearPeriod'
                        error={errors?.yearPeriod?.message || ''}
                        control={control}
                        label='Kỳ năm'
                        placeholder='Chọn kỳ năm'
                        value={yearPeriod}
                        handleChange={(val) => {
                            setValue('yearPeriod', val);
                            setValue('planPeriod', null);
                        }}
                        labelMarginBottom={12}
                        apiConfig={{
                            key: 'kpi.masterdata.yearly.period',
                            method: 'get_list',
                            transformData: (response) => {
                                const records = response?.data?.result?.DATA.records || [];
                                return convertDataListDescriptionYear(records);
                            },
                            buildParams: (page, limit, search) => ({
                                limit,
                                page,
                                filter_conditions: {
                                    keyword: search ? search : '',
                                },
                            }),
                            errorMessage: 'Đã có lỗi khi lấy danh sách kỳ năm',
                        }}
                    />
                </Box>

                <Box style={{ marginBottom: 8 }}>
                    <SelectWithPagination
                        key={yearPeriod?.value || yearPeriod?.id || 'no-year-selected'}
                        name='planPeriod'
                        error={errors?.planPeriod?.message || ''}
                        control={control}
                        label='Kỳ kế hoạch'
                        placeholder='Chọn kỳ kế hoạch'
                        value={watch('planPeriod')}
                        handleChange={(val) => setValue('planPeriod', val)}
                        labelMarginBottom={12}
                        disabled={!yearPeriod}
                        apiConfig={{
                            key: 'kpi.masterdata.monthly.period',
                            method: 'get_list',
                            transformData: (response) => {
                                const records = response?.data?.result?.DATA.records || [];
                                return convertPlanningPeriod(records);
                            },
                            buildParams: buildPlanParams,
                            errorMessage: 'Đã có lỗi khi lấy kỳ kế hoạch',
                        }}
                    />
                </Box>

                <Typography style={{ fontSize: 12, color: '#758598' }}>
                    Màn xem báo cáo kế hoạch là chế độ chỉ đọc, không cho phép chỉnh sửa dữ liệu.
                </Typography>
            </Box>
        </CommonDialog>
    );
}

