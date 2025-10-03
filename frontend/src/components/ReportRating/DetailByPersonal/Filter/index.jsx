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
import { convertDataListDescription } from '@constants/shared';
import FilterReportRating from '@components/ReportRating/Common/FilterReportRating';

const Filter = (props) => {
    const { control, filterReport, handleChangeFilterReport, setIsReload, ...other } = props;
    const classes = useStyles();
    const userInfo = getUserInfoAruze();
    var current = new Date();
    var weekstart = current.getDate() - current.getDay() + 1;
    var startOfWeek = new DateObject(new Date(current.setDate(weekstart)));
    var endOfWeek = new DateObject(new Date());

    const [createDate, setCreateDate] = useState([startOfWeek, endOfWeek]);
    const [department, setDepartment] = useState('');
    const [departments, setDepartments] = useState([]);

    const [employee, setEmployee] = useState(null);
    const [employees, setEmployees] = useState([]);

    const [isSearching, setIsSearching] = useState(false);

    filterReport.filter_date =
        createDate && createDate?.length > 0
            ? createDate.map((val) => val.format('YYYY-MM-DD'))
            : undefined;
    filterReport.department_id = department ? department?.id : undefined;
    filterReport.user_id = employee ? employee?.id : undefined;

    useEffect(() => {
        if (createDate?.length <= 0 || !createDate) {
            setCreateDate([startOfWeek, endOfWeek]);
            setIsReload(true);
            return;
        }
        if (!department && departments?.length > 0) {
            setDepartment(departments[0]);
            setIsReload(true);
            return;
        }
        if (!employee && employees?.length > 0) {
            setEmployee(employees[0]);
            setIsReload(true);
            return;
        }
    }, [createDate, department, employee]);

    const fetchData = (dataSearch) => {
        if (dataSearch?.fieldName === 'department_id') {
            const param = {
                login: userInfo.login,
                params: {
                    limit: 20,
                    page: 1,
                    filter_conditions: {
                        org_level: 4,
                        key_word: dataSearch?.inputValue ? dataSearch?.inputValue : undefined,
                        ...filterReport,
                    },
                },
            };
            axiosBodyToAPI(
                'POST',
                `${API_END_POINT}/v2/common/hr.department/get_list_all_level_by_login_user`,
                param
            )
                .then((res) => {
                    const departments = convertDataListDescription(
                        res?.data?.result?.DATA?.records || []
                    );
                    setDepartments(departments);
                    if (_.isEmpty(department)) {
                        setDepartment(departments[0]);
                    }
                })
                .finally(() => {
                    setIsSearching(false);
                });
        }
        if (dataSearch?.fieldName === 'employee_id' && department) {
            const param = {
                login: userInfo?.login,
                params: {
                    limit: 100,
                    page: 1,
                    name: dataSearch?.inputValue ? dataSearch?.inputValue : undefined,
                    department_id: department ? department?.id : undefined,
                },
            };
            axiosBodyToAPI(
                'POST',
                `${API_END_POINT}/v2/common/res.users/get_user_for_rating_report`,
                param
            )
                .then((res) => {
                    const employees = res?.data?.result?.DATA?.records?.map((val) => {
                        const temp = {
                            id: val.id,
                            value: val.id,
                            label:
                                val?.name && val?.work_email
                                    ? `${val.name} (${val.work_email})`
                                    : val.name,
                        };
                        return temp;
                    });
                    setEmployees(employees);
                    if (!employee) {
                        setEmployee(employees[0]);
                        setIsReload(true);
                    }
                    if (dataSearch?.chageDepartment) {
                        setEmployee(employees[0]);
                    }
                })
                .finally(() => {
                    setIsSearching(false);
                });
        }
    };

    useEffect(() => {
        if (department) {
            fetchData({ fieldName: 'employee_id', chageDepartment: true });
        }
    }, [department]);

    useEffect(() => {
        fetchData({ fieldName: 'department_id' });
    }, []);

    const onChangeSearch = ({ fieldName, inputValue }) => {
        setIsSearching(true);
        fetchData({ fieldName, inputValue });
    };
    return (
        <FilterReportRating>
            <Box className={classes.itemFilter}>
                <SelectFieldSearch
                    placeholder="Chọn phòng ban"
                    label="Phòng ban"
                    control={control}
                    name="department_id"
                    id="department_id"
                    value={department}
                    setValue={setDepartment}
                    isClearable={
                        departments?.length > 0 &&
                        department &&
                        department?.id !== departments[0]?.id
                            ? true
                            : false
                    }
                    dataOption={departments}
                    onChangeSearch={_.debounce(onChangeSearch, 700)}
                    isSearching={isSearching}
                    labelMarginBottom={12}
                />
            </Box>
            <Box className={classes.itemFilter}>
                <SelectFieldSearch
                    placeholder="Chọn nhân sự"
                    label="Nhân sự"
                    //handleChange={handleChange}
                    control={control}
                    name="employee_id"
                    id="employee_id"
                    value={employee}
                    setValue={setEmployee}
                    dataOption={employees}
                    labelMarginBottom={12}
                    //onChangeSearch={_.debounce(onChangeSearch,700)}
                    //isSearching={isSearching}
                />
            </Box>
            <Box className={classes.itemFilter}>
                <div style={{ display: 'flex', flexDirection: 'column', width: '100%' }}>
                    <Typography style={{ fontSize: 14, color: '#151515', marginBottom: 12, fontWeight: 500 }}>
                        Thời gian
                    </Typography>
                    <RangeDateCustomize value={createDate} onChange={setCreateDate} />
                </div>
            </Box>
        </FilterReportRating>
    );
};

export default React.memo(Filter);
