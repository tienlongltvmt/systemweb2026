import SelectFieldSearch from '@commons/SelectFieldSearch';
import { yupResolver } from '@hookform/resolvers/yup';
import { Box, Grid, Typography } from '@material-ui/core';
import CustomPopover from '@newCommon/CustomPopover';
import React, { useRef, useEffect, useMemo, useState, useCallback  } from 'react';
import { useForm, Controller } from 'react-hook-form';
import useStyles from './styles';
import { commonApi } from '@services/apis/common';
import { getUserInfoAruze, getStatusListSummary } from '@commons/storage';
import { RangeDateCustomize } from '@commons/RangeDateSelect';
import { searchApi } from '@services/apis/search';
import * as _ from 'lodash';
import InputSearchComponent from '@commons/InputSearchComponent';
import { getListDepartmentApi } from '@services/apis/department';
import { getListRequestTypesApi } from '@services/apis/configurationTopic';
import { convertDataList, convertDataListDescription, formatDataValueToId } from '@constants/shared';
// import AutoSelect from '@commons/AutoSelect';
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
import CheckListField from '@newCommon/CheckListField';
import NewTopicTreeSelect from '@commons/NewTopicTreeSelect';
import SelectWithPagination from '@commons/Pagination/components/SelectWithPagination';
import { useLocation } from 'react-router';
import { PATH_ROUTE } from '@constants/pathRoute';
import { axiosBodyToAPI } from '@services/axiosServices';
import { API_END_POINT } from '@services/types/apiEndPoint';

// Mapping giữa column ID và filter field
const COLUMN_FILTER_MAP = {
    // Filter cơ bản
    4: 'workType',             // Hình thức
    5: 'contentSearch',        // Tên công việc -> Tiêu đề
    8: 'criticalLevel',        // Phân loại thông tin
    20: 'state',               // Trạng thái
    // Filter nâng cao
    10: 'nature',              // Tính chất
    11: 'departmentApprove',   // Đơn vị yêu cầu
    12: 'deadline',            // Deadline
    15: 'departmentImplement', // Đơn vị thực hiện
    16: 'project',             // Dự án
    18: 'assign',              // Người tạo
    19: 'createDate',          // Ngày tạo
    21: 'implement',           // Người thực hiện
};

const FilterJobLookup = props => {
    const { handSearch, setFilterCondition, isRedirectSummary, selectedColumnIds = [] } = props;
    const classes = useStyles();
    const {t } = useTranslation();
    const userInfo = getUserInfoAruze();
    const location = useLocation();
    const isKpiRequests = location.pathname === PATH_ROUTE.kpiRequests;
    
    // Kiểm tra xem filter có nên hiển thị không dựa vào cột được chọn
    const isFilterVisible = (filterName) => {
        // Tìm column ID tương ứng với filter
        const columnId = Object.keys(COLUMN_FILTER_MAP).find(
            key => COLUMN_FILTER_MAP[key] === filterName
        );
        // Nếu không có mapping hoặc cột được chọn thì hiển thị
        if (!columnId) return true;
        return selectedColumnIds.includes(Number(columnId));
    };
    const {
        formState: { errors },
        handleSubmit,
        control,
    } = useForm({
        resolver: yupResolver({}),
    });
    const containerRef = useRef(null);
    const filterButtonRef = useRef(null);
    const [anchorEl, setAnchorEl] = React.useState(null);
    const [groupWidth, setGroupWidth] = useState(undefined);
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
    const open = Boolean(anchorEl);
    const id = open ? 'filter-job-advanced' : undefined;
    
    // Callback để nhận groupWidth từ CustomPopover
    const handleGroupWidthChange = (width) => {
        setGroupWidth(width);
    };
    const stateConfig = {
        excludedIds: [6, 8, 9, 12, 13, 14]
    };

    const initialFilters = (isRedirectSummary, stateOptions, isKpiRequests = false) => {
        // Tìm option "Chờ tiếp nhận" (id: 1, key: 'started')
        // Tìm trong stateOptions hoặc stateWorkOptions (vì cả 2 đều có option này)
        const waitingReceiveOption = stateOptions.find(opt => opt.id === 1 && opt.key === 'started') 
            || stateWorkOptions.find(opt => opt.id === 1 && opt.key === 'started');
        
        return {
            contentSearch: '',
            criticalLevel: '',
            workType: '',
            // primity: '',
            createDate: [],
            // processDate: [],
            deadline: [],
            departmentApprove: [],
            departmentImplement: [],
            assign: '',
            implement: '',
            typeId: '',
            project: [],
            nature: '',
            status: '',
            state: isKpiRequests && waitingReceiveOption
                ? [waitingReceiveOption] // Mặc định "Chờ tiếp nhận" khi isKpiRequests = true
                : !isRedirectSummary
                    ? []
                    : [],
            categoryId: null, // Filter cho KPI requests
        };
    };

    const [filters, setFilters] = useState(initialFilters(isRedirectSummary, stateOptions, isKpiRequests));
    const [allCategoryIds, setAllCategoryIds] = useState([]); // Lưu tất cả category IDs mặc định
    const shouldTriggerSearchRef = useRef(false); // Flag để trigger search sau khi state thay đổi

    // Bind statusList từ Summary khi redirect
    useEffect(() => {
        if (isRedirectSummary) {
            const statusList = getStatusListSummary();
            if (statusList && Array.isArray(statusList) && statusList.length > 0) {
                // Mapping label từ Summary sang key trong stateOptions
                const labelToKeyMap = {
                    'Chờ xác nhận': 'waiting_done',
                    'Đang thực hiện': 'doing',
                    'Thực hiện lại': 'refuse_done',
                    'Hoàn thành': 'closed',
                    'Huỷ': 'flag_cancel',
                    'Từ chối': 'flag_reject'
                };
                
                // Map statusList sang format của stateOptions
                // Yêu cầu mới: nếu click thẻ "Cần tiếp nhận" trên Dashboard
                // thì trên màn Tra cứu sẽ lọc cả "Cần tiếp nhận" (need_receive)
                // và "Chờ tiếp nhận" (started)
                const mappedStates = statusList
                    .flatMap(item => {
                        if (item.label === 'Cần tiếp nhận') {
                            return stateOptions.filter(
                                opt => opt.key === 'need_receive' || opt.key === 'started'
                            );
                        }
                        const key = labelToKeyMap[item.label];
                        if (key) {
                            return stateOptions.filter(opt => opt.key === key);
                        }
                        return [];
                    })
                    .filter(Boolean);
                
                if (mappedStates.length > 0) {
                    updateFilter('state', mappedStates);
                }
            }
        }
    }, [isRedirectSummary]);

    const updateFilter = (key, value) => {
        setFilters(prev => ({ ...prev, [key]: value }));
    };

    const resetFilters = () => {
        setFilters(initialFilters(isRedirectSummary, stateOptions, isKpiRequests));
        // Khôi phục danh sách người dùng đầy đủ sau khi làm mới
        setUsersDataAssgin(usersDataAssignAll);
        setUsersDataImplement(usersDataImplementAll);
    };

    // API function để lấy danh sách category cho KPI - memoize để tránh re-create
    const getCategoryListForKpi = useCallback(async (payload) => {
        return axiosBodyToAPI('POST', `${API_END_POINT}/v2/common/request.category/get_list_for_kpi`, payload);
    }, []);

    // Memoize apiConfig để tránh re-create mỗi lần render
    const categoryApiConfig = useMemo(() => ({
        customApi: getCategoryListForKpi,
        transformData: (response) => {
            const records = response?.data?.result?.DATA || [];
            return records.map(item => ({
                id: item.id,
                value: item.id,
                label: item.code ? `[${item.code}] - ${item.name}` : item.name,
                data: item
            }));
        },
        buildParams: (page, limit, search) => ({
            login: userInfo?.login,
            params: {
                sort: "name asc",
                filter_conditions: search ? { keyword: search } : {}
            }
        }),
        errorMessage: 'Đã có lỗi khi lấy danh sách loại công việc'
    }), [getCategoryListForKpi, userInfo?.login]);

    // Fetch toàn bộ category IDs khi mount (chỉ khi isKpiRequests = true)
    useEffect(() => {
        if (isKpiRequests) {
            const fetchAllCategoryIds = async () => {
                try {
                    const payload = {
                        login: userInfo?.login,
                        params: {
                            sort: "name asc",
                            filter_conditions: {}
                        }
                    };
                    const response = await getCategoryListForKpi(payload);
                    const records = response?.data?.result?.DATA || [];
                    const ids = records.map(item => item.id);
                    setAllCategoryIds(ids);
                } catch (error) {
                    console.error('Error fetching category list:', error);
                    setAllCategoryIds([]);
                }
            };
            fetchAllCategoryIds();
        } else {
            // Reset khi không phải KPI requests
            setAllCategoryIds([]);
        }
    }, [isKpiRequests, userInfo?.login]);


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
            // process_date: filters.processDate && filters.processDate.length > 0 ? filters.processDate.map(val => val.format('YYYY-MM-DD')) : undefined,
            task_type: filters.nature ? filters.nature.key : undefined,
            over_deadline: filters.status ? filters.status.key : undefined,
            deadline_date: filters.deadline && filters.deadline.length > 0 ? filters.deadline.map(val => val.format('YYYY-MM-DD')) : undefined,
            author_department_ids: filters.departmentApprove && filters.departmentApprove?.length > 0 ? filters.departmentApprove.map(val => val.id) : undefined,
            assign_department_ids: filters.departmentImplement && filters.departmentImplement?.length > 0 ? filters.departmentImplement.map(val => val.id) : undefined,
            project_id: filters.project?.length > 0 ? filters.project.map(i => +i.id) : undefined,
            request_type_id: filters.typeId ? filters.typeId.id : undefined,
        };

        // Chỉ thêm category_id và category_ids khi isKpiRequests = true
        if (isKpiRequests) {
            // Giữ nguyên category_id (single)
            condition.category_id = filters.categoryId ? (filters.categoryId.id || filters.categoryId.value) : undefined;
            
            // Bổ sung thêm category_ids (array)
            // 1. Khi user chọn category: category_ids = [id được chọn] (chỉ 1 ID) - ƯU TIÊN CAO NHẤT
            // Kiểm tra cả null và undefined để đảm bảo chính xác
            const hasSelectedCategory = filters.categoryId !== null && 
                                       filters.categoryId !== undefined && 
                                       (filters.categoryId.id || filters.categoryId.value);
            
            if (hasSelectedCategory) {
                const selectedId = filters.categoryId.id || filters.categoryId.value;
                condition.category_ids = [selectedId];
            } 
            // 2. Khi load lần đầu (chưa chọn): category_ids = allCategoryIds (tất cả IDs từ API)
            // Chỉ set allCategoryIds khi chưa chọn category và đã fetch xong
            else if (allCategoryIds.length > 0) {
                condition.category_ids = allCategoryIds;
            }
        }

        setFilterCondition(condition);
        
        // Nếu flag được set, chỉ reset flag, không gọi handSearch ở đây
        // Component cha sẽ tự động gọi search khi filterCondition.status thay đổi
        if (shouldTriggerSearchRef.current) {
            shouldTriggerSearchRef.current = false;
        }
    }, [filters, isKpiRequests, allCategoryIds]);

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


    // Popover handlers
    const handleFilterClick = () => {
        const el = filterButtonRef.current;
        if (el) {
            if (open) {
                setAnchorEl(null);
            } else {
                setAnchorEl(el);
            }
        }
    };

    const handleFilterClose = () => setAnchorEl(null);

    const handleApplyFilter = () => {
        handSearch();
        setAnchorEl(null);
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
        // 'processDate',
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
                  className='filter-area'
            >
                {/* Item Basic Filter */}
                <Grid item xs={12} sm={12} md={12} lg={10}>
                    <Grid container spacing={2} className='group-input' style={{flexWrap: 'nowrap'}}>
                        {isFilterVisible('contentSearch') && (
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
                        )}

                        {isFilterVisible('criticalLevel') && (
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
                        )}

                        {isFilterVisible('workType') && (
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
                        )}

                        {isFilterVisible('state') && (
                            <Grid item xs={12} sm={6} md={6} lg={3}>
                                <CheckListField
                                    options={dataOptionsState}
                                    value={filters.state}
                                    onApply={(vals) => {
                                        // Set flag để trigger search sau khi filterCondition được cập nhật
                                        shouldTriggerSearchRef.current = true;
                                        // Cập nhật filters state - useEffect sẽ tự động cập nhật filterCondition và gọi handSearch
                                        updateFilter('state', vals);
                                    }}
                                    hasSelectAll={true}
                                    isLoading={false}
                                    label={t('trang_thai')}
                                    labelProps={{ marginBottom: 12 }}
                                />
                            </Grid>
                        )}

                        {isKpiRequests && (
                            <Grid item xs={12} sm={6} md={6} lg={3}>
                                <SelectWithPagination
                                    name="categoryId"
                                    control={control}
                                    label="Loại công việc"
                                    placeholder="Chọn loại công việc"
                                    value={filters.categoryId}
                                    setValue={(val) => updateFilter('categoryId', val)}
                                    apiConfig={categoryApiConfig}
                                    immediate={false}
                                    labelMarginBottom={12}
                                />
                            </Grid>
                        )}                        
                    </Grid>
                </Grid>

                {/* Button Filter and Search */}
                <Grid item xs={12} sm={12} md={12} lg={2} className={classes.buttonContainer}>
                    <Typography>&nbsp;</Typography>
                    <Box className={classes.buttonGroup}>
                        <div className={classes.boxFilterSearchNumber}>{getActiveFilterCount()}</div>
                        <div ref={filterButtonRef}>
                            <ButtonIcon
                                iconSvg={icons.filterList}
                                titleTooltip={'Bộ lọc nâng cao'}
                                onClick={handleFilterClick}
                            />
                        </div>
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

            {/* CustomPopover filter nâng cao */}
            <CustomPopover
                id={id}
                open={open}
                anchorEl={anchorEl}
                onClose={handleFilterClose}
                anchorOrigin={{ vertical: 'bottom', horizontal: 'left' }}
                transformOrigin={{ vertical: 'top', horizontal: 'left' }}
                minWidth={groupWidth || 500}
                marginTop={6}
                paperPadding="28px 24px"
                onGroupWidthChange={handleGroupWidthChange}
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

                    {isFilterVisible('createDate') && (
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
                    )}

                    {/*<Grid item xs={12} sm={6} md={6} lg={3}>*/}
                    {/*    <Box>*/}
                    {/*        <Typography style={{ fontSize: 14, color: '#151515', fontWeight: 500, marginBottom: 12 }}>{t('ngay_xu_ly')}</Typography>*/}
                    {/*        <RangeDateCustomize*/}
                    {/*            value={filters.processDate}*/}
                    {/*            onChange={(val) => updateFilter('processDate', val)}*/}
                    {/*            placeHolder={'dd/mm/yyyy - dd/mm/yyyy'}*/}
                    {/*        />*/}
                    {/*    </Box>*/}
                    {/*</Grid>*/}

                    {isFilterVisible('deadline') && (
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
                    )}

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

                    {isFilterVisible('nature') && (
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
                    )}

                    <Grid item xs={12} sm={6} md={6} lg={3}>
                        <NewTopicTreeSelect
                            require={false}
                            handleChange={(val) => updateFilter('typeId', val)}
                            control={control}
                            typeProps={true}
                            name='request_type_id'
                            id='request_type_id'
                            textFieldStyle={{
                                marginTop: 12,
                                minHeight: 40,
                                height: 40,
                            }}
                            styleLabel={{
                                fontSize: 14,
                                fontWeight: 500,
                            }}
                        />
                    </Grid>

                    {isFilterVisible('project') && (
                        <Grid item xs={12} sm={6} md={6} lg={3}>
                            <SelectionProjectFilter
                                control={control}
                                listSelected={filters.project}
                                setListSelected={(value, item, options) => handleProjectManagement(value, item, options)}
                            />
                        </Grid>
                    )}

                    {isFilterVisible('assign') && (
                        <Grid item xs={12} sm={6} md={6} lg={3}>
                            <SelectWithPagination
                                name='assign'
                                error=''
                                control={control}
                                label={t('nguoi_yeu_cau')}
                                placeholder={t('tat_ca')}
                                value={filters.assign}
                                setValue={(val) => updateFilter('assign', val)}
                                apiConfig={{
                                    key: 'res.users',
                                    method: 'get_users',
                                    transformData: (response) => {
                                        const records = response?.data?.result?.DATA?.records || [];
                                        return records.map(val => ({
                                            id: val.id,
                                            value: val.id,
                                            label: val?.name && val?.work_email ? `${val.name} (${val.work_email})` : val.name,
                                        }));
                                    },
                                    buildParams: (page, limit, search) => ({
                                        limit,
                                        page,
                                        ...(search ? { name: search } : {}),
                                    }),
                                    errorMessage: 'Đã có lỗi khi lấy danh sách người yêu cầu'
                                }}
                                labelMarginBottom={12}
                            />
                        </Grid>
                    )}

                    {isFilterVisible('implement') && (
                        <Grid item xs={12} sm={6} md={6} lg={3}>
                            <SelectWithPagination
                                name='implement'
                                error=''
                                control={control}
                                label={t('nguoi_thuc_hien')}
                                placeholder={t('tat_ca')}
                                value={filters.implement}
                                setValue={(val) => updateFilter('implement', val)}
                                labelMarginBottom={12}
                                apiConfig={{
                                    key: 'res.users',
                                    method: 'get_users',
                                    transformData: (response) => {
                                        const records = response?.data?.result?.DATA?.records || [];
                                        return records.map(val => ({
                                            id: val.id,
                                            value: val.id,
                                            label: val?.name && val?.work_email ? `${val.name} (${val.work_email})` : val.name,
                                        }));
                                    },
                                    buildParams: (page, limit, search) => ({
                                        limit,
                                        page,
                                        ...(search ? { name: search } : {}),
                                    }),
                                    errorMessage: 'Đã có lỗi khi lấy danh sách người thực hiện'
                                }}
                            />
                        </Grid>
                    )}

                     {isFilterVisible('departmentApprove') && (
                        <Grid item xs={12} sm={6} md={6} lg={6}>
                            <SelectWithPagination
                                isMulti
                                name='departmentApprove'
                                error=''
                                control={control}
                                label={t('don_vi_yeu_cau')}
                                placeholder={t('tat_ca')}
                                value={filters.departmentApprove}
                                handleChange={(val) => updateFilter('departmentApprove', val)}
                                labelMarginBottom={12}
                                apiConfig={{
                                    customApi: getListDepartmentApi,
                                    transformData: (response) => {
                                        const records = response?.data?.result?.list_department || [];
                                        return records.map((val) => ({
                                            id: val.id,
                                            value: val.id,
                                            label: `[${val.code}] - ${val.name}`,
                                        }));
                                    },
                                    buildParams: (page, limit, search) => ({
                                        login: userInfo.login,
                                        limit,
                                        page,
                                        ...(search ? { key_word: search } : {}),
                                    }),
                                    errorMessage: 'Đã có lỗi khi lấy danh sách đơn vị',
                                }}
                            />
                        </Grid>
                    )}

                    {isFilterVisible('departmentImplement') && (
                        <Grid item xs={12} sm={6} md={6} lg={6}>
                            <SelectWithPagination
                                isMulti
                                name='departmentImplement'
                                error=''
                                control={control}
                                label={t('don_vi_thuc_hien')}
                                placeholder={t('tat_ca')}
                                value={filters.departmentImplement}
                                handleChange={(val) => updateFilter('departmentImplement', val)}
                                labelMarginBottom={12}
                                apiConfig={{
                                    customApi: getListDepartmentApi,
                                    transformData: (response) => {
                                        const records = response?.data?.result?.list_department || [];
                                        return records.map((val) => ({
                                            id: val.id,
                                            value: val.id,
                                            label: `[${val.code}] - ${val.name}`,
                                        }));
                                    },
                                    buildParams: (page, limit, search) => ({
                                        login: userInfo.login,
                                        limit,
                                        page,
                                        ...(search ? { key_word: search } : {}),
                                    }),
                                    errorMessage: 'Đã có lỗi khi lấy danh sách đơn vị',
                                }}
                            />
                        </Grid>
                    )}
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
                        onClick={handleApplyFilter}
                        disabled={getActiveFilterCount() === 0}
                    >
                        <p className={classes.textSearchButton}>Áp dụng</p>
                    </Button>
                </div>
            </CustomPopover>
        </Box>
    );
};

export default FilterJobLookup;