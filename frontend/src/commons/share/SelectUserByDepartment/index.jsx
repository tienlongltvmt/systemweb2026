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

const SelectUserByDepartment = (props, ref) => {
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
    let scrollHeight = document?.getElementsByClassName(`${other?.name}`)[0]?.scrollHeight ?? 0;

    const getListUser = (params = {}) => {
        const payload = {
            ...params,
            login: userInfo?.login,
            limit: 20,
            page,
            get_admin: true,
            default_urgency: '1',
            date_created: convertDateStringLocalToISOUTC(
                moment(Date().now).format('DD-MM-YYYY HH:mm:ss')
            ),
        };
        getAssignUserApi(payload)
            .then((response) => {
                const { data = {} } = response;
                const { result = {} } = data;
                const { RESULT, MESSAGE, list_user = [], total_record = 0 } = result;
                if (RESULT === 'SUCCESS') {
                    const newData = convertDataList(list_user, true);
                    if (page > 1) {
                        setDataUser((old) => _.uniqBy([...old, ...newData], 'id'));
                    } else {
                        setDataUser(newData);
                    }
                    if (!totalRecord) {
                        setTotalRecord(total_record);
                    }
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
        getListUser();
    }, []);

    useEffect(() => {
        if (page > 1) {
            getListUser();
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
            (distanceScroll === 0 || distanceScroll <= 50) && !isLoadingMore && Boolean(isLastPage)
        if (isLoadMore) {
            setIsLoadMore(true);
            if (paramsSearchUser?.name) {
                setParamsSearchUser((p) => {
                    return {
                        ...p,
                        page: p?.page + 1,
                    };
                });
                return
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
                login: userInfo?.login,
                limit: 20,
                page: 1,
                get_admin: true,
                date_created: convertDateStringLocalToISOUTC(
                    moment(Date().now).format('DD-MM-YYYY HH:mm:ss')
                ),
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
    useEffect(() => {
        if (paramsSearchUser?.name && paramsSearchUser?.page) {
            const timeOutId = setTimeout(() => {
                getSearchUser(paramsSearchUser);
            }, 700);
            return () => clearTimeout(timeOutId);
        }
    }, [paramsSearchUser?.name,paramsSearchUser?.page]);

    const getSearchUser = (payload) => {
        getAssignUserApi(payload)
            .then((response) => {
                const { data = {} } = response;
                const { result = {} } = data;
                const { RESULT, MESSAGE, list_user = [] ,total_record = 0 } = result;
                if (RESULT === 'SUCCESS') {
                    const newData = convertDataList(list_user, true);
                    if (paramsSearchUser?.page > 1) {
                        setDataListSearchUser((old) => _.uniqBy([...old, ...newData], 'id'));
                    } else {
                        setDataListSearchUser(newData);
                    }
                    if (!totalRecordSearch) {
                        setTotalRecordSearch(total_record);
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
    const resetPage = () => setPage(1)
    return (
        <SelectFieldSearch
            {...other}
            onScroll={handleScroll}
            dataOption={listOptionsUserAssign}
            onChangeSearch={_.debounce(onChangeSearchUser, 100)}
            isSearching={isSearchingUser}
            isLoadMore={isLoadingMore}
        />
    );
};
export default forwardRef(SelectUserByDepartment);
