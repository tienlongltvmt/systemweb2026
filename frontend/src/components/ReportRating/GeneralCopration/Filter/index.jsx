import AutoSelect from '@commons/AutoSelect';
import { RangeDateCustomize } from '@commons/RangeDateSelect';
import { getUserInfoAruze } from '@commons/storage';
import FilterReportRating from '@components/ReportRating/Common/FilterReportRating';
import { ENUM_TYPE } from '@components/ReportRating/Common/handle';
import { convertDataListDescription, formatDataValueToId } from '@constants/shared';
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
    var current = new Date();
    var weekstart = current.getDate() - current.getDay() + 1;
    var startOfWeek = new DateObject(new Date(current.setDate(weekstart)));
    var endOfWeek = new DateObject(new Date());

    const [createDate, setCreateDate] = useState([startOfWeek, endOfWeek]);
    const [department, setDepartment] = useState([]);
    const [departments, setDepartments] = useState([]);
    const [isSearching, setIsSearching] = useState(false);

    filterReport.department_ids =
        department && department.length > 0 ? department.map((val) => val?.id) : undefined;
    filterReport.filter_date =
        createDate && createDate.length > 0
            ? createDate.map((val) => val.format('YYYY-MM-DD'))
            : undefined;

    useEffect(() => {
        if (createDate?.length <= 0 || !createDate) {
            setCreateDate([startOfWeek, endOfWeek]);
            setIsReload(true);
        }
    }, [createDate]);

    useEffect(() => {
        const param = {
            login: userInfo.login,
            params: {
                limit: 100,
                page: 1,
                sort: 'org_level asc, code asc',
                filter_conditions: {
                    org_level: 4,
                    ...filterReport,
                },
            },
        };
        axiosBodyToAPI('POST', `${API_END_POINT}/v2/common/hr.department/get_list`, param).then(
            (res) => {
                const departments = convertDataListDescription(res?.data?.result?.DATA?.records);
                // const itemAll = {
                //     id: allId,
                //     value: allId,
                //     label: 'Tất cả'
                // }
                // departments.unshift(itemAll);
                setDepartments(departments);
                //setDepartment(departments);
            }
        );
    }, []);

    const onChangeSearch = (inputValue) => {
        setIsSearching(true);
        const param = {
            login: userInfo.login,
            params: {
                limit: 100,
                page: 1,
                sort: 'org_level asc, code asc',
                filter_conditions: {
                    org_level: 4,
                    key_word: inputValue,
                    ...filterReport,
                },
            },
        };
        axiosBodyToAPI('POST', `${API_END_POINT}/v2/common/hr.department/get_list`, param).then(
            (res) => {
                const departments = convertDataListDescription(res?.data?.result?.DATA?.records);
                // const itemAll = {
                //     id: allId,
                //     value: allId,
                //     label: 'Tất cả'
                // }
                // departments.unshift(itemAll);
                setDepartments(departments);
            }
        );
    };

    // const handleChange = items => {
    //     setDepartment(items);
    // }

    // flexible attribute values
    const handleChangeDepartment = (value, item) => {
        const valueIds = formatDataValueToId(value.filter((i) => i.id !== 0));
        const dataIds = formatDataValueToId(departments);
        const isEqual = _.isEqual(valueIds, dataIds);

        if (item?.id === 0 && !isEqual) {
            return setDepartment(departments);
        }

        if (item?.id === 0 && isEqual) {
            return setDepartment([]);
        }
        setDepartment(value);
    };

    return (
        <FilterReportRating>
            <Box className={classes.itemFilter}>
                <div style={{ display: 'flex', flexDirection: 'column', width: '100%' }}>
                    <Typography style={{ fontSize: 14, color: '#151515', fontWeight: 500, marginBottom: 12 }}>
                        {t('phong_ban')}
                    </Typography>
                    <AutoSelect
                        dataOption={departments}
                        listSelected={department}
                        setListSelected={(value, item) => handleChangeDepartment(value, item)}
                        placeholder={t('chon_phong_ban')}
                        handleChangeSearch={_.debounce(onChangeSearch, 1000)}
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
