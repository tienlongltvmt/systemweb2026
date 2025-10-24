import React, { useEffect, useState, useRef, useMemo } from 'react';
import { Box, Grid, Typography } from '@material-ui/core';
import { useForm, Controller } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import { DatePickerHelper } from '@helpers/';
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
import Popover from '@newCommon/Popover';
import { commonApi } from '@services/apis/common';
import icons from '@assets/icon';
import Button from '@newCommon/Button';
import { useTranslation } from 'react-i18next';
import SelectSearch from './SelectSearch';

export default function FilterTargetList(props) {
    const { handleSearch, searchParams, setSearchParams } = props;
    const userInfo = getUserInfoAruze();
    const { t } = useTranslation();
    
    // Lấy trạng thái menu từ Redux store
    const statusMenu = useSelector(state => state.common.statusMenu);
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
    
    // Advanced filter states
    const [createUsersData, setCreateUsersData] = useState([]);
    const [isSearching, setIsSearching] = useState(false);
    const [createUsersPage, setCreateUsersPage] = useState(1);
    const [createUsersHasMore, setCreateUsersHasMore] = useState(true);
    const [createUsersLoadingMore, setCreateUsersLoadingMore] = useState(false);
    const [createUserQuery, setCreateUserQuery] = useState('');
    const [totalRecordCreateUser, setTotalRecordCreateUser] = useState(0);
    
    // Popover states
    const groupInputRef = useRef(null);
    const [anchorEl, setAnchorEl] = useState(null);
    const [groupWidth, setGroupWidth] = useState(undefined);
    const open = Boolean(anchorEl);
    const id = open ? 'filter-target-advanced' : undefined;
    
    useEffect(() => {
        getDepartments();
        loadInitialUsers();
    }, []);

    // Tính lại groupWidth khi menu left thay đổi
    useEffect(() => {
        if (groupInputRef.current) {
            const width = groupInputRef.current.getBoundingClientRect().width;
            setGroupWidth(Math.max(300, Math.floor(width)));
        }
    }, [statusMenu]);

    // Xử lý click outside để đóng popover
    useEffect(() => {
        const handleClickOutside = (event) => {
            if (open && anchorEl && !anchorEl.contains(event.target)) {
                handleClose();
            }
        };

        if (open) {
            document.addEventListener('mousedown', handleClickOutside);
        }

        return () => {
            document.removeEventListener('mousedown', handleClickOutside);
        };
    }, [open, anchorEl]);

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

    const getDepartments = (textSearch, isLoadMore = false, nextPage) => {
        const params = {
            login: userInfo.login,
            params: {
                filter_conditions: {
                    keyword: textSearch || '',
                },
                page: isLoadMore ? nextPage : 1,
                limit: 20,
            },
        };
        dispatch(getUnitListActionTarget(params, isLoadMore));
        if (isLoadMore) {
            setPage(nextPage);
        } else {
            setPage(1);
        }
    };

    const onChangeUnit = (val) => {
        setSearchParams({
            ...searchParams,
            unit: val,
        });
    };

    const onChangeStatus = (val) => {
        setSearchParams({
            ...searchParams,
            status: val,
        });
    };

    const onChangeTextSearch = (val) => {
        setSearchParams({
            ...searchParams,
            searchText: val,
        });
    };

    const onChangeSearchUnit = ({inputValue})=>{
        getDepartments(inputValue);
    };

    const handleScrollUnit = (name, distanceScroll) => {
        if (distanceScroll < 50) {
            getDepartments(searchParams.unitKeyword || '', true, page + 1);
        }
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
        const el = groupInputRef.current;
        if (el) {
            setAnchorEl(el);
            const width = el.getBoundingClientRect().width;
            setGroupWidth(Math.max(300, Math.floor(width)));
        }
    };
    
    const handleClose = () => setAnchorEl(null);

    const handleReset = () => {
        setSearchParams({
            ...searchParams,
            createDate: [],
            createUser: [],
        });
    };

    const handleApplyAdvancedFilter = () => {
        handleClose();
        handleSearch();
    };

    // Tính tổng số filter đang active
    const activeFiltersTotal = useMemo(() => {
        let total = 0;
        const hasCreateDate = Array.isArray(searchParams.createDate) 
            && searchParams.createDate.length === 2 
            && searchParams.createDate[0] 
            && searchParams.createDate[1];
        if (hasCreateDate) total += 1;
        if (Array.isArray(searchParams.createUser) && searchParams.createUser.length > 0) total += 1;
        return total;
    }, [searchParams.createDate, searchParams.createUser]);

    return (
        <>
            <Box className='filter-arrea'>
                <Box className='wrap-elm'>
                    <Box className='group-input' ref={groupInputRef}>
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
                            <SelectFieldSearch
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
                            />
                        </Box>
                        <Box>
                            <DatePickerHelper
                                preventClear={true}
                                title='Năm'
                                control={control}
                                name='planningYear'
                                error=''
                                placeholder='Tất cả'
                                FormatDateConfig='YYYY'
                                labelMarginBottom={12}
                                defaultValue={searchParams.planningYear}
                                onlyYearPicker
                                isShowIcon={true}
                                handleChangeDate={(date) => {
                                    setSearchParams({
                                        ...searchParams,
                                        planningYear: date,
                                    });
                                }}
                                textFieldStyle={{
                                    border: '1px solid #E3E3E3',
                                    borderRadius: '8px',
                                    paddingLeft: '12px',
                                }}
                                styleTitle={{
                                    fontWeight: 500,
                                    color: '#151515',
                                    lineHeight: 1.5,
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
            <Popover
                id={id}
                open={open}
                anchorEl={anchorEl}
                onClose={handleClose}
                anchorOrigin={{ vertical: 'bottom', horizontal: 'left' }}
                transformOrigin={{ vertical: 'top', horizontal: 'left' }}
                minWidth={groupWidth ? groupWidth + 68 : 500}
                marginTop={6}
                paperPadding="28px 24px"
                appendStyle={groupWidth ? { 
                    width: `${groupWidth + 68}px`,
                    maxWidth: 'calc(100vw - 32px)',
                    maxHeight: 'calc(100vh - 100px)',
                    overflow: 'auto'
                } : {
                    maxWidth: 'calc(100vw - 32px)',
                    maxHeight: 'calc(100vh - 100px)',
                    overflow: 'auto'
                }}
            >
                <Box sx={{ width: '100%' }}>
                    <Box display="flex" alignItems="start" style={{ gap: '16px' }}>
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
            </Popover>
        </>
    );
}
