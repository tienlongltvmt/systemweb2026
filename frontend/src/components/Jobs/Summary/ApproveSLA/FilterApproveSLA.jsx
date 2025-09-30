import InputSearchComponent from '@commons/InputSearchComponent';
import SelectFieldSearch from '@commons/SelectFieldSearch';
import { getUserInfoAruze } from '@commons/storage';
import { yupResolver } from '@hookform/resolvers/yup';
import { Box, Grid, Typography } from '@material-ui/core';
import { commonApi } from '@services/apis/common';
import * as _ from 'lodash';
import React, { useEffect, useState } from 'react';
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
    const updateFilter = (key, value) => {
        setFilters(prev => ({ ...prev, [key]: value }));
    };
    const resetFilters = () => {
        setFilters(initialFilters);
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
                                label={t('loai_cong_viec')}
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
                                placeholder={t('chon_nguoi_de_xuat')}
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
                                placeholder={t('chon_trang_thai')}
                                value={filters.state}
                                setValue={(val) => updateFilter('state', val)}
                                dataOption={stateOptions}
                                labelMarginBottom={12}
                            />

                        </Grid>
                    </Grid>
                </Grid>

                <Grid item xs={12} sm={12} md={12} lg={2} className={classes.buttonFilter}>
                    <Button size='small'
                            variant='outline'
                            width={110}
                            height={40}
                            onClick={() => {
                                resetFilters();
                                handSearch(defaultCondition, true);
                            }}
                    >
                        <p className={classes.textButton}>Làm mới</p>
                    </Button>
                    <Button
                        size='small'
                        width={110}
                        height={40}
                        backgroundColor={'#669FCF'}
                        onClick={() => {
                            handSearch({
                                type: filters.workType ? filters.workType.key : undefined,
                                keyword: filters.contentSearch,
                                user_ids: filters.suggest ? [filters.suggest.id] : undefined,
                                state: filters.state ? filters.state?.key : undefined,
                            });
                        }}
                    >
                        <p className={classes.textButton}>Tìm kiếm</p>
                    </Button>
                </Grid>
            </Grid>
        </Box>
    );
};

export default FilterApproveSLA;