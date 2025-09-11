// created by vandao 16/05/2022
import React, { useEffect, useMemo, useState } from 'react';
import PageComponent from '@helpers/PageComponent';
import './index.scss';
import { useForm } from 'react-hook-form';
import queryString from 'query-string';
import { useHistory, useLocation } from 'react-router';
import moment from 'moment';
import { useGetWindowSize } from '@hook/useGetWindowSize';
import { useDispatch, useSelector } from 'react-redux';
import { actionNewsSearch, actionClearNewsSearch } from '@services/actions/news';
import { LoadingHelper } from '@helpers/index';
import Button from '@newCommon/Button';
import cloneDeep from 'lodash/cloneDeep';
import ContentCardHorizontal from '@newCommon/CardContentHorizontal';

const SearchNewsComponent = () => {
    const { setValue } = useForm();
    const location = useLocation();
    const { isTablet } = useGetWindowSize();
    const dispatch = useDispatch();
    const [paramSearch, setParamSearch] = useState();
    const [page, setPage] = useState(1);

    const searchNewsData = useSelector((store) => store.news.searchNewsData);
    const totalSearchNews = useSelector((store) => store.news.totalSearchNews);
    const loading = useSelector((store) => store.news.status.isLoadingSearch);

    const componentConfig = {
        componentSz: {
            width: '840px',
            height: '160px',
        },
        imageSz: {
            width: '240px',
            height: '160px',
        },
        titleSz: '18px',
        summarySz: '14px',
    };

    const tabletConfig = {
        componentSz: {
            width: '646px',
            height: '145px',
        },
        imageSz: {
            width: '200px',
            height: '145px',
        },
        titleSz: '18px',
        summarySz: '14px',
    };

    useEffect(() => {
        const params = queryString.parse(location.search);
        if (params) {
            const data = handleData(params);
            setParamSearch(data);
            fetchData(data);
        }
        
        // Clear search data when component unmounts
        return () => {
            dispatch(actionClearNewsSearch());
        };
    }, [location]);

    useEffect(() => {
        const listener = (event) => {
            if (event.code === 'Enter' || event.code === 'NumpadEnter') {
                setPage(1);
                fetchData(paramSearch, false);
                event.preventDefault();
            }
        };
        document.addEventListener('keydown', listener);
        return () => {
            document.removeEventListener('keydown', listener);
        };
    }, []);

    const fetchData = (data, isLoadMore = false) => {
        const payload = cloneDeep(data);
        if (isLoadMore) {
            payload.params.page = page + 1;
        } else {
            payload.params.page = 1;
        }

        dispatch(actionNewsSearch(payload, isLoadMore));
    };

    const handleData = (search) => {
        const {
            page = 1,
            limit = 20,
            date_submit = '',
            kind_of_news_id = '',
            keyword = '',
            kind_of_news_id_label: label = '',
        } = search;

        const dataSearch = search;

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

    const handleClickLoadMore = () => {
        setPage((page) => page + 1);
        fetchData(paramSearch, true);
    };

    return (
        <PageComponent showAll paddingX={isTablet ? '0 24px' : '0 159px 0 153px'}>
            <LoadingHelper openDialog={loading} />
            <div className='root-search' style={{ marginTop: '30px', marginBottom: '30px' }}>
                <div className='title-page'>Kết quả tìm kiếm</div>
                <div className='result-search'>
                    {totalSearchNews} kết quả tìm kiếm theo "
                    <span className='searchText'>{paramSearch?.keyword || ''}"</span>
                </div>
                <div className='view-list'>
                    {searchNewsData.length > 0 &&
                        searchNewsData.map((item) => (
                            <ContentCardHorizontal
                                key={item.id}
                                data={item}
                                componentConfig={isTablet ? tabletConfig : componentConfig}
                                isDisplaySummary={true}
                            />
                        ))}
                </div>
                <div className='btn-container'>
                    {totalSearchNews > 0 && totalSearchNews > searchNewsData.length && (
                        <Button
                            style={{
                                backgroundColor: '#005FAF',
                                borderRadius: 50,
                            }}
                            onClick={handleClickLoadMore}
                        >
                            Xem tiếp
                        </Button>
                    )}
                </div>
            </div>
        </PageComponent>
    );
};

export default SearchNewsComponent;
