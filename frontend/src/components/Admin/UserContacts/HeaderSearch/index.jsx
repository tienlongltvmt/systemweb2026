// created by vandao on 20/04/20022
import React, { useMemo, useState, useEffect } from 'react';
import useStyles from './styles';
import { Typography, Grid, Box } from '@material-ui/core';
import { ClickAwayListener } from '@material-ui/core';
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
import TreeViewFieldCustom from '@helpers/TreeViewFieldCustom';
import { commonApi } from '@apis/common';
import { toastFail } from '@commons/utils';
import TreeViewFieldCustomMulti from '@newCommon/TreeViewFieldCustomMulti';

const HeaderSearch = (props) => {
    // const not change
    const {
        control,
        errors,
        reset,
        dataFilter,
        setDataFilter,
        handlerApiCommon,
        setValue,
        watch,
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
    const [focusedFields, setFocusedFields] = useState(new Set());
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

    const [treeDepartmentData, setTreeDepartmentData] = useState([]);
    const fetchTreeDepartments = async () => {
        let payload = {
            data: {
                login,
                params: {
                    filter_conditions: { keyword: '' },
                    hierarchy: true,
                }
            },
            key: 'hr.department',
            method: 'get_contact_department_list',
        };

        setIsLoading(true);
        try {
            const res = await commonApi(payload);
            const { data = {} } = res;

            if (data?.result?.RESULT === 'SUCCESS') {
                const dataDepartment = data?.result?.DATA?.records || [];
                setTreeDepartmentData(dataDepartment);
            } else {
                toastFail(data?.result?.MESSAGE || 'Lấy thông tin phòng ban thất bại');
            }
        } catch (err) {
            const { data = {} } = err;
            const { error = {} } = data;
            toastFail(error?.result?.MESSAGE || 'Đã có lỗi xảy ra khi lấy thông tin phòng ban');
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        fetchTreeDepartments();
    }, [department]);


    useEffect(() => {
    const handleClickOutside = (event) => {
        const selectElements = document.querySelectorAll('.select__control, .select__menu');

        const isClickInsideSelect = Array.from(selectElements).some((el) =>
            el.contains(event.target)
        );

        if (!isClickInsideSelect) {
            setFocusedFields(new Set()); 
        }
    };

    document.addEventListener('mousedown', handleClickOutside);

    return () => {
        document.removeEventListener('mousedown', handleClickOutside);
    };
}, []);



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
        // Prevent API call if this field has already been focused
        if (focusedFields.has(name)) {
            return;
        }
        
        // Mark field as focused
        setFocusedFields(prev => new Set([...prev, name]));
        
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
        const selectedDepartments = watch('department_id');
        const selected = Array.isArray(selectedDepartments)
            ? selectedDepartments
            : selectedDepartments
            ? [selectedDepartments]
            : [];

        const selectedId = selected?.map(item => Number(item.id));

        if (key === 'hr.job') {
            payload = {
                login,
                params: {
                    page: 1,
                    limit: 20,
                    count: true,
                    department_ids: selectedId?.length > 0 ? selectedId : undefined,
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
        const trimmedValue = String(inputValue).trim();
        
        // Only search if input has at least 4 characters
        if (!_.isEmpty(trimmedValue) && trimmedValue.length >= 4) {
            setIsSearching(true);
            let keySearch = '';
            if (fieldName.split('.')?.length > 2) {
                keySearch = getKeyByFiledNameContact(fieldName.split('.')[2]);
            } else {
                keySearch = getKeyByFiledNameContact(fieldName);
            }
            setParamsSearch({
                key_word: trimmedValue,
                key: keySearch,
            });
        } else if (_.isEmpty(trimmedValue)) {
            // Reset search when input is empty
            setIsSearching(false);
            setParamsSearch({
                key_word: '',
                key: '',
            });
            dispatch(commonActions.actionRestDataSearch());
        }
        // If input has 1-3 characters, do nothing (don't search)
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
                        },
                        hierarchy: true,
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
    const [hasFilterData, setHasFilterData] = useState(false);
    const [resetKey, setResetKey] = useState(0);
    const toggleFilter = () => setShowFilter((p) => !p);

    useEffect(() => {
        const subscription = watch((values) => {
            const hasValue = Object.entries(values).some(([key, val]) => {
                if (val === null || val === undefined) return false;

                if (key === 'department_id') {
                    if (Array.isArray(val)) {
                        if (val.length === 0) return false;
                        if (val.length === 1 && department?.id) {
                            return String(val[0]?.id) !== String(department.id);
                        }
                        return true;
                    } else if (typeof val === 'object' && val !== null) {
                        const depId = val?.id;
                        return Boolean(depId) && String(depId) !== String(department?.id || '');
                    }
                    return Boolean(val);
                }

                if (typeof val === 'string') {
                    return val.trim().length > 0;
                }
                if (Array.isArray(val)) {
                    return val.length > 0;
                }
                if (typeof val === 'object') {
                    return Boolean(val?.id || val?.value);
                }
                return Boolean(val);
            });
            setHasFilterData(hasValue);
        });
        return () => subscription.unsubscribe();
    }, [watch, department]);


    const handleReset = (department) => {
        const commonResetValues = {
            keyword: '',
            department_id: [],
            job_ids: '',
        };

        // reset form
        reset(commonResetValues);
        
        // Force re-render tất cả các SelectFieldDefault component
        setResetKey(prev => prev + 1);
        
        setHasFilterData(false);

        // build payload
        const payload = {
            ...dataFilter,
            data: {
                ...dataFilter.data,
                params: {
                    ...dataFilter.data.params,
                    filter_conditions: {
                        ...dataFilter.data.params.filter_conditions,
                        ...commonResetValues,
                        department_id: department ? department.id : '',
                    },
                    page: 1,
                },
            },
        };

        setDataFilter(payload);
        handlerApiCommon(payload);
        setValue('department_id', []);
        
        setTimeout(() => {
            setHasFilterData(false);
        }, 100);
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
                        iconSvg={showFilter ? icons.closeIconBlack : icons.searchIcon2}
                        titleTooltip={showFilter ? 'Đóng bộ lọc' : 'Bộ lọc'}
                        onClick={toggleFilter}
                        boxIconStyles={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            width: 40,
                            height: 40,
                            borderRadius: '50%',
                            background: '#f6f6f6'
                        }}
                    />
                </Box>
            </Box>

            {showFilter && (
                <ClickAwayListener onClickAway={() => setShowFilter(false)}>
                    <Box 
                        className={classes.overlayWrap}
                        onClick={(e) => e.stopPropagation()}
                        // onMouseDown={(e) => e.stopPropagation()}
                    >
                        <Grid container spacing={2} className={classes.searchBox}>
                        {!_.isEmpty(fieldsList) &&
                            fieldsList
                                .filter((item) => (item.visible ? item.visible() : true))
                                .map((item, index) => (
                                <Grid item xs={12} lg={3} key={item.name}>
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
                                            handleOnBlur={(fieldName, value) => {
                                                const trimmed = value.trim();
                                                setValue(fieldName, trimmed);
                                            }}
                                        />
                                    )}

                                    {item.type === 'treeview' && (
                                        <TreeViewFieldCustomMulti
                                            name={item.name}
                                            label={item.label}
                                            require={item.required}
                                            data={treeDepartmentData}
                                            isLoading={isLoading}
                                            control={control}
                                            defaultValue={[]}
                                            isMulti 
                                        />
                                    )}

                                    {item.type === 'selection' && (
                                        <SelectFieldDefault
                                            key={`${item.name}-${resetKey}`}
                                            control={control}
                                            placeholder={item.placeholder}
                                            require={item.required}
                                            label={item.label}
                                            id={item.label}
                                            isMulti
                                            error={_.get(errors, item.name, '')}
                                            name={item.name}
                                            handleFocus={(e) => {
                                                e?.preventDefault?.();
                                                e?.stopPropagation?.();
                                                handleFocus(item.name);
                                            }}
                                            // onChangeSearch={handleSearch}
                                            dataOption={dataOption}
                                            // isLoading={isLoading}
                                            // isSearching={isSearching}
                                            isDisable={false}
                                            styles={{
                                                control: (base, state) => ({
                                                    ...base,
                                                    marginTop: 12,
                                                    borderRadius: 8,
                                                    boxShadow: 'none' 
                                                }),
                                            }}
                                        />
                                    )}
                                </Grid>
                            ))}

                        <Grid item xs={12} lg={3} className={classes.buttonGroup}>
                            <ButtonAccept
                                title="Làm mới"
                                styleCustom={!hasFilterData ? styleCustom.buttonDisabled : styleCustom.buttonSecondary}
                                type="button"
                                control={control}
                                onClick={() => handleReset(department)}
                                disabled={!hasFilterData}
                            />
                            <ButtonAccept
                                title="Tìm kiếm"
                                styleCustom={styleCustom.buttonPrimary}
                                type="submit"
                                control={control}
                                onClick={() => {
                                    setTimeout(() => toggleFilter(), 0);
                                }}
                            />
                        </Grid>
                        </Grid>
                    </Box>
                </ClickAwayListener>
            )}
        </Box>
    );
};

export default HeaderSearch;

// === Styles ===
const styleCustom = {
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
    buttonDisabled: {
        button: {
            background: '#FFFFFF',
            width: 144,
            height: 44,
            borderRadius: 50,
            border: '1px solid #CCCCCC',
            cursor: 'not-allowed',
        },
        title: {
            color: '#999999',
            fontSize: 16,
            fontWeight: 500,
        },
    },
};
