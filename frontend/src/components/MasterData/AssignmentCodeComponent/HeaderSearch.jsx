import React, { useState, useEffect, memo, useRef } from 'react';
import { Grid, Box } from '@material-ui/core';
import useStyles from './styles';
import * as _ from 'lodash';
import { useForm } from 'react-hook-form';
import SearchButton from '@helpers/GroupButton/SearchButton';
import { getUserInfoAruze } from '@commons/storage';
import { convertDataList, convertDataListDescription } from '@constants/shared';
import { getListCodeApi, getListDepartmentApi, getListEmployeeApi } from '@services/apis/assignCode';
import SelectFieldSearch from '@commons/SelectFieldSearch';
import ButtonSearch from '@components/MasterData/ButtonSearch';

const listOptionAction = [
    {
        id: 1,
        value: 'none',
        label: 'Tất cả',
    },
    {
        id: 2,
        value: true,
        label: 'Hiệu lực',
    },
    {
        id: 3,
        value: false,
        label: 'Hết hiệu lực',
    },
];

const HeaderSearch = (props) => {
    const { handleChangeFilterWork, filterWork, actionSearchListAssignCode, defaultListCode } =
        props;
    const classes = useStyles();
    const { control } = useForm();
    //contants
    const userInfo = getUserInfoAruze()?.login;
    // state
    const [dataOptionCode, setDataOptionCode] = useState([]);
    const [dataSearchListCode, setDataSearchListCode] = useState(null);
    const [listDataSearchListCode, setListDataSearchListCode] = useState([]);
    const [dataSearchDepartment, setDataSearchDepartment] = useState(null);
    const [dataSearchListStaff, setDataListSearchStaff] = useState([]);
    const [dataListStaff, setDataListStaff] = useState([]);
    const [dataSearchStaff, setDataSearchStaff] = useState(null);
    const [isSearching, setIsSearching] = useState(false);

    // selector
    // department
    const [ListDepartment,setListDepartment] = useState([]);
    const [listSearchDepartment,setListSearchDepartment] = useState([]);
    const [isSearchSuccess,setIsSearchSuccess] = useState([]);

    const prevFiltersRef = useRef(filterWork?.value || {});
    const shouldAutoSearchRef = useRef(false);

    // department
    const listOptionDepartment =
        !_.isEmpty(listSearchDepartment) && isSearchSuccess
            ? listSearchDepartment
            : ListDepartment

    useEffect(()=>{
        getDepartment()
    },[])

    const getDepartment = () => {
        getListDepartmentApi({
            filter_condition: {},
            limit: 20,
            login: userInfo,
            page: 1,
            get_user_department: true,
        })
        .then(response =>{
            const { result = {} } = response?.data;
            const { RESULT = '', department_list = [] } = result;
            if (RESULT === 'SUCCESS') {
                const newArr = convertDataListDescription(department_list);
                setListDepartment(newArr);
            }
        })
        .catch(error => {console.error("error-->",error)})
    }
    //user staff
    const listOptionStaff =
        !_.isEmpty(dataSearchListStaff) && isSearchSuccess
            ? convertDataList(dataSearchListStaff)
            : convertDataList(dataListStaff);
    const listOptionStaffFormat = 
    listOptionStaff?.length > 0 ? listOptionStaff.map((val) => {
        return {
            ...val,
            label:val?.data?.name && val?.data?.work_email ? `${val?.data?.name} (${val?.data?.work_email})` : val?.name
        }
    }):[]

    console.log(listOptionStaffFormat,'listOptionStaffFormat');
    useEffect(() => {
        if (dataSearchListCode) {
            const timeOutId = setTimeout(() => {
                getListCodeApi(dataSearchListCode)
                .then(response =>{
                    const { result = {}} = response?.data
                    const { DATA = [], RESULT, MESSAGE =""} = result
                    if(RESULT === "SUCCESS"){
                        setListDataSearchListCode(DATA);
                    }else{
                        toastFail(MESSAGE ? MESSAGE : "Đã có lỗi xảy ra khi tìm kiếm mã giao việc")
                    }
                })
                .catch(error => {
                    toastFail(error?.data?.MESSAGE ? error?.data?.MESSAGE : "Đã có lỗi xảy ra khi tìm kiếm mã giao việc")
                    console.error(error)
        
                }).finally(()=>{
                    setIsSearching(false)
                    setIsSearchSuccess(true)
                })
            }, 700);
            return () => clearTimeout(timeOutId);
        }
    }, [dataSearchListCode]);

    const handleSearchCode = (params) => {
        if (
            !_.isEmpty(String(params.inputValue)) &&
            !_.isEqual(_.trim(String(params.inputValue)))
        ) {
            setIsSearching(true);
            const { inputValue } = params;
            const payload = {
                login: userInfo,
                filter_condition: { active: true, keyword: inputValue ? String(inputValue) : '' },
                limit: 20,
                page: 1,
            };
            setDataSearchListCode(payload);
        }
        if (_.isEmpty(String(params.inputValue))) {
            setIsSearching(false);
            setListDataSearchListCode([]);
            setDataSearchListCode(null);
        }
    };
    //code
    useEffect(() => {
        if (defaultListCode && defaultListCode?.length > 0) {
            handleDataOptionCode(defaultListCode);
        }
    }, [defaultListCode]);

    const handleDataOptionCode = (data) => {
        const dataOptionCodeTmp = [];
        data.map((item) => {
            dataOptionCodeTmp.push({
                label: `[${item.code}] - ${item?.employee?.name}==${item?.employee?.email}`,
                value: item?.code,
                id: item?.id,
            });
        });
        setDataOptionCode(dataOptionCodeTmp);
    };
    //choose
    const handleChooseOptions = (key, value) => {
        if (key == 'department_id') {
            getListStaff({ ...dataSearchStaff, department_id: value?.value });
        }

        shouldAutoSearchRef.current = true;
        return handleChangeFilterWork(key, value);
    };

    const renderFooterPopup = () => {
        return (
            <Box className={classes.footer}>
                <ButtonSearch onClick={actionSearchListAssignCode} style={{width: 'auto'}} styleTitle={{color: '#fff'}} title='Tìm kiếm'/>
            </Box>
        );
    };
    //list option convert

    const listConvertCodeSearch =
    listDataSearchListCode.length > 0 && isSearchSuccess
            ? listDataSearchListCode.map((item) => {
                  return {
                      id: item.id,
                      label: `[${item.code}] - ${item?.employee?.name}==${item?.employee?.email}`,
                      value: item.code,
                  };
              })
            : dataOptionCode;
    useEffect(() => {
        const listener = (event) => {
            if (event.code === 'Enter' || event.code === 'NumpadEnter') {
                actionSearchListAssignCode();
                event.preventDefault();
            }
        };
        document.addEventListener('keydown', listener);
        return () => {
            document.removeEventListener('keydown', listener);
        };
    }, [filterWork]);
    // department
    useEffect(() => {
        if (dataSearchDepartment) {
            const timeOutId = setTimeout(() => {
                getListDepartmentApi(dataSearchDepartment)
                    .then(response =>{
                        const { result = {} } = response?.data;
                        const { RESULT = '', department_list = [] } = result;
                        if (RESULT === 'SUCCESS') {
                            const newArr = convertDataListDescription(department_list);
                            setListSearchDepartment(newArr);
                        }
                    })
                    .catch(error => {console.error("error-->",error)})
                    .finally(() => {
                        setIsSearchSuccess(true);
                        setIsSearching(false);
                    });
            }, 700);
            return () => clearTimeout(timeOutId);
        }
    }, [dataSearchDepartment]);


    const onChangeSearch = (params) => {
        const { filter_condition = {}} = filterWork
        const { fieldName, inputValue } = params;
        if (!_.isEmpty(String(params.inputValue))) {
            setIsSearching(true);
            if (fieldName === 'department_id') {
                const payload = {
                    login: userInfo,
                    limit: 20,
                    page: 1,
                    filter_condition: {
                        keyword: inputValue,
                    },
                    get_user_department: true,
                };
                return setDataSearchDepartment(payload);
            }
            if (fieldName === 'employee_id') {
                const payload = {
                    login: userInfo,
                    limit: 20,
                    page: 1,
                    keyword: inputValue,
                    related_department_flag:true
                };
                if (filter_condition?.department_id) {
                    payload.department_id =filter_condition?.department_id;
                }
                return setDataSearchStaff(payload);
            }
        }
        if (_.isEmpty(String(params.inputValue))) {
            setIsSearching(false);
            setDataSearchDepartment(null);
            setDataSearchStaff(null);
            setDataListSearchStaff([]);
            setListSearchDepartment([]);
        }
    };

    // user
    useEffect(() => {
        if (dataSearchStaff) {
            const timeOutId = setTimeout(() => {
                getListEmployeeApi(dataSearchStaff)
                    .then((response) => {
                        const { result } = response.data;
                        const { RESULT = '', MESSAGE = [] } = result;
                        if (RESULT === 'SUCCESS') {
                            setDataListSearchStaff(MESSAGE);
                        }
                    })
                    .catch((error) => {
                        console.error(error);
                    })
                    .finally(() => {
                        setIsSearching(false);
                        setIsSearchSuccess(true);
                    });
            }, 700);
            return () => clearTimeout(timeOutId);
        }
    }, [dataSearchStaff]);
    useEffect(() => {
        getListStaff();
    }, []);

    const getListStaff = (payload) => {
        getListEmployeeApi({
            limit: 20,
            page: 1,
            related_department_flag:true,
            ...payload,
        })
        .then((response) => {
            const { result } = response.data;
            const { RESULT = '', MESSAGE = [] } = result;
            if (RESULT === 'SUCCESS') {
                setDataListStaff(MESSAGE);
            }
        })
        .catch((error) => {
            console.error(error);
        })
    };

    useEffect(() => {
        const current = filterWork?.value || {};
        const prev = prevFiltersRef.current || {};

        const changed =
            prev.department_id !== current.department_id ||
            prev.keyword !== current.keyword ||
            prev.employee_id !== current.employee_id ||
            prev.active !== current.active;

        prevFiltersRef.current = current;

        if (changed && shouldAutoSearchRef.current) {
            shouldAutoSearchRef.current = false;
            setTimeout(() => {
                actionSearchListAssignCode();
            }, 0);
        }
    }, [filterWork, actionSearchListAssignCode]);

    return (
        <Box className={classes.headerContainer}>
            <Grid container className={classes.headerSelect}>
                <SelectFieldSearch
                    name={'department_id'}
                    placeholder="Chọn bộ phận tiếp nhận"
                    label="Bộ phận tiếp nhận"
                    control={control}
                    dataOption={isSearching ? [] : _.uniqBy(listOptionDepartment, 'id')}
                    isSearching={isSearching}
                    handleChange={(event) => handleChooseOptions('department_id', event)}
                    onChangeSearch={_.debounce(onChangeSearch, 20)}
                    isClearable={true}
                    value={filterWork?.value['department_id']}
                    labelMarginBottom={12}
                />

                <SelectFieldSearch
                    name={'keyword'}
                    placeholder="Chọn mã giao việc"
                    label="Mã giao việc"
                    control={control}
                    isSearching={isSearching}
                    dataOption={isSearching ? [] : _.uniqBy(listConvertCodeSearch, 'id')}
                    handleChange={(event) => handleChooseOptions('keyword', event)}
                    onChangeSearch={_.debounce(handleSearchCode, 20)}
                    isClearable={true}
                    value={filterWork?.value['keyword']}
                    labelMarginBottom={12}
                />
                <SelectFieldSearch
                    name={'employee_id'}
                    control={control}
                    placeholder="Chọn nhân viên"
                    label="Nhân viên"
                    dataOption={isSearching ? [] : _.uniqBy(listOptionStaffFormat, 'id')}
                    isSearching={isSearching}
                    onChangeSearch={_.debounce(onChangeSearch, 20)}
                    handleChange={(event) => handleChooseOptions('employee_id', event)}
                    isClearable={true}
                    value={filterWork?.value['employee_id']}
                    labelMarginBottom={12}

                />
                <SelectFieldSearch
                    name={'active'}
                    label="Trạng thái"
                    control={control}
                    placeholder="Chọn trạng thái"
                    dataOption={listOptionAction || []}
                    handleChange={(event) => handleChooseOptions('active', event)}
                    isClearable={true}
                    value={filterWork?.value['active']}
                    labelMarginBottom={12}
                />
                {renderFooterPopup()}
            </Grid>
        </Box>
    );
};

export default memo(HeaderSearch);
