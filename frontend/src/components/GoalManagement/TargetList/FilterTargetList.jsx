import React, { useEffect, useState, useRef, useMemo } from 'react';
import { Box, Typography } from '@material-ui/core';
import SelectWithPagination from '@commons/Pagination/components/SelectWithPagination';
import { useForm } from 'react-hook-form';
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
import { getServiceInfoApi } from '@services/apis/config';
import { getListUnitApi } from '@services/apis/targetListApi';
import {
    convertDataList,
    convertDataListDescription,
    convertDataListDetail,
    convertDataListDescriptionYear
} from '@constants/shared';

export default function FilterTargetList(props) {
    const { handleSearch, searchParams, setSearchParams, setCanSearchWhenSelectOption } = props;
    const [shouldSearchOnClear, setShouldSearchOnClear] = useState(false);
    const userInfo = getUserInfoAruze();
    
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
        },
    });
    const dispatch = useDispatch();
    const unitData = useSelector((state) => state?.targetList?.unitData);
    const [page, setPage] = useState(1);
    const [listDataUnit, setListDataUnit] = useState([]);
    const [listDataService, setListDataService] = useState([]);
    const [listDataYearlyPeriod, setListDataYearlyPeriod] = useState([]);
    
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
        // Không cần load initial users nữa vì SelectWithPagination sẽ tự quản lý
    }, []);

    // Đồng bộ searchParams.createUser với form value khi component mount hoặc khi searchParams thay đổi từ bên ngoài
    useEffect(() => {
        if (searchParams.createUser !== undefined) {
            const currentFormValue = watch('createUser');
            // Chỉ cập nhật nếu giá trị khác nhau để tránh vòng lặp
            if (JSON.stringify(currentFormValue) !== JSON.stringify(searchParams.createUser)) {
                setValue('createUser', searchParams.createUser);
            }
        }
    }, [searchParams.createUser, setValue, watch]);

    // Gọi API search khi clear input (click icon X)
    useEffect(() => {
        if (shouldSearchOnClear && searchParams.searchText === '') {
            handleSearch();
            setShouldSearchOnClear(false);
        }
    }, [shouldSearchOnClear, searchParams.searchText, handleSearch]);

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

    // Build params cho createUser API - luôn load 20 records mỗi lần
    const buildCreateUserParams = useMemo(() => {
        return (page, limit, search) => {
            return {
                limit: 20, // Luôn load 20 records
                page: page,
                ...(search ? { name: search } : {}), // Thêm name nếu có search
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

    // Callback riêng khi click vào icon X (clear)
    const onClearTextSearch = () => {
        setSearchParams({
            ...searchParams,
            searchText: '',
        });
        // Set flag để trigger useEffect gọi API search sau khi state được cập nhật
        setShouldSearchOnClear(true);
    };

    // Handler cho người tạo - SelectWithPagination sẽ tự quản lý search và pagination
    const onChangeCreateUser = (val) => {
        setCanSearchWhenSelectOption(true);
        setSearchParams({
            ...searchParams,
            createUser: val,
        });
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
        setValue('createUser', []);
    };

    const handleApplyAdvancedFilter = () => {
        handleClose();
        handleSearch();
    };

    // Tính tổng số filter đang active - CHỈ tính các filter trong popup "tìm kiếm nâng cao"
    const activeFiltersTotal = useMemo(() => {
        let total = 0;
        // Tính các filter trong popup: unit, createDate và createUser
        if (searchParams.unit?.id) total += 1;
        const hasCreateDate = Array.isArray(searchParams.createDate) 
            && searchParams.createDate.length === 2 
            && searchParams.createDate[0] 
            && searchParams.createDate[1];
        if (hasCreateDate) total += 1;
        if (Array.isArray(searchParams.createUser) && searchParams.createUser.length > 0) total += 1;
        return total;
    }, [searchParams.unit, searchParams.createDate, searchParams.createUser]);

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
                                handleOnClear={onClearTextSearch}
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
                                label='Nhóm chức năng'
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
                                    errorMessage: 'Đã có lỗi khi lấy danh sách Nhóm chức năng'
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
                                error=''
                                control={control}
                                label='Đơn vị'
                                placeholder='Tất cả'
                                value={searchParams.unit}
                                labelMarginBottom={12}
                                handleChange={onChangeUnit}
                                apiConfig={{
                                    customApi: getListUnitApi,
                                    transformData: (response) => {
                                        const records = response?.data?.result?.DATA?.records || [];
                                        return records.map((val) => ({
                                            id: val.id,
                                            value: val.id,
                                            label: `[${val.code}] - ${val.name}`,
                                        }));
                                    },
                                    buildParams: (page, limit, search) => ({
                                        login: userInfo.login,
                                        params: {
                                            filter_conditions: {
                                                keyword: search || '',
                                            },
                                            page,
                                            limit,
                                        }
                                    }),
                                    errorMessage: 'Đã có lỗi khi lấy danh sách đơn vị'
                                }}
                            />
                        </Box>

                        <Box flex={1}>
                            <SelectWithPagination
                                name="createUser"
                                error={errors?.createUser || ''}
                                control={control}
                                isMulti
                                label="Người tạo"
                                placeholder="Tất cả"
                                value={searchParams.createUser}
                                handleChange={onChangeCreateUser}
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
