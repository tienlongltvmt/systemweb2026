import AutoSelect from '@commons/AutoSelect';
import { RangeDateCustomize } from '@commons/RangeDateSelect';
import SelectFieldSearch from '@commons/SelectFieldSearch';
import { getUserInfoAruze } from '@commons/storage';
import FilterReportRating from '@components/ReportRating/Common/FilterReportRating';
import { ENUM_TYPE } from '@components/ReportRating/Common/handle';
import { convertDataListDescription } from '@constants/shared';
import { yupResolver } from '@hookform/resolvers/yup';
import { Box, Typography } from '@material-ui/core';
import { axiosBodyToAPI } from '@services/axiosServices';
import { API_END_POINT } from '@services/types/apiEndPoint';
import * as _ from 'lodash';
import moment from 'moment';
import React, { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { DateObject } from 'react-multi-date-picker';
import useStyles from './styles';
const Filter = (props) => {
    const { filterReport, setIsReload } = props;
    const userInfo = getUserInfoAruze();
    const classes = useStyles();
    const {
        formState: { errors },
        handleSubmit,
        control,
    } = useForm({
        resolver: yupResolver({}),
    });
    const { t } = useTranslation();
    const current = new Date();
    const weekstart = current.getDate() - current.getDay() + 1;
    const startOfWeek = new DateObject(new Date(current.setDate(weekstart)));
    const endOfWeek = new DateObject(new Date());

    const [createDate, setCreateDate] = useState([startOfWeek, endOfWeek]);
    const [department, setDepartment] = useState(null);
    const [departments, setDepartments] = useState([]);
    const [isSearching, setIsSearching] = useState(false);

    filterReport.department_id = department ? department?.id : undefined;
    filterReport.filter_date =
        createDate && createDate.length > 0
            ? createDate.map((val) => val.format('YYYY-MM-DD'))
            : undefined;

    useEffect(() => {
        if (createDate?.length <= 0 || !createDate) {
            setCreateDate([startOfWeek, endOfWeek]);
            setIsReload(true);
        }
        if (!department) {
            if (departments && departments.length) {
                setDepartment(departments[0]);
                setIsReload(true);
            }
        }
    }, [createDate, department]);

    const fetDepartment = (inputValue) => {
        const param = {
            login: userInfo.login,
            params: {
                filter_conditions: {
                    keyword: inputValue ? inputValue : undefined,
                },
                limit: 20,
                page: 1,
            },
        };
        axiosBodyToAPI(
            'POST',
            `${API_END_POINT}/v2/common/hr.department/get_list_by_login_user`,
            param
        ).then((res) => {
            const departments = convertDataListDescription(res?.data?.result?.DATA?.records || []);
            setDepartments(departments);
            //Set default the first item
            if (!inputValue && !department) {
                setDepartment(departments && departments.length > 0 ? departments[0] : null);
                setIsReload(true);
            }
        });
    };

    useEffect(() => {
        fetDepartment(undefined);
    }, []);

    const onChangeSearch = ({ fieldName, inputValue }) => {
        fetDepartment(inputValue);
    };

    return (
        <FilterReportRating>
            <Box className={classes.itemFilter}>
                <div style={{ display: 'flex', flexDirection: 'column', width: '100%' }}>
                    <SelectFieldSearch
                        name="department"
                        error=""
                        control={control}
                        label={t('phong_ban')}
                        placeholder={t('tat_ca')}
                        value={department}
                        setValue={setDepartment}
                        dataOption={departments}
                        onChangeSearch={_.debounce(onChangeSearch, 1000)}
                        labelMarginBottom={12}
                    />
                </div>
            </Box>
            <Box className={classes.itemFilter}>
                <div style={{ display: 'flex', flexDirection: 'column', width: '100%' }}>
                    <Typography style={{ fontSize: 14, color: '#151515', fontWeight: 500, marginBottom: 12 }}>
                        {t('thoi_gian')}
                    </Typography>
                    <RangeDateCustomize value={createDate} onChange={setCreateDate} />
                </div>
            </Box>
        </FilterReportRating>
    );
};

export default React.memo(Filter);
