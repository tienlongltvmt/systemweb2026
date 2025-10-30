import SelectFieldSearch from '@commons/SelectFieldSearch';
import { yupResolver } from '@hookform/resolvers/yup';
import { Box, Grid, Typography } from '@material-ui/core';
import React, { useEffect, useState, useRef, useCallback } from 'react';
import { useForm } from 'react-hook-form';
import useStyles from './styles';
import { commonApi } from '@services/apis/common';
import { getUserInfoAruze } from '@commons/storage';
import * as _ from 'lodash';
import InputSearchComponent from '@commons/InputSearchComponent';
import AutoSelect from '@commons/AutoSelect';
import { formatDataValueToId } from '@constants/shared';
import { useTranslation } from 'react-i18next';
import Button from '@newCommon/Button';
import { stateOptions } from '@constants/options';
import CheckListField from '@newCommon/CheckListField';

const FilterJobCommon = props => {
    const { t } = useTranslation();

    const { handSearch, defaultCondition } = props;
    const classes = useStyles();
    const userInfo = getUserInfoAruze();
    const {
        formState: { errors },
        handleSubmit,
        control,
    } = useForm({
        resolver: yupResolver({}),
    });

    const stateConfig = {
        excludedIds: [6, 8, 9, 12, 13, 14]
    };

    // init filter
    const initialFilters = () => ({
        contentSearch: '',
        implement: '',
        state: stateOptions?.filter(val => !stateConfig.excludedIds.includes(val.id)),
    });

    // state filter
    const [filters, setFilters] = useState(initialFilters);
    const filtersRef = useRef(filters);
    useEffect(() => { filtersRef.current = filters; }, [filters]);

    const updateFilter = (key, value) => {
        setFilters(prev => ({ ...prev, [key]: value }));
    };
    const resetFilters = () => {
        setFilters(initialFilters);
    };

    const buildSearchPayload = (f) => {
        const stateArr = f?.state && f.state.length ? f.state.map(val => val.key) : undefined;
        return {
            keyword: f?.contentSearch,
            user_id: f?.implement ? f.implement.id : undefined,
            status: stateArr,
        };
    };

    const performSearch = useCallback((f = filtersRef.current) => {
        const payload = buildSearchPayload(f || {});
        handSearch(payload);
    }, [handSearch]);

    const [usersData, setUsersData] = useState([]);

    // Lấy thông tin dự án, user
    const onChangeSearch = ({ fieldName, inputValue }) => {
        if (fieldName === 'implement') {
            const payloadUsers = {
                data: {
                    login: userInfo.login,
                    params: {
                        name: inputValue,
                        limit: 100,
                        page: 1
                    },
                },
                key: 'res.users',
                method: 'get_users',
            };
            commonApi(payloadUsers).then(res => {
                const lstUsers = res.data.result.DATA.records.map(val => {
                    const temp = {
                        id: val.id,
                        value: val.id,
                        label: val?.name && val?.work_email ? `${val.name} (${val.work_email})` : val.name
                    };
                    return temp;
                });
                setUsersData(lstUsers);
            });
        }
    };
    useEffect(() => {
        // User
        const payloadUsers = {
            data: {
                login: userInfo.login,
                params: {
                    limit: 100,
                    page: 1
                },
            },
            key: 'res.users',
            method: 'get_users',
        };
        commonApi(payloadUsers).then(res => {
            const lstUsers = res.data.result.DATA.records.map(val => {
                const temp = {
                    id: val.id,
                    value: val.id,
                    label: val?.name && val?.work_email ? `${val.name} (${val.work_email})` : val.name
                };
                return temp;
            });
            setUsersData(lstUsers);
        });
    }, []);

    // flexible attribute values
    const handleSetState = (value, item) => {
        const valueIds = formatDataValueToId(value.filter((i) => i.id !== 0));
        const dataIds = formatDataValueToId(stateOptions);
        const isEqual = _.isEqual(valueIds,dataIds);

        if(item?.id === 0 && !isEqual){
            return updateFilter('state', stateOptions);
        }

        if(item?.id === 0 && isEqual){
            return updateFilter('state', []);
        }

        updateFilter('state', value);
    };

    useEffect(() => {
        const listener = (event) => {
            if (event.code === 'Enter' || event.code === 'NumpadEnter') {
                performSearch();
                event.preventDefault();
            }
        };
        document.addEventListener('keydown', listener);
        return () => {
            document.removeEventListener('keydown', listener);
        };
    }, [performSearch]);

    return (
        <Box className={classes.containerFilter}>
            <Grid container spacing={2}>
                <Grid item xs={12} sm={12} md={6} lg={3}>
                    <InputSearchComponent
                        name='contentSearch'
                        error=''
                        control={control}
                        title={'Tên công việc'}
                        placeholder={'Nhập tên công việc'}
                        value={filters.contentSearch}
                        setValue={(val) => updateFilter('contentSearch', val)}
                        dataOption={[]}
                        labelMarginBottom={12}
                    />
                </Grid>

                <Grid item xs={12} sm={12} md={6} lg={3}>
                    <SelectFieldSearch
                        name='implement'
                        error=''
                        control={control}
                        label={t('nguoi_thuc_hien')}
                        placeholder={t('tat_ca')}
                        value={filters.implement}
                        setValue={(val) => {
                            const next = { ...filtersRef.current, implement: val };
                            setFilters(next);
                            filtersRef.current = next;
                            performSearch(next);
                        }}
                        dataOption={usersData}
                        onChangeSearch={_.debounce(onChangeSearch, 100)}
                        labelMarginBottom={12}
                    />
                </Grid>

                <Grid item xs={12} sm={12} md={6} lg={3}>
                    <CheckListField
                        options={stateOptions}
                        value={filters.state}
                        onApply={(value, item) => {
                            const valueIds = formatDataValueToId(value.filter((i) => i.id !== 0));
                            const dataIds = formatDataValueToId(stateOptions);
                            const isEqual = _.isEqual(valueIds, dataIds);

                            let nextState;
                            if (item?.id === 0 && !isEqual) nextState = stateOptions;
                            else if (item?.id === 0 && isEqual) nextState = [];
                            else nextState = value;

                            const next = { ...filtersRef.current, state: nextState };
                            setFilters(next);
                            filtersRef.current = next;
                            performSearch(next);
                        }}
                        hasSelectAll={true}
                        isLoading={false}
                        label={t('trang_thai')}
                        labelProps={{ marginBottom: 12 }}
                    />
                </Grid>

                <Grid item xs={12} sm={12} md={6} lg={3} className={classes.buttonFilter}>
                    <Box>
                        <Button
                            size='small'
                            width={130}
                            height={40}
                            backgroundColor={'#669FCF'}
                            onClick={() => performSearch()}
                        >
                            <p className={classes.textButton}>Tìm kiếm</p>
                        </Button>
                    </Box>
                </Grid>
            </Grid>
        </Box>
    );
};

export default FilterJobCommon;