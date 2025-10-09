import { getDetailScheduleRequest, updateScheduleRequest } from '@actions/scheduleRequest';
import { getUserInfoAruze } from '@commons/storage';
import { dayOfWeek } from '@components/Admin/CreateNewWork/workRepeat';
import EditSchedule from '@components/Admin/NewCreateProFileComponent/editSchedule';
import { PATH_ROUTE } from '@constants/pathRoute';
import { convertDateToSubmit } from '@constants/shared';
import moment from 'moment';
import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useParams, useHistory } from 'react-router-dom';
import NewCreateProFileContainer from '../NewCreateProFile/index';


function EditSchedulePage() {
    const userInfoAruze = getUserInfoAruze();
    const dispatch = useDispatch();
    const history = useHistory();
    const { id } = useParams();
    const [isSubmit, setIsSubmit] = useState(false);
    const dataDetail = useSelector(state => state.scheduleRequest.detailSchedule);
    const isUpdateSuccess = useSelector(state => state.scheduleRequest.status.isUpdateSuccess);
    const getDetailFrequencyWork = (id) => {
        dispatch(getDetailScheduleRequest({
            login: userInfoAruze.login,
            schedule_id: parseInt(id)
        }
        ))
    }


    const handleUpdateSchedule = (params) => {
        setIsSubmit(true);
        let isDayly = params?.frequency?.value === 'day' || params?.frequency?.value === undefined;
        let isMonthFrequency = params?.frequency?.value === 'month';
        let isWeek = params?.frequency?.value === 'week';
        const isLastWorkDayOfMonth = params.typeDateStart?.value === 'lastWorkDayOfMonth';
        const isLastDayOfMonth = params.typeDateStart?.value === 'lastDayOfMonth';
        params.selected_week_day = isDayly ? dayOfWeek.map(item => item.value) : isMonthFrequency ?
            null : params?.selected_week_day; // ['monday', 'friday'']

        if (isLastWorkDayOfMonth) {
            params.last_working_day_of_month = isLastWorkDayOfMonth ? true : false;
            params.last_month_day=false; 
            delete params.selected_day_in_month;
        }
        if (isLastDayOfMonth) {
            params.last_month_day = isLastDayOfMonth ? true : false;
            params.last_working_day_of_month=false;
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
            start_date: params?.start_date ? convertDateToSubmit(params.start_date)  : moment(Date.now()).format('dd/mm/yyyy'),
            end_date: params?.end_date ? convertDateToSubmit(params.end_date) : false,
            type: isDayly ? 'week' : params?.frequency?.value,
            selected_week_day: params?.selected_week_day,
            selected_month: params?.selected_month, // [1,2,3]
            selected_day_in_month: params.selected_day_in_month, // [1,2,3]
            last_working_day_of_month: params.last_working_day_of_month,
            last_month_day: params.last_month_day,
            default_impact: params.default_impact,
            is_daily: isDayly ? true : false
        }
        dispatch(updateScheduleRequest(paramsUpdate));

    }

    const handleCancelEditSchedule = () => {
        if (id) {
            history.push(`${PATH_ROUTE.listScheduleRequest}/${id}`);
        } else {
            history.back();
        }
    }

    useEffect(() => {
        if (isSubmit && isUpdateSuccess && id) {
            getDetailFrequencyWork(id);
            history.push(`${PATH_ROUTE.listScheduleRequest}/${id}`);
        }
    })

    //get
    return (
        <NewCreateProFileContainer
            typePage="schedule"
            handleCancelSchedule={handleCancelEditSchedule}
            handleUpdateSchedule={handleUpdateSchedule}
            isEditPage={true}
        />
    )
}

export default EditSchedulePage;