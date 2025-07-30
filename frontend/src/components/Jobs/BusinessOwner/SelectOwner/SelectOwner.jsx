import SelectFieldSearch from '@commons/SelectFieldSearch';
import { getUserInfoAruze } from '@commons/storage';
import { convertDataList } from '@constants/shared';
import { debounce } from 'lodash';
import React, { useEffect, useRef, useState } from 'react';
import { getOwners } from '../service';

const SelectOwner = (props) => {
    const refParams = useRef({
        login: getUserInfoAruze().login,
        limit: 100,
        page: 1,
        keyWord: '',
    });
    const [dataOptions, setDataOptions] = useState([]);
    const [isLoading, setIsLoading] = useState(false);

    const fetchData = async (payload) => {
        setIsLoading(true);
        const res = await getOwners(payload);
        if (res?.status === 200 && res?.data?.items) {
            const data =
                res?.data?.items?.length > 0
                    ? res?.data?.items?.map((ele) => ({
                          id: ele?.code,
                          label:
                              ele?.code && ele?.name ? `[${ele.code}] - ${ele?.name}` : ele?.name,
                          value: ele?.code,
                      }))
                    : [];

            setDataOptions(data);
            setIsLoading(false);
        } else {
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
            keyWord: data?.inputValue,
        };
        refParams.current = params;
        fetchData(params);
    };

    return (
        <SelectFieldSearch
            {...props}
            dataOption={dataOptions}
            onChangeSearch={debounce(onChangeSearch, 700)}
            isLoading={isLoading}
        />
    );
};

export default SelectOwner;
