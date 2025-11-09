import React, { useEffect, useState, useRef, useMemo } from 'react';
import { Box, Typography } from '@material-ui/core';
import SelectWithPagination from '@commons/Pagination/components/SelectWithPagination';
import { useForm, Controller } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import { statusTarget } from '@constants/options';
import InputSearchComponent from '@commons/InputSearchComponent';
import SelectFieldSearch from '@commons/SelectFieldSearch';
import ButtonContainer from '@commons/Button/ButtonContainer';
import ButtonIcon from '@commons/Button/ButtonIcon';
import { useDispatch, useSelector } from 'react-redux';
import { getUserInfoAruze } from '@commons/storage';
import { getUnitListActionTarget } from '@services/actions/targetList';
import _ from 'lodash';
import { RangeDatePicker } from '@commons/ReangeDatePicker';
import CustomPopover from '@newCommon/CustomPopover';
import { commonApi } from '@services/apis/common';
import icons from '@assets/icon';
import Button from '@newCommon/Button';
import SelectSearch from './SelectSearch';
import { getServiceInfoApi } from '@services/apis/config';
import {
    convertDataList,
    convertDataListDescription,
    convertDataListDetail,
    convertDataListDescriptionYear
} from '@constants/shared';

export default function FilterTargetList(props) {
    const { handleSearch, searchParams, setSearchParams, setCanSearchWhenSelectOption } = props;
    const userInfo = getUserInfoAruze();
    
    const {
        formState: { errors },
        handleSubmit,
        control,
    } = useForm({
        resolver: yupResolver({}),
        defaultValues: {
            createDate: [],
            createUser: [],
        },
    });
    const dispatch = useDispatch();
    const unitData = useSelector((state) => state?.targetList?.unitData);
    const [page, setPage] = useState(1);
    const [listDataUnit, setListDataUnit] = useState([]);
    const [listDataService, setListDataService] = useState([]);
    const [listDataYearlyPeriod, setListDataYearlyPeriod] = useState([]);
    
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
    const id = open ? 'filter-target-advanced' : undefined;
    
    // Callback để nhận groupWidth từ CustomPopover
    const handleGroupWidthChange = (width) => {
        setGroupWidth(width);
    };
    
    useEffect(() => {
        loadInitialUsers();
    }, []);

    // groupWidth sẽ được cập nhật từ CustomPopover thông qua callback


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


    const onChangeUnit = (val) => {
        setCanSearchWhenSelectOption(true);
        setSearchParams({
            ...searchParams,
            unit: val,
        });
    };

    const onChangeStatus = (val) => {
        setCanSearchWhenSelectOption(true);
        setSearchParams({
            ...searchParams,
            status: val,
        });
    };


    const onChangeTerm = (val) => {
        setCanSearchWhenSelectOption(true);
        setSearchParams({
            ...searchParams,
            term: val,
        });
    };

    const onChangeService = (val) => {
        setCanSearchWhenSelectOption(true);
        setSearchParams({
            ...searchParams,
            service: val,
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
                        limit: 50,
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
            unit: null,
            service: null,
            yearlyPeriod: null,
            term: null,
            status: null,
            createDate: [],
            createUser: [],
        });
        
        // Reset form trong group-input
        control._formValues = {
            contentSearch: '',
            unit: null,
            service: null,
            yearlyPeriod: null,
            term: null,
            status: null,
            createDate: [],
            createUser: [],
        };
    };

    const handleApplyAdvancedFilter = () => {
        handleClose();
        handleSearch();
    };

    // Tính tổng số filter đang active
    const activeFiltersTotal = useMemo(() => {
        let total = 0;
        if (searchParams.unit?.id) total += 1;
        if (searchParams.term?.id) total += 1;
        if (searchParams.service?.id) total += 1;
        const hasCreateDate = Array.isArray(searchParams.createDate) 
            && searchParams.createDate.length === 2 
            && searchParams.createDate[0] 
            && searchParams.createDate[1];
        if (hasCreateDate) total += 1;
        if (Array.isArray(searchParams.createUser) && searchParams.createUser.length > 0) total += 1;
        return total;
    }, [searchParams.unit, searchParams.term, searchParams.service, searchParams.createDate, searchParams.createUser]);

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
                                name='term'
                                error={errors?.term?.message || ''}
                                control={control}
                                label='Kỳ năm'
                                placeholder='Tất cả'
                                value={searchParams.term}
                                handleChange={onChangeTerm}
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
                                            keyword: search ? search : ''
                                        }
                                    }),
                                    errorMessage: 'Đã có lỗi khi lấy danh sách kỳ năm'
                                }}
                            />
                        </Box>

                        <Box>
                            <SelectWithPagination
                                name='service_id'
                                id="service_id"
                                error={errors?.group_cnnv?.message || ''}
                                control={control}
                                label='Nhóm CNNV'
                                placeholder='Tất cả'
                                value={searchParams.service}
                                handleChange={onChangeService}
                                labelMarginBottom={12}
                                apiConfig={{
                                    customApi: getServiceInfoApi,
                                    transformData: (response) => {
                                        const records = response?.data?.result?.list_service || [];
                                        return convertDataList(records);
                                    },
                                    buildParams: (page, limit, search) => ({
                                        login: userInfo.login,
                                        limit,
                                        page,
                                        department_id: userInfo?.department_id,
                                        ...(search ? { key_word: search, keyword: search } : {}),
                                    }),
                                    errorMessage: 'Đã có lỗi khi lấy danh sách nhóm CNNV'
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
                                dataOption={statusTarget}
                                labelMarginBottom={12}
                                handleChange={onChangeStatus}
                            />
                        </Box>
                    </Box>

                    <Box className='group-action' style={{width: 150}}>
                        <div ref={filterButtonRef}>
                            <ButtonIcon
                                iconSvg={icons.iconFilterHl}
                                onClick={handleClick}
                                titleTooltip="Bộ lọc nâng cao"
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
                paperPadding="28px 24px"
                onGroupWidthChange={handleGroupWidthChange}
            >
                <Box sx={{ width: '100%' }}>
                    <Box display="flex" alignItems="start" style={{ gap: '16px', marginBottom: '16px' }}>
                        <Box flex={1}>
                            {/* <SelectFieldSearch
                                name='unit'
                                error=''
                                control={control}
                                label='Đơn vị'
                                placeholder='Tất cả'
                                value={searchParams.unit}
                                dataOption={listDataUnit}
                                labelMarginBottom={12}
                                handleChange={onChangeUnit}
                                onChangeSearch={_.debounce(onChangeSearchUnit, 500)}
                            /> */}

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
                                        return convertDataListDescription(dataDepartment);
                                    },
                                    buildParams: (page, limit, search) => ({
                                        limit,
                                        page,
                                        filter_conditions : {
                                            keyword: search ? search : '',
                                            org_level: 3
                                        }
                                    }),
                                    errorMessage: 'Đã có lỗi khi lấy danh sách đơn vị'
                                }}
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

                    <Box display="flex" alignItems="start" style={{ gap: '16px' }}>
                        <Box flex={1}>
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
                                    setSearchParams({
                                        ...searchParams,
                                        createDate: v,
                                    });
                                }}
                                placeHolder="dd/mm/yyyy ~ dd/mm/yyyy"
                            />
                        </Box>

                        <Box flex={1}>
                            {/* Placeholder để giữ layout cân đối */}
                        </Box>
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
