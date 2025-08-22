// created by vandao 16/05/2022
import React, { useEffect, useMemo, useState } from 'react';
import PageComponent from '@helpers/PageComponent';
import { Button, Typography, Box } from '@material-ui/core';
import { TextField } from '@mui/material';

import './index.scss';
import * as _ from 'lodash';
import icons from '@assets/icon';
import { RangeDateSelect, SelectFieldDefault } from '@helpers/';
import { useForm } from 'react-hook-form';
import images from '@assets/images';
import PaginationCustom from '@components/Admin/configuration/PaginationCustom/PaginationCustom';
import queryString from 'query-string';
import { useHistory, useLocation } from 'react-router';
import { getUserInfoAruze } from '@commons/storage';
import ViewNewItem from '@components/News/ViewNewItem';
import { commonApi } from '@services/apis/common';
import { toastFail } from '@commons/utils';
import iconLoading from '@assets/icon/iconLoading.svg';
import { convertDataList } from '@constants/shared';
import moment from 'moment';
import { PATH_ROUTE } from '@constants/pathRoute';
import { useTranslation } from 'react-i18next';
import { useGetWindowSize } from '@hook/useGetWindowSize';
const FORMAT_DATE_SUBMIT = 'YYYY-MM-DD';
const SearchNewsComponent = () => {
    // const
    const history = useHistory();
    const {
        values,
        formState: { errors },
        handleSubmit,
        control,
        watch,
        clearErrors,
        formState: { isValid, touched },
        setError,
        register,
        reset,
        methods,
        getValues,
        setValue,
    } = useForm();
    const location = useLocation();
    let params = queryString.parse(location.search);
    const userInfo = getUserInfoAruze();
    const { t } = useTranslation();
    const { isTablet } = useGetWindowSize();

    console.log('SearchNewsComponent');
    //
    const [paramSearch, setParamSearch] = useState({
        loading: false,
        login: userInfo.login,
        key: 'insider.news',
        value: {
            date_submit: ['', ''],
            kind_of_news_id_value: {},
        },
        params: {
            limit: 20,
            page: 1,
            filter_conditions: {
                date_submit: [],
                create_date: [],
                keyword: '',
            },

            // "kind_of_news_id": 1,
        },
    });

    const [listKindNews, setListKindNews] = useState([]);

    const [dataView, setDataView] = useState({
        records: [],
        total: 0,
    });

    useEffect(() => {
        // fetchDataSelection();
        // reset();
    }, []);

    useEffect(() => {
        if (params) {
            const data = handleData(params);
            console.log(data, 'data');
            setParamSearch(data);

            // fetchData(data);
        }
    }, [location]);

    const handleData = (search) => {
        const {
            page = 1,
            limit = 20,
            date_submit = '',
            kind_of_news_id = '',
            keyword = '',
            kind_of_news_id_label: label = '',
        } = search;

        const dataSearch = paramSearch;

        const dateSplit =
            date_submit && date_submit?.split(',')?.length ? date_submit.split(',') : [];
        const dataNew = {
            page: +page,
            limit: +limit,
            filter_conditions: {
                date_submit: dateSplit.length > 1 ? [dateSplit[0], dateSplit[1]] : [],
                create_date: [],
                kind_of_news_id: kind_of_news_id ? +kind_of_news_id : false,
                keyword,
            },
        };
        dataSearch.params = {
            ...dataSearch.params,
            ...dataNew,
        };

        dataSearch.value = {
            date_submit:
                dateSplit.length > 1
                    ? [moment(dateSplit[0], 'YYYY/MM/DD'), moment(dateSplit[1], 'YYYY/MM/DD')]
                    : ['', ''],
            kind_of_news_id_label: label,
        };

        const showKindNews = {
            label: label,
            id: kind_of_news_id ? +kind_of_news_id : false,
            value: kind_of_news_id ? +kind_of_news_id : false,
        };
        if (kind_of_news_id && label) {
            setValue('kind_of_news_id', showKindNews);
        } else {
            setValue('kind_of_news_id', null);
        }

        return dataSearch;
    };

    const fetchData = (data) => {
        setParamSearch((current) => {
            return { ...current, loading: true };
        });
        const payload = {
            data,
            key: paramSearch.key,
            method: 'search_insider_news',
        };
        commonApi(payload)
            .then((response) => {
                const { data = {} } = response;
                const { result = {} } = data;
                const { DATA = {}, RESULT = '', STATUS_CODE = '', MESSAGE = '' } = result;
                if (RESULT === 'SUCCESS' && STATUS_CODE === '00') {
                    const { records = [], total_record: total } = DATA;
                    setDataView({
                        records,
                        total,
                    });
                } else {
                    toastFail(MESSAGE);
                }
            })
            .catch((error) => {
                toastFail(
                    error?.result?.MESSAGE
                        ? error.result.MESSAGE
                        : t('loi_xay_ra_khi_tim_kiem_bai_dang')
                );
                console.log(error, '<<<------error');
            })
            .finally(() => {
                setParamSearch((current) => {
                    return { ...current, loading: false };
                });
            });
    };

    const fetchDataSelection = (data) => {
        const payload = {
            data: {
                ...data,
                login: userInfo.login,
            },
            key: paramSearch.key,
            method: 'get_kind_of_news',
        };
        commonApi(payload)
            .then((response) => {
                const { data = {} } = response;
                const { result = {} } = data;
                const { DATA = {}, RESULT = '', STATUS_CODE = '', MESSAGE = '' } = result;
                if (RESULT === 'SUCCESS' && STATUS_CODE === '00') {
                    const { DATA: list = [] } = DATA;
                    // setDataSearchKindNews(list);
                    if (Array.isArray(listKindNews) && listKindNews?.length <= 0) {
                        setListKindNews(list);
                    }
                } else {
                    toastFail(MESSAGE);
                }
            })
            .catch((error) => {
                toastFail(
                    error?.result?.MESSAGE
                        ? error.result.MESSAGE
                        : t('loi_xay_ra_khi_tim_kiem_bai_dang')
                );
                console.log(error, '<<<------error');
            })
            .finally(() => {
                // setIsSearching(false);
            });
    };

    useEffect(() => {
        const listener = (event) => {
            if (event.code === 'Enter' || event.code === 'NumpadEnter') {
                // fetchData(paramSearch);
                event.preventDefault();
            }
        };
        document.addEventListener('keydown', listener);
        return () => {
            document.removeEventListener('keydown', listener);
        };
    }, []);

    const totalSearchResult = 120;
    const searchText = 'xxx';
    return (
        <PageComponent showAll paddingX={isTablet ? '0 24px' : '0 159px 0 153px'}>
            <div className='root-search' style={{ marginTop: '30px' }}>
                <div className='title-page'>Kết quả tìm kiếm</div>
                <div className='result-search'>
                    {totalSearchResult} kết quả tìm kiếm theo "
                    <span className='searchText'>{searchText}"</span>
                </div>
                <div className='view-list'>
                    {paramSearch.loading && (
                        <Box
                            style={{
                                display: 'flex',
                                justifyContent: 'center',
                            }}
                        >
                            <img src={iconLoading} alt='icon' width={150} height={150} />
                        </Box>
                    )}
                    {!paramSearch.loading &&
                        dataView.records.length > 0 &&
                        dataView.records.map((item) => {
                            return (
                                <ViewNewItem
                                    {...item}
                                    dataFilter={paramSearch}
                                    content={item.summary}
                                />
                            );
                        })}
                </div>
            </div>
        </PageComponent>
    );
};

export default SearchNewsComponent;
