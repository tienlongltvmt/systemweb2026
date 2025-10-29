import SelectFieldSearch from '@commons/SelectFieldSearch';
import { yupResolver } from '@hookform/resolvers/yup';
import { Box, Grid, Typography } from '@material-ui/core';
import React, { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import useStyles from './styles';
import { RangeDateCustomize } from '@commons/RangeDateSelect';
import * as _ from 'lodash';
import InputSearchComponent from '@commons/InputSearchComponent';
import Button from '@newCommon/Button';
import { activeOptions } from './activeOptions';

const FilterKPI = (props) => {
    const { handSearch, setFilterCondition, kpiUomDataList, onChangeSearch, isSearching } = props;
    const classes = useStyles();

    // init filter
    const initialFilters = () => ({
        contentSearch: '',
        kpi_unit: '',
        active: [],
        effectiveDate: [],
    });

    // state filter
    const [filters, setFilters] = useState(initialFilters);
    const updateFilter = (key, value) => {
        setFilters(prev => ({ ...prev, [key]: value }));
    };
    const resetFilters = () => {
        setFilters(initialFilters);
    };

    const {
        formState: { errors },
        handleSubmit,
        control,
    } = useForm({
        resolver: yupResolver({}),
    });

    useEffect(() => {
        const condition = {
            keyword: filters.contentSearch?.trim() || '',
            kpi_unit_id: filters.kpi_unit ? filters.kpi_unit.id : undefined,
            active: filters.active ? filters.active.value : undefined,
            valid_from: filters.effectiveDate?.[0]?.format('YYYY-MM-DD'),
            valid_to: filters.effectiveDate?.[1]?.format('YYYY-MM-DD'),
        };
        setFilterCondition(condition);
    }, [filters]);

    useEffect(() => {
        const handleKeyPress = (event) => {
            if (event.key === 'Enter' && !event.shiftKey) {
                const target = event.target;
                const isTextarea = target.tagName === 'TEXTAREA';
                const isMultilineInput = target.getAttribute('aria-multiline') === 'true';
                
                if (!isTextarea && !isMultilineInput) {
                    event.preventDefault();
                    handSearch();
                }
            }
        };

        document.addEventListener('keydown', handleKeyPress);

        return () => {
            document.removeEventListener('keydown', handleKeyPress);
        };
    }, [handSearch]);

    return (
        <Box>
            <Grid container spacing={2}
                  style={{
                      paddingBottom: 16,
                      borderBottom:'1px solid #E3E3E3'
                  }}
            >
                {/* Item filter */}
                <Grid item xs={12} sm={12} md={12} lg={10}>
                    <Grid container spacing={2}>
                        <Grid item xs={12} sm={6} md={6} lg={3}>
                            <InputSearchComponent
                                name='contentSearch'
                                error=''
                                control={control}
                                title={'Từ khóa tìm kiếm'}
                                placeholder={'Từ khóa tìm kiếm'}
                                value={filters.contentSearch}
                                setValue={(val) => updateFilter('contentSearch', val)}
                                dataOption={[]}
                                handleSearch={handSearch}
                                labelMarginBottom={12}
                            />
                        </Grid>

                        <Grid item xs={12} sm={6} md={6} lg={3}>
                            <SelectFieldSearch
                                name='kpi_unit'
                                control={control}
                                placeholder={'Tất cả'}
                                label={'Đơn vị tính'}
                                error=''
                                value={filters.kpi_unit}
                                setValue={(val) => {
                                    updateFilter('kpi_unit', val);
                                    const newCondition = {
                                        keyword: filters.contentSearch?.trim() || '',
                                        kpi_unit_id: val ? val.id : undefined,
                                        active: filters.active ? filters.active.value : undefined,
                                        valid_from: filters.effectiveDate?.[0]?.format('YYYY-MM-DD'),
                                        valid_to: filters.effectiveDate?.[1]?.format('YYYY-MM-DD'),
                                    };
                                    handSearch(newCondition);
                                }}
                                dataOption={kpiUomDataList}
                                onChangeSearch={_.debounce(onChangeSearch, 700)}
                                isSearching={isSearching}
                                labelMarginBottom={12}
                            />
                        </Grid>

                        <Grid item xs={12} sm={6} md={6} lg={3}>
                            <SelectFieldSearch
                                name='active'
                                error=''
                                control={control}
                                label={'Trạng thái'}
                                placeholder={'Tất cả'}
                                value={filters.active}
                                setValue={(val) => {
                                    updateFilter('active', val);
                                    const newCondition = {
                                        keyword: filters.contentSearch?.trim() || '',
                                        kpi_unit_id: filters.kpi_unit ? filters.kpi_unit.id : undefined,
                                        active: val ? val.value : undefined,
                                        valid_from: filters.effectiveDate?.[0]?.format('YYYY-MM-DD'),
                                        valid_to: filters.effectiveDate?.[1]?.format('YYYY-MM-DD'),
                                    };
                                    handSearch(newCondition);
                                }}
                                dataOption={activeOptions}
                                labelMarginBottom={12}
                            />
                        </Grid>

                        <Grid item xs={12} sm={6} md={6} lg={3}>
                            <Box>
                                <Typography style={{ fontSize: 14, color: '#151515', fontWeight: 500, marginBottom:12 }}>{'Hiệu lực'}</Typography>
                                <RangeDateCustomize
                                    value={filters.effectiveDate}
                                    onChange={(val) => updateFilter('effectiveDate', val)}
                                    placeHolder={'dd/mm/yyyy - dd/mm/yyyy'}
                                />
                            </Box>
                        </Grid>
                    </Grid>
                </Grid>

                {/* Button Search */}
                <Grid item xs={12} sm={12} md={12} lg={2} className={classes.buttonContainer}>
                    <Button size='small'
                            variant='outline'
                            width={110}
                            height={40}
                            onClick={() => {
                                resetFilters();
                                handSearch({
                                    keyword: '',
                                });
                            }}
                    >
                        <p className={classes.textSearchButton}>Làm mới</p>
                    </Button>
                    <Box>
                        <Button
                            size='small'
                            width={110}
                            height={40}
                            backgroundColor={'#669FCF'}
                            onClick={() => handSearch()}
                        >
                            <p className={classes.textSearchButton}>Tìm kiếm</p>
                        </Button>
                    </Box>
                </Grid>
            </Grid>
        </Box>
    );
};

export default FilterKPI;