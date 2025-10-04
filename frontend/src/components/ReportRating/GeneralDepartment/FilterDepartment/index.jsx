import { Box, Typography } from '@material-ui/core';
import React, { useState, useEffect } from 'react';
import useStyles from './styles';
import * as _ from 'lodash';
import SelectFieldSearch from '@commons/SelectFieldSearch';
import { RangeDateCustomize } from '@commons/RangeDateSelect';
import { DateObject } from 'react-multi-date-picker';
import { axiosBodyToAPI } from '@services/axiosServices';
import { getUserInfoAruze } from '@commons/storage';
import { API_END_POINT } from '@services/types/apiEndPoint';
import { ENUM_TYPE } from '@components/ReportRating/Common/handle';
import { convertDataListDescription } from '@constants/shared';
import FilterReportRating from '@components/ReportRating/Common/FilterReportRating';
import { useTranslation } from 'react-i18next';

const FilterDepartment = (props) => {
    const { control, filterReport, handleChangeFilterReport, setIsReload, ...other } = props;
    const classes = useStyles();
    const userInfo = getUserInfoAruze();
    const { t } = useTranslation();
    var current = new Date();
    var weekstart = current.getDate() - current.getDay() + 1;
    var startOfWeek = new DateObject(new Date(current.setDate(weekstart)));
    var endOfWeek = new DateObject(new Date());

    const [createDate, setCreateDate] = useState([startOfWeek, endOfWeek]);
    const [department, setDepartment] = useState([]);
    const [departments, setDepartments] = useState([]);
    const [isSearching, setIsSearching] = useState(false);

    filterReport.department_id = department;
    filterReport.filter_date =
        createDate && createDate.length > 0
            ? createDate.map((val) => val.format(ENUM_TYPE.DATE_VIEW))
            : [];

    useEffect(() => {
        if (createDate?.length <= 0 || !createDate) {
            setCreateDate([startOfWeek, endOfWeek]);
            setIsReload(true);
        }
    }, [createDate, department]);

    useEffect(() => {
        const param = {
            login: userInfo.login,
            params: {
                limit: 20,
                page: 1,
                sort: 'org_level asc, code asc',
                filter_conditions: {
                    org_level: 4,
                    ...filterReport,
                },
            },
        };
        fetchData(param);
    }, []);

    const fetchData = (param) => {
        axiosBodyToAPI('POST', `${API_END_POINT}/v2/common/hr.department/get_list`, param)
            .then((res) => {
                const departments = convertDataListDescription(res?.data?.result?.DATA?.records);
                setDepartments(departments);
                if (_.isEmpty(department)) {
                    setDepartment(departments[0]);
                    setIsReload(true);
                }
            })
            .finally(() => {
                setIsSearching(false);
            });
    };

    const onChangeSearch = ({ inputValue }) => {
        setIsSearching(true);
        const param = {
            login: userInfo.login,
            params: {
                limit: 20,
                page: 1,
                sort: 'org_level asc, code asc',
                filter_conditions: {
                    org_level: 4,
                    key_word: inputValue,
                    ...filterReport,
                },
            },
        };
        fetchData(param);
    };

    const handleChange = (items) => {
        if (!items) {
            setDepartment(departments[0]);
            return setIsReload(true);
        }
        setDepartment(items);
    };
    const isClearable =
        departments?.length > 0 && department && department?.id !== departments[0]?.id
            ? true
            : false;
    return (
        <FilterReportRating>
            <Box className={classes.itemFilter}>
                <SelectFieldSearch
                    placeholder={t('chon_phong_ban')}
                    label={t('phong_ban')}
                    handleChange={handleChange}
                    control={control}
                    name="department_id"
                    id="department_id"
                    filter_conditions={{ org_level: 4 }}
                    value={department}
                    isClearable={isClearable}
                    dataOption={departments}
                    onChangeSearch={_.debounce(onChangeSearch, 700)}
                    isSearching={isSearching}
                    labelMarginBottom={12}
                />
            </Box>
            <Box className={classes.itemFilter}>
                <div style={{ display: 'flex', flexDirection: 'column', width: '100%' }}>
                    <Typography style={{ fontSize: 14, color: '#151515', marginBottom: 12,  fontWeight: 500 }}>
                        Thời gian
                    </Typography>
                    <RangeDateCustomize value={createDate} onChange={setCreateDate} />
                </div>
            </Box>
        </FilterReportRating>
    );
};

export default React.memo(FilterDepartment);
