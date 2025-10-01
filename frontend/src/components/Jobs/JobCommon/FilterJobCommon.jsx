import SelectFieldSearch from '@commons/SelectFieldSearch';
import { yupResolver } from '@hookform/resolvers/yup';
import { Box, Grid, Typography } from '@material-ui/core';
import React, { useEffect, useState } from 'react';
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
    const updateFilter = (key, value) => {
        setFilters(prev => ({ ...prev, [key]: value }));
    };
    const resetFilters = () => {
        setFilters(initialFilters);
    };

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
                        placeholder={t('chon_nguoi_thuc_hien')}
                        value={filters.implement}
                        setValue={(val) => updateFilter('implement', val)}
                        dataOption={usersData}
                        onChangeSearch={_.debounce(onChangeSearch, 100)}
                        labelMarginBottom={12}
                    />
                </Grid>

                <Grid item xs={12} sm={12} md={6} lg={3}>
                    <div style={{ display: 'flex', flexDirection: 'column', width: '100%' }}>
                        <Typography style={{ fontSize: 14, color: '#151515', fontWeight: 500, marginBottom: 12 }}>{t('trang_thai')}</Typography>
                        <AutoSelect
                            dataOption={ stateOptions }
                            listSelected={filters.state}
                            setListSelected={(value, item) => handleSetState(value, item)}
                            placeholder={t('chon_trang_thai')}
                            handleChangeSearch={() => {}} />
                    </div>
                </Grid>

                <Grid item xs={12} sm={12} md={6} lg={3} className={classes.buttonFilter}>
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
                    <Box>
                        <Button
                            size='small'
                            width={110}
                            height={40}
                            backgroundColor={'#669FCF'}
                            onClick={() => {
                                handSearch({
                                    keyword: filters.contentSearch,
                                    user_id: filters.implement ? filters.implement.id : undefined,
                                    status: filters.state?.map(val => val.key),
                                });
                            }}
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