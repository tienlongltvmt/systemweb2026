import InputSearchComponent from '@commons/InputSearchComponent';
import SelectFieldSearch from '@commons/SelectFieldSearch';
import { getUserInfoAruze } from '@commons/storage';
import { yupResolver } from '@hookform/resolvers/yup';
import { Box, Grid, Typography } from '@material-ui/core';
import Button from '@newCommon/Button';
import React, { useEffect, useRef, useState } from 'react';
import { useForm } from 'react-hook-form';
import useStyles from './styles';
import { rates, importantOptions, jobOptions } from './options';

const FilterJobWaitingForRate = props => {
    const { handSearch, filterCondition, setFilterCondition } = props;
    const classes = useStyles();

    const userInfo = getUserInfoAruze();
    const {
        formState: { errors },
        handleSubmit,
        control,
    } = useForm({
        resolver: yupResolver({}),
    });

    const initialFilters = () => ({
        contentSearch: '',
        criticalLevel: '',
        workType: '',
        rate: {
            id: 1,
            value: 1,
            label: 'chua_danh_gia',
            key: false
        },
        // implement: '',
        // deadline: [],
    });

    const prevFiltersRef = useRef(filterCondition || {});
    const shouldAutoSearchRef = useRef(false);

    const [filters, setFilters] = useState(initialFilters);

    const updateFilter = (key, value) => {
        setFilters(prev => ({ ...prev, [key]: value }));

        const immediateKeys = new Set(['criticalLevel', 'workType', 'rate']);
        if (immediateKeys.has(key)) {
            shouldAutoSearchRef.current = true;
        }
    };

    const resetFilters = () => {
        setFilters(initialFilters);
    };

    useEffect(() => {
        const condition = {
            type: filters.workType ? filters.workType.key : undefined,
            default_impact: filters.criticalLevel ? filters.criticalLevel.key : undefined,
            keyword: filters.contentSearch,
            // user_id: filters.implement ? filters.implement.id : undefined,
            // deadline_date: filters.deadline && filters.deadline.length > 0 ? filters.deadline.map(val => val.format('YYYY-MM-DD')) : undefined,
            rated: filters.rate ? filters.rate.key : undefined,
        };
        setFilterCondition(condition);
    }, [filters]);

    useEffect(() => {
        const listener = (event) => {
            if (event.code === 'Enter' || event.code === 'NumpadEnter') {
                handSearch();
                event.preventDefault();
            }
        };
        document.addEventListener('keydown', listener);
        return () => {
            document.removeEventListener('keydown', listener);
        };
    }, [filterCondition]);

    useEffect(() => {
        const current = filterCondition || {};
        const prev = prevFiltersRef.current || {};

        const changed =
            prev.default_impact !== current.default_impact ||
            prev.type !== current.type ||
            prev.rated !== current.rated;

        prevFiltersRef.current = current;

        if (changed && shouldAutoSearchRef.current) {
            shouldAutoSearchRef.current = false;
            setTimeout(() => {
                handSearch();
            }, 0);
        }
    }, [filterCondition, handSearch]);

    return (
        <Box className={classes.containerFilter}>
            <Grid container spacing={2}>
                {/* Item Basic Filter */}
                <Grid item xs={12} sm={12} md={12} lg={10}>
                    <Grid container spacing={2}>
                        <Grid item xs={12} sm={6} md={6} lg={3}>
                            <InputSearchComponent
                                name='contentSearch'
                                error=''
                                control={control}
                                title={'Tên công việc'}
                                placeholder={'Nhập tên công việc'}
                                value={filters.contentSearch}
                                setValue={(val) => updateFilter('contentSearch', val)}
                                dataOption={[]}
                                handleSearch={handSearch}
                                labelMarginBottom={12}
                            />
                        </Grid>

                        <Grid item xs={12} sm={6} md={6} lg={3}>
                            <SelectFieldSearch
                                name='criticalLevel'
                                error=''
                                control={control}
                                label={'Phân loại thông tin'}
                                placeholder={'Tất cả'}
                                value={filters.criticalLevel}
                                setValue={(val) => updateFilter('criticalLevel', val)}
                                dataOption={importantOptions}
                                labelMarginBottom={12}
                            />
                        </Grid>

                        <Grid item xs={12} sm={6} md={6} lg={3}>
                            <SelectFieldSearch
                                name='workType'
                                error=''
                                control={control}
                                label={'Loại công việc'}
                                placeholder={'Tất cả'}
                                value={filters.workType}
                                setValue={(val) => updateFilter('workType', val)}
                                dataOption={jobOptions}
                                labelMarginBottom={12}
                            />
                        </Grid>

                        <Grid item xs={12} sm={6} md={6} lg={3}>
                            <SelectFieldSearch
                                name='rate'
                                error=''
                                control={control}
                                label={'Trạng thái đánh giá'}
                                placeholder={'Tất cả'}
                                value={filters.rate}
                                setValue={(val) => updateFilter('rate', val)}
                                dataOption={rates}
                                labelMarginBottom={12}
                            />
                        </Grid>
                    </Grid>
                </Grid>

                {/* Button Filter and Search */}
                <Grid item xs={12} sm={12} md={12} lg={2} className={classes.buttonContainer}>
                    <Typography>&nbsp;</Typography>
                    <Box className={classes.buttonGroup}>
                        <Button
                            size='small'
                            width={130}
                            height={40}
                            backgroundColor={'#669FCF'}
                            onClick={handSearch}
                        >
                            <p className={classes.textButton}>Tìm kiếm</p>
                        </Button>
                    </Box>
                </Grid>
            </Grid>
        </Box>
    );
};

export default FilterJobWaitingForRate;