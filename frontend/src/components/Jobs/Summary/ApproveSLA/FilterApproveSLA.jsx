import InputSearchComponent from '@commons/InputSearchComponent';
import SelectFieldSearch from '@commons/SelectFieldSearch';
import { getUserInfoAruze } from '@commons/storage';
import { yupResolver } from '@hookform/resolvers/yup';
import { Box, Grid, Typography } from '@material-ui/core';
import { commonApi } from '@services/apis/common';
import * as _ from 'lodash';
import React, { useEffect, useState, useRef, useCallback } from 'react';
import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import useStyles from './styles';
import Button from '@newCommon/Button';
import { stateOptions, jobOptions } from './options';

const FilterApproveSLA = props => {
    const { handSearch, defaultCondition } = props;
    const { t} = useTranslation();
    const classes = useStyles();
    const userInfo = getUserInfoAruze();
    const {
        formState: { errors },
        handleSubmit,
        control,
    } = useForm({
        resolver: yupResolver({}),
    });

    // init filter
    const initialFilters = () => ({
        contentSearch: '',
        workType: '',
        suggest: '',
        state: stateOptions[1],
    });

    // state filter
    const [filters, setFilters] = useState(initialFilters);
    const filtersRef = useRef(filters);
    useEffect(() => { filtersRef.current = filters; }, [filters]);

    const performSearch = useCallback((f = filtersRef.current) => {
        const payload = buildSearchPayload(f || {});
        handSearch(payload);
    }, [handSearch]);

    const updateFilter = useCallback((key, value) => {
        const next = { ...filtersRef.current, [key]: value };
        setFilters(next);
        filtersRef.current = next;

        // keys that should trigger an immediate search when changed
        const immediateKeys = new Set(['workType', 'suggest', 'state']);
        if (immediateKeys.has(key)) {
            performSearch(next);
        }
    }, [performSearch]);

    const resetFilters = () => {
        setFilters(initialFilters);
    };

    const buildSearchPayload = (f) => {
        return {
            type: f.workType ? f.workType.key : undefined,
            keyword: f.contentSearch,
            user_ids: f.suggest ? [f.suggest.id] : undefined,
            state: f.state ? f.state?.key : 'all',
        };
    };

    const [users, setUsers] = useState([]);

    // Lấy thông tin dự án, user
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
            setUsers(lstUsers);
        });
    }, []);

    const onChangeSearch = ({ fieldName, inputValue }) => {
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
            setUsers(lstUsers);
        });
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
                <Grid item xs={12} sm={12} md={12} lg={10}>
                    <Grid container spacing={2}>
                        <Grid item xs={12} sm={12} md={6} lg={3}>
                            <InputSearchComponent
                                name='contentSearch'
                                error=''
                                control={control}
                                title={'Mã/Tên công việc'}
                                placeholder={'Nhập mã/tên công việc'}
                                value={filters.contentSearch}
                                setValue={(val) => updateFilter('contentSearch', val)}
                                handleSearch={handSearch}
                                labelMarginBottom={12}
                            />
                        </Grid>

                        <Grid item xs={12} sm={12} md={6} lg={3}>
                            <SelectFieldSearch
                                name='workType'
                                error=''
                                control={control}
                                label={'Hình thức'}
                                placeholder={'Tất cả'}
                                value={filters.workType}
                                setValue={(val) => updateFilter('workType', val)}
                                dataOption={jobOptions}
                                labelMarginBottom={12}
                            />
                        </Grid>

                        <Grid item xs={12} sm={12} md={6} lg={3}>
                            <SelectFieldSearch
                                name='suggest'
                                error=''
                                control={control}
                                label={t('nguoi_de_xuat')}
                                placeholder={t('tat_ca')}
                                value={filters.suggest}
                                setValue={(val) => updateFilter('suggest', val)}
                                dataOption={users}
                                onChangeSearch={_.debounce(onChangeSearch, 100)}
                                labelMarginBottom={12}
                            />
                        </Grid>

                        <Grid item xs={12} sm={12} md={6} lg={3}>
                            <SelectFieldSearch
                                name='state'
                                error=''
                                control={control}
                                label={t('trang_thai')}
                                placeholder={t('tat_ca')}
                                value={filters.state}
                                setValue={(val) => updateFilter('state', val)}
                                dataOption={stateOptions}
                                labelMarginBottom={12}
                            />

                        </Grid>
                    </Grid>
                </Grid>

                <Grid item xs={12} sm={12} md={12} lg={2} className={classes.buttonFilter}>
                    <Button
                        size='small'
                        width={130}
                        height={40}
                        backgroundColor={'#669FCF'}
                        onClick={() => performSearch()}
                    >
                        <p className={classes.textButton}>Tìm kiếm</p>
                    </Button>
                </Grid>
            </Grid>
        </Box>
    );
};

export default FilterApproveSLA;