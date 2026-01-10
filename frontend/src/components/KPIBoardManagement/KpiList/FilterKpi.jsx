import React, { useEffect, useState, useRef, useMemo } from 'react';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import { Box, Typography } from '@material-ui/core';
import { getUserInfoAruze } from '@commons/storage';
import { statusTarget, statusTargetKPI } from '@constants/options';
import { getListUnitApi } from '@services/apis/kpiListApi';
import { useDispatch, useSelector } from 'react-redux';
import _ from 'lodash';
import InputSearchComponent from '@commons/InputSearchComponent';
import SelectFieldSearch from '@commons/SelectFieldSearch';
import ButtonContainer from '@commons/Button/ButtonContainer';
import ButtonIcon from '@commons/Button/ButtonIcon';
import { UNIT_TYPE } from '../constant';
import { RangeDatePicker } from '@commons/ReangeDatePicker';
import CustomPopover from '@newCommon/CustomPopover';
import { commonApi } from '@services/apis/common';
import icons from '@assets/icon';
import Button from '@newCommon/Button';
import { useTranslation } from 'react-i18next';
import SelectWithPagination from '@commons/Pagination/components/SelectWithPagination';
import {
    convertDataListDescriptionYear,
    convertPlanningPeriod
} from '@constants/shared';
import useStyles from './FilterKpi.styles';

export default function FilterKpi(props) {
    const {
        formState: { errors },
        handleSubmit,
        control,
        reset,
        watch,
        setValue,
    } = useForm({
        resolver: yupResolver({}),
        defaultValues: {
            term: null,
            plan: null,
            createDate: [],
            createUser: [],
        },
    });
    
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

    const { handleSearch, searchParams, setSearchParams, unitType } = props;
    const { t } = useTranslation();
    const classes = useStyles();
    const userInfo = getUserInfoAruze();
    const [shouldSearchOnClear, setShouldSearchOnClear] = useState(false);
    
    // Popover states
    const filterButtonRef = useRef(null);
    const [anchorEl, setAnchorEl] = useState(null);
    const [groupWidth, setGroupWidth] = useState(undefined);
    const open = Boolean(anchorEl);
    const id = open ? 'filter-kpi-advanced' : undefined;
    
    // Callback để nhận groupWidth từ CustomPopover
    const handleGroupWidthChange = (width) => {
        setGroupWidth(width);
    };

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
            // Tạo params mới với searchText rỗng để đảm bảo keyword = ''
            const clearedParams = {
                ...searchParams,
                searchText: '',
            };
            handleSearch(clearedParams);
            setShouldSearchOnClear(false);
        }
    }, [shouldSearchOnClear, searchParams.searchText, handleSearch]);

    useEffect(() => {
        const handleKeyPress = (event) => {
            if (event.key === 'Enter' && !event.shiftKey) {
                const target = event.target;
                const isTextarea = target.tagName === 'TEXTAREA';
                const isMultilineInput = target.getAttribute('aria-multiline') === 'true';
                
                if (!isTextarea && !isMultilineInput) {
                    event.preventDefault();
                    handleSearchClick();
                }
            }
        };
        document.addEventListener('keydown', handleKeyPress);

        return () => {
            document.removeEventListener('keydown', handleKeyPress);
        };
    }, [searchParams]);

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

    // Handler search kế hoạch
    const onChangeTextSearch = (val) => {
        setSearchParams(prev => ({
            ...prev,
            searchText: val,
        }));
    };

    // Callback riêng khi click vào icon X (clear)
    const onClearTextSearch = () => {
        setSearchParams(prev => ({
            ...prev,
            searchText: '',
        }));
        // Set flag để trigger useEffect gọi API search sau khi state được cập nhật
        setShouldSearchOnClear(true);
    };

    // Handler cho đơn vị
    const onChangeUnit = (val) => {
        setSearchParams(prev => {
            const newParams = { ...prev, unit: val };
            handleSearch(newParams);
            return newParams;
        });
    };

    // Handler cho trạng thái
    const onChangeStatus = (val) => {
        setSearchParams(prev => {
            const newParams = { ...prev, status: val };
            handleSearch(newParams);
            return newParams;
        });
    };

    // Handler cho kỳ năm
    const onChangeTerm = (val) => {
        const newParams = { ...searchParams, term: val, plan: null }; // Reset plan khi đổi term
        setSearchParams(newParams);
        // Reset plan trong form
        setValue('plan', null);
        // Gọi search với params mới
        handleSearch(newParams);
    };

    // Handler cho kỳ kế hoạch
    const onChangePlan = (val) => {
        const newParams = { ...searchParams, plan: val };
        setSearchParams(newParams);
        // Gọi search với params mới
        handleSearch(newParams);
    };

    // Hàm xử lý tìm kiếm
    const handleSearchClick = () => {
        // Gọi hàm handleSearch từ parent component
        handleSearch(searchParams);
    };

    // Handler cho người tạo - SelectWithPagination sẽ tự quản lý search và pagination
    const onChangeCreateUser = (val) => {
        setSearchParams(prev => ({
            ...prev,
            createUser: val,
        }));
        // Đồng bộ với form value
        setValue('createUser', val);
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
        const resetParams = {
            searchText: '',
            term: null,
            plan: null,
            unit: null,
            status: null,
            createDate: [],
            createUser: [],
        };
        
        
        // Reset tất cả search params
        setSearchParams(resetParams);
        
        // Reset form sử dụng react-hook-form reset method
        reset({
            contentSearch: '',
            term: null,
            plan: null,
            unit: null,
            status: null,
            createDate: [],
            createUser: [],
        });
        
        handleSearch(resetParams);
    };

    const handleApplyAdvancedFilter = () => {
        handleClose();
        handleSearch(searchParams);
    };

    // Tính tổng số filter đang active
    const activeFiltersTotal = useMemo(() => {
        let total = 0;
        if (Array.isArray(searchParams.createDate) && 
            searchParams.createDate.length === 2 && 
            searchParams.createDate[0] && 
            searchParams.createDate[1]) {
            total += 1;
        }
        if (Array.isArray(searchParams.createUser) && searchParams.createUser.length > 0) {
            total += 1;
        }
        return total;
    }, [searchParams.createDate, searchParams.createUser]);

    return (
        <>
            <Box
                showFooter={true}
                className='filter-kpi-ctrl'
            >
                <Box className='group-input'>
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

                   
                    <SelectWithPagination
                        name="term"
                        error={errors?.term}
                        control={control}
                        label='Chọn kỳ năm'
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
                    

                    <SelectFieldSearch
                        name='status'
                        error=''
                        control={control}
                        label='Trạng thái'
                        placeholder='Tất cả'
                        value={searchParams.status}
                        dataOption={unitType === UNIT_TYPE.TEAM_LEAD ? statusTarget : statusTargetKPI}
                        labelMarginBottom={12}
                        handleChange={onChangeStatus}
                    />
                </Box>
                
                <Box style={{ display: 'flex', gap: '8px', alignItems: 'end' }}>
                    <div ref={filterButtonRef}>
                        <ButtonIcon
                            iconSvg={icons.iconFilterHl}
                            onClick={handleClick}
                            titleTooltip='Bộ lọc nâng cao'
                            buttonStyles={{ width: 40, height: 40, borderRadius: '50%', border: '1px solid #005FAF' }}
                            iconStyles={{ width: 20, height: 20 }}
                            total={activeFiltersTotal}
                            labelMarginBottom={12}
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
                    <Box display='flex' alignItems='start' style={{ gap: '16px' }}>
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

                        <Box flex={1}>
                            <Typography className={classes.txtLabel}>Ngày tạo</Typography>
                            <RangeDatePicker
                                value={searchParams.createDate}
                                onChange={(v) => {
                                    setSearchParams(prev => ({
                                        ...prev,
                                        createDate: v
                                    }));
                                }}
                                placeHolder="dd/mm/yyyy ~ dd/mm/yyyy"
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
                            onClick={handleReset}
                            disabled={activeFiltersTotal === 0}
                        >
                            <p className={classes.textSearchButton}>Làm mới</p>
                        </Button>
                        <Button 
                            size='small' 
                            width={105} 
                            backgroundColor='#669FCF' 
                            onClick={handleApplyAdvancedFilter}
                            disabled={activeFiltersTotal === 0}
                        >
                            <p className={classes.textSearchButton}>Áp dụng</p>
                        </Button>
                    </Box>
                </Box>
            </CustomPopover>
        </>
    );
}