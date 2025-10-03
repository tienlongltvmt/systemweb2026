import React, { useState, useEffect } from 'react';
import SelectFieldSearch from '@commons/SelectFieldSearch';
import * as _ from 'lodash';
import { getUserInfoAruze } from '@commons/storage';
import { getListRequestTypesApi } from '@services/apis/configurationTopic';
import { convertDataList } from '@constants/shared';

const RequestTypeFlatSelect = (props) => {
    const { ...other } = props;
    const userInfo = getUserInfoAruze();
    const [dataSearchType, setDataSearchType] = React.useState();
    const [dataListType, setDataListType] = useState([]);
    const [dataSearchListType, setDataSearchListType] = useState([]);
    const [isSearchSuccess, setIsSearchSuccess] = useState(false);
    const [isSearching, setIsSearching] = useState(false);
    // chức năng nhiệm vụ 
    useEffect(() => {
        getListRequestType({
            login: userInfo?.login,
            type_menu: 'cms',
            service_ids: [],
            limit: 20, // optional,
            page: 1, // optional
        });
    }, []);

    const getListRequestType = (data) => {
        getListRequestTypesApi(data)
            .then((response) => {
                const { result = {} } = response?.data;
                const { RESULT = '', DATA = [] } = result;
                if (RESULT === 'SUCCESS') {
                    const newArr = convertDataList(DATA);
                    setDataListType(newArr);
                }
            })
            .catch((err) => {
                console.error(err);
            });
    };

    const onChangeSearch = (params) => {
        const { fieldName, inputValue } = params;
        if (!_.isEmpty(String(params.inputValue))) {
            setIsSearching(true);
            if (fieldName === 'request_type_id') {
                const payload = {
                    limit: 20,
                    page: 1,
                    login: userInfo?.login,
                    type_menu: 'cms',
                    // service_ids: filterWork?.filter_condition?.service_id
                    //     ? [filterWork?.filter_condition?.service_id]
                    //     : [],
                    keyword: String(inputValue),
                };
                return setDataSearchType(payload);
            }
        }
        if (_.isEmpty(String(params.inputValue))) {
            setIsSearching(false);
            setDataSearchType(null);
            setDataSearchListType([]);
            setIsSearchSuccess(false);
        }
    };

    useEffect(() => {
        if (dataSearchType) {
            const timeOutId = setTimeout(() => {
                getListRequestTypesApi(dataSearchType)
                    .then((response) => {
                        const { result = {} } = response?.data;
                        const { RESULT = '', DATA = [] } = result;
                        if (RESULT === 'SUCCESS') {
                            const newArr = convertDataList(DATA);
                            setDataSearchListType(newArr);
                        }
                    })
                    .catch((err) => {
                        console.error(err);
                    })
                    .finally(() => {
                        setIsSearchSuccess(true);
                        setIsSearching(false);
                    });
            }, 700);
            return () => clearTimeout(timeOutId);
        }
    }, [dataSearchType]);

    const listOptionsType =
        !_.isEmpty(dataSearchListType) && isSearchSuccess ? dataSearchListType : dataListType;
    //
    return (
        <SelectFieldSearch
            {...other}
            dataOption={listOptionsType}
            onChangeSearch={_.debounce(onChangeSearch, 100)}
            isSearching={isSearching}
        />
    );
};

export default RequestTypeFlatSelect;
