import React, { useEffect, useState, useRef, useMemo } from 'react';
import { useForm, Controller } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import { Box, Typography } from '@material-ui/core';
import { getUserInfoAruze } from '@commons/storage';
import { useDispatch, useSelector } from 'react-redux';
import _ from 'lodash';

import InputSearchComponent from '@commons/InputSearchComponent';
import SelectFieldSearch from '@commons/SelectFieldSearch';
import ButtonContainer from '@commons/Button/ButtonContainer';
import ButtonIcon from '@commons/Button/ButtonIcon';
import { RangeDatePicker } from '@commons/ReangeDatePicker';
import CustomPopover from '@newCommon/CustomPopover';
import { commonApi } from '@services/apis/common';
import icons from '@assets/icon';
import Button from '@newCommon/Button';
import { useTranslation } from 'react-i18next';
import SelectSearch from '@components/PlanManagement/PlanList/SelectSearch';
import SelectWithPagination from '@commons/Pagination/components/SelectWithPagination';
import {
    convertDataListDescriptionYear,
    convertPlanningPeriod
} from '@constants/shared';
import { getUnitListAction } from '@services/actions/employeeAssignConfig';

// Trạng thái cho employee assign config: Đang soạn thảo, Đã xác nhận
const statusEmployeeAssign = [
    { id: 1, value: 0, label: 'Đang soạn thảo', key: 'draft', code: 'draft' },
    { id: 2, value: 1, label: 'Hiệu lực', key: 'active', code: 'active' },
    { id: 3, value: 2, label: 'Hết hiệu lực', key: 'inactive', code: 'inactive' },
];

export default function FilterPlan(props) {
    const {
        formState: { errors },
        handleSubmit,
        control,
        watch,
        setValue,
    } = useForm({
        resolver: yupResolver({}),
        defaultValues: {
            createDate: [],
            createUser: [],
            term: null,
            plan: null,
        },
    });

    const { handleSearch, searchParams, setSearchParams, setCanSearchWhenSelectOption } = props;
    const { t } = useTranslation();
    const userInfo = getUserInfoAruze();
    const dispatch = useDispatch();
    const unitData = useSelector((state) => state?.employeeAssignConfig?.unitData);
    const [listDataUnit, setListDataUnit] = useState([]);
    
    // Lấy giá trị term đã chọn để truyền vào yearly_period_id
    const selectedTerm = watch('term');
    
    // Memoize buildParams cho plan để tránh re-render không cần thiết
    const buildPlanParams = useMemo(() => {
        const yearlyPeriodId = selectedTerm?.value || selectedTerm?.id || selectedTerm;
        return (page, limit, search) => {
            if (!yearlyPeriodId) {
                return null;
            }
            return {
                yearly_period_id: yearlyPeriodId,
            };
        };
    }, [selectedTerm?.value, selectedTerm?.id]);
    
    // Advanced filter states
    const [createUsersData, setCreateUsersData] = useState([]);
    const [isSearching, setIsSearching] = useState(false);
    const [createUsersPage, setCreateUsersPage] = useState(1);
    const [createUsersHasMore, setCreateUsersHasMore] = useState(true);
    const [createUsersLoadingMore, setCreateUsersLoadingMore] = useState(false);
    const [createUserQuery, setCreateUserQuery] = useState('');
    const [totalRecordCreateUser, setTotalRecordCreateUser] = useState(0);
    
    // Popover states
    const filterButtonRef = useRef(null);
    const [anchorEl, setAnchorEl] = useState(null);
    const [groupWidth, setGroupWidth] = useState(undefined);
    const open = Boolean(anchorEl);
    const id = open ? 'filter-employee-assign-advanced' : undefined;
    
    // Callback để nhận groupWidth từ CustomPopover
    const handleGroupWidthChange = (width) => {
        setGroupWidth(width);
    };

    useEffect(() => {
        getDepartments();
        loadInitialUsers();
    }, []);

    useEffect(() => {
        if (Array.isArray(unitData)) {
            let finalList = [];

            // Nếu unitData < 20 → Lấy thêm từ listDataUnit để đủ tối đa 20 record
            if (unitData.length < 20) {
                const merged = [...unitData, ...listDataUnit];

                // Loại trùng theo id
                const unique = merged.filter(
                    (item, index, self) =>
                        index === self.findIndex((t) => t.id === item.id)
                );

                // Giới hạn tối đa 20 record
                finalList = unique.slice(0, 20);
            } else {
                // Nếu unitData >= 20 → chỉ lấy unitData
                finalList = [...unitData];
            }

            setListDataUnit(finalList);
        }
    }, [unitData]);

    // Load initial user list
    const loadInitialUsers = () => {
        const payloadUsers = {
            data: {
                login: userInfo.login,
                params: { limit: 100, page: 1 },
            },
            key: 'res.users',
            method: 'get_users',
        };
        commonApi(payloadUsers).then((res) => {
            const records = res?.data?.result?.DATA?.records || [];
            const lst = records.map((val) => ({
                id: val.id,
                value: val.id,
                label: val.name && val.work_email ? `${val.name} (${val.work_email})` : val.name,
            }));
            setCreateUsersData(lst);
            setTotalRecordCreateUser(res?.data?.result?.DATA?.total_records || 0);
            setCreateUsersPage(1);
            setCreateUsersHasMore(records.length >= 100);
        });
    };

    const getDepartments = (inputValue) => {
        const params = {
            login: userInfo.login,
            params: {
                filter_conditions: {
                    keyword: inputValue || '',
                },
                page: 1,
                limit: 20,
            },
        };
        dispatch(getUnitListAction(params));
    };
    
    // Handler search
    const onChangeTextSearch = (val) => {
        setSearchParams((prev) => ({
            ...prev,
            searchText: val,
        }));
    };

    // Handler cho đơn vị
    const onChangeUnit = (val) => {
        setCanSearchWhenSelectOption(true);
        setSearchParams((prev) => ({
            ...prev,
            unit: val,
        }));
    };

    // Handler cho trạng thái
    const onChangeStatus = (val) => {
        setCanSearchWhenSelectOption(true);
        setSearchParams((prev) => ({
            ...prev,
            status: val,
        }));
    };

    // Handler cho kỳ năm
    const onChangeTerm = (val) => {
        setCanSearchWhenSelectOption(true);
        setSearchParams((prev) => ({
            ...prev,
            term: val,
            plan: null, // Reset plan khi đổi term
        }));
        // Reset plan trong form
        setValue('plan', null);
    };

    // Handler cho kỳ kế hoạch khai báo
    const onChangePlan = (val) => {
        setCanSearchWhenSelectOption(true);
        setSearchParams((prev) => ({
            ...prev,
            plan: val,
        }));
    };

    // Hàm xử lý tìm kiếm
    const handleSearchClick = () => {
        // Gọi hàm handleSearch từ parent component
        handleSearch(searchParams);
    };

    const onChangeSearchUnit = ({inputValue})=>{
        getDepartments(inputValue);
    };

    // Handler tìm kiếm người tạo
    const onChangeSearchHandler = async ({ fieldName, inputValue }) => {
        if (!inputValue || inputValue.trim() === '') {
            if (fieldName === 'createUser') {
                setCreateUserQuery('');
                setCreateUsersPage(1);
                setCreateUsersHasMore(true);
                loadInitialUsers();
            }
            return;
        }
        setIsSearching(true);
        try {
            const payload = {
                data: {
                    login: userInfo.login,
                    params: {
                        name: inputValue,
                        limit: 20,
                        page: 1,
                    },
                },
                key: 'res.users',
                method: 'get_users',
            };
            const res = await commonApi(payload);
            const records = res?.data?.result?.DATA?.records || [];
            const lst = records.map((val) => ({
                id: val.id,
                value: val.id,
                label: val.name && val.work_email ? `${val.name} (${val.work_email})` : val.name,
            }));
            if (fieldName === 'createUser') {
                setCreateUsersData(lst);
                setTotalRecordCreateUser(res?.data?.result?.DATA?.total_records || 0);
                setCreateUserQuery(inputValue.trim());
                setCreateUsersPage(1);
                setCreateUsersHasMore(records.length >= 50);
            }
        } catch (err) {
            console.error('Search user error:', err);
        }
        setIsSearching(false);
    };

    // Load more users khi scroll
    const handleLoadMoreUsers = async (fieldName) => {
        if (fieldName === 'createUser') {
            if (createUsersLoadingMore || !createUsersHasMore) return;
            setCreateUsersLoadingMore(true);
            try {
                const nextPage = createUsersPage + 1;
                const hasQuery = createUserQuery && createUserQuery.trim() !== '';
                const limit = hasQuery ? 50 : 100;
                const payload = {
                    data: {
                        login: userInfo.login,
                        params: {
                            ...(hasQuery ? { name: createUserQuery } : {}),
                            limit,
                            page: nextPage,
                        },
                    },
                    key: 'res.users',
                    method: 'get_users',
                };
                const res = await commonApi(payload);
                const records = res?.data?.result?.DATA?.records || [];
                setTotalRecordCreateUser(res?.data?.result?.DATA?.total_records || 0);
                const more = records.map((val) => ({
                    id: val.id,
                    value: val.id,
                    label: val.name && val.work_email ? `${val.name} (${val.work_email})` : val.name,
                }));
                setCreateUsersData((prev) => {
                    const map = new Map(prev.map((u) => [u.id, u]));
                    more.forEach((u) => map.set(u.id, u));
                    return Array.from(map.values());
                });
                setCreateUsersPage(nextPage);
                setCreateUsersHasMore(records.length >= limit);
            } catch (e) {
                console.error('Load more createUser error:', e);
            }
            setCreateUsersLoadingMore(false);
        }
    };

    // Handler scroll với throttle
    const onScrollLoadMore = _.throttle((fieldName, distance) => {
        if (distance <= 12) {
            handleLoadMoreUsers(fieldName);
        }
    }, 400);

    const debouncedOnChangeSearch = useMemo(() => _.debounce(onChangeSearchHandler, 500), [userInfo.login]);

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

    const handleReset = () => {
        // Reset tất cả search params
        setSearchParams({
            searchText: '',
            term: null,
            plan: null,
            unit: null,
            status: null,
            createDate: [],
            createUser: [],
        });
        
        // Reset form trong group-input
        control._formValues = {
            contentSearch: '',
            term: null,
            plan: null,
            unit: null,
            status: null,
            createDate: [],
            createUser: [],
        };
        setValue('term', null);
        setValue('plan', null);
    };

    const handleApplyAdvancedFilter = () => {
        handleClose();
        handleSearch(searchParams);
    };

    // Tính tổng số filter đang active
    const activeFiltersTotal = useMemo(() => {
        let total = 0;
        // Đếm đơn vị
        if (searchParams.unit && (searchParams.unit.id || searchParams.unit.value)) {
            total += 1;
        }
        // Đếm người tạo
        if (Array.isArray(searchParams.createUser) && searchParams.createUser.length > 0) {
            total += 1;
        }
        // Đếm ngày tạo
        const hasCreateDate = Array.isArray(searchParams.createDate) 
            && searchParams.createDate.length === 2 
            && searchParams.createDate[0] 
            && searchParams.createDate[1];
        if (hasCreateDate) {
            total += 1;
        }
        return total;
    }, [searchParams.unit, searchParams.createDate, searchParams.createUser]);

    return (
        <>
            <Box showFooter={true} className='filter-plan-ctrl'>
                <Box className='group-input'>
                    <InputSearchComponent
                        name='contentSearch'
                        error=''
                        control={control}
                        title='Từ khoá tìm kiếm'
                        placeholder='Từ khoá tìm kiếm'
                        value={searchParams.searchText}
                        handleOnChange={onChangeTextSearch}
                        labelMarginBottom={12}
                    />

                    <SelectWithPagination
                        name="term"
                        error={errors?.term}
                        control={control}
                        label='Kỳ năm'
                        placeholder='Tất cả'
                        labelMarginBottom={12}
                        handleChange={onChangeTerm}
                        apiConfig={{
                            key: 'kpi.masterdata.yearly.period',
                            method: 'get_list',
                            transformData: (response) => {
                                const records = response?.data?.result?.DATA.records || [];
                                return convertDataListDescriptionYear(records);
                            },
                            buildParams: (page, limit, search) => ({
                                limit: limit,
                                page: page,
                                filter_conditions: {
                                    keyword: search ? search : ''
                                }
                            }),
                            errorMessage: 'Đã có lỗi khi lấy danh sách kỳ năm'
                        }}
                    />
                    
                    <SelectWithPagination
                        key={selectedTerm?.value || selectedTerm?.id || 'no-term-selected'}
                        name="plan"
                        error={errors?.plan || ''}
                        control={control}
                        label='Kỳ kế hoạch'
                        placeholder='Tất cả'
                        labelMarginBottom={12}
                        handleChange={onChangePlan}
                        disabled={!selectedTerm}
                        apiConfig={{
                            key: 'kpi.masterdata.monthly.period',
                            method: 'get_list',
                            transformData: (response) => {
                                const records = response?.data?.result?.DATA.records || [];
                                return convertPlanningPeriod(records);
                            },
                            buildParams: buildPlanParams,
                            errorMessage: 'Đã có lỗi khi lấy kỳ kế hoạch'
                        }}
                    />

                    <SelectFieldSearch
                        name='status'
                        error=''
                        control={control}
                        label='Trạng thái'
                        placeholder='Tất cả'
                        value={searchParams.status}
                        dataOption={statusEmployeeAssign}
                        labelMarginBottom={12}
                        handleChange={onChangeStatus}
                    />
                </Box>

                <Box style={{ display: 'flex', gap: '8px', alignItems: 'end' }}>
                    <div ref={filterButtonRef}>
                        <ButtonIcon
                            iconSvg={icons.iconFilterHl}
                            onClick={handleClick}
                            titleTooltip="Bộ lọc nâng cao"
                            buttonStyles={{ width: 40, height: 40, borderRadius: '50%', border: '1px solid #005FAF' }}
                            iconStyles={{ width: 20, height: 20 }}
                            total={activeFiltersTotal}
                        />
                    </div>
                    
                    <ButtonContainer
                        onClick={handleSearchClick}
                        styleTitle={{ fontWeight: 500, fontSize: '14px', color: '#fff' }}
                        style={{
                            backgroundColor: '#669FCF',
                            borderRadius: '50px',
                            padding: '9.5px 0',
                            height: 'auto',
                            width: '109px',
                            flexShrink: 0,
                        }}
                        title='Tìm kiếm'
                    />
                </Box>
            </Box>

            {/* CustomPopover filter nâng cao */}
            <CustomPopover
                id={id}
                open={open}
                anchorEl={anchorEl}
                onClose={handleClose}
                anchorOrigin={{ vertical: 'bottom', horizontal: 'left' }}
                transformOrigin={{ vertical: 'top', horizontal: 'left' }}
                minWidth={groupWidth || 500}
                marginTop={6}
                paperPadding="28px 24px"
                onGroupWidthChange={handleGroupWidthChange}
            >
                <Box sx={{ width: '100%' }}>
                    <Box display="flex" alignItems="start" style={{ gap: '16px' }}>
                        <Box flex={1}>
                            <SelectFieldSearch
                                name='unit'
                                error=''
                                control={control}
                                label='Đơn vị'
                                placeholder='Tất cả'
                                value={searchParams.unit}
                                dataOption={listDataUnit}
                                labelMarginBottom={12}
                                handleChange={(val) => {
                                    setCanSearchWhenSelectOption(true);
                                    setSearchParams(prev => ({
                                        ...prev,
                                        unit: val,
                                    }));
                                }}
                                onChangeSearch={_.debounce(onChangeSearchUnit, 500)}
                            />
                        </Box>

                        <Box flex={1}>
                            <Controller
                                name="createUser"
                                control={control}
                                render={({ field }) => (
                                    <SelectSearch
                                        {...field}
                                        control={control}
                                        isMulti
                                        label="Người tạo"
                                        placeholder="Tất cả"
                                        value={searchParams.createUser}
                                        dataOption={createUsersData}
                                        handleChange={(val) => {
                                            setCanSearchWhenSelectOption(true);
                                            setSearchParams(prev => ({
                                                ...prev,
                                                createUser: val,
                                            }));
                                        }}
                                        onChangeSearch={debouncedOnChangeSearch}
                                        isSearching={isSearching}
                                        onScroll={onScrollLoadMore}
                                        isLoadMore={createUsersLoadingMore}
                                        labelMarginBottom={12}
                                        totalRecord={totalRecordCreateUser}
                                    />
                                )}
                            />
                        </Box>
                    </Box>

                    <Box flex={1} style={{ marginTop: '16px' }}>
                        <Typography style={{ 
                            fontSize: '14px', 
                            fontWeight: 500, 
                            color: '#151515',
                            marginBottom: '12px',
                            lineHeight: 1.5,
                        }}>
                            Ngày tạo
                        </Typography>
                        <RangeDatePicker
                            value={searchParams.createDate}
                            onChange={(v) => {
                                setCanSearchWhenSelectOption(true);
                                setSearchParams(prev => ({
                                    ...prev,
                                    createDate: v,
                                }));
                            }}
                            placeHolder="dd/mm/yyyy ~ dd/mm/yyyy"
                        />
                    </Box>

                    <Box 
                        display="flex" 
                        alignItems="start" 
                        justifyContent="center" 
                        style={{ marginTop: '28px', gap: '16px' }}
                    >
                        <Button 
                            size="small" 
                            variant="outline" 
                            width={105} 
                            onClick={handleReset}
                            disabled={activeFiltersTotal === 0}
                        >
                            <p style={{ fontSize: '14px', fontWeight: 500 }}>Làm mới</p>
                        </Button>
                        <Button 
                            size="small" 
                            width={105} 
                            backgroundColor="#669FCF" 
                            onClick={handleApplyAdvancedFilter}
                            disabled={activeFiltersTotal === 0}
                        >
                            <p style={{ fontSize: '14px', fontWeight: 500 }}>Áp dụng</p>
                        </Button>
                    </Box>
                </Box>
            </CustomPopover>
        </>
    );
}

