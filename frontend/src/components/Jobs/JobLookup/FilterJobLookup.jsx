import SelectFieldSearch from '@commons/SelectFieldSearch';
import { yupResolver } from '@hookform/resolvers/yup';
import { Box, Grid, Typography } from '@material-ui/core';
import Popover from '@newCommon/Popover';
import React, { useRef, useEffect, useMemo, useState, useCallback  } from 'react';
import { useForm } from 'react-hook-form';
import useStyles from './styles';
import { commonApi } from '@services/apis/common';
import { getUserInfoAruze } from '@commons/storage';
import { RangeDateCustomize } from '@commons/RangeDateSelect';
import { searchApi } from '@services/apis/search';
import * as _ from 'lodash';
import InputSearchComponent from '@commons/InputSearchComponent';
import { getListDepartmentApi } from '@services/apis/department';
import { getListRequestTypesApi } from '@services/apis/configurationTopic';
import { convertDataList, convertDataListDescription, formatDataValueToId } from '@constants/shared';
import AutoSelect from '@commons/AutoSelect';
import SelectionProjectFilter from '@commons/share/SelectionProjectFilter';
import { useTranslation } from 'react-i18next';
import icons from '@assets/icon';
import ButtonIcon from '@commons/Button/ButtonIcon';
import Button from '@newCommon/Button';
import debounce from 'lodash/debounce';
import { statusOptions,
    stateOptions,
    stateWorkOptions,
    stateProfileOptions,
    importantOptions,
    jobOptions,
    primitiOptions,
    natureOptions
} from '@constants/options';

const FilterJobLookup = props => {
    const { handSearch, setFilterCondition, isRedirectSummary } = props;
    const classes = useStyles();
    const {t } = useTranslation();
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
    const [projectData, setProjectData] = useState([]);
    const [usersDataAssgin, setUsersDataAssgin] = useState([]);
    const [usersDataImplement, setUsersDataImplement] = useState([]);
    // cache danh sách đầy đủ để khôi phục khi xoá keyword
    const [usersDataAssignAll, setUsersDataAssignAll] = useState([]);
    const [usersDataImplementAll, setUsersDataImplementAll] = useState([]);
    const [departments, setDepartments] = useState([]);
    const [departmentsAll, setDepartmentsAll] = useState([]);
    const [dataSearchListType, setDataSearchListType] = useState([]);
    const [dataListType, setDataListType] = useState([]);
    const [dataSearchType, setDataSearchType] = React.useState();
    const [isSearchSuccess, setIsSearchSuccess] = useState(false);
    const [isSearching, setIsSearching] = useState(false);
    const [isFilterPopupOpen, setIsFilterPopupOpen] = useState(false);
    const stateConfig = {
        excludedIds: [6, 8, 9, 12, 13, 14]
    };

    const initialFilters = (isRedirectSummary, stateOptions) => ({
        contentSearch: '',
        criticalLevel: '',
        workType: '',
        // primity: '',
        createDate: [],
        processDate: [],
        deadline: [],
        departmentApprove: [],
        departmentImplement: [],
        assign: '',
        implement: '',
        typeId: '',
        project: [],
        nature: '',
        status: '',
        state: !isRedirectSummary
            ? []
            : []
    });

    const [filters, setFilters] = useState(initialFilters(isRedirectSummary, stateOptions));

    const updateFilter = (key, value) => {
        setFilters(prev => ({ ...prev, [key]: value }));
    };

    const resetFilters = () => {
        setFilters(initialFilters(isRedirectSummary, stateOptions));
        // Khôi phục danh sách người dùng đầy đủ sau khi làm mới
        setUsersDataAssgin(usersDataAssignAll);
        setUsersDataImplement(usersDataImplementAll);
    };

    useEffect(() => {
        const condition = {
            type: filters.workType ? filters.workType.key : undefined,
            default_impact: filters.criticalLevel ? filters.criticalLevel.key : undefined,
            keyword: filters.contentSearch,
            create_uid: filters.assign ? filters.assign.id : undefined,
            user_id: filters.implement ? filters.implement.id : undefined,
            // default_urgency: filters.primity ? filters.primity.key : undefined,
            status: filters.state?.length > 0 ? filters.state.map(val => val.key) : undefined,
            create_date: filters.createDate && filters.createDate.length > 0 ? filters.createDate.map(val => val.format('YYYY-MM-DD')) : undefined,
            process_date: filters.processDate && filters.processDate.length > 0 ? filters.processDate.map(val => val.format('YYYY-MM-DD')) : undefined,
            task_type: filters.nature ? filters.nature.key : undefined,
            over_deadline: filters.status ? filters.status.key : undefined,
            deadline_date: filters.deadline && filters.deadline.length > 0 ? filters.deadline.map(val => val.format('YYYY-MM-DD')) : undefined,
            author_department_ids: filters.departmentApprove && filters.departmentApprove?.length > 0 ? filters.departmentApprove.map(val => val.id) : undefined,
            assign_department_ids: filters.departmentImplement && filters.departmentImplement?.length > 0 ? filters.departmentImplement.map(val => val.id) : undefined,
            project_id: filters.project?.length > 0 ? filters.project.map(i => +i.id) : undefined,
            request_type_id: filters.typeId ? filters.typeId.id : undefined,
        };
        setFilterCondition(condition);
    }, [filters]);

    // Lấy thông tin dự án, user
    useEffect(() => {
        // User
        const payloadUsers = {
            data: {
                login: userInfo.login,
                params: {
                    limit: 20,
                    page: 1
                },
            },
            key: 'res.users',
            method: 'get_users',
        };
        const usersRequest = commonApi(payloadUsers);
        // Project
        const payloadProjects = {
            data: {
                login: userInfo.login,
                params: {
                    args: [],
                    limit: 20,
                },
            },
            key: 'bas.project.management',
            method: 'search',
        };
        const projectsRequest = commonApi(payloadProjects);
        const payloadDepartment = {
            login: userInfo.login,
            limit: 20,
            page: 1,
        };
        const departmentRequest = getListDepartmentApi(payloadDepartment);

        getListRequestTypesApi({
            login: userInfo?.login,
            type_menu: 'cms',
            service_ids: [],
            limit: 20, // optional,
            page: 1, // optional
            sort: 'code'
        }) .then((response) => {
                const { result = {} } = response?.data;
                const { RESULT = '', DATA = [] } = result;
                if (RESULT === 'SUCCESS') {
                    const newArr = convertDataList(DATA);
                    setDataListType(newArr);
                }
        })
        .catch((err) => {
            console.error(err);
        });
        Promise.all([usersRequest, projectsRequest, departmentRequest]).then(res => {
            const lstUsers = res[0].data.result.DATA.records.map(val => {
                const temp = {
                    id: val.id,
                    value: val.id,
                    label: val?.name && val?.work_email ? `${val.name} (${val.work_email})` : val.name
                };
                return temp;
            });
            setUsersDataAssgin(lstUsers);
            setUsersDataImplement(lstUsers);
            setUsersDataAssignAll(lstUsers);
            setUsersDataImplementAll(lstUsers);
            const lstProject = res[1].data.result.DATA.records.map(val => {
                const temp = {
                    id: val.id,
                    value: val.id,
                    label: val.name
                };
                return temp;
            });
            setProjectData(lstProject);
            setDepartments(convertDataListDescription(res[2].data.result.list_department));
            setDepartmentsAll(convertDataListDescription(res[2].data.result.list_department));
        });
    }, []);

    //lấy thông tin chức năng nhiệm vụ
    useEffect(() => {
        if (dataSearchType && !_.isEmpty(dataSearchType?.keyword)) {
            setIsSearching(true);
            const timeOutId = setTimeout(() => {
                getListRequestTypesApi(dataSearchType)
                    .then((response) => {
                        const { result = {} } = response?.data;
                        const { RESULT = '', DATA = [] } = result;
                        if (RESULT === 'SUCCESS') {
                            const newArr = convertDataList(DATA);
                            setDataSearchListType(newArr);
                        }
                    })
                    .catch((err) => {
                        console.error(err);
                    })
                    .finally(() => {
                        setIsSearchSuccess(true);
                        setIsSearching(false);
                    });
            }, 700);
            return () => clearTimeout(timeOutId);
        }
    }, [dataSearchType]); 

    const listOptionsType =
        !_.isEmpty(dataSearchListType) && isSearchSuccess ? dataSearchListType : dataListType;

    const onChangeSearch = ({ fieldName, inputValue }) => {
        if (fieldName === 'implement' || fieldName === 'assign') {
            // nếu rỗng (null/undefined/'') hoặc chỉ khoảng trắng: khôi phục danh sách gốc và dừng ở đây
            const keyword = _.trim(String(inputValue ?? ''));
            if (_.isEmpty(keyword)) {
                if (fieldName === 'implement') setUsersDataImplement(usersDataImplementAll);
                if (fieldName === 'assign') setUsersDataAssgin(usersDataAssignAll);
                setIsSearching(false);
                return;
            }
            setIsSearching(true);
            const payloadUsers = {
                data: {
                    login: userInfo.login,
                    params: {
                        name: keyword,
                        limit: 20,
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
                if (fieldName === 'implement') setUsersDataImplement(lstUsers);
                if (fieldName === 'assign') setUsersDataAssgin(lstUsers);
            })
            .catch(err => {
                console.error(err);
            })
            .finally(() => {
                setIsSearching(false);
            });
        }
        if (fieldName === 'departmentApprove' || fieldName === 'departmentImplement') {
            if (_.isEmpty(inputValue)) {
                setDepartments(departmentsAll);
                setIsSearching(false);
                return;
            }

            setIsSearching(true);
            const param = {
                key_word: inputValue,
                limit: 20,
                login: userInfo.login,
                model: 'hr.department',
                page: 1
            };
            searchApi(param).then(res => {
                const result = res?.data?.result;
                if (result.RESULT === 'SUCCESS') {
                    setDepartments(convertDataListDescription(result.list_result));
                }
            }).catch(err => {
                console.error(err);
            })
            .finally(() => {
                setIsSearching(false);
            });
        }
        if (fieldName === 'request_type_id') {
            if(_.isEmpty(inputValue)){
                setDataSearchListType([]);
                setIsSearchSuccess(false);
            }
            return setDataSearchType({
                limit: 20,
                page: 1,
                login: userInfo?.login,
                type_menu: 'cms',
                service_ids: [],
                keyword: inputValue,
                sort: 'code'
            });
        }
    };

    // Khi click nút X (clear) trên SelectFieldSearch, value sẽ về null nhưng không gọi onChangeSearch.
    // Theo dõi giá trị filters để khôi phục danh sách đầy đủ.
    useEffect(() => {
        if (!filters.implement) {
            setUsersDataImplement(usersDataImplementAll);
        }
    }, [filters.implement, usersDataImplementAll]);

    useEffect(() => {
        if (!filters.assign) {
            setUsersDataAssgin(usersDataAssignAll);
        }
    }, [filters.assign, usersDataAssignAll]);
    
    // flexible attribute values
    const handleProjectManagement = (value, item, options) => {
        const valueIds = formatDataValueToId(value.filter((i) => i.id !== 0));
        const dataIds = formatDataValueToId(options);
        const isEqual = _.isEqual(valueIds,dataIds);

        if(item?.id === 0 && !isEqual){
           return updateFilter('project', options);
        }

        if(item?.id === 0 && isEqual){
            return updateFilter('project', []);
        }
        updateFilter('project', value);
    };

    // flexible attribute values
    const handleSetState = (value, item) => {
        const valueIds = formatDataValueToId(value.filter((i) => i.id !== 0));
        const dataIds = formatDataValueToId(stateOptions);
        const isEqual = _.isEqual(valueIds,dataIds);

        if(item?.id === 0 && !isEqual){
           return updateFilter('state', stateOptions);
        }

        if(item?.id === 0 && isEqual){
            return updateFilter('state', []);
        }
        updateFilter('state', value);
    };

    const dataOptionsState = useMemo(() =>{
    
        switch (filters.workType?.key) {
            case 'task':
                return stateWorkOptions;
            case 'service_desk':
                return stateWorkOptions;
            case 'cms':
                return stateProfileOptions;
            default:
                return stateOptions;
        }
    },[filters.workType]);

    const handleChangeWorkType = (value) => {
        updateFilter('workType', value);
        updateFilter('state', []);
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
        // 'primity',
        'assign',
        'implement',
        'typeId',
        'nature',
        'status',
    ];

    const arrayFilterKeys = [
        'createDate',
        'processDate',
        'deadline',
        'departmentApprove',
        'departmentImplement',
        'project',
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
                            <InputSearchComponent
                                name='contentSearch'
                                error=''
                                control={control}
                                title={t('ten_cong_viec')}
                                placeholder={t('nhap_ten_cong_viec')}
                                value={filters.contentSearch}
                                setValue={(val) => updateFilter('contentSearch', val)}
                                dataOption={[]}
                                handleSearch={handSearch}
                                labelMarginBottom={12}
                            />
                        </Grid>

                        <Grid item xs={12} sm={6} md={6} lg={3}>
                            <SelectFieldSearch
                                name='type_work'
                                error=''
                                control={control}
                                label={t('phan_loai_thong_tin')}
                                placeholder={t('tat_ca')}
                                value={filters.criticalLevel}
                                setValue={(val) => updateFilter('criticalLevel', val)}
                                dataOption={importantOptions}
                                labelMarginBottom={12}
                            />
                        </Grid>

                        <Grid item xs={12} sm={6} md={6} lg={3}>
                            <SelectFieldSearch
                                name='type_work'
                                error=''
                                control={control}
                                label={'Hình thức'}
                                placeholder={t('tat_ca')}
                                value={filters.workType}
                                setValue={handleChangeWorkType}
                                dataOption={jobOptions}
                                labelMarginBottom={12}
                            />
                        </Grid>

                        <Grid item xs={12} sm={6} md={6} lg={3}>
                            <Typography style={{ fontSize: 14, color: '#151515', fontWeight: 500, marginBottom: 12 }}>
                                {t('trang_thai')}
                            </Typography>
                            <AutoSelect
                                dataOption={dataOptionsState}
                                listSelected={filters.state}
                                setListSelected={(value, item) => handleSetState(value, item)}
                                placeholder={'Tất cả'}
                                handleChangeSearch={() => {}}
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
                    {/*<Grid item xs={12} sm={6} md={6} lg={3}>*/}
                    {/*    <SelectFieldSearch*/}
                    {/*        name='primity'*/}
                    {/*        error=''*/}
                    {/*        control={control}*/}
                    {/*        label={t('muc_do_uu_tien')}*/}
                    {/*        placeholder={t('tat_ca')}*/}
                    {/*        value={filters.primity}*/}
                    {/*        setValue={(val) => updateFilter('primity', val)}*/}
                    {/*        dataOption={primitiOptions}*/}
                    {/*    />*/}
                    {/*</Grid>*/}

                    <Grid item xs={12} sm={6} md={6} lg={3}>
                        <Box>
                            <Typography style={{ fontSize: 14, color: '#151515', fontWeight: 500, marginBottom: 12 }}>{t('ngay_tao')}</Typography>
                            <RangeDateCustomize
                                value={filters.createDate}
                                onChange={(val) => updateFilter('createDate', val)}
                                placeHolder={'dd/mm/yyyy - dd/mm/yyyy'}
                            />
                        </Box>
                    </Grid>

                    <Grid item xs={12} sm={6} md={6} lg={3}>
                        <Box>
                            <Typography style={{ fontSize: 14, color: '#151515', fontWeight: 500, marginBottom: 12 }}>{t('ngay_xu_ly')}</Typography>
                            <RangeDateCustomize
                                value={filters.processDate}
                                onChange={(val) => updateFilter('processDate', val)}
                                placeHolder={'dd/mm/yyyy - dd/mm/yyyy'}
                            />
                        </Box>
                    </Grid>

                    <Grid item xs={12} sm={6} md={6} lg={3}>
                        <Box>
                            <Typography style={{ fontSize: 14, color: '#151515', fontWeight: 500, marginBottom: 12 }}>{t('deadline')}</Typography>
                            <RangeDateCustomize
                                value={filters.deadline}
                                onChange={(val) => updateFilter('deadline', val)}
                                placeHolder={'dd/mm/yyyy - dd/mm/yyyy'}
                            />
                        </Box>
                    </Grid>

                    <Grid item xs={12} sm={6} md={6} lg={3}>
                        <SelectFieldSearch
                            name='status'
                            error=''
                            control={control}
                            label={t('tinh_trang')}
                            placeholder={t('tat_ca')}
                            value={filters.status}
                            setValue={(val) => updateFilter('status', val)}
                            dataOption={statusOptions}
                            labelMarginBottom={12}
                        />
                    </Grid>
                </Grid>

                <Grid container spacing={2} style={{ marginBottom: 12 }}>
                    <Grid item xs={12} sm={6} md={6} lg={3}>
                        <SelectFieldSearch
                            isMulti
                            name='departmentApprove'
                            error=''
                            control={control}
                            label={t('don_vi_yeu_cau')}
                            placeholder={t('tat_ca')}
                            value={filters.departmentApprove}
                            setValue={(val) => updateFilter('departmentApprove', val)}
                            dataOption={departments}
                            isSearching={isSearching}
                            onChangeSearch={_.debounce(onChangeSearch, 200)}
                            onBlur={() => setDepartments(departmentsAll)}
                            labelMarginBottom={12}
                        />
                    </Grid>

                    <Grid item xs={12} sm={6} md={6} lg={3}>
                        <SelectFieldSearch
                            isMulti
                            name='departmentImplement'
                            error=''
                            control={control}
                            label={t('don_vi_thuc_hien')}
                            placeholder={t('tat_ca')}
                            value={filters.departmentImplement}
                            setValue={(val) => updateFilter('departmentImplement', val)}
                            dataOption={departments}
                            isSearching={isSearching}
                            onChangeSearch={_.debounce(onChangeSearch, 200)}
                            onBlur={() => setDepartments(departmentsAll)}
                            labelMarginBottom={12}
                        />
                    </Grid>

                    <Grid item xs={12} sm={6} md={6} lg={3}>
                        <SelectFieldSearch
                            name='assign'
                            error=''
                            control={control}
                            label={t('nguoi_yeu_cau')}
                            placeholder={t('tat_ca')}
                            value={filters.assign}
                            setValue={(val) => updateFilter('assign', val)}
                            dataOption={usersDataAssgin}
                            onChangeSearch={_.debounce(onChangeSearch, 700)}
                            isSearching={isSearching}
                            labelMarginBottom={12}
                        />
                    </Grid>

                    <Grid item xs={12} sm={6} md={6} lg={3}>
                        <SelectFieldSearch
                            name='implement'
                            error=''
                            control={control}
                            label={t('nguoi_thuc_hien')}
                            placeholder={t('tat_ca')}
                            value={filters.implement}
                            setValue={(val) => updateFilter('implement', val)}
                            dataOption={usersDataImplement}
                            onChangeSearch={_.debounce(onChangeSearch, 700)}
                            isSearching={isSearching}
                            labelMarginBottom={12}
                        />
                    </Grid>
                </Grid>

                <Grid container spacing={2} style={{ marginBottom: 12 }}>
                    <Grid item xs={12} sm={6} md={6} lg={3}>
                        <SelectFieldSearch
                            name='request_type_id'
                            error=''
                            control={control}
                            label={t('chuc_nang_nhiem_vu')}
                            placeholder={t('tat_ca')}
                            value={filters.typeId}
                            setValue={(val) => updateFilter('typeId', val)}
                            dataOption={isSearching ? [] : _.uniqBy(listOptionsType, 'id')}
                            onChangeSearch={_.debounce(onChangeSearch, 700)}
                            isSearching={isSearching}
                            labelMarginBottom={12}
                        />
                    </Grid>

                    <Grid item xs={12} sm={6} md={6} lg={3}>
                        <SelectionProjectFilter
                            control={control}
                            listSelected={filters.project}
                            setListSelected={(value, item, options) => handleProjectManagement(value, item, options)}
                        />
                    </Grid>

                    <Grid item xs={12} sm={6} md={6} lg={3}>
                        <SelectFieldSearch
                            name='nature'
                            error=''
                            control={control}
                            label={t('tinh_chat')}
                            placeholder={t('tat_ca')}
                            value={filters.nature}
                            setValue={(val) => updateFilter('nature', val)}
                            dataOption={natureOptions}
                            labelMarginBottom={12}
                        />
                    </Grid>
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

export default FilterJobLookup;