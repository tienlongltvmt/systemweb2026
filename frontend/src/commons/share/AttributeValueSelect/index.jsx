import React, { useEffect, useState } from 'react';
import * as _ from 'lodash';
import SelectFieldSearch from '@commons/SelectFieldSearch';
const AttributeValueSelect = (props) => {
    const { dataOption, ...other } = props;
    const [data, setData] = useState([]);
    const [page, setPage] = useState(1);
    const [isLoading, setIsLoading] = useState(false);
    const LIMIT = 20;
    // fix crash page production
    const scrollHeight =
        document.getElementsByClassName(`${other?.name}`) &&
        document.getElementsByClassName(`${other?.name}`)?.length > 0
            ? document.getElementsByClassName(`${other?.name}`)[0]?.scrollHeight
            : 0;
    // for search
    const [filterSearch, setFilterSearch] = useState({
        isSearching: false,
        dataSearch: [],
        isSearchSuccess: false,
        keySearch: '',
        page: 1,
    });

    const getTotalPage = (total, limit) => {
        let count_page = Math.floor(total / limit);
        if (Math.floor(total % limit) > 0) {
            count_page += 1;
        }
        return count_page > 0 ? count_page : 1;
    };
    const handleScrollAttribute = (__, distanceScroll) => {
        let totalPage = getTotalPage(dataOption.length, 20);
        if (filterSearch.keySearch) {
            const data = dataOption.filter((i) =>
                i.label.toLowerCase().includes(filterSearch.keySearch.toLowerCase())
            );
            totalPage = getTotalPage(data.length, 20);
        }
        const isLastPage =
            filterSearch.keySearch && filterSearch.page
                ? filterSearch.page !== totalPage
                : page !== totalPage;
        const isLoadMore =
            (distanceScroll === 0 || distanceScroll <= 50) && !isLoading && isLastPage;
        if (isLoadMore) {
            setIsLoading(true);
            if (filterSearch.keySearch) {
                setFilterSearch((f) => {
                    return {
                        ...f,
                        page: f.page + 1,
                    };
                });
            }
            setPage((page) => page + 1);
        }
    };

    useEffect(() => {
        if (Array.isArray(dataOption) && dataOption?.length > 0 && page) {
            const clone = [...dataOption];
            const newData =
                clone?.length > 0
                    ? clone.slice((page - 1) * LIMIT, (page - 1) * LIMIT + LIMIT)
                    : [];
            if (page === 1) {
                setData(() => newData);
            }
            if (page > 1) {
                setData((old) => _.uniqBy([...old, ...newData], 'id'));
                setTimeout(() => {
                    setIsLoading(false);
                    document.getElementsByClassName(other?.name)[0].scrollTo(0, scrollHeight);
                }, 700);
            }
        }
    }, [dataOption, page]);

    const onChangeSearch = (params) => {
        if (!_.isEmpty(params.inputValue)) {
            setFilterSearch({
                ...filterSearch,
                keySearch: params.inputValue,
                isSearching: true,
                page: 1,
            });
        } else {
            setFilterSearch({
                keySearch: '',
                isSearching: false,
                isSearchSuccess: false,
                dataSearch: [],
            });
        }
    };

    const handleBlur = () => {
        if (filterSearch.isSearchSuccess || filterSearch.keySearch) {
            setFilterSearch({
                isSearching: false,
                dataSearch: [],
                isSearchSuccess: false,
                keySearch: '',
                page: 1,
            });
            setPage(1);
        }
    };


    useEffect(() => {
        const timeOutId = setTimeout(() => {
            if (filterSearch.keySearch && filterSearch.page) {
                const data = dataOption.filter((i) =>
                    i.label.toLowerCase().includes(filterSearch.keySearch.toLowerCase())
                );
                const dataNextPage =
                    data?.length > 0
                        ? data.slice(
                              (filterSearch.page - 1) * LIMIT,
                              (filterSearch.page - 1) * LIMIT + LIMIT
                          )
                        : [];
                let lastData = [...dataNextPage];
                if (page > 1) {
                    lastData = _.uniqBy([...filterSearch.dataSearch, ...dataNextPage], 'id');
                }
                setFilterSearch({
                    ...filterSearch,
                    isSearching: false,
                    isSearchSuccess: true,
                    dataSearch: lastData,
                });
            }
        }, 700);
        return () => clearTimeout(timeOutId);
    }, [filterSearch.keySearch, filterSearch.page]);

    const options =
        filterSearch.dataSearch?.length > 0 && filterSearch.isSearchSuccess
            ? filterSearch.dataSearch
            : data;
    return (
        <SelectFieldSearch
            {...other}
            // onScroll={handleScrollAttribute}
            dataOption={options}
            onBlur={handleBlur}
            onChangeSearch={_.debounce(onChangeSearch, 300)}
            isSearching={filterSearch.isSearching}
            isLoadMore={isLoading}
            styles={{
                control: (base, state) => ({
                    ...base,
                    marginTop: 12,
                    borderRadius: 8,
                    minHeight: 40
                }),
            }}
        />
    );
};

export default AttributeValueSelect;
