import SelectFieldSearch from '@commons/SelectFieldSearch';
import { yupResolver } from '@hookform/resolvers/yup';
import { Box, Typography } from '@material-ui/core';
import React, { useEffect, useState, useRef, useMemo } from 'react';
import { useForm } from 'react-hook-form';
import useStyles from './styles';
import { RangeDateCustomize } from '@commons/RangeDateSelect';
import * as _ from 'lodash';
import InputSearchComponent from '@commons/InputSearchComponent';
import Button from '@newCommon/Button';
import { activeOptions } from './activeOptions';
import { typeKpiOptions } from './typeKpiOptions';
import CustomPopover from '@newCommon/CustomPopover';
import ButtonIcon from '@commons/Button/ButtonIcon';
import ButtonContainer from '@commons/Button/ButtonContainer';
import icons from '@assets/icon';
import SelectWithPagination from '@commons/Pagination/components/SelectWithPagination';
import { RangeDatePicker } from '@commons/ReangeDatePicker';

const FilterKPI = (props) => {
    const { handSearch, setFilterCondition, kpiUomDataList, kpiCategoryDataList, onChangeSearch, isSearching } = props;
    const classes = useStyles();

    // Popover states
    const filterButtonRef = useRef(null);
    const [anchorEl, setAnchorEl] = useState(null);
    const [groupWidth, setGroupWidth] = useState(undefined);
    const open = Boolean(anchorEl);
    const id = open ? 'filter-kpi-advanced' : undefined;

    const handleGroupWidthChange = (width) => {
        setGroupWidth(width);
    };

    // Popover handlers
    const handleClick = () => {
        const el = filterButtonRef.current;
        if (el) {
            if (open) {
                setAnchorEl(null);
            } else {
                setAnchorEl(el);
            }
        }
    };

    const handleClose = () => setAnchorEl(null);

    // init filter
    const initialFilters = () => ({
        contentSearch: '',
        kpi_category: '',
        kpi_unit: '',
        active: [],
        effectiveDate: [],
        // Advanced filters
        kpi_type: null,
        createUser: [],
        createDate: [],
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
            kpi_category_id: filters.kpi_category ? filters.kpi_category.id : undefined,
            kpi_unit_id: filters.kpi_unit ? filters.kpi_unit.id : undefined,
            active: filters.active ? filters.active.value : undefined,
            valid_from: filters.effectiveDate?.[0]?.format('YYYY-MM-DD'),
            valid_to: filters.effectiveDate?.[1]?.format('YYYY-MM-DD'),
            // Advanced filters
            kpi_type: filters.kpi_type ? filters.kpi_type.value : undefined,
            create_uid: Array.isArray(filters.createUser) && filters.createUser.length > 0
                ? filters.createUser.map(u => u.id)
                : undefined,
            from_date: filters.createDate?.[0]?.format('YYYY-MM-DD'),
            to_date: filters.createDate?.[1]?.format('YYYY-MM-DD'),
        };
        setFilterCondition(condition);
    }, [filters]);

    // Tính tổng số filter nâng cao đang active
    const activeFiltersTotal = useMemo(() => {
        let total = 0;
        if (filters.kpi_type?.value) total += 1;
        const hasEffectiveDate =
            Array.isArray(filters.effectiveDate) &&
            filters.effectiveDate.length === 2 &&
            filters.effectiveDate[0] &&
            filters.effectiveDate[1];
        if (hasEffectiveDate) total += 1;
        if (Array.isArray(filters.createUser) && filters.createUser.length > 0) total += 1;
        const hasCreateDate =
            Array.isArray(filters.createDate) &&
            filters.createDate.length === 2 &&
            filters.createDate[0] &&
            filters.createDate[1];
        if (hasCreateDate) total += 1;
        return total;
    }, [filters.kpi_type, filters.effectiveDate, filters.createUser, filters.createDate]);

    // Reset advanced filters only
    const handleResetAdvanced = () => {
        setFilters(prev => ({
            ...prev,
            kpi_type: null,
            effectiveDate: [],
            createUser: [],
            createDate: [],
        }));
    };

    const handleApplyAdvancedFilter = () => {
        handleClose();
        handSearch();
    };

    // Build params cho createUser API
    const buildCreateUserParams = useMemo(() => {
        return (page, limit, search) => {
            return {
                limit: 20,
                page: page,
                ...(search ? { name: search } : {}),
            };
        };
    }, []);

    // Transform data cho createUser
    const transformCreateUserData = useMemo(() => {
        return (response) => {
            const records = response?.data?.result?.DATA?.records || [];
            return records.map((val) => ({
                id: val.id,
                value: val.id,
                label: val.name && val.work_email ? `${val.name} (${val.work_email})` : val.name,
            }));
        };
    }, []);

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
        <>
            <Box className='filter-arrea'>
                <Box className='wrap-elm'>
                    <Box className='group-input'>
                        <Box>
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
                        </Box>

                        <Box>
                            <SelectFieldSearch
                                name='kpi_category'
                                control={control}
                                placeholder={'Tất cả'}
                                label={'Nhóm KPI'}
                                error=''
                                value={filters.kpi_category}
                                setValue={(val) => {
                                    updateFilter('kpi_category', val);
                                    const newCondition = {
                                        keyword: filters.contentSearch?.trim() || '',
                                        kpi_category_id: val ? val.id : undefined,
                                        kpi_unit_id: filters.kpi_unit ? filters.kpi_unit.id : undefined,
                                        active: filters.active ? filters.active.value : undefined,
                                        valid_from: filters.effectiveDate?.[0]?.format('YYYY-MM-DD'),
                                        valid_to: filters.effectiveDate?.[1]?.format('YYYY-MM-DD'),
                                    };
                                    handSearch(newCondition);
                                }}
                                dataOption={kpiCategoryDataList}
                                isSearching={isSearching}
                                labelMarginBottom={12}
                            />
                        </Box>

                        <Box>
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
                                        kpi_category_id: filters.kpi_category ? filters.kpi_category.id : undefined,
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
                        </Box>

                        <Box>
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
                                        kpi_category_id: filters.kpi_category ? filters.kpi_category.id : undefined,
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
                        </Box>
                    </Box>

                    <Box className='group-action' style={{ width: 150 }}>
                        <div ref={filterButtonRef}>
                            <ButtonIcon
                                iconSvg={icons.iconFilterHl}
                                onClick={handleClick}
                                titleTooltip='Bộ lọc nâng cao'
                                buttonStyles={{
                                    width: 40,
                                    height: 40,
                                    borderRadius: '50%',
                                    border: '1px solid #005FAF',
                                    flexShrink: 0,
                                }}
                                iconStyles={{ width: 20, height: 20 }}
                                total={activeFiltersTotal}
                            />
                        </div>

                        <ButtonContainer
                            onClick={() => handSearch()}
                            styleTitle={{ fontWeight: 500, fontSize: '14px', color: '#fff' }}
                            style={{
                                backgroundColor: '#669FCF',
                                borderRadius: '50px',
                                padding: '9.5px 0',
                                height: 'auto',
                                width: '100%',
                            }}
                            title='Tìm kiếm'
                        />
                    </Box>
                </Box>
            </Box>

            {/* Popover filter nâng cao */}
            <CustomPopover
                id={id}
                open={open}
                anchorEl={anchorEl}
                onClose={handleClose}
                anchorOrigin={{ vertical: 'bottom', horizontal: 'left' }}
                transformOrigin={{ vertical: 'top', horizontal: 'left' }}
                minWidth={groupWidth || 500}
                marginTop={6}
                paperPadding='28px 24px'
                onGroupWidthChange={handleGroupWidthChange}
            >
                <Box sx={{ width: '100%' }}>
                    <Box
                        display='flex'
                        alignItems='start'
                        style={{ gap: '16px', marginBottom: '16px' }}
                    >
                        <Box flex={1}>
                            <SelectFieldSearch
                                name='kpi_type'
                                error=''
                                control={control}
                                label='Loại KPI'
                                placeholder='Tất cả'
                                value={filters.kpi_type}
                                dataOption={typeKpiOptions}
                                labelMarginBottom={12}
                                handleChange={(val) => updateFilter('kpi_type', val)}
                            />
                        </Box>

                        <Box flex={1}>
                            <Typography style={{ fontSize: 14, color: '#151515', fontWeight: 500, marginBottom: 12 }}>
                                {'Hiệu lực'}
                            </Typography>
                            <RangeDateCustomize
                                value={filters.effectiveDate}
                                onChange={(val) => updateFilter('effectiveDate', val)}
                                placeHolder={'dd/mm/yyyy - dd/mm/yyyy'}
                            />
                        </Box>
                    </Box>

                    <Box
                        display='flex'
                        alignItems='start'
                        style={{ gap: '16px', marginBottom: '16px' }}
                    >
                        <Box flex={1}>
                            <SelectWithPagination
                                name="createUser"
                                error=''
                                control={control}
                                isMulti
                                label="Người tạo"
                                placeholder="Tất cả"
                                value={filters.createUser}
                                handleChange={(val) => updateFilter('createUser', val)}
                                labelMarginBottom={12}
                                apiConfig={{
                                    key: 'res.users',
                                    method: 'get_users',
                                    transformData: transformCreateUserData,
                                    buildParams: buildCreateUserParams,
                                    errorMessage: 'Đã có lỗi khi lấy danh sách người tạo'
                                }}
                            />
                        </Box>

                        <Box flex={1}>
                            <Typography
                                style={{
                                    fontSize: '14px',
                                    fontWeight: 500,
                                    color: '#151515',
                                    marginBottom: '12px',
                                    lineHeight: 1.5,
                                }}
                            >
                                Ngày tạo
                            </Typography>
                            <RangeDatePicker
                                value={filters.createDate}
                                onChange={(val) => updateFilter('createDate', val)}
                                placeHolder='dd/mm/yyyy ~ dd/mm/yyyy'
                            />
                        </Box>
                    </Box>

                    <Box
                        display='flex'
                        alignItems='start'
                        justifyContent='center'
                        style={{ marginTop: '28px', gap: '16px' }}
                    >
                        <Button
                            size='small'
                            variant='outline'
                            width={105}
                            onClick={handleResetAdvanced}
                            disabled={activeFiltersTotal === 0}
                        >
                            <p style={{ fontSize: '14px', fontWeight: 500 }}>Làm mới</p>
                        </Button>
                        <Button
                            size='small'
                            width={105}
                            backgroundColor='#669FCF'
                            onClick={handleApplyAdvancedFilter}
                        >
                            <p style={{ fontSize: '14px', fontWeight: 500 }}>Áp dụng</p>
                        </Button>
                    </Box>
                </Box>
            </CustomPopover>
        </>
    );
};

export default FilterKPI;