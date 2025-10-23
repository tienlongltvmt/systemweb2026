import React, { useState, useEffect, useImperativeHandle } from 'react';
import SelectFieldSearch from '@commons/SelectFieldSearch';
import * as _ from 'lodash';
import { getUserInfoAruze } from '@commons/storage';
import { commonApi } from '@services/apis/common';
import { toastFail } from '@commons/utils';
import { convertDataListDescription } from '@constants/shared';
import { forwardRef } from 'react';
import useStyles from './styles';
import { Checkbox, Typography } from '@material-ui/core';
import { useLocation } from 'react-router';
import { makeStyles } from '@material-ui/core/styles';

const useParentStyles = makeStyles(() => ({
    label: { fontSize: 14 },
}));

const SelectDepartmentAssignment = (props, ref) => {
    const s = useParentStyles();
    const { filter_conditions = {}, dataOption,setValue, getValues, clearErrors , params = {}, handleChangeAssignDepartment, ...other } = props;
    const userInfo = getUserInfoAruze();
    const classes = useStyles();
    const scrollHeight = document?.getElementsByClassName(`${other?.name}`)[0]?.scrollHeight ?? 0;
    const [data, setData] = useState([]);
    const [page, setPage] = useState(1);
    const [totalRecord, setTotalRecord] = useState();
    const [isChecked, setIsChecked] = useState();
    const [isLoading, setIsLoading] = useState(false);

    const location = useLocation();
    // for search
    const [filterSearch, setFilterSearch] = useState({
        isSearching: false,
        dataSearch: [],
        isSearchSuccess: false,
        keySearch: '',
        page: 1,
    });
    const [totalSearch, setTotalSearch] = useState(0);

    const getTotalPage = (total, limit) => {
        let count_page = Math.floor(total / limit);
        if (Math.floor(total % limit) > 0) {
            count_page += 1;
        }
        return count_page > 0 ? count_page : 1;
    };

   

    const handleScroll = (__, distanceScroll) => {
        const totalPage = getTotalPage(filterSearch.keySearch ? totalSearch : totalRecord, 20);
        const isLastPage = filterSearch.keySearch
            ? filterSearch?.page !== totalPage
            : page !== totalPage;
        const isLoadMore =
            (distanceScroll === 0 || distanceScroll <= 50) && !isLoading && Boolean(isLastPage);
        if (isLoadMore) {
            setIsLoading(true);
            if (filterSearch.keySearch) {
                setFilterSearch((f) => {
                    return {
                        ...f,
                        page: f.page + 1,
                    };
                });
                return;
            }
            setPage((page) => page + 1);
        }
    };
    const handleGetData = (data = {}, userID) => {
        const payload = {
            data: {
                login: userInfo?.login,
                params: {
                    ...params,
                    ...data,
                    limit: 20,
                    page,
                    service_ids: null,
                    request_id: null,
                },
            },
            key: 'request.request',
            method: 'get_department_for_assignment',
        };
        commonApi(payload)
            .then((response) => {
                const { data = {} } = response;
                const { result = {} } = data;
                const { DATA = {}, RESULT = '', STATUS_CODE = '', MESSAGE = '' } = result;
                if (RESULT === 'SUCCESS' && STATUS_CODE === '00') {
                    if(userID && !getValues().assign_department_id && DATA?.records.length > 0){
                      const defaultDepartment = DATA?.records.find(val => val.default);
                      if(defaultDepartment) {
                      const optionSelectUser = DATA?.records.find(val => val.default);
                            const convertDataDepartment = {
                                id: optionSelectUser?.id, 
                                value: optionSelectUser?.id, 
                                label: `[${optionSelectUser?.code}] - ${optionSelectUser?.name}`,
                                description: optionSelectUser?.name_parent,
                      }
                      setValue('assign_department_id', convertDataDepartment);
                      handleChangeAssignDepartment(convertDataDepartment,userID);
                      clearErrors('assign_department_id');
                      }
                    }
                    if (page > 1) {
                        setData((old) => _.uniqBy([...old, ...DATA.records], 'id'));
                    } else {
                        setData(DATA.records);
                    }
                    if (!totalRecord) {
                        setTotalRecord(DATA?.total_record);
                    }
                } else {
                    toastFail(MESSAGE ? MESSAGE : 'Đã có lỗi xảy ra khi lấy dữ liệu phòng ban');
                }
            })
            .catch((error) => {
                toastFail(
                    error?.result?.MESSAGE
                        ? error.result.MESSAGE
                        : 'Đã có lỗi xảy ra khi lấy dữ liệu phòng ban'
                );
                console.log(error, '<<<------error');
            })
            .finally(() => {
                if (page > 1 && !filterSearch.keySearch) {
                    setTimeout(() => {
                        setIsLoading(false);
                        document.getElementsByClassName(other?.name)[0].scrollTo(0, scrollHeight);
                    }, 300);
                }
            });
    };
    // for get default data
    useEffect(() => {
            ref.current.handleGetData({user_id:filter_conditions.user_id ? filter_conditions.user_id : undefined}, filter_conditions.user_id);
            resetPage();
    }, [filter_conditions.user_id]);
    // for loadmore
    useEffect(() => {
        if (page > 1) {
            handleGetData(page,{user_id:filter_conditions.user_id ? filter_conditions.user_id : undefined}, filter_conditions.user_id);
        }
    }, [page]);
    // for searching
    const onChangeSearch = (params) => {
        if (!_.isEmpty(params.inputValue)) {
            setFilterSearch({
                ...filterSearch,
                keySearch: params.inputValue,
                isSearching: true,
            });
        } else {
            refreshSearch();
        }
    };

    const refreshSearch = () => {
        setFilterSearch({
            keySearch: '',
            isSearching: false,
            isSearchSuccess: false,
            dataSearch: [],
            page: 1,
        });
        setTotalSearch(0);
    };

    useEffect(() => {
        const timeOutId = setTimeout(() => {
            if (!_.isEmpty(filterSearch.keySearch) && filterSearch.page) {
                const payload = {
                    data: {
                        login: userInfo?.login,
                        params: {
                            ...filter_conditions,
                            limit: 20,
                            page: filterSearch.page,
                            service_ids: null,
                            request_id: null,
                            name: filterSearch.keySearch,
                            user_id:filter_conditions?.user_id ? filter_conditions?.user_id : undefined,
                        },
                    },
                    key: 'request.request',
                    method: 'get_department_for_assignment',
                };

                handleGetDataSearch(payload,{user_id:filter_conditions.user_id ? filter_conditions.user_id : undefined});
            }
        }, 700);
        return () => clearTimeout(timeOutId);
    }, [filterSearch.keySearch, filterSearch.page]);

    // for get search  + load more
    const handleGetDataSearch = (payload) => {
        if(isChecked){
          delete  payload.data.params.service_ids
        }
        commonApi(payload)
            .then((response) => {
                const { data = {} } = response;
                const { result = {} } = data;
                const { DATA = {}, RESULT = '', STATUS_CODE = '', MESSAGE = '' } = result;
                if (RESULT === 'SUCCESS' && STATUS_CODE === '00') {
                    setFilterSearch((f) => {
                        return {
                            ...f,
                            dataSearch: _.uniqBy([...f.dataSearch, ...DATA.records], 'id'),
                            isSearching: false,
                            isSearchSuccess: true,
                        };
                    });
                    if (!totalSearch) {
                        setTotalSearch(DATA.total_record);
                    }
                } else {
                    toastFail(MESSAGE ? MESSAGE : 'Đã có lỗi xảy ra khi lấy dữ liệu phòng ban');
                }
            })
            .catch((error) => {
                toastFail(
                    error?.result?.MESSAGE
                        ? error.result.MESSAGE
                        : 'Đã có lỗi xảy ra khi lấy dữ liệu phòng ban'
                );
                console.log(error, '<<<------error');
            })
            .finally(() => {
                if (filterSearch.page > 1) {
                    setIsLoading(false);
                    document.getElementsByClassName(other?.name)[0].scrollTo(0, scrollHeight);
                }
            });
    };
    //  to do
    const resetPage = () => setPage(1);

    useImperativeHandle(
        ref,
        () => ({
            handleGetData,
            resetPage,
        }),
        []
    );
    const checkBoxDepartment = () => {
        if(!other?.checkBoxDepartment) return 
        return (
            <div className={classes.divCheckbox}>
                <Checkbox
                    color="primary"
                    inputProps={{ 'aria-label': 'secondary checkbox' }}
                    onChange={handleChangeCheckBox}
                    checked={isChecked}
                />
                <Typography>Tất cả đơn vị</Typography>
            </div>
        );
    };

    const handleChangeCheckBox = (event) => {
        setIsChecked(event.target.checked);
        if(event.target.checked){
            handleGetData({service_ids:false})
        }else{
            handleGetData()
        }
    };

    const handleBlur = () => {
        refreshSearch();
        resetPage();
        handleGetData({ user_id: filter_conditions.user_id ? filter_conditions.user_id : undefined });
    };

    const options =
        filterSearch.dataSearch?.length > 0 && filterSearch.isSearchSuccess
            ? filterSearch.dataSearch
            : data;
    return (
        <SelectFieldSearch
            {...other}
            styles={{
                control: (base, state) => ({
                    ...base,
                    marginTop: 12,
                    borderRadius: 8,
                    minHeight: 40,
                    borderColor: props.error
                    ? '#EE0000'
                    : state.isFocused
                    ? '#B3CFE7'
                    : '#E3E3E3',
                    '&:focus-within': {
                        outline: 'none',
                        boxShadow: 'none',
                    },
                }),
            }}
            titleClassName={s.label}
            // onScroll={handleScroll}
            dataOption={convertDataListDescription(options)}
            onChangeSearch={_.debounce(onChangeSearch, 100)}
            isSearching={filterSearch.isSearching}
            isLoadMore={isLoading}
            checkBoxDepartment={checkBoxDepartment}
            onBlur={handleBlur}
        />
    );
};
export default forwardRef(SelectDepartmentAssignment);
