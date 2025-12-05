import React, { useEffect, useState, useRef, useMemo } from 'react';
import { Box, Typography } from '@material-ui/core';
import SelectWithPagination from '@commons/Pagination/components/SelectWithPagination';
import { useForm, Controller } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import InputSearchComponent from '@commons/InputSearchComponent';
import SelectFieldSearch from '@commons/SelectFieldSearch';
import ButtonContainer from '@commons/Button/ButtonContainer';
import ButtonIcon from '@commons/Button/ButtonIcon';
import { useDispatch, useSelector } from 'react-redux';
import { getUserInfoAruze } from '@commons/storage';
import _ from 'lodash';
import { RangeDatePicker } from '@commons/ReangeDatePicker';
import CustomPopover from '@newCommon/CustomPopover';
import { commonApi } from '@services/apis/common';
import icons from '@assets/icon';
import Button from '@newCommon/Button';
import SelectSearch from '@components/GoalManagement/TargetList/SelectSearch';
import {
    convertDataList,
    convertDataListDescription,
    convertDataListDescriptionYear,
    convertPlanningPeriod,
    convertReportPeriod,
} from '@constants/shared';

// Convert riêng cho kỳ báo cáo - không hiển thị số thứ tự
const convertReportPeriodWithoutNumber = (data) => {
    return data.map((item) => ({
        id: item.id,
        value: item.id,
        label: item.description || item.name || '',
        data: item,
    }));
};

// Trạng thái cho bảng đánh giá chỉ tiêu
const performanceStatuses = [
    { id: 1, value: 'draft', label: 'Đang soạn thảo', code: 'draft' },
    { id: 2, value: 'waiting_review', label: 'Chờ đánh giá', code: 'waiting_review' },
    { id: 3, value: 'waiting_approve', label: 'Chờ phê duyệt', code: 'waiting_approve' },
    { id: 4, value: 'approved', label: 'Phê duyệt', code: 'approved' },
    { id: 5, value: 'rejected', label: 'Từ chối', code: 'rejected' },
];

export default function FilterPerformanceList(props) {
    const { handleSearch, searchParams, setSearchParams, setCanSearchWhenSelectOption } = props;
    const userInfo = getUserInfoAruze();
    
    const {
        formState: { errors },
        handleSubmit,
        watch,
        control,
    } = useForm({
        resolver: yupResolver({}),
        defaultValues: {
            createDate: [],
            createUser: [],
        },
    });

    const dispatch = useDispatch();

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
    const id = open ? 'filter-performance-advanced' : undefined;

    const handleGroupWidthChange = (width) => {
        setGroupWidth(width);
    };

    useEffect(() => {
        loadInitialUsers();
        loadDefaultYearPeriod();
    }, []);

    // Load năm hiện tại làm default
    const loadDefaultYearPeriod = async () => {
        try {
            const payload = {
                data: {
                    login: userInfo.login,
                    params: {
                        limit: 10,
                        page: 1,
                        filter_conditions: {
                            keyword: '',
                        },
                    },
                },
                key: 'kpi.masterdata.yearly.period',
                method: 'get_list',
            };
            const response = await commonApi(payload);
            const records = response?.data?.result?.DATA?.records || [];
            
            // Lấy năm hiện tại
            const currentYear = new Date().getFullYear();
            const currentYearRecord = records.find(record => record.year === currentYear);
            
            if (currentYearRecord) {
                const defaultYearPeriod = {
                    id: currentYearRecord.id,
                    value: currentYearRecord.id,
                    label: `Năm ${currentYearRecord.year}`,
                    data: currentYearRecord,
                };
                setCanSearchWhenSelectOption(true);
                setSearchParams(prev => ({
                    ...prev,
                    yearPeriod: defaultYearPeriod,
                }));
            }
        } catch (error) {
            console.error('Error loading default year period:', error);
        }
    };

    // Load initial user list
    const loadInitialUsers = () => {
        const payloadUsers = {
            data: {
                login: userInfo.login,
                params: { limit: 20, page: 1 },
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
            setCreateUsersHasMore(records.length >= 20);
        });
    };

    const onChangeYearPeriod = (val) => {
        setCanSearchWhenSelectOption(true);
        setSearchParams({
            ...searchParams,
            yearPeriod: val,
        });
    };

    const onChangePlanPeriod = (val) => {
        setCanSearchWhenSelectOption(true);
        setSearchParams({
            ...searchParams,
            planPeriod: val,
        });
    };

    const onChangeReportPeriod = (val) => {
        setCanSearchWhenSelectOption(true);
        setSearchParams({
            ...searchParams,
            reportPeriod: val,
        });
    };

    const onChangeStatus = (val) => {
        setCanSearchWhenSelectOption(true);
        setSearchParams({
            ...searchParams,
            status: val,
        });
    };

    const onChangeUnit = (val) => {
        setSearchParams({
            ...searchParams,
            unit: val,
        });
    };

    const onChangeTextSearch = (val) => {
        setSearchParams({
            ...searchParams,
            searchText: val,
        });
    };

    // Handler tìm kiếm người tạo
    const onChangeSearchHandler = async ({ fieldName, inputValue }) => {
        if (!inputValue || inputValue.trim() === '') {
            if (fieldName === 'createUser') {
                setCreateUserQuery('');
                setCreateUsersPage(1);
                setCreateUsersHasMore(true);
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
                setCreateUsersHasMore(records.length >= 20);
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
                const payload = {
                    data: {
                        login: userInfo.login,
                        params: {
                            ...(hasQuery ? { name: createUserQuery } : {}),
                            limit: 20,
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
                    label:
                        val.name && val.work_email ? `${val.name} (${val.work_email})` : val.name,
                }));
                setCreateUsersData((prev) => {
                    const map = new Map(prev.map((u) => [u.id, u]));
                    more.forEach((u) => map.set(u.id, u));
                    return Array.from(map.values());
                });
                setCreateUsersPage(nextPage);
                setCreateUsersHasMore(records.length >= 20);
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

    const debouncedOnChangeSearch = useMemo(
        () => _.debounce(onChangeSearchHandler, 500),
        [userInfo.login]
    );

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
        // Reset advanced filters only
        setSearchParams({
            ...searchParams,
            unit: null,
            createDate: [],
            createUser: [],
        });
    };

    const handleApplyAdvancedFilter = () => {
        handleClose();
        handleSearch();
    };

    // Tính tổng số filter đang active - CHỈ tính các filter trong popup "tìm kiếm nâng cao"
    const activeFiltersTotal = useMemo(() => {
        let total = 0;
        if (searchParams.unit?.id) total += 1;
        const hasCreateDate =
            Array.isArray(searchParams.createDate) &&
            searchParams.createDate.length === 2 &&
            searchParams.createDate[0] &&
            searchParams.createDate[1];
        if (hasCreateDate) total += 1;
        if (Array.isArray(searchParams.createUser) && searchParams.createUser.length > 0)
            total += 1;
        return total;
    }, [searchParams.unit, searchParams.createDate, searchParams.createUser]);

    const buildPlanParams = useMemo(() => {
        const yearlyPeriodId = searchParams.yearPeriod?.value || searchParams.yearPeriod?.id;
        return (page, limit, search) => {
            if (!yearlyPeriodId) {
                return null;
            }
            return {
                yearly_period_id: yearlyPeriodId,
            };
        };
    }, [searchParams.yearPeriod?.value, searchParams.yearPeriod?.id]);

    const buildReportParams = useMemo(() => {
        const monthlyPeriodId = searchParams.planPeriod?.value || searchParams.planPeriod?.id;
        return (page, limit, search) => {
            if (!monthlyPeriodId) {
                return null;
            }
            return {
                monthly_period_id: monthlyPeriodId,
            };
        };
    }, [searchParams.planPeriod?.value, searchParams.planPeriod?.id]);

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
                                title='Từ khoá tìm kiếm'
                                placeholder='Từ khoá tìm kiếm'
                                value={searchParams.searchText}
                                handleOnChange={onChangeTextSearch}
                                labelMarginBottom={12}
                            />
                        </Box>

                        <Box>
                            <SelectWithPagination
                                name='yearPeriod'
                                error={errors?.yearPeriod?.message || ''}
                                control={control}
                                label='Kỳ năm'
                                placeholder='Tất cả'
                                value={searchParams.yearPeriod}
                                handleChange={onChangeYearPeriod}
                                labelMarginBottom={12}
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
                                            keyword: search ? search : '',
                                        },
                                    }),
                                    errorMessage: 'Đã có lỗi khi lấy danh sách kỳ năm',
                                }}
                            />
                        </Box>

                        <Box>
                            <SelectWithPagination
                                key={searchParams.yearPeriod?.value || searchParams.yearPeriod?.id || 'no-year-selected'}
                                name='plan'
                                error={errors?.plan || ''}
                                control={control}
                                label='Kỳ kế hoạch'
                                placeholder='Tất cả'
                                labelMarginBottom={12}
                                handleChange={onChangePlanPeriod}
                                disabled={!searchParams.yearPeriod}
                                apiConfig={{
                                    key: 'kpi.masterdata.monthly.period',
                                    method: 'get_list',
                                    transformData: (response) => {
                                        const records = response?.data?.result?.DATA.records || [];
                                        return convertPlanningPeriod(records);
                                    },
                                    buildParams: buildPlanParams,
                                    errorMessage: 'Đã có lỗi khi lấy kỳ kế hoạch',
                                }}
                            />
                        </Box>

                        <Box>
                            <SelectWithPagination
                                key={searchParams.planPeriod?.value || searchParams.planPeriod?.id || 'no-plan-selected'}
                                name='reportPeriod'
                                error={errors?.reportPeriod?.message || ''}
                                control={control}
                                label='Kỳ báo cáo'
                                placeholder='Tất cả'
                                value={searchParams.reportPeriod}
                                handleChange={onChangeReportPeriod}
                                labelMarginBottom={12}
                                disabled={!searchParams.planPeriod}
                                apiConfig={{
                                    key: 'kpi.masterdata.report.period',
                                    method: 'get_list',
                                    transformData: (response) => {
                                        const records = response?.data?.result?.DATA?.records || [];
                                        return convertReportPeriodWithoutNumber(records);
                                    },
                                    buildParams: buildReportParams,
                                    errorMessage: 'Đã có lỗi khi lấy danh sách kỳ báo cáo',
                                }}
                            />
                        </Box>

                        <Box>
                            <SelectFieldSearch
                                name='status'
                                error=''
                                control={control}
                                label='Trạng thái'
                                placeholder='Tất cả'
                                value={searchParams.status}
                                dataOption={performanceStatuses}
                                labelMarginBottom={12}
                                handleChange={onChangeStatus}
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
                            onClick={handleSearch}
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
                            <SelectWithPagination
                                name='unit'
                                error={errors?.unit?.message || ''}
                                control={control}
                                label='Đơn vị'
                                placeholder='Tất cả'
                                value={searchParams.unit}
                                handleChange={onChangeUnit}
                                labelMarginBottom={12}
                                filter_conditions={{
                                    hierarchy: true,
                                }}
                                apiConfig={{
                                    key: 'hr.department',
                                    method: 'get_contact_department_list',
                                    transformData: (response) => {
                                        const { data = {} } = response;
                                        const dataDepartment = data?.result?.DATA?.records || [];
                                        // Chỉ hiển thị [code] - name, không hiển thị parent department
                                        return dataDepartment.map((item) => ({
                                            id: item.id,
                                            value: item.id,
                                            label: `[${item.code}] - ${item.name}`,
                                            data: item,
                                        }));
                                    },
                                    buildParams: (page, limit, search) => ({
                                        limit,
                                        page,
                                        filter_conditions: {
                                            keyword: search ? search : '',
                                            org_level: 3,
                                        },
                                    }),
                                    errorMessage: 'Đã có lỗi khi lấy danh sách đơn vị',
                                }}
                            />
                        </Box>

                        <Box flex={1}>
                            <Controller
                                name='createUser'
                                control={control}
                                render={({ field }) => (
                                    <SelectSearch
                                        {...field}
                                        control={control}
                                        isMulti
                                        label='Người tạo'
                                        placeholder='Tất cả'
                                        value={searchParams.createUser}
                                        dataOption={createUsersData}
                                        handleChange={(val) => {
                                            setSearchParams({
                                                ...searchParams,
                                                createUser: val,
                                            });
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

                    <Box
                        display='flex'
                        alignItems='start'
                        style={{ gap: '16px', marginBottom: '16px' }}
                    >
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
                                value={searchParams.createDate}
                                onChange={(v) => {
                                    setSearchParams({
                                        ...searchParams,
                                        createDate: v,
                                    });
                                }}
                                placeHolder='dd/mm/yyyy ~ dd/mm/yyyy'
                            />
                        </Box>
                        <Box flex={1}></Box>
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
                            onClick={handleReset}
                            disabled={activeFiltersTotal === 0}
                        >
                            <p style={{ fontSize: '14px', fontWeight: 500 }}>Làm mới</p>
                        </Button>
                        <Button
                            size='small'
                            width={105}
                            backgroundColor='#669FCF'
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
