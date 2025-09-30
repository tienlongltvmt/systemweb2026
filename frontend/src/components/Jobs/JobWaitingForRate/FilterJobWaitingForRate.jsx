import icons from '@assets/icon';
import ButtonIcon from '@commons/Button/ButtonIcon';
import InputSearchComponent from '@commons/InputSearchComponent';
import { RangeDateCustomize } from '@commons/RangeDateSelect';
import SelectFieldSearch from '@commons/SelectFieldSearch';
import { getUserInfoAruze } from '@commons/storage';
import { yupResolver } from '@hookform/resolvers/yup';
import { Box, Checkbox, Grid, Typography } from '@material-ui/core';
import Button from '@newCommon/Button';
import Popover from '@newCommon/Popover';
import { commonApi } from '@services/apis/common';
import * as _ from 'lodash';
import React, { useRef, useEffect, useState, useCallback  } from 'react';
import { useForm } from 'react-hook-form';
import useStyles from './styles';
import { rates, importantOptions, jobOptions } from './options';
import debounce from 'lodash/debounce';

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

    const containerRef = useRef(null);
    const [anchorEl, setAnchorEl] = React.useState(null);
    const [popoverWidth, setPopoverWidth] = useState(null);
    const [isFilterPopupOpen, setIsFilterPopupOpen] = useState(false);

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
        implement: '',
        deadline: [],
    });

    const [filters, setFilters] = useState(initialFilters);

    const updateFilter = (key, value) => {
        setFilters(prev => ({ ...prev, [key]: value }));
    };

    const resetFilters = () => {
        setFilters(initialFilters);
    };
    const [usersData, setUsersData] = useState([]);

    useEffect(() => {
        const condition = {
            type: filters.workType ? filters.workType.key : undefined,
            default_impact: filters.criticalLevel ? filters.criticalLevel.key : undefined,
            keyword: filters.contentSearch,
            user_id: filters.implement ? filters.implement.id : undefined,
            deadline_date: filters.deadline && filters.deadline.length > 0 ? filters.deadline.map(val => val.format('YYYY-MM-DD')) : undefined,
            rated: filters.rate ? filters.rate.key : undefined,
        };
        setFilterCondition(condition);
    }, [filters]);


    // Lấy thông tin dự án, user
    useEffect(() => {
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

    const computePopoverWidth = useCallback(() => {
        if (!anchorEl || !containerRef.current) return null;

        const anchorRect = anchorEl.getBoundingClientRect();
        const containerRect = containerRef.current.getBoundingClientRect();

        // width từ left của container tới right của anchor (trừ offset)
        let width = Math.floor(anchorRect.right - containerRect.left);

        // clamp: không lớn hơn viewport còn lại, không nhỏ hơn min
        const maxAllowed = Math.floor(window.innerWidth - containerRect.left);
        const MIN_ALLOWED = 300;
        width = Math.max(MIN_ALLOWED, Math.min(width, maxAllowed));

        return width;
    }, [anchorEl]);

    useEffect(() => {
        if (!isFilterPopupOpen) {
            return;
        }

        const w = computePopoverWidth();
        if (w) setPopoverWidth(w);

        // cập nhật khi resize (debounced)
        const handleResize = debounce(() => {
            const newWidth = computePopoverWidth();
            if (newWidth) setPopoverWidth(newWidth);
        }, 120);

        window.addEventListener('resize', handleResize);
        return () => {
            window.removeEventListener('resize', handleResize);
            handleResize.cancel && handleResize.cancel();
        };
    }, [isFilterPopupOpen, anchorEl, computePopoverWidth]);

    /**
     * Handles opening the filter popup
     * @param {React.MouseEvent} event - The click event that triggered the popup
     */
    const handleFilterClick = (event) => {
        setAnchorEl(event.currentTarget);
        setIsFilterPopupOpen(true);
    };

    /**
     * Handles closing the filter popup
     */
    const handleFilterClose = () => {
        setAnchorEl(null);
        setIsFilterPopupOpen(false);
    };

    const activeFilterKeys = [
        'implement',
    ];

    const arrayFilterKeys = [
        'deadline',
    ];

    const getActiveFilterCount = () => {
        let count = 0;

        // check các field mảng
        arrayFilterKeys.forEach(key => {
            if (filters[key]?.length > 0) count++;
        });

        // check các field primitive
        activeFilterKeys.forEach(key => {
            if (filters[key]) count++;
        });

        return count;
    };

    return (
        <Box className={classes.containerFilter}>
            <Grid container ref={containerRef} spacing={2}>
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
                        <div className={classes.boxFilterSearchNumber}>{getActiveFilterCount()}</div>
                        <ButtonIcon
                            iconSvg={icons.filterList}
                            titleTooltip={'Bộ lọc nâng cao'}
                            onClick={handleFilterClick}
                        />
                        <Button
                            size='small'
                            width={110}
                            height={40}
                            backgroundColor={'#669FCF'}
                            onClick={handSearch}
                        >
                            <p className={classes.textButton}>Tìm kiếm</p>
                        </Button>
                    </Box>
                </Grid>
            </Grid>

            {/* Popup Filter */}
            <Popover
                open={isFilterPopupOpen}
                anchorEl={anchorEl}
                onClose={handleFilterClose}
                anchorOrigin={{
                    vertical: 'bottom',
                    horizontal: 'right',
                }}
                transformOrigin={{
                    vertical: 'top',
                    horizontal: 'right',
                }}
                minWidth={popoverWidth ? popoverWidth : 500}
                marginTop={8}
                paperPadding="24px"
                appendStyle={popoverWidth ? { width: `${popoverWidth}px` } : undefined}
            >
                <Grid container spacing={2} style={{ marginBottom: 12 }}>
                    <Grid item xs={12} sm={12} md={6} lg={4}>
                        <SelectFieldSearch
                            name='implement'
                            error=''
                            control={control}
                            label={'Người thực hiện'}
                            placeholder={'Tất cả'}
                            value={filters.implement}
                            setValue={(val) => updateFilter('implement', val)}
                            dataOption={usersData}
                            onChangeSearch={_.debounce(onChangeSearch, 100)}
                            labelMarginBottom={12}
                        />
                    </Grid>

                    <Grid item xs={12} sm={12} md={6} lg={4}>
                        <Box>
                            <Typography style={{ fontSize: 14, color: '#151515', fontWeight: 500, marginBottom: 12}}>{'Deadline'}</Typography>
                            <RangeDateCustomize
                                value={filters.deadline}
                                onChange={(val) => updateFilter('deadline', val)}
                                placeHolder={'dd/mm/yyyy - dd/mm/yyyy'}
                            />
                        </Box>
                    </Grid>

                    <Grid item xs={12} sm={12} md={6} lg={4}></Grid>
                </Grid>

                <div className={classes.boxButtonFilter}>
                    <Button size='small'
                            variant='outline'
                            width={105}
                            onClick={resetFilters}
                            disabled={getActiveFilterCount() === 0}
                    >
                        <p className={classes.textButton}>Làm mới</p>
                    </Button>
                    <Button
                        size='small'
                        width={105}
                        backgroundColor={'#669FCF'}
                        onClick={handleFilterClose}
                        disabled={getActiveFilterCount() === 0}
                    >
                        <p className={classes.textButton}>Áp dụng</p>
                    </Button>
                </div>
            </Popover>
        </Box>
    );
};

export default FilterJobWaitingForRate;