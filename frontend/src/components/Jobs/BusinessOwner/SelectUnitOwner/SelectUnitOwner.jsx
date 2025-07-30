import SelectFieldSearch from '@commons/SelectFieldSearch';
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { getOwners, getUnitOwners } from '../service';
import { getUserInfoAruze } from '@commons/storage';
import { convertDataList } from '@constants/shared';
import { debounce, isEmpty } from 'lodash';

const SelectUnitOwner = (props) => {
    const refParams = useRef({
        login: getUserInfoAruze().login,
        limit: 100,
        page: 1,
        keyword: '',
    });
    const [dataOptions, setDataOptions] = useState([]);
    const [dataSearch, setDataSearch] = useState(undefined);
    const [isLoading, setIsLoading] = useState(false);

    const fetchData = async (payload, searching) => {
        setIsLoading(true);
        const res = await getUnitOwners({
            login: payload.login,
            params: {
                page: payload.page,
                limit: payload.limit,
                filter_conditions: {
                    keyword: payload.keyword,
                },
            },
        });
        if (res?.data?.result?.RESULT === 'SUCCESS') {
            const data =
                res?.data?.result?.DATA?.records?.length > 0
                    ? res?.data?.result?.DATA?.records?.map((ele) => ({
                          id: ele?.code,
                          label:
                              ele?.code && ele?.name ? `[${ele.code}] - ${ele?.name}` : ele?.name,
                          value: ele?.code,
                      }))
                    : [];

            if (searching) {
                setDataSearch(data);
            } else {
                setDataOptions(data);
            }
            setIsLoading(false);
        } else {
            setDataSearch(undefined);
            setDataOptions([]);
            setIsLoading(false);
        }
    };

    useEffect(() => {
        fetchData(refParams.current);
    }, []);

    const onChangeSearch = (data) => {
        const params = {
            ...refParams.current,
            keyword: data?.inputValue,
        };
        refParams.current = params;
        if (!isEmpty(data?.inputValue)) {
            fetchData(params, true);
        }
        if (isEmpty(data?.inputValue)) {
            setDataSearch(undefined);
        }
    };

    const options = useMemo(() => {
        return dataSearch ? dataSearch : dataOptions;
    }, [dataSearch, dataOptions]);
    return (
        <SelectFieldSearch
            {...props}
            dataOption={options}
            onChangeSearch={debounce(onChangeSearch, 700)}
            isLoading={isLoading}
        />
    );
};

export default SelectUnitOwner;
