// created by vandao on 20/04/20022
import React, { useState, useEffect } from 'react';
import useStyles from './styles';
import { Typography, Grid, Box } from '@material-ui/core';
import { TextFieldDefault } from '@helpers/';
import SelectFieldDefault from '@helpers/SelectFieldDefault';
import * as _ from 'lodash';
import { listFiled, getKeyByFiledNameContact } from '../contant';
import { useDispatch, useSelector } from 'react-redux';
import * as commonActions from '@actions/common';
import { getUserInfoAruze } from '@commons/storage';
import { convertDataList, convertDataListDescriptionContact } from '@constants/shared';
import GroupButton from '@helpers/GroupButton';
import UserRank from './UserRank';

const HeaderSearch = (props) => {
    // const not change
    const {
        control,
        errors,
        watch,
        dataFilter,
        setDataFilter,
        handlerApiCommon,
        setValue,
        typeView,
        setTypeView,
    } = props;
    const classes = useStyles();
    const { ButtonAccept } = GroupButton;

    //dispatch action
    const dispatch = useDispatch();
    //  useState
    const [isSearching, setIsSearching] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
    // useSelector data
    const dataCommon = useSelector((state) => state.common.dataCommon);
    const statusCommon = useSelector((state) => state.common.status);
    const dataSearch = useSelector((state) => state.common.dataSearch);
    const convertCommonData =
        !_.isEmpty(dataCommon) && dataCommon.length > 0
            ? convertDataListDescriptionContact(dataCommon)
            : [];
    const dataOption =
        !_.isEmpty(dataSearch) && dataSearch.length > 0
            ? convertDataListDescriptionContact(dataSearch)
            : convertCommonData;
    //
    const login = getUserInfoAruze()?.login;
    //
    const checkMethod = (key) => {
        switch (key) {
            case 'hr.employee.rank.group':
                return 'list_rank_group';
            case 'hr.department':
                return 'get_contact_department_list';
            default:
                return 'search';
        }
    };
    //  sử dụng để click vào filed select and call api nếu key có tồn tại
    const handleFocus = (name) => {
        setIsLoading(true);
        const { actionCommonRequest, actionResetDataCommon } = commonActions;
        const key = getKeyByFiledNameContact(name);
        let payload = {
            login,
            params: {
                args: [],
                limit: 20,
            },
        };
        if (key === 'res.partner') {
            payload = {
                login,
                params: {
                    args: [['is_company', '=', true]],
                    limit: 20,
                },
            };
        }
        if (key === 'hr.department') {
            payload = {
                login,
                params: {
                    filter_conditions: { keyword: '' },
                    page: 1,
                    limit: 20,
                },
            };
        }
        if (!key || key == '') {
            dispatch(actionResetDataCommon());
            setIsLoading(false);
            return;
        }
        dispatch(actionCommonRequest({ data: payload, key, method: checkMethod(key) }));
    };
    //  sử dụng search filed
    const handleSearch = (data) => {
        const { inputValue, fieldName } = data;
        if (!_.isEmpty(String(inputValue))) {
            setIsSearching(true);
            let keySearch = '';
            if (fieldName.split('.')?.length > 2) {
                keySearch = getKeyByFiledNameContact(fieldName.split('.')[2]);
            } else {
                keySearch = getKeyByFiledNameContact(fieldName);
            }
            setParamsSearch({
                key_word: String(inputValue).trim(),
                key: keySearch,
            });
        }
        if (_.isEmpty(String(inputValue))) {
            setIsSearching(false);
            setParamsSearch({
                key_word: '',
                key: '',
            });
            dispatch(commonActions.actionRestDataSearch());
        }
    };
    // loading list select option
    useEffect(() => {
        if (statusCommon.isLoading && dataCommon) {
            setTimeout(() => {
                setIsLoading(false);
            }, 1000);
        }
    }, [statusCommon, dataCommon]);
    const [paramsSearch, setParamsSearch] = useState({
        key_word: '',
        key: '',
    });
    // effect check search bởi keyword và filed name
    useEffect(() => {
        if (!_.isEmpty(paramsSearch.key_word) && !_.isEmpty(paramsSearch.key)) {
            const timeOutId = setTimeout(() => {
                const { actionCommonSearchRequest } = commonActions;
                const payloadSearch = {
                    login: login,
                    params: {
                        args: [['name', 'ilike', paramsSearch?.key_word]],
                        limit: 20,
                    },
                };
                if (paramsSearch.key === 'res.partner') {
                    payloadSearch.params.args = [
                        ['name', 'ilike', paramsSearch?.key_word],
                        ['is_company', '=', true],
                    ];
                }
                if (paramsSearch.key === 'hr.department') {
                    payloadSearch.params = {
                        filter_conditions: { keyword: paramsSearch?.key_word },
                        page: 1,
                        limit: 20,
                    };
                }
                return dispatch(
                    actionCommonSearchRequest({
                        data: payloadSearch,
                        key: paramsSearch.key,
                        method: checkMethod(paramsSearch.key),
                    })
                );
            }, 700);
            return () => clearTimeout(timeOutId);
        }
    }, [paramsSearch]);

    useEffect(() => {
        const isGetSearch = statusCommon;
        if (isGetSearch) {
            setIsSearching(false);
        }
    }, [statusCommon]);

    return (
        <Box mb={2}>
            <Grid container className={classes.container} style={{ marginBottom: 16 }}>
                {!_.isEmpty(listFiled) &&
                    listFiled.map((item, index) => {
                        return (
                            <Box width={210} key={index}>
                                <>
                                    {item.type === 'selection' && (
                                        <SelectFieldDefault
                                            control={control}
                                            placeholder={item.placeholder}
                                            require={item.required}
                                            label={item.label}
                                            id={item.label}
                                            error={_.get(errors, item.name, '')}
                                            name={item.name}
                                            handleFocus={() => handleFocus(item.name)}
                                            onChangeSearch={handleSearch}
                                            dataOption={isLoading || isSearching ? [] : dataOption}
                                            isLoading={isLoading}
                                            isSearching={isSearching}
                                            isDisable={false}
                                        />
                                    )}
                                    {item.type === 'text' || item?.type === 'number' ? (
                                        <TextFieldDefault
                                            control={control}
                                            placeholder={item.placeholder}
                                            require={item.required}
                                            title={item.label}
                                            id={item.label}
                                            type={item?.type}
                                            error={_.get(errors, item.name, '')}
                                            name={item.name}
                                            disabled={false}
                                            maxLength={item?.maxLength || false}
                                            isCountLength={item?.isCountLength || false}
                                            isTel={item?.isTel}
                                        />
                                    ) : null}
                                </>
                            </Box>
                        );
                    })}
                <Box style={{ paddingTop: 20 }}>
                    <ButtonAccept
                        title='Tìm kiếm'
                        styleCustom={styleCustom}
                        type='submit'
                        control={control}
                    />
                </Box>
            </Grid>
            <UserRank
                control={control}
                dataFilter={dataFilter}
                setDataFilter={setDataFilter}
                handlerApiCommon={handlerApiCommon}
                setValue={setValue}
                typeView={typeView}
                setTypeView={setTypeView}
            />
        </Box>
    );
};

export default HeaderSearch;

const styleCustom = {
    button: {
        background: '#007FFF',
        width: 85,
        height: 36,
        borderRadius: 10,
    },
    title: {
        color: '#343434',
        fontSize: 14,
        fontWeight: 500,
    },
};
