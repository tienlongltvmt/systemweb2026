import { getDetailScheduleRequest, updateScheduleRequest } from '@actions/scheduleRequest';
import { getUserInfoAruze } from '@commons/storage';
import { dayOfWeek } from '@components/Admin/CreateNewWork/workRepeat';
import { convertDateToSubmit } from '@constants/shared';
import moment from 'moment';
import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useParams } from 'react-router-dom';
import NewCreateProFileContainer from '../NewCreateProFile/index';
import * as settingCommonAction from '@services/actions/settingCommon';
import { PATH_ROUTE } from '@constants/pathRoute';

function DetailFrequencyWork() {
    const userInfoAruze = getUserInfoAruze();
    const dispatch = useDispatch();
    const { id } = useParams();
    const [isSubmit, setIsSubmit] = useState(false);
    const dataDetail = useSelector((state) => state.scheduleRequest.detailSchedule);
    const isUpdateSuccess = useSelector((state) => state.scheduleRequest.status.isUpdateSuccess);
    const getDetailFrequencyWork = (id) => {
        dispatch(
            getDetailScheduleRequest({
                login: userInfoAruze.login,
                schedule_id: parseInt(id),
            })
        );
    };

    const handleUpdateSchedule = (params) => {
        setIsSubmit(true);
        let isDayly = params?.frequency?.value === 'day' || params?.frequency?.value === undefined;
        let isMonthFrequency = params?.frequency?.value === 'month';
        let isWeek = params?.frequency?.value === 'week';
        const isLastWorkDayOfMonth = params.typeDateStart?.value === 'lastWorkDayOfMonth';
        const isLastDayOfMonth = params.typeDateStart?.value === 'lastDayOfMonth';
        params.selected_week_day = isDayly
            ? dayOfWeek.map((item) => item.value)
            : isMonthFrequency
            ? null
            : params?.selected_week_day; // ['monday', 'friday'']

        if (isLastWorkDayOfMonth) {
            params.last_working_day_of_month = isLastWorkDayOfMonth ? true : false;
            params.last_month_day = false;
            delete params.selected_day_in_month;
        }
        if (isLastDayOfMonth) {
            params.last_month_day = isLastDayOfMonth ? true : false;
            params.last_working_day_of_month = false;
            delete params.selected_day_in_month;
        }
        if (isMonthFrequency) {
            delete params.selected_week_day;
        }
        if (isWeek) {
            delete params.selected_day_in_month;
            delete params.selected_month;
            delete params.typeDateStart;
            delete params.last_working_day_of_month;
        }

        const paramsUpdate = {
            login: userInfoAruze.login,
            schedule_id: +id,
            start_date: params?.start_date
                ? convertDateToSubmit(params.start_date)
                : moment(Date.now()).format('dd/mm/yyyy'),
            end_date: params?.end_date ? convertDateToSubmit(params.end_date) : false,
            type: isDayly ? 'week' : params?.frequency?.value,
            selected_week_day: params?.selected_week_day,
            selected_month: params?.selected_month, // [1,2,3]
            selected_day_in_month: params.selected_day_in_month, // [1,2,3]
            last_working_day_of_month: params.last_working_day_of_month,
            last_month_day: params.last_month_day,
        };

        dispatch(updateScheduleRequest(paramsUpdate));
    };

    const handleCancelSchedule = () => {
        setIsSubmit(true);
        const paramsUpdate = {
            login: userInfoAruze.login,
            schedule_id: +id,
            active: false,
        };
        dispatch(updateScheduleRequest(paramsUpdate));
    };

    useEffect(() => {
        if (isSubmit && isUpdateSuccess && id) {
            getDetailFrequencyWork(id);
        }
    }, [isSubmit, isUpdateSuccess, id]);

    // Set Breadcrumb
    useEffect(() => {
        // Set breadcrumb for news list page
        dispatch(
            settingCommonAction.setBreadcrumb([
                { label: 'EWH', path: '/home-page' },
                { label: 'Công việc', path: PATH_ROUTE.dashboard },
                { label: 'Chi tiết công việc định kỳ', path: PATH_ROUTE.listScheduleRequest },
            ])
        );
        return () => {
            dispatch(settingCommonAction.clearBreadcrumb());
        };
    }, []);

    //get
    return (
        <NewCreateProFileContainer
            typePage='schedule'
            handleCancelSchedule={handleCancelSchedule}
            handleUpdateSchedule={handleUpdateSchedule}
        />
    );
}

export default DetailFrequencyWork;
