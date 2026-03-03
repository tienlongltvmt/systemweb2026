import SelectFieldSearch from '@commons/SelectFieldSearch';
import { yupResolver } from '@hookform/resolvers/yup';
import { Box, Grid, Typography } from '@material-ui/core';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { useForm } from 'react-hook-form';
import useStyles from './styles';
import * as _ from 'lodash';
import Button from '@newCommon/Button';
import Popover from '@newCommon/Popover';
import { RangeDateCustomize } from '@commons/RangeDateSelect';
import { commonApi } from '@apis/common';
import { toastFail } from '@commons/utils';
import { getUserInfoAruze } from '@commons/storage';
// import TreeViewFieldCustom from '@helpers/TreeViewFieldCustom';
import debounce from 'lodash/debounce';
import { useTranslation } from 'react-i18next';
import { getListRequestTypesApi } from '@services/apis/configurationTopic';
import { getListCategoryV2 } from '@apis/workflow';
import { activeOptions } from './activeOptions';
import NewTopicTreeSelect from '@commons/NewTopicTreeSelect';
import { convertDataListDescription } from '@constants/shared';
import { getListDepartmentApi } from '@services/apis/assignCode';

const FilterMapping = (props) => {
    const { onClickSearch, filterWork, setFilterWork } = props;
    const classes = useStyles();
    const {
        formState: { errors },
        handleSubmit,
        control,
        setValue,
    } = useForm({
        resolver: yupResolver({}),
    });

    // translate
    const {t } = useTranslation();

    // Popup
    const containerRef = useRef(null);
    const [anchorEl, setAnchorEl] = useState(null);
    const [popoverWidth, setPopoverWidth] = useState(null);
    const [isFilterPopupOpen, setIsFilterPopupOpen] = useState(false);

    // Info login
    const userInfo = getUserInfoAruze();
    const login = userInfo?.login;

    // data init
    // cnnv
    const [dataSearchType, setDataSearchType] = useState();
    const [listType, setListType] = useState([]);
    const [listDataSearchType, setListDataSearchType] = useState([]);

    // loại công việc
    const [listCategory, setListCategory] = useState([]);
    const [listDataSearchCategory, setListDataSearchCategory] = useState([]);
    const [dataSearchCategory, setDataSearchCategory] = useState();

    // mã giao việc
    const [dataSearchAssignCode, setDataSearchAssignCode] = useState({});
    const [listDataSearchAssignCode, setListDataSearchAssignCode] = useState([]);

    // đơn vị tính
    const [uomDataList, setUomDataList] = useState([]);

    // thuộc tính
    const [attributeDataList, setAttributeDataList] = useState([]);

    // Giá trị thuộc tính
    const [attributeValueDataList, setAttributeValueDataList] = useState([]);

    // Người tạo
    const [usersCreateDataList, setUsersCreateDataList] = useState([]);

    // mã giao việc
    const [listAssignCode, setListAssigncode] = useState([]);

    // Người thực hiện
    const [usersImplementDataList, setUsersImplementDataList] = useState([]);

    // state search
    const [isSearching, setIsSearching] = useState(false);

    const [isSearchSuccess, setIsSearchSuccess] = useState(false);
    // đơn vị tìm kiếm
    const [dataSearchDepartment, setDataSearchDepartment] = useState(null);
    const [ListDepartment,setListDepartment] = useState([]);
    const [listSearchDepartment,setListSearchDepartment] = useState([]);

    // Filter
    const initialFilters = () => ({
        department: null,
        type_ids: '',
        category_id: '',
        active: { value: true, label: 'Hiệu lực', },
        // kpi_unit: '',
        // attribute: '',
        // attributeValue: '',
        // userCreate: '',
        // createDate: [],
        // assignment_code: '',
        // implement: '',
    });

    const [filters, setFilters] = useState(initialFilters);
    // track previous filters to auto-search
    const prevFiltersRef = useRef(initialFilters());
    const shouldAutoSearchRef = useRef(false);

    const updateFilter = (key, value) => {
        setFilters(prev => ({ ...prev, [key]: value }));
    };

    const resetFilters = () => {
        setFilters(initialFilters);
    };

    const handleChangeFilterWork = (key, value) => {
        updateFilter(key, value);
    };

    // department
    const listOptionDepartment =
        !_.isEmpty(listSearchDepartment) && isSearchSuccess
            ? listSearchDepartment
            : ListDepartment

    useEffect(()=>{
        getDepartment();
    },[])


    useEffect(() => {
        if (dataSearchDepartment) {
            const timeOutId = setTimeout(() => {
                getListDepartmentApi(dataSearchDepartment)
                    .then(response =>{
                        const { result = {} } = response?.data;
                        const { RESULT = '', department_list = [] } = result;
                        if (RESULT === 'SUCCESS') {
                            const newArr = convertDataListDescription(department_list);
                            setListSearchDepartment(newArr);
                        }
                    })
                    .catch(error => {console.error('error-->', error)})
                    .finally(() => {
                        setIsSearchSuccess(true);
                        setIsSearching(false);
                    });
            }, 700);
            return () => clearTimeout(timeOutId);
        }
    }, [dataSearchDepartment]);

    const getDepartment = () => {
        getListDepartmentApi(
        {filter_condition: {},
            limit: 20,
            login: userInfo?.login,
            page: 1
        })
        .then(response =>{
            const { result = {} } = response?.data;
            const { RESULT = '', department_list = [] } = result;
            if (RESULT === 'SUCCESS') {
                const newArr = convertDataListDescription(department_list);
                setListDepartment(newArr);
            }
        })
        .catch(error => {console.error('error-->', error)})
    }


    const onChangeSearch = (params) => {
        const { fieldName, inputValue } = params;
        if (!_.isEmpty(String(params.inputValue))) {
            setIsSearching(true);
            if (fieldName === 'department') {
                const payload = {
                    login: userInfo?.login,
                    limit: 20,
                    page: 1,
                    filter_condition: {
                        keyword: inputValue,
                    },
                };
                return setDataSearchDepartment(payload);
            }
        }
        if (_.isEmpty(String(params.inputValue))) {
            setIsSearching(false);
            setDataSearchDepartment(null);
            setIsSearchSuccess(false);
            setListSearchDepartment([]);
        }
    };

    const handleChooseOptionsDepartment = (key, value) => {
        return handleChangeFilterWork(key, value);
    };

    useEffect(() => {
        if (!filters) return;

        setFilterWork(prev => ({
            ...prev,
            filter_condition: {
                ...prev.filter_condition,
                active: filters.active ? filters.active.value : 'all',
                department_id: filters.department?.id,
                request_categ_id: filters.category_id?.id || undefined,
                request_type_id: +filters.type_ids?.id || undefined,
            },
        }));

        const prev = prevFiltersRef.current;
        const changed =
            prev?.department?.id !== filters?.department?.id ||
            prev?.type_ids?.id !== filters?.type_ids?.id ||
            prev?.category_id?.id !== filters?.category_id?.id ||
            prev?.active?.value !== filters?.active?.value;

        prevFiltersRef.current = filters;

        if (changed) {
            // mark to auto-search after parent filterWork updates
            shouldAutoSearchRef.current = true;
        }
    }, [filters, setFilterWork]);

    useEffect(() => {
        if (!shouldAutoSearchRef.current) return;
        shouldAutoSearchRef.current = false;
        // optional tiny delay to ensure parent processed update
        setTimeout(() => {
            onClickSearch();
        }, 0);
    }, [filterWork, onClickSearch]);

    useEffect(() => {
        const listener = (event) => {
            if (event.code === 'Enter' || event.code === 'NumpadEnter') {
                onClickSearch();
                event.preventDefault();
            }
        };
        document.addEventListener('keydown', listener);
        return () => {
            document.removeEventListener('keydown', listener);
        };
    }, [filterWork]);

    // đơn vị
    const [treeDepartmentData, setTreeDepartmentData] = useState([]);
    const fetchTreeDepartments = async () => {
        let payload = {
            data: {
                login,
                params: {
                    filter_conditions: { keyword: '' },
                    hierarchy: true,
                }
            },
            key: 'hr.department',
            method: 'get_contact_department_list',
        };

        setIsSearching(true);
        try {
            const res = await commonApi(payload);
            const { data = {} } = res;

            if (data?.result?.RESULT === 'SUCCESS') {
                const dataDepartment = data?.result?.DATA?.records || [];
                setTreeDepartmentData(dataDepartment);
            } else {
                toastFail(data?.result?.MESSAGE || 'Lấy thông tin đơn vị thất bại');
            }
        } catch (err) {
            const { data = {} } = err;
            const { error = {} } = data;
            toastFail(error?.result?.MESSAGE || 'Đã có lỗi xảy ra khi lấy thông tin đơn vị');
        } finally {
            setIsSearching(false);
        }
    };

    useEffect(() => {
        fetchTreeDepartments();
    }, []);

    // get cnnv
    useEffect(() => {
        const paramType = {
            login,
            // limit: 20,
            page: 1,
        };
        getListRequestTypesApi(paramType).then(response => {
            const { status, data } = response;
            if (status === 200 && _.isEmpty(data.error)) {
                const listType = data?.result;
                if (Array.isArray(listType?.DATA) && listType?.DATA?.length > 0) setListType(listType?.DATA);
            }

        });
    }, []);

    // get loai cong viec
    useEffect(() => {
        const paramCategory = {
            filter_condition: {active: 'all'},
            login,
            // limit: 20,
            page: 1,
            type: 'cms'
        };
        getListCategoryV2(paramCategory).then(response => {
            const { status, data } = response;
            if (status === 200 && _.isEmpty(data.error)) {
                const listCategory = data?.result;
                if (Array.isArray(listCategory?.DATA) && listCategory?.DATA?.length > 0) setListCategory(listCategory?.DATA);
            }
        });
    }, []);

    // // get mã giao việc
    // useEffect(() => {
    //     if(filters?.department?.id){
    //         const paramAssignCode = {
    //             filter_condition: {
    //                 active: 'none',
    //                 department_id: filters?.department?.id || undefined,
    //             },
    //             login,
    //             limit: 20,
    //             page: 1,
    //             type: 'cms'
    //         };
    //         getListCodeApi(paramAssignCode).then(response => {
    //             const { status, data } = response;
    //             if (status === 200 && _.isEmpty(data.error)) {
    //                 const listAssignCode = data?.result;
    //                 if (Array.isArray(listAssignCode?.DATA) && listAssignCode?.DATA?.length > 0) setListAssigncode(listAssignCode?.DATA);
    //             }
    //
    //         });
    //     }else{
    //         setListAssigncode([]);
    //         updateFilter('assignment_code', '');
    //     }
    // }, [filters?.department?.id]);

    // // get đơn vị tính
    // const fetchConfig = {
    //     kpi_unit: {
    //         key: 'kpi.masterdata.uom',
    //         method: 'get_kpi_uom_list_data',
    //         setData: setUomDataList,
    //         type: 'uom',
    //     },
    // };
    //
    // const mapRecords = (records = [], type) =>
    //     records.map(val => ({
    //         id: val.id,
    //         value: val.id,
    //         label: val?.name || '',
    //     }));
    //
    // const fetchSelectList = async (fieldName, keyword = '') => {
    //     const cfg = fetchConfig[fieldName];
    //     if (!cfg) return;
    //
    //     setIsSearching(true);
    //     try {
    //         const payload = {
    //             data: {
    //                 login,
    //                 params: {
    //                     page: 1,
    //                     filter_conditions:{
    //                         keyword,
    //                     }
    //                 },
    //             },
    //             key: cfg.key,
    //             method: cfg.method,
    //         };
    //
    //         const res = await commonApi(payload);
    //         const records = res?.data?.result?.DATA?.records ?? [];
    //         cfg.setData(mapRecords(records, cfg.type));
    //     } catch (err) {
    //         console.error(err);
    //     } finally {
    //         setIsSearching(false);
    //     }
    // };
    //
    // useEffect(() => {
    //     fetchSelectList('kpi_unit');
    // }, []);
    //
    // // get user
    // useEffect(() => {
    //     // User
    //     const payloadUsers = {
    //         data: {
    //             login,
    //             params: {
    //                 limit: 50,
    //                 page: 1
    //             },
    //         },
    //         key: 'res.users',
    //         method: 'get_users',
    //     };
    //     const usersRequest = commonApi(payloadUsers);
    //
    //     Promise.all([usersRequest]).then(res => {
    //         const lstUsers = res[0].data.result.DATA.records.map(val => {
    //             const temp = {
    //                 id: val.id,
    //                 value: val.id,
    //                 label: val?.name && val?.work_email ? `${val.name} (${val.work_email})` : val.name
    //             };
    //             return temp;
    //         });
    //         setUsersCreateDataList(lstUsers);
    //         setUsersImplementDataList(lstUsers);
    //     });
    // }, []);

    // // data search mã công việc
    // useEffect(() => {
    //     if (!_.isEmpty(dataSearchAssignCode)) {
    //         const timeOutId = setTimeout(() => {
    //             handleSearchAssignCode(dataSearchAssignCode);
    //         }, 700);
    //         return () => clearTimeout(timeOutId);
    //     }
    // }, [dataSearchAssignCode]);

    // const handleSearchAssignCode = (data) => {
    //     getListCodeApi(data)
    //         .then((response)=>{
    //             const { status, data } = response;
    //             if (status === 200 && _.isEmpty(data.error)) {
    //                 const listAssignCode = data?.result;
    //                 setListDataSearchAssignCode(listAssignCode?.DATA);
    //             }
    //         })
    //         .catch(err => {
    //             console.error(err);
    //         })
    //         .finally(()=>{
    //             setIsSearching(false);
    //         });
    // };

    // //data search chức năng nhiệm vụ
    // useEffect(() => {
    //     if (!_.isEmpty(dataSearchType)) {
    //         const timeOutId = setTimeout(() => {
    //             handleSearchType(dataSearchType);
    //         }, 700);
    //         return () => clearTimeout(timeOutId);
    //     }
    // }, [dataSearchType]);

    // const handleSearchType = (data) => {
    //     getListRequestTypesApi(data)
    //         .then((response)=>{
    //             const { data } = response;
    //             const { result } = data;
    //             const { DATA = [],RESULT } = result;
    //             if(RESULT === 'SUCCESS'){
    //                 if(Array.isArray(DATA) && DATA.length  > 0){
    //                     const newArr =  convertDataList(DATA);
    //                     setListDataSearchType(_.uniqBy(newArr,'id'));
    //                 }
    //             }
    //         })
    //         .catch(err => {
    //             console.error(err);
    //         })
    //         .finally(()=>{
    //             setIsSearching(false);
    //         });
    // };

    // // data search loại công việc
    // useEffect(() => {
    //     if (!_.isEmpty(dataSearchCategory)) {
    //         const timeOutId = setTimeout(() => {
    //             handleSearchCategory(dataSearchCategory);
    //         }, 700);
    //         return () => clearTimeout(timeOutId);
    //     }
    // }, [dataSearchCategory]);
    //
    // const handleSearchCategory = (data) => {
    //     getListCategoryV2(data)
    //         .then((response)=>{
    //             const { data } = response;
    //             const { result } = data;
    //             const { DATA = [],RESULT } = result;
    //             if(RESULT === 'SUCCESS'){
    //                 if(Array.isArray(DATA) && DATA.length  > 0){
    //                     const newArr =  convertDataList(DATA);
    //                     setListDataSearchCategory(_.uniqBy(newArr,'id'));
    //                 }
    //             }
    //         })
    //         .catch(err => {
    //             console.error(err);
    //         })
    //         .finally(()=>{
    //             setIsSearching(false);
    //         });
    // };

    // search field filter


    // Data dropdown convert
    // cnnv
    const listConvertType = listType && listType?.length > 0 ? listType.map(item => {
        return {
            id: item?.id,
            value: item?.id,
            label: `[${item.code}] - ${item.name}`
        };
    }) : [];

    // loại công việc
    const listConvertCategory = listCategory && listCategory?.length > 0 ? listCategory.map(item => {
        return {
            id: item?.id,
            value: item?.id,
            label: `[${item.code}] - ${item.name}`
        };
    }) : [];

    // mã giao việc
    const listConvertAssignCode = listAssignCode && listAssignCode?.length > 0 ? listAssignCode.map(item => {
        return {
            id: item?.id,
            value: item?.code,
            label: `[${item.code}] - ${item?.employee?.name}==${item?.employee?.email}`
        };
    }) : [];

    const listConvertSearchAssignCode = listDataSearchAssignCode && listDataSearchAssignCode?.length > 0 ? listDataSearchAssignCode.map(item => {
        return {
            id: item?.id,
            value: item?.code,
            label: `[${item.code}] - ${item?.employee?.name}==${item?.employee?.email}`
        };}) : listConvertAssignCode;

    // data dropdown
    // cnnv
    const listConvertSearchType = listDataSearchType && listDataSearchType?.length > 0 ? listDataSearchType : listConvertType;

    // loai cong viec
    const listConvertSearchCategory = listDataSearchCategory && listDataSearchCategory?.length > 0 ? listDataSearchCategory : listConvertCategory;

    const handleChooseOptions = (key,value) => {
        if (key === 'type_ids') {
            const paramCategory = {
                filter_condition: {type_id: parseInt(value?.value)},
                login,
                type: 'cms'
            };
            const paramdefault = {
                filter_condition: {active: 'all'},
                login,
                type: 'cms'
            };
            getListCategoryV2(value ? paramCategory : paramdefault).then(response => {
                const { status, data } = response;
                if (status === 200 && _.isEmpty(data.error)) {
                    const listCategory = data?.result;
                    setListCategory(listCategory?.DATA);
                }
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
        'kpi_unit',
        'attribute',
        'attributeValue',
        'userCreate',
        'assignment_code',
        'implement',
    ];

    const arrayFilterKeys = [
        'createDate',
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
        <Box>
            <Grid container ref={containerRef} spacing={2}
                  style={{
                      paddingBottom: 10,
                      borderBottom:'1px solid #E3E3E3'
                  }}
            >
                {/* Item Basic Filter */}
                <Grid item xs={12} sm={12} md={12} lg={10}>
                    <Grid container spacing={2}>
                        <Grid item xs={12} sm={6} md={6} lg={3}>
                            {/* <TreeViewFieldCustom
                                name={'department'}
                                label="Đơn vị"
                                require={false}
                                data={treeDepartmentData}
                                isLoading={isSearching}
                                control={control}
                                onSelect={(val) => updateFilter('department', val)}
                                classesOverride={{ selectedDepartment: classes.customSelectedDepartment }}
                            /> */}

                            <SelectFieldSearch
                                name={'department'}
                                placeholder="Tất cả đơn vị"
                                label="Đơn vị"
                                control={control}
                                dataOption={isSearching ? [] : _.uniqBy(listOptionDepartment, 'id')}
                                isSearching={isSearching}
                                handleChange={(event) => handleChooseOptionsDepartment('department', event)}
                                onChangeSearch={_.debounce(onChangeSearch, 20)}
                                value={filters.department}
                                labelMarginBottom={12}
                            />
                        </Grid>

                        <Grid item xs={12} sm={6} md={6} lg={3}>
                            {/* <SelectFieldSearch
                                name='type_ids'
                                error=''
                                control={control}
                                label={'CNNV'}
                                placeholder={t('tat_ca')}
                                value={filters.type_ids}
                                setValue={(val) => updateFilter('type_ids', val)}
                                dataOption={isSearching ? [] : listConvertSearchType}
                                onChangeSearch={_.debounce(onChangeSearch, 100)}
                                isSearching={isSearching}
                                isClearable={true}
                                labelMarginBottom={12}
                            /> */}
                            <NewTopicTreeSelect
                                require={false}
                                handleChange={(val) => updateFilter('type_ids', val)}
                                control={control}
                                // serviceId={watch('service_id')}
                                typeProps={true}
                                name='type_ids'
                                id='type_ids'
                                typeMenu='task'
                                textFieldStyle={{
                                    marginTop: 12,
                                    minHeight: 40,
                                    height: 40,
                                    padding: '4px 26px 7px 15px',
                                }}
                                styleLabel={{
                                    fontSize: 14,
                                    fontWeight: 500,
                                }}
                                countByChildren
                                checkConfigRequestRule={false}
                            />
                        </Grid>

                        <Grid item xs={12} sm={6} md={6} lg={3}>
                            <SelectFieldSearch
                                name={'category_id'}
                                placeholder={t('tat_ca')}
                                label="Loại công việc"
                                control={control}
                                error=''
                                dataOption={isSearching ? [] : listConvertSearchCategory}
                                onChangeSearch={_.debounce(onChangeSearch, 100)}
                                value={filters.category_id}
                                setValue={(val) => updateFilter('category_id', val)}
                                isClearable={true}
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
                                placeholder={t('tat_ca')}
                                value={filters.active}
                                setValue={(val) => updateFilter('active', val)}
                                dataOption={activeOptions}
                                labelMarginBottom={12}
                            />
                        </Grid>
                    </Grid>
                </Grid>

                {/* Button Filter and Search */}
                <Grid item xs={12} sm={12} md={12} lg={2} className={classes.buttonContainer}>
                    <Typography>&nbsp;</Typography>
                    <Box className={classes.buttonGroup}>
                        {/*<div className={classes.boxFilterSearchNumber}>{getActiveFilterCount()}</div>*/}
                        {/*<ButtonIcon*/}
                        {/*    iconSvg={icons.filterList}*/}
                        {/*    titleTooltip={'Bộ lọc nâng cao'}*/}
                        {/*    onClick={handleFilterClick}*/}
                        {/*/>*/}
                        <Button
                            size='small'
                            width={110}
                            height={40}
                            backgroundColor={'#669FCF'}
                            onClick={onClickSearch}
                        >
                            <p className={classes.textSearchButton}>Tìm kiếm</p>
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
                    <Grid item xs={12} sm={6} md={6} lg={3}>
                        <SelectFieldSearch
                            name='kpi_unit'
                            control={control}
                            placeholder={t('tat_ca')}
                            label={'Đơn vị tính'}
                            error=''
                            value={filters.kpi_unit}
                            setValue={(val) => updateFilter('kpi_unit', val)}
                            dataOption={uomDataList}
                            onChangeSearch={_.debounce(onChangeSearch, 100)}
                            isSearching={isSearching}
                            labelMarginBottom={12}
                        />
                    </Grid>

                    <Grid item xs={12} sm={6} md={6} lg={3}>
                        <SelectFieldSearch
                            name='attribute'
                            control={control}
                            placeholder={t('tat_ca')}
                            label={'Thuộc tính'}
                            error=''
                            value={filters.attribute}
                            setValue={(val) => updateFilter('attribute', val)}
                            dataOption={attributeDataList}
                            onChangeSearch={_.debounce(onChangeSearch, 100)}
                            isSearching={isSearching}
                            labelMarginBottom={12}
                        />
                    </Grid>

                    <Grid item xs={12} sm={6} md={6} lg={3}>
                        <SelectFieldSearch
                            name='attributeValue'
                            control={control}
                            placeholder={t('tat_ca')}
                            label={'Giá trị thuộc tính'}
                            error=''
                            value={filters.attributeValue}
                            setValue={(val) => updateFilter('attributeValue', val)}
                            dataOption={attributeValueDataList}
                            onChangeSearch={_.debounce(onChangeSearch, 100)}
                            isSearching={isSearching}
                            labelMarginBottom={12}
                        />
                    </Grid>

                    <Grid item xs={12} sm={6} md={6} lg={3}>
                        <SelectFieldSearch
                            name='userCreate'
                            error=''
                            control={control}
                            label={'Người tạo'}
                            placeholder={t('tat_ca')}
                            value={filters.userCreate}
                            setValue={(val) => updateFilter('userCreate', val)}
                            dataOption={usersCreateDataList}
                            onChangeSearch={_.debounce(onChangeSearch, 100)}
                            isSearching={isSearching}
                            labelMarginBottom={12}
                        />
                    </Grid>
                </Grid>

                <Grid container spacing={2} style={{ marginBottom: 12 }}>
                    <Grid item xs={12} sm={6} md={6} lg={3}>
                        <Box>
                            <Typography style={{ fontSize: 14, color: '#151515', fontWeight: 500, marginBottom: 12 }}>{'Ngày tạo'}</Typography>
                            <RangeDateCustomize
                                value={filters.createDate}
                                onChange={(val) => updateFilter('createDate', val)}
                                placeHolder={'dd/mm/yyyy - dd/mm/yyyy'}
                            />
                        </Box>
                    </Grid>

                    <Grid item xs={12} sm={6} md={6} lg={3}>
                        <SelectFieldSearch
                            name={'assignment_code'}
                            placeholder={t('tat_ca')}
                            label="Mã giao việc"
                            control={control}
                            error=''
                            dataOption={isSearching ? [] : listConvertSearchAssignCode}
                            onChangeSearch={_.debounce(onChangeSearch, 100)}
                            isSearching={isSearching}
                            value={filters.assignment_code}
                            setValue={(val) => updateFilter('assignment_code', val)}
                            isClearable={true}
                            labelMarginBottom={12}
                        />
                    </Grid>

                    <Grid item xs={12} sm={6} md={6} lg={3}>
                        <SelectFieldSearch
                            name='implement'
                            error=''
                            control={control}
                            label={'Người tạo'}
                            placeholder={t('tat_ca')}
                            value={filters.implement}
                            setValue={(val) => updateFilter('implement', val)}
                            dataOption={usersImplementDataList}
                            onChangeSearch={_.debounce(onChangeSearch, 100)}
                            isSearching={isSearching}
                            labelMarginBottom={12}
                        />
                    </Grid>

                    <Grid item xs={12} sm={6} md={6} lg={3}></Grid>
                </Grid>

                <div className={classes.boxButtonFilter}>
                    <Button size='small'
                            variant='outline'
                            width={105}
                            onClick={resetFilters}
                            disabled={getActiveFilterCount() === 0}
                    >
                        <p className={classes.textSearchButton}>Làm mới</p>
                    </Button>
                    <Button
                        size='small'
                        width={105}
                        backgroundColor={'#669FCF'}
                        onClick={handleFilterClose}
                        disabled={getActiveFilterCount() === 0}
                    >
                        <p className={classes.textSearchButton}>Áp dụng</p>
                    </Button>
                </div>
            </Popover>
        </Box>
    );
};

export default FilterMapping;