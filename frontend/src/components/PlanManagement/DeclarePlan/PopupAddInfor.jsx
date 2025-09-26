import React, { useMemo, useState, useEffect } from 'react';
import { Box, Button } from '@material-ui/core';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import { getUserInfoAruze } from '@commons/storage';
import CommonDialog from '@newCommon/Dialog';
import { TextFieldDefault } from '@helpers/index';
import SelectFieldSearch from '@commons/SelectFieldSearch';
import { useDispatch, useSelector } from 'react-redux';
import {
    kpiFollowAction,
    kpiListPlanAction,
    updateRequestAction,
} from '@services/actions/planList';
import * as _ from 'lodash';
import * as Yup from 'yup';
import { convertKpiList, convertKpiListFollow } from '../constant';

export default function PopupAddInfor({ open, onClose, selectedItem }) {
    console.log('selectedItem', selectedItem);

    const schema = Yup.object().shape({
        kip: Yup.object().nullable().required('Chọn KPI'),
        result: Yup.object().nullable().required('Chọn tiêu chí'),
    });

    const {
        formState: { errors },
        handleSubmit,
        control,
        setValue,
        watch,
    } = useForm({
        resolver: yupResolver(schema),
        defaultValues: {
            kip: selectedItem?.request?.kip || '',
            result: selectedItem?.request?.required_outcome || '',
        },
    });

    // Watch form values để lấy giá trị hiện tại
    const kipValue = watch('kip');
    const resultValue = watch('result');
    const userInfo = getUserInfoAruze();
    const dispatch = useDispatch();

    const kpiListPlan = useSelector((state) => state?.planList?.kpiListPlan);
    const kpiListConvert = !_.isEmpty(kpiListPlan) ? convertKpiList(kpiListPlan, true) : [];
    const kpiFollow = useSelector((state) => state?.planList?.kpiFollow);
    const kpiFollowConvert = !_.isEmpty(kpiFollow) ? convertKpiListFollow(kpiFollow, true) : [];

    useEffect(() => {
        onLoadDataKpi();
    }, []);

    const onLoadDataKpi = () => {
        const params = {
            login: userInfo.login,
            params: {
                limit: 20,
                page: 1,
                filter_conditions: {
                    keyword: '',
                },
            },
        };
        dispatch(kpiListPlanAction({ params }));
    };

    const onLoadKipFollow = (kpi_id) => {
        const params = {
            login: userInfo.login,
            params: {
                limit: 20,
                page: 1,
                filter_conditions: {
                    kpi_id,
                    keyword: '',
                },
            },
        };
        dispatch(kpiFollowAction({ params }));
    };

    const handleChangeKpi = (val, name) => {
        setValue(name, val);
        onLoadKipFollow(val.id);
    };
    const handleChangeKpiFollow = (val, name) => {
        setValue(name, val);
    };

    const handleSaveClick = (values) => {
        const params = {
            login: userInfo.login,
            params: {
                item_id: selectedItem?.monthId || '',
                plan_id: selectedItem?.request?.id || '',
                data: {
                    request_id: kipValue,
                    kpi_criteria_ids: [resultValue],
                },
            },
        };

        const callback = () => {
            //sau khi theem thanh cong cong viec, thi xoa cong viec cu ben sidebar di
        };

        dispatch(updateRequestAction({ params, callback }));
    };

    return (
        <CommonDialog
            open={open}
            onClose={onClose}
            nameDialog='Bố sung thông tin'
            title=''
            maxWidth='md'
            paddingTitle='40px 44px 16px 44px'
            contentPadding='16px 44px'
            actionsPadding='0 44px 20px 44px'
            primaryButton={{
                text: 'Lưu',
                variant: 'contained',
                onClick: handleSubmit(handleSaveClick),
                width: '128px',
            }}
            secondaryButton={{
                text: 'Hủy',
                variant: 'outlined',
                onClick: onClose,
                width: '128px',
            }}
        >
            <Box style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
                <TextFieldDefault
                    title='Mục tiêu tháng'
                    control={control}
                    name='monthlyGoals'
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
                    defaultValue={selectedItem?.nameMonthItems || ''}
                    disabled
                />

                <TextFieldDefault
                    title='Công việc'
                    control={control}
                    name='workName'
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
                    defaultValue={selectedItem?.request?.name_request || 'xxxxx'}
                    disabled
                />

                <SelectFieldSearch
                    name='kip'
                    error={_.get(errors, 'kip', '')}
                    control={control}
                    label='KPI theo mục tiêu công việc'
                    placeholder='Chọn KPI theo mục tiêu công việc'
                    value={kipValue}
                    dataOption={kpiListConvert}
                    labelMarginBottom={8}
                    require
                    handleChange={handleChangeKpi}
                />

                <SelectFieldSearch
                    name='result'
                    error={_.get(errors, 'result', '')}
                    control={control}
                    label='Tiêu chí kết quả cần đạt được'
                    placeholder='Chọn tiêu chí kết quả cần đạt được'
                    value={resultValue}
                    dataOption={kpiFollowConvert}
                    labelMarginBottom={8}
                    require
                    handleChange={handleChangeKpiFollow}
                />
            </Box>
        </CommonDialog>
    );
}
