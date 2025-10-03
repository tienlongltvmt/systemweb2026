import React, { useState, useEffect } from 'react';
import SelectFieldSearch from '@commons/SelectFieldSearch';
import * as _ from 'lodash';
import { getUserInfoAruze } from '@commons/storage';
import { convertDataList } from '@constants/shared';
import { getConfigInfoApi } from '@services/apis/config';

const RequestServiceFlatSelect = (props) => {
    const { ...other } = props;
    const userInfo = getUserInfoAruze();
    //service
    const [dataListService, setDataListService] = useState([]);
    const [dataSearchListService, setDataSearchListService] = useState([]);
    const [dataSearchService, setDataSearchService] = useState(null);
    const [isSearchSuccess, setIsSearchSuccess] = useState(false);
    const [isSearching, setIsSearching] = useState(false);
    // chức năng nhiệm vụ 
    useEffect(() => {
        getListService({
            config_type: 'service',
            limit: 100,
            page: 1,
        });
    }, []);

    const getListService = (data) => {
        getConfigInfoApi(data)
            .then((response) => {
                const { result = {} } = response?.data;
                const { RESULT = '', info_request = {} } = result;
                const { list_service = [] } = info_request;
                if (RESULT === 'SUCCESS') {
                    const newArr = convertDataList(list_service);
                    setDataListService(newArr);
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
            if (fieldName === 'service_id') {
                const payload = {
                    key_word: inputValue,
                    limit: 20,
                    page: 1,
                    login: userInfo?.login,
                    model: 'generic.service',
                    modelName: 'service',
                    type_menu: 'cms',
                };
                return setDataSearchService(payload);
            }
        }
        if (_.isEmpty(String(params.inputValue))) {
            setIsSearching(false);
            setIsSearchSuccess(false);
            setDataSearchService(null);
            setDataSearchListService([]);

        }
    };

    useEffect(() => {
        if (dataSearchService) {
            const timeOutId = setTimeout(() => {
                searchApi(dataSearchService)
                    .then((response) => {
                        const { result = {} } = response?.data;
                        const { RESULT = '', list_result = [] } = result;
                        if (RESULT === 'SUCCESS') {
                            const newArr = convertDataList(list_result);
                            setDataSearchListService(newArr);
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
    }, [dataSearchService]);

    const listOptionsService =
    !_.isEmpty(dataSearchListService) && isSearchSuccess
        ? dataSearchListService
        : dataListService;
    //
    return (
        <SelectFieldSearch
            {...other}
            dataOption={listOptionsService}
            onChangeSearch={_.debounce(onChangeSearch, 100)}
            isSearching={isSearching}
        />
    );
};

export default RequestServiceFlatSelect;
