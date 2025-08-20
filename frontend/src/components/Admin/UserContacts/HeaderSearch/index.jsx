// created by vandao on 20/04/20022
import React, { useMemo, useState, useEffect } from 'react';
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
import ButtonIcon from '@commons/Button/ButtonIcon';
import UserDepartment from './UserDepartment';
import icons from '@assets/icon';

const HeaderSearch = (props) => {
    // const not change
    const {
        control,
        errors,
        watch,
        reset,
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
    const userInfo = getUserInfoAruze();
    const [department, setDepartment] = useState(null);
    useEffect(() => {
        if(userInfo){
            const defaultDepartment = {
                id: userInfo.department_id,
                label: userInfo.department_code && userInfo.department_name
                    ? `[${userInfo.department_code}]-${userInfo.department_name}`
                    : userInfo.department_name,
                value: userInfo.department_id,
            };
            setDepartment(defaultDepartment);
        }
    }, []);
    const fieldsList = useMemo(() => listFiled(department), [department]);

    console.log('department', department);
    //
    const checkMethod = (key) => {
        switch (key) {
            case 'hr.job':
                return 'get_contact_job_list';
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
        if (key === 'hr.job') {
            payload = {
                login,
                params: {
                    page: 1,
                    limit: 20,
                    count: true,
                    department_id:userInfo?.department_id,
                    keyword: '',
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
                        filter_conditions: {
                            keyword: paramsSearch?.key_word,
                            department_id: userInfo?.department_id,
                        },
                        page: 1,
                        limit: 20,
                    };
                }
                if (paramsSearch.key === 'hr.job') {
                    payloadSearch.params = {
                        keyword: paramsSearch?.key_word,
                        department_id: userInfo?.department_id,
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

    const [showFilter, setShowFilter] = useState(false);
    const toggleFilter = () => setShowFilter((p) => !p);

    const handleReset = (department) => {
        if (department) {
            reset({
                keyword: '',
                department_id: department,
                job_id: '',
            });
        } else {
            reset({
                keyword: '',
                department_id: '',
                job_id: '',
            });
        }
    };

    return (
        <Box position="relative" mb={2}>
            <Box
                display="flex"
                justifyContent="space-between"
                alignItems="center"
                pb={1}
            >
                <UserDepartment
                    control={control}
                    dataFilter={dataFilter}
                    setDataFilter={setDataFilter}
                    handlerApiCommon={handlerApiCommon}
                    setValue={setValue}
                    setChangeDepartment={(val) => setDepartment(val)}
                    reset={reset}
                />

                <Box display="flex">
                    <ButtonIcon
                        buttonStyles={{ marginRight: 8 }}
                        iconSvg={showFilter ? icons.closeIcon3 : icons.iconFilter}
                        titleTooltip={showFilter ? 'Đóng bộ lọc' : 'Bộ lọc'}
                        onClick={toggleFilter}
                    />
                </Box>
            </Box>

            {showFilter && (
                <Box style={styleCustom.overlayWrap}>
                    <Grid container spacing={2} className={classes.container} style={styleCustom.searchBox} display="flex" alignItems="center" gap={2}>
                        {!_.isEmpty(fieldsList) &&
                            fieldsList
                                .filter((item) => (item.visible ? item.visible() : true))
                                .map((item, index) => (
                                <Box flex={1} key={item.name}>
                                    {(item.type === 'text' || item?.type === 'number') && (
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
                                    )}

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
                                </Box>
                            ))}

                        <Grid item xs="auto" style={{ paddingTop: 20, display: 'flex', gap: 8 }}>
                            <ButtonAccept
                                title="Làm mới"
                                styleCustom={styleCustom.buttonSecondary}
                                type="button"
                                control={control}
                                onClick={() => handleReset(department)}
                            />
                            <ButtonAccept
                                title="Tìm kiếm"
                                styleCustom={styleCustom.buttonPrimary}
                                type="submit"
                                control={control}
                            />
                        </Grid>
                    </Grid>
                </Box>
            )}
        </Box>
    );
};

export default HeaderSearch;

// === Styles ===
const styleCustom = {
    overlayWrap: {
        position: 'absolute',
        top: 48,
        left: 0,
        right: 0,
        zIndex: 5,
        pointerEvents: 'auto',
        width: '100%',
    },
    searchBox: {
        position: 'relative',
        background: '#FFFFFF',
        borderRadius: 12,
        boxShadow: '0 12px 24px rgba(0,0,0,0.12)',
        padding: '16px 24px',
        marginBottom: 16,
        alignItems: 'center',
        width: '100%',
    },
    buttonPrimary: {
        button: {
            background: '#005FAF',
            width: 144,
            height: 44,
            borderRadius: 50,
            border: 'none',
            cursor: 'pointer',
        },
        title: {
            color: '#FFFFFF',
            fontSize: 16,
            fontWeight: 500,
        },
    },
    buttonSecondary: {
        button: {
            background: '#FFFFFF',
            width: 144,
            height: 44,
            borderRadius: 50,
            border: '1px solid #005FAF',
            cursor: 'pointer',
        },
        title: {
            color: '#005FAF',
            fontSize: 16,
            fontWeight: 500,
        },
    },
};
