import React, { useState, useEffect, forwardRef } from 'react';
import SelectFieldSearch from '@commons/SelectFieldSearch';
import * as _ from 'lodash';
import { getUserInfoAruze } from '@commons/storage';
import { commonApi } from '@services/apis/common';
import { toastFail } from '@commons/utils';
import { convertDataList, convertDateStringLocalToISOUTC } from '@constants/shared';
import moment from 'moment';
import { getAssignUserApi } from '@services/apis/user';
import { useImperativeHandle } from 'react';
import { useLocation } from 'react-router';
import { makeStyles } from '@material-ui/core/styles';

const useParentStyles = makeStyles(() => ({
    label: { fontSize: 14 },
}));

const SelectUserAssignment = (props, ref) => {
    const s = useParentStyles();
    const { filter_conditions = {}, dataOption, params = {}, ...other } = props;
    const userInfo = getUserInfoAruze();
    // data default
    const [dataUser, setDataUser] = useState([]);
    const [page, setPage] = useState(1);
    const [totalRecord, setTotalRecord] = useState(0);
    const [isLoadingMore, setIsLoadMore] = useState(false);
    // filter search
    const [isSearchingUser, setIsSearchingUser] = useState(false);
    const [isGetSearchUser, setIsGetSearchUser] = useState(false);
    const [paramsSearchUser, setParamsSearchUser] = useState(null);
    const [dataListSearchUser, setDataListSearchUser] = useState();
    const [totalRecordSearch, setTotalRecordSearch] = useState(0);
    const location = useLocation();
    const listPage = ['create-sub-request'];
    const spitPathRoute = location.pathname?.split('/');
    let scrollHeight = document?.getElementsByClassName(`${other?.name}`)[0]?.scrollHeight ?? 0;

    const getListUser = (params = {}) => {
        const param = {
            data:{
                login: userInfo.login,
                params: {
                    ...params,
                    limit: 20,
                    page,
                    request_id: null,
                    service_ids: null,
                    // get_all: false,
                }
            },    
            key:'request.request',
            method:'get_user_for_assignment',
        };
        commonApi(param)
            .then((response) => {
                const { data = {} } = response;
                const { result = {} } = data;
                const { DATA, MESSAGE = '' } = result;
                if (result.RESULT === 'SUCCESS') {
                    const newData = DATA.records.map(item => ({
                        id: item.id,
                        value: item.id,
                        label: `${item.name} (${item.work_email})`,
                        data: {
                            ...item,
                        }
                    }));
                    if (page > 1) {
                        setDataUser((old) => _.uniqBy([...old, ...newData], 'id'));
                    } else {
                        setDataUser(newData);
                    }
                    if (!totalRecord) {
                        setTotalRecord(DATA.total_record);
                    }
                    setIsGetSearchUser(false);
                } else {
                    toastFail(MESSAGE ? MESSAGE : 'Đã có lỗi xảy ra khi lấy danh sách nhân viên');
                }
            })
            .catch((errors) => {
                toastFail('Đã có lỗi xảy ra khi lấy danh sách nhân viên');
                console.error(errors);
            })
            .finally(() => {
                if (page <= 1 || paramsSearchUser?.name) return;
                setTimeout(() => {
                    setIsLoadMore(false);
                    document.getElementsByClassName(other?.name)[0].scrollTo(0, scrollHeight);
                }, 300);
            });
    };

    useEffect(() => {
            ref.current.getListUser({department_id:filter_conditions.department_id ? filter_conditions.department_id : undefined});
            resetPage();
    }, [filter_conditions.department_id]);

    useEffect(() => {
        if (page > 1) {
            getListUser({department_id:filter_conditions.department_id ? filter_conditions.department_id : undefined});
        }
    }, [page]);

    const getTotalPage = (total, limit) => {
        let count_page = Math.floor(total / limit);
        if (Math.floor(total % limit) > 0) {
            count_page += 1;
        }
        return count_page > 0 ? count_page : 1;
    };

    const handleScroll = (__, distanceScroll) => {
        const totalPage = getTotalPage(paramsSearchUser?.name ? totalRecordSearch : totalRecord, 20);
        const isLastPage = paramsSearchUser?.name ? paramsSearchUser?.page !== totalPage : page !== totalPage;
        const isLoadMore =
            (distanceScroll === 0 || distanceScroll <= 50) && !isLoadingMore && Boolean(isLastPage);
        if (isLoadMore) {
            setIsLoadMore(true);
            if (paramsSearchUser?.name) {
                setParamsSearchUser((p) => {
                    return {
                        ...p,
                        page: p?.page + 1,
                    };
                });
                return;
            }
            setPage((page) => page + 1);
        }
    };

    // search user
    const onChangeSearchUser = (data) => {
        const { inputValue = '' } = data;
        if (inputValue) {
            setIsSearchingUser(true);
            const payload = {
                ...filter_conditions,
                limit: 20,
                page: 1,
                request_id: null,
                service_ids: null,
                // get_all: false,
                name: inputValue,
            };
            setParamsSearchUser(payload);
        }
        if (_.isEmpty(inputValue)) {
            setIsGetSearchUser(false);
            setIsSearchingUser(false);
            setParamsSearchUser(null);
            setDataListSearchUser([]);
            setTotalRecordSearch(0);
        }
    };

    const onBlurToSearch = () => {
        onChangeSearchUser({inputValue :''});
    };

    useEffect(() => {
        if (paramsSearchUser?.name && paramsSearchUser?.page) {
            const timeOutId = setTimeout(() => {
                getSearchUser(paramsSearchUser,{department_id:filter_conditions.department_id ? filter_conditions.department_id : undefined});
            }, 700);
            return () => clearTimeout(timeOutId);
        }
    }, [paramsSearchUser?.name,paramsSearchUser?.page]);

    const getSearchUser = (payload) => {
        const param = {
            data:{
                login: userInfo.login,
                params: {
                    ...payload,
                }
            },    
            key:'request.request',
            method:'get_user_for_assignment',
        };
        commonApi(param)
            .then((response) => {
                const { data = {} } = response;
                const { result = {} } = data;
                const { DATA, MESSAGE = '' } = result;
                if (result.RESULT === 'SUCCESS') {
                    const newData = DATA.records.map(item => ({
                        id: item.id,
                        value: item.id,
                        label: `${item.name} (${item.work_email})`,
                        data: {
                            ...item,
                        }   
                    }));
                    if (paramsSearchUser?.page > 1) {
                        setDataListSearchUser((old) => _.uniqBy([...old, ...newData], 'id'));
                    } else {
                        setDataListSearchUser(newData);
                    }
                    if (!totalRecordSearch) {
                        setTotalRecordSearch(DATA.total_record);
                    }
                    setIsGetSearchUser(true);
                    setIsSearchingUser(false);
                } else {
                    toastFail(MESSAGE ? MESSAGE : 'Đã có lỗi xảy ra khi lấy danh sách nhân viên');
                }
            })
            .catch((errors) => {
                toastFail('Đã có lỗi xảy ra khi lấy danh sách nhân viên');
                console.error(errors);
            })
            .finally(() => {

                if(paramsSearchUser.page > 1 ){
                    setIsLoadMore(false);
                    document.getElementsByClassName(other?.name)[0].scrollTo(0, scrollHeight);
                }
            });
    };

    const listOptionsUserAssign =
        !_.isEmpty(dataListSearchUser) && isGetSearchUser ? dataListSearchUser : dataUser;

    React.useImperativeHandle(
        ref,
        () => ({
            getListUser,
            resetPage
        }),
        []
    );
    const resetPage = () => setPage(1);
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
            dataOption={listOptionsUserAssign}
            onChangeSearch={_.debounce(onChangeSearchUser, 500)}
            isSearching={isSearchingUser}
            isLoadMore={isLoadingMore}
            onBlur={onBlurToSearch}
        />
    );
};
export default forwardRef(SelectUserAssignment);
