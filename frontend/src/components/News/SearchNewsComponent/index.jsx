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

    const [isSearching, setIsSearching] = useState(false);

    const [listKindNews, setListKindNews] = useState([]);

    const [dataSearchKindNews, setDataSearchKindNews] = useState([]);

    const [dataView, setDataView] = useState({
        records: [],
        total: 0,
    });

    // list selection kind news
    const convertListKindNews = listKindNews?.length > 0 ? convertDataList(listKindNews, true) : [];

    const dataOptionKindNews =
        dataSearchKindNews?.length > 0
            ? convertDataList(dataSearchKindNews, true)
            : convertListKindNews;

    //click search input
    const handleClickSearch = () => {
        fetchData(paramSearch);
    };
    // change input search
    const handleChangeSearch = (e) => {
        const data = paramSearch;

        data.params.filter_conditions.keyword = e.target.value;

        setParamSearch(data);
    };

    const onChangeSearch = () => {};

    const onChangeKindNews = (e) => {
        const data = paramSearch;

        data.params.filter_conditions.kind_of_news_id = e && e?.id ? +e?.id : false;

        data.value['kind_of_news_id_label'] = e?.label ? e?.label : '';

        setParamSearch(data);
    };

    const getRangerDate = (e, value) => {
        const data = paramSearch;

        data.params.filter_conditions.date_submit =
            value?.length > 0
                ? [value?.[0].format(FORMAT_DATE_SUBMIT), value?.[1].format(FORMAT_DATE_SUBMIT)]
                : [];
        data.value['data_submit'] = value;

        setParamSearch(data);
    };

    const handleChangePage = (_, e) => {
        const data = paramSearch;
        data.params.page = e;
        setParamSearch((old) => {
            return {
                ...old,
                params: {
                    ...old.params,
                    page: e,
                },
            };
        });
        fetchData(data);
    };

    const handleChangeRowsPerPage = (e) => {
        const data = paramSearch;

        data.params.limit = e.target.value;
        data.params.page = 1;

        setParamSearch(data);

        fetchData(data);
    };

    const handleTotalPage = (totalRecord, rowsPerPage) => {
        let newTotalPage = Math.floor(totalRecord / rowsPerPage);
        if (Math.floor(totalRecord % rowsPerPage) > 0) {
            newTotalPage += 1;
        }
        return newTotalPage !== 0 ? newTotalPage : 1;
    };

    useEffect(() => {
        fetchDataSelection();
        reset();
    }, []);

    useEffect(() => {
        if (params) {
            const data = handleData(params);
            console.log(data, 'data');
            setParamSearch(data);

            fetchData(data);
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
    const clickSearch = () => {
        const searchParams = serialize(paramSearch.params);

        const searchFilter = serialize(paramSearch.params.filter_conditions);

        const { kind_of_news_id_label } = paramSearch?.value;

        history.push({
            pathname: PATH_ROUTE.searchNews,
            search:
                searchParams +
                '&' +
                searchFilter +
                '&' +
                'kind_of_news_id_label=' +
                kind_of_news_id_label,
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
                    setDataSearchKindNews(list);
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
                setIsSearching(false);
            });
    };

    useEffect(() => {
        const listener = (event) => {
            if (event.code === 'Enter' || event.code === 'NumpadEnter') {
                fetchData(paramSearch);
                event.preventDefault();
            }
        };
        document.addEventListener('keydown', listener);
        return () => {
            document.removeEventListener('keydown', listener);
        };
    }, []);

    const serialize = (obj) => {
        return Object.keys(obj)
            .map((key) => `${key}=${encodeURIComponent(obj[key])}`)
            .join('&');
    };

    const checkShowKeyWord = useMemo(() => {
        return params.keyword;
    }, [paramSearch, params]);
    return (
        <PageComponent>
            <div className='root-search'>
                <div className='search'>
                    <Typography className='search-heading'>{t('tim_kiem')}</Typography>
                    <TextField
                        name='keyword'
                        placeholder={t('tim_kiem')}
                        InputProps={{
                            startAdornment: (
                                <img
                                    position='start'
                                    src={icons.search}
                                    alt=''
                                    onClick={handleClickSearch}
                                />
                            ),
                        }}
                        control={control}
                        className='search-btn'
                        onChange={_.debounce(handleChangeSearch, 300)}
                        defaultValue={checkShowKeyWord}
                    />
                    <div className='search-group'>
                        <RangeDateSelect
                            sx={{ paddingTop: '5px' }}
                            keyField={'date'}
                            getValueRangeDate={getRangerDate}
                            value={paramSearch.value.date_submit}
                        />
                        <SelectFieldDefault
                            isNoLabel={false}
                            placeholder='Nhóm tin'
                            handleChange={onChangeKindNews}
                            isSearching={isSearching}
                            onChangeSearch={_.debounce(onChangeSearch, 100)}
                            control={control}
                            dataOption={isSearching ? [] : dataOptionKindNews}
                            name='kind_of_news_id'
                        />
                        <Button className='search-group__btn' onClick={clickSearch}>
                            {t('tim_kiem')}
                        </Button>
                    </div>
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
                <div className='search navigate'>
                    <PaginationCustom
                        handleChangePage={handleChangePage}
                        totalRecord={dataView.total}
                        handleChangeRowsPerPage={handleChangeRowsPerPage}
                        page={paramSearch.params.page}
                        rowsPerPage={paramSearch.params.limit}
                        count={handleTotalPage(dataView.total, paramSearch.params.limit)}
                    />
                </div>
            </div>
        </PageComponent>
    );
};

export default SearchNewsComponent;
