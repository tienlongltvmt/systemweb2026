import React, { useState, useEffect, useMemo, useCallback } from 'react';
import MainLayout from '@commons/MainLayout';
import FilterPlan from './FilterPlan';
import ActionsComponent from './ActionsComponent';
import CustomizedGroupTable from '@commons/CustomizedGroupTable';
import { columns } from './Column';
import getChildrenColumns from './ChildrenColumns';
import CustomizePagination from '@commons/CustomizePagination';
import { useDispatch, useSelector } from 'react-redux';
import * as settingCommonAction from '@services/actions/settingCommon';
import { PATH_ROUTE } from '@constants/pathRoute';
import {
    deletePlanAction,
    getPlanListAction,
    getNextPeriodAction,
} from '@services/actions/planList';
import { LoadingHelper } from '@helpers/index';
import './index.scss';
import { COMPONENT_TYPE } from '../constant';
import { useHistory } from 'react-router-dom';
import { getUserInfoAruze, getUserProfileLogin } from '@commons/storage';
import useToggle from '@newCommon/useToggle';
import { icons } from '@assets/index';
import CommonDialog from '@newCommon/Dialog';
import { Box, Typography } from '@material-ui/core';
import { getYearMonthFromPlanning, getYearMonthFromTermAndPlan } from '../helper';
import { convertDataList } from '@constants/shared';
import { checkCreatePlanApi, createNewVersionPlanApi } from '@services/apis/planListApi';
import { toastFail, toastSuccess } from '@commons/utils';
import PopupConfirm1 from '@components/PlanManagement/PlanList/PopupConfirm1';
import PopupConfirm2 from '@components/PlanManagement/PlanList/PopupConfirm2';
import PopupConfirm3 from '@components/PlanManagement/PlanList/PopupConfirm3';

export default function PlanList() {
    const dispatch = useDispatch();
    const userInfo = getUserInfoAruze();
    const userProfile = getUserProfileLogin();
    const history = useHistory();

    // -------- Filter --------
    const [searchParams, setSearchParams] = useState({
        searchText: '',
        unit: '',
        status: '',
        planning: '', // Giữ để backward compatibility
        term: null, // Kỳ năm
        plan: null, // Kỳ kế hoạch khai báo
        createDate: [], // ngày tạo (range)
        createUser: [], // người tạo (multi select)
    });

    // -------- Paging --------
    const [limit, setLimit] = useState(20);
    const [page, setPage] = useState(1);
    const [canSearchWhenSelectOption, setCanSearchWhenSelectOption] = useState(false);
    const [openConfirm1, setOpenConfirm1] = useToggle();
    const [openConfirm2, setOpenConfirm2] = useToggle();
    const [openConfirm3, setOpenConfirm3] = useToggle();
    const [existingPlanData, setExistingPlanData] = useState(null);
    const [subordinateUnitsData, setSubordinateUnitsData] = useState(null);
    const scrollContainerRef = React.useRef(null);
    const [maxHeight, setMaxHeight] = React.useState('calc(100vh - 350px)');

    // -------- Store selects --------

    // Table
    const childrenColumns = useMemo(() => getChildrenColumns(), []);
    const [selected, setSelected] = useState([]);

    const totalDataTable = useSelector((state) => state?.planList?.totalData);
    const planList = useSelector((state) => state?.planList?.planList);
    const isLoadingSearch = useSelector((state) => state?.planList?.status?.isLoading);
    const isLoadingAddPlan = useSelector((state) => state?.planList?.status?.isLoadingAddPlan);

    // Handle click row
    const handleClickRow = (id) => {
        const isValidPlan = planList?.find(item => item.id === id);
        if(isValidPlan){
            history.push({
                pathname: `${PATH_ROUTE.createPlanConfig}/${id}`,
                state: {
                    componentType: COMPONENT_TYPE.VIEW_DETAIL,
                },
            });
        }
    };

    const handleClickEdit = (id) => {
        history.push({
            pathname: `${PATH_ROUTE.createPlanConfig}/${id}`,
            state: {
                componentType: COMPONENT_TYPE.EDIT,
            },
        });
    };

    const handleSearch = ()=> {
        if(page !== 1){
            setPage(1);
        }else{
            fetchDataList();
        }
    };

    const fetchDataList = () => {
        // Lấy monthly_period_ids từ plan (có thể là array hoặc single object)
        let monthly_period_ids = null;
        if (searchParams.plan) {
            if (Array.isArray(searchParams.plan)) {
                // Nếu là array (multi-select)
                monthly_period_ids = searchParams.plan
                    .map(p => p?.id || p?.value)
                    .filter(id => id != null);
            } else {
                // Nếu là single object
                const planId = searchParams.plan?.id || searchParams.plan?.value;
                if (planId) {
                    monthly_period_ids = [planId];
                }
            }
        }

        // Lấy yearly_period_id từ term (kỳ năm)
        let yearly_period_id = null;
        if (searchParams.term) {
            const termId = searchParams.term?.id || searchParams.term?.value || null;
            if (termId) {
                yearly_period_id = termId;
            }
        }

        // Fallback về planning cũ nếu không có term/plan
        let year = null;
        let month = null;
        if (!searchParams.term && !searchParams.plan && searchParams.planning) {
            const result = getYearMonthFromPlanning(searchParams.planning);
            year = result.year;
            month = result.month;
        }

        const req = {
            login: userInfo.login,
            params: {
                filter_conditions: {
                    keyword: searchParams.searchText || '',
                    department_ids: searchParams?.unit?.id ? [searchParams.unit.id] : null,
                    // Dùng monthly_period_ids nếu có, ngược lại dùng year/month
                    ...(monthly_period_ids && monthly_period_ids.length > 0 
                        ? { monthly_period_ids } 
                        : (year && month ? { year, month } : {})),
                    // Truyền yearly_period_id khi chọn kỳ năm
                    ...(yearly_period_id ? { yearly_period_id } : {}),
                    state_list: searchParams?.status?.code
                        ? [String(searchParams.status.code)]
                        : null,
                    // Thêm filter nâng cao
                    create_uid: Array.isArray(searchParams.createUser) && searchParams.createUser.length > 0
                        ? searchParams.createUser.map(user => user.id)
                        : null,
                    // from_date và to_date chỉ lấy từ createDate (ngày tạo)
                    from_date: 
                        searchParams.createDate && 
                        searchParams.createDate.length > 0 && 
                        searchParams.createDate[0]
                            ? searchParams.createDate[0].format('YYYY-MM-DD')
                            : null,
                    to_date: 
                        searchParams.createDate && 
                        searchParams.createDate.length > 1 && 
                        searchParams.createDate[1]
                            ? searchParams.createDate[1].format('YYYY-MM-DD')
                            : null,
                },
                page,
                limit,
            },
        };
        dispatch(getPlanListAction(req));
    };

    const [openDeletePlanModal, setOpenDeletePlanModal] = useToggle();
    const [itemIdToDelete, setItemIdToDelete] = useState('');

    const handleConfirmDeletePlan = () => {
        const params = {
            login: userInfo.login,
            params: {
                plan_id: itemIdToDelete,
            },
        };

        const callback = () => {
            handleSearch();
            setOpenDeletePlanModal();
        };
        dispatch(deletePlanAction({ params, callback }));
    };

    const clickDeleteButton = (selectedId) => {
        setItemIdToDelete(selectedId);
        setOpenDeletePlanModal();
    };

    const handleCancelConfirm = () => {
        setOpenConfirm1(false); // Đóng PopupConfirm1
    };

    const handleEditExisting = () => {
        if (existingPlanData?.planId) {
            // Navigate đến trang edit với planId từ API
            history.push({
                pathname: `${PATH_ROUTE.createPlanConfig}/${existingPlanData.planId}`,
                state: { componentType: COMPONENT_TYPE.EDIT },
            });
          setOpenConfirm1(false);
        }
    };

    // Xử lý khi click "Không" trong PopupConfirm2
    const handleCancelConfirm2 = () => {
        setOpenConfirm2(); // Đóng PopupConfirm2
    };

    // Xử lý khi đóng PopupConfirm3 (đơn vị cấp dưới chưa khai báo)
    const handleCloseConfirm3 = () => {
        setOpenConfirm3(); // Đóng PopupConfirm3
        // Không đóng PopupSelectYear để user có thể thử lại
    };

    const handleAgreeCreate = async () => {
        // Case: CAN_UPGRADE → Call API create_new_version
        if (existingPlanData?.status === 'CAN_UPGRADE') {
            const currentVersionData = existingPlanData?.data?.current_version_data;

            if (!currentVersionData) {
                toastFail('Không tìm thấy thông tin phiên bản hiện tại');
                return;
            }

            // Tính version mới: KH.202501.01 → KH.202501.02
            const oldVersion = currentVersionData.version || '';
            let newVersion = oldVersion;

            // Extract số cuối và increment
            const versionMatch = oldVersion.match(/^(.+\.)(\d+)$/);
            if (versionMatch) {
                const prefix = versionMatch[1]; // "KH.202501."
                const number = parseInt(versionMatch[2]); // 1
                newVersion = `${prefix}${String(number + 1).padStart(2, '0')}`; // "KH.202501.02"
            }

            try {
                const params = {
                    login: userInfo.login,
                    id: currentVersionData.id,
                    params: {
                        code: currentVersionData.code,
                        name: currentVersionData.name,
                        version: newVersion,
                    },
                };

                const response = await createNewVersionPlanApi(params);

                if (response?.data?.result?.RESULT === 'SUCCESS') {
                    const newPlanId = response?.data?.result?.DATA?.record?.id;
                    toastSuccess('Tạo phiên bản mới thành công!');

                    // Navigate đến trang edit với planId mới
                    if (newPlanId) {
                        history.push({
                            pathname: `${PATH_ROUTE.createPlanConfig}/${newPlanId}`,
                            state: { componentType: COMPONENT_TYPE.EDIT },
                        });
                    }

                    // Đóng cả 2 popup
                    setOpenConfirm2();
                } else {
                    toastFail('Tạo phiên bản mới thất bại!');
                }
            } catch (error) {
                console.error('Create new version error:', error);
                toastFail('Có lỗi xảy ra khi tạo phiên bản mới!');
            }
        } else {
            setOpenConfirm2();
        }
    };

    const handleClickUpgrade = async (row) => {
        const params = {
            login: userInfo.login,
            params: {
                department_id: row?.department_id?.id,
                monthly_period_id: row?.monthly_period_id?.id,
            }
        };

        try {
            const response = await checkCreatePlanApi(params);
            const result = response?.data?.result;

            if (result?.RESULT === 'ERROR') {
                toastFail(result?.MESSAGE || 'Có lỗi xảy ra');
                return;
            }

            const apiData = result?.DATA;
            const caseNum = apiData?.case;
            const caseType = apiData?.case_type;

            if (caseNum === 1) {
                // Case: Đã có kế hoạch đang soạn thảo (DRAFT) → Mở PopupConfirm1
                const planId = apiData?.record_id?.id
                    || apiData?.current_version_data?.id
                    || apiData?.plan_id;
                const status = mapApiResponseToStatus(apiData);
                const checkResult = {
                    exists: true,
                    status,
                    planId: planId,
                    data: apiData,
                };
                setExistingPlanData(checkResult);
                setOpenConfirm1();
            } else if (caseNum === 2 && caseType === 'can_upgrade') {
                const hasChildDepartment = apiData?.has_child_department || false;
                const lastestDivisionObjectiveData = apiData?.lastest_division_objective_data || {};
                const hasLastestData = lastestDivisionObjectiveData && 
                    Object.keys(lastestDivisionObjectiveData).length > 0 &&
                    lastestDivisionObjectiveData.objectives_data &&
                    Array.isArray(lastestDivisionObjectiveData.objectives_data) &&
                    lastestDivisionObjectiveData.objectives_data.length > 0;

                if (!hasChildDepartment) {
                    // Case: Không có đơn vị con
                    if (hasLastestData) {
                        // Case: Có lastest_division_objective_data → Navigate đến trang create
                        // với objectives_data và upgrade=true
                        const planTime = row?.monthly_period_id?.description || '';
                        
                        // Extract department name
                        const departmentName = row?.department_id?.name || '';
                        
                        // Extract department code
                        const departmentCode = row?.department_id?.code || '';
                        
                        // Extract monthly_period_name
                        const monthlyPeriodName = row?.monthly_period_id?.description || '';
                        
                        // Extract yearly_period_name
                        const yearlyPeriodName = row?.yearly_period_id?.description || '';
                        
                        // Extract monthly_period_code
                        const monthlyPeriodCode = row?.monthly_period_id?.code || '';
                        
                        // Extract objective_month_main_id
                        const objectiveMonthMainId = lastestDivisionObjectiveData?.objective_month_main_id || '';

                        const queryString = new URLSearchParams({
                            department_id: row?.department_id?.id,
                            monthly_period_id: row?.monthly_period_id?.id,
                            department_name: departmentName,
                            department_code: departmentCode,
                            plan_time: planTime,
                            monthly_period_name: monthlyPeriodName,
                            monthly_period_code: monthlyPeriodCode,
                            yearly_period_name: yearlyPeriodName,
                            upgrade: 'true',
                            objective_month_main_id: objectiveMonthMainId,
                        }).toString();
                        
                        // Navigate đến trang create với objectives_data và upgrade=true
                        history.push({
                            pathname: PATH_ROUTE.createPlanConfig,
                            search: `?${queryString}`,
                            state: { 
                                componentType: COMPONENT_TYPE.CREATE,
                                objectives_data: lastestDivisionObjectiveData.objectives_data,
                                upgrade: true
                            }
                        });
                    } else {
                        // Case: Không có lastest_division_objective_data → Gọi API create_new_version (logic hiện tại)
                        const currentVersionData = apiData?.current_version_data;
                        
                        if (!currentVersionData) {
                            toastFail('Không tìm thấy thông tin phiên bản hiện tại');
                            return;
                        }

                        const oldVersion = currentVersionData.version || '';
                        let newVersion = oldVersion;
                        
                        const versionMatch = oldVersion.match(/^(.+\.)(\d+)$/);
                        if (versionMatch) {
                            const prefix = versionMatch[1];
                            const number = parseInt(versionMatch[2]);
                            newVersion = `${prefix}${String(number + 1).padStart(2, '0')}`;
                        }

                        const upgradeParams = {
                            login: userInfo.login,
                            id: currentVersionData.id,
                            params: {
                                code: currentVersionData.code,
                                name: currentVersionData.name,
                                version: newVersion
                            }
                        };

                        const upgradeResponse = await createNewVersionPlanApi(upgradeParams);
                        
                        if (upgradeResponse?.data?.result?.RESULT === 'SUCCESS') {
                            const newPlanId = upgradeResponse?.data?.result?.DATA?.record?.id;
                            toastSuccess('Tạo phiên bản mới thành công!');
                            
                            if (newPlanId) {
                                history.push({
                                    pathname: `${PATH_ROUTE.createPlanConfig}/${newPlanId}`,
                                    state: { componentType: COMPONENT_TYPE.EDIT }
                                });
                            }
                        } else {
                            toastFail('Tạo phiên bản mới thất bại!');
                        }
                    }
                } else {
                    // Case: Có đơn vị con → Kiểm tra objective_month_main_state
                    const childSummary = apiData?.child_department_plans_summary || {};
                    const hasPlan = childSummary.has_plan || [];
                    
                    // Kiểm tra xem có bất kỳ objective_month_main_state nào là "inactive" không
                    const hasInactiveState = hasPlan.some(item => 
                        item?.objective_month_main_state === 'inactive'
                    );
                    
                    if (hasInactiveState) {
                        // Hiển thị lỗi
                        toastFail(
                            'Bảng mục tiêu/kế hoạch năm đã nâng cấp phiên bản, ' +
                            'bạn cần nâng cấp phiên bản kế hoạch và trình duyệt lại'
                        );
                        return;
                    } else {
                        // Không có inactive state → Gọi API create_new_version (logic hiện tại)
                        const currentVersionData = apiData?.current_version_data;
                        
                        if (!currentVersionData) {
                            toastFail('Không tìm thấy thông tin phiên bản hiện tại');
                            return;
                        }

                        const oldVersion = currentVersionData.version || '';
                        let newVersion = oldVersion;
                        
                        const versionMatch = oldVersion.match(/^(.+\.)(\d+)$/);
                        if (versionMatch) {
                            const prefix = versionMatch[1];
                            const number = parseInt(versionMatch[2]);
                            newVersion = `${prefix}${String(number + 1).padStart(2, '0')}`;
                        }

                        const upgradeParams = {
                            login: userInfo.login,
                            id: currentVersionData.id,
                            params: {
                                code: currentVersionData.code,
                                name: currentVersionData.name,
                                version: newVersion
                            }
                        };

                        const upgradeResponse = await createNewVersionPlanApi(upgradeParams);
                        
                        if (upgradeResponse?.data?.result?.RESULT === 'SUCCESS') {
                            const newPlanId = upgradeResponse?.data?.result?.DATA?.record?.id;
                            toastSuccess('Tạo phiên bản mới thành công!');
                            
                            if (newPlanId) {
                                history.push({
                                    pathname: `${PATH_ROUTE.createPlanConfig}/${newPlanId}`,
                                    state: { componentType: COMPONENT_TYPE.EDIT }
                                });
                            }
                        } else {
                            toastFail('Tạo phiên bản mới thất bại!');
                        }
                    }
                }
            } else {
                toastFail('Không thể nâng cấp kế hoạch này');
            }
        } catch (error) {
            console.error('Upgrade error:', error);
            toastFail('Có lỗi xảy ra khi nâng cấp kế hoạch');
        }
    };

    const mapApiResponseToStatus = (apiData) => {
        const caseNum = apiData?.case;
        const caseType = apiData?.case_type;
        if (caseNum === 1) {
            return 'DRAFT';
        } else if (caseNum === 2 && caseType === 'success') {
            // Kiểm tra xem có child_department không
            const childSummary = apiData?.child_department_plans_summary;
            const hasChildren = childSummary &&
                (childSummary.has_plan?.length > 0 || childSummary.no_plan?.length > 0);

            return hasChildren ? 'ALL_APPROVE_UNIT' : 'NO_UNIT_SUB';
        } else if (caseNum === 2 && caseType === 'can_upgrade') {
            return 'CAN_UPGRADE';
        } else if (caseNum === 3 && caseType === 'error') {
            return 'HAVECHILD';
        } else if (caseNum === 3 && caseType === 'create') {
            return 'CREATE_NEW';
        } else if (caseNum === 4 && caseType === 'error') {
            return 'OVERTIME_EDIT';
        }

        return null;
    };
    
    const handleClickCreateNewPeriod = (row) => {
        const getNextPeriodParams = {
            params: {
                login: userInfo.login,
                yearly_period_id: row?.yearly_period_id?.id,
                monthly_period_id: row?.monthly_period_id?.id,
                limit,
                page,
            },
            callback: async (nextMonthlyPeriod, yearlyPeriod) => {
                const checkParams = {
                    login: userInfo.login,
                    params: {
                        department_id: row?.department_id?.id,
                        monthly_period_id: nextMonthlyPeriod?.id,
                    }
                };

                try {
                    const response = await checkCreatePlanApi(checkParams);
                    const result = response?.data?.result;

                    if (result?.RESULT === 'ERROR') {
                        toastFail('Không đủ điều kiện tạo báo cáo kỳ sau');
                        return;
                    }

                    const apiData = result?.DATA;
                    const caseNum = apiData?.case;
                    const caseType = apiData?.case_type;

                    const status = mapApiResponseToStatus(apiData);
                    const planId = apiData?.record_id?.id
                        || apiData?.current_version_data?.id
                        || apiData?.plan_id;
                    const checkResult = {
                        exists: true,
                        status,
                        planId: planId,
                        data: apiData,
                    };

                    if (checkResult.exists) {
                        setExistingPlanData(checkResult);

                        if (caseNum === 1) {
                            setOpenConfirm1();
                        } else if (caseNum === 2 && caseType === 'success') {
                            setOpenConfirm2();
                        } else if (caseNum === 2 && caseType === 'can_upgrade') {
                            setOpenConfirm2();
                        } else if (caseNum === 3 && caseType === 'create') {
                            const planTime = row?.monthly_period_id?.description || '';
                            const rawDeptName = row?.department_id?.name || '';
                            const departmentName = rawDeptName.includes(' - ')
                                ? rawDeptName.split(' - ').slice(1).join(' - ').trim()
                                : rawDeptName;
                            const departmentCode = row?.department_id?.code || '';

                            const queryString = new URLSearchParams({
                                department_id: row?.department_id?.id,
                                monthly_period_id: nextMonthlyPeriod?.id,
                                monthly_period_code: nextMonthlyPeriod?.code,
                                department_name: departmentName,
                                department_code: departmentCode,
                                plan_time: planTime,
                                monthly_period_name: nextMonthlyPeriod?.description,
                                yearly_period_name: yearlyPeriod?.description,
                                yearly_period_code: yearlyPeriod?.code,
                            }).toString();

                            history.push({
                                pathname: PATH_ROUTE.createPlanConfig,
                                search: `?${queryString}`,
                                state: { componentType: COMPONENT_TYPE.CREATE },
                            });
                        } else if (caseNum === 3 && caseType === 'error') {
                            // Case 6: Đơn vị cấp dưới chưa khai báo/chưa duyệt → Mở PopupConfirm3
                            const childSummary = apiData?.child_department_plans_summary || {};

                            // Parse data từ API - chưa khai báo
                            const unitsNotDeclared = (childSummary.no_plan || []).map(item => ({
                                name: item?.department?.name || '',
                            }));

                            // Parse data từ API - đã khai báo (giữ nguyên plan_state và plan_id)
                            const unitsDeclared = (childSummary.has_plan || []).map(item => ({
                                name: item?.department?.name || '',
                                status: item?.plan_state || '',
                                plan_id: item?.plan_id || 0,
                            }));

                            setSubordinateUnitsData({
                                unitsNotDeclared: unitsNotDeclared,
                                unitsDeclared: unitsDeclared,
                            });
                            setOpenConfirm3();
                        } else if (caseNum === 4 && caseType === 'error') {
                            toastFail('Đã quá hạn chỉnh sửa kế hoạch');
                        } else {
                            toastFail('Không đủ điều kiện tạo báo cáo kỳ sau');
                        }
                    }
                } catch (error) {
                    console.error('Create new period error:', error);
                    toastFail('Không đủ điều kiện tạo báo cáo kỳ sau');
                }
            },
            errorCallback: (errorMessage) => {
                toastFail(errorMessage);
            }
        };

        dispatch(getNextPeriodAction(getNextPeriodParams));
    };

    const cols = useMemo(() => columns(
        clickDeleteButton,
        handleClickEdit,
        planList,
        handleClickUpgrade,
        handleClickCreateNewPeriod,
    ), [planList]);

    const handExportExcell = () => {};

    const handImportExcel = () => {};

    useEffect(() => {
            const handleKeyPress = (event) => {
                if (event.key === 'Enter' && !event.shiftKey) {
                    const target = event.target;
                    const isTextarea = target.tagName === 'TEXTAREA';
                    const isMultilineInput = target.getAttribute('aria-multiline') === 'true';
                    
                    if (!isTextarea && !isMultilineInput) {
                        event.preventDefault();
                        handleSearch();
                    }
                }
            };
    
            document.addEventListener('keydown', handleKeyPress);
    
            return () => {
                document.removeEventListener('keydown', handleKeyPress);
            };
        }, [handleSearch]);

    // Call API lần đầu khi vào màn (không có filter default)
    useEffect(() => {
        fetchDataList();
    }, [page, limit]);

    React.useEffect(() => {
        const calculateMaxHeight = () => {
            const headerPageEl = document.querySelector('.header-page');
            const headerPageHeight = headerPageEl 
                ? (headerPageEl.getBoundingClientRect().height + 20)
                : 0;
            
            const filterPlanAreaEl = document.querySelector('.filter-plan-area');
            const filterPlanAreaHeight = filterPlanAreaEl 
                ? filterPlanAreaEl.getBoundingClientRect().height
                : 0;

            const wrapPlanActionsEl = document.querySelector('.wrap-plan-actions');
            const wrapPlanActionsHeight = wrapPlanActionsEl
                ? wrapPlanActionsEl.getBoundingClientRect().height
                : 0;

            const footerEl = document.querySelector('.wrap-footer');
            const footerHeight = footerEl
                ? footerEl.getBoundingClientRect().height
                : 0;

            const paginationEl = document.querySelector('.pagination-wrapper');
            const paginationHeight = paginationEl
                ? paginationEl.getBoundingClientRect().height
                : 0;
            
            const viewportHeightPx = window.innerHeight;
            const totalOffset = headerPageHeight + filterPlanAreaHeight + wrapPlanActionsHeight + footerHeight + paginationHeight;
            let calculatedMaxHeight = viewportHeightPx - totalOffset - 50;
            
            const scrollContainerEl = scrollContainerRef.current;
            if (scrollContainerEl && calculatedMaxHeight > 0) {
                setMaxHeight(`${calculatedMaxHeight}px`);
                
                setTimeout(() => {
                    const actualHeight = scrollContainerEl.getBoundingClientRect().height;
                    const ratio = actualHeight / calculatedMaxHeight;
                    
                    if (ratio > 0 && ratio < 1) {
                        const adjustedMaxHeight = calculatedMaxHeight / ratio;
                        setMaxHeight(`${adjustedMaxHeight}px`);
                    }
                }, 1000);
            } else {
                setMaxHeight(`${calculatedMaxHeight}px`);
            }
        };

        const timeoutId = setTimeout(calculateMaxHeight, 0);
        
        window.addEventListener('resize', calculateMaxHeight);
        
        const headerPageEl = document.querySelector('.header-page');
        const filterPlanAreaEl = document.querySelector('.filter-plan-area');
        const wrapPlanActionsEl = document.querySelector('.wrap-plan-actions');
        const footerEl = document.querySelector('.wrap-footer');
        const paginationEl = document.querySelector('.pagination-wrapper');
        
        const resizeObserver = new ResizeObserver(() => {
            calculateMaxHeight();
        });
        
        if (headerPageEl) {
            resizeObserver.observe(headerPageEl);
        }
        if (filterPlanAreaEl) {
            resizeObserver.observe(filterPlanAreaEl);
        }
        if (wrapPlanActionsEl) {
            resizeObserver.observe(wrapPlanActionsEl);
        }
        if (footerEl) {
            resizeObserver.observe(footerEl);
        }
        if (paginationEl) {
            resizeObserver.observe(paginationEl);
        }
        
        return () => {
            clearTimeout(timeoutId);
            window.removeEventListener('resize', calculateMaxHeight);
            resizeObserver.disconnect();
        };
    }, []);

    useEffect(() => {
        if(canSearchWhenSelectOption){
            handleSearch();
        }
    }, [searchParams.unit, searchParams.status, searchParams.planning, searchParams.term, searchParams.plan]);

    useEffect(() => {
        dispatch(
            settingCommonAction.setBreadcrumb([
                { label: 'EWG', path: '/home-page' },
                { label: 'Kế hoạch công việc', path: PATH_ROUTE.planConfig },
            ])
        );
        return () => {
            dispatch(settingCommonAction.clearBreadcrumb());
        };
    }, [dispatch]);

    // Bỏ logic search default theo đơn vị hiện tại
    // useEffect(()=>{
    //         if(userInfo?.department_id){
    //             const departmentData = {
    //                 id: userInfo?.department_id,
    //                 code: userProfile?.department_code,
    //                 name: userProfile?.department_name
    //             };
    //             const newData = convertDataList([departmentData]);
    //             setSearchParams({
    //                 ...searchParams,
    //                 unit: Array.isArray(newData) && newData?.length > 0 ? newData[0] : {},
    //             });
    //             setCanSearchWithUnit(true);
    //         }
    // },[userInfo?.department_id, userProfile?.department_code]);

    return (
        <MainLayout showFooter>
            <LoadingHelper openDialog={isLoadingSearch || isLoadingAddPlan} />
            <FilterPlan
                handleSearch={handleSearch}
                searchParams={searchParams}
                setSearchParams={setSearchParams}
                setCanSearchWhenSelectOption={setCanSearchWhenSelectOption}
            />

            <ActionsComponent
                handExportExcell={handExportExcell}
                handImportExcel={handImportExcel}
            />

            <Box ref={scrollContainerRef}>
                <CustomizedGroupTable
                    hideExpandIcon={true}
                    defaultCollapse
                    handleClickRow={handleClickRow}
                    isHasCheckbox={false}
                    selected={selected}
                    setSelected={setSelected}
                    columns={cols}
                    childrenColumns={childrenColumns}
                    dataSource={planList}
                    checkboxHeaderAlign='center'
                    checkboxCellAlign='center'
                    checkboxHeaderWidth='56px'
                    checkboxCellWidth='56px'
                    checkboxHeaderStyle={{ padding: 0 }}
                    checkboxCellStyle={{ padding: 0 }}
                    height={maxHeight}
                    {...(Array.isArray(planList) && planList.length > 0 && {
                      styleScrollX: {
                          overflowX: 'auto',
                          overflowY: 'auto',
                          xl: { overflowX: 'auto' },
                      }
                  })}
                />
            </Box>

            <CustomizePagination
                limit={limit}
                setLimit={setLimit}
                setPage={setPage}
                page={page}
                total={totalDataTable}
            />

            <CommonDialog
                open={openDeletePlanModal}
                onClose={setOpenDeletePlanModal}
                nameDialog=''
                title='Thông báo'
                icon={icons?.bigNoti}
                maxWidth='xs'
                paddingTitle='16px 16px 0 16px'
                contentPadding='0'
                actionsPadding='0 24px 20px 24px'
                titleStyle={{
                    margin: '20px 0 10px 0',
                }}
                primaryButton={{
                    text: 'Xoá',
                    variant: 'contained',
                    onClick: handleConfirmDeletePlan,
                    width: '128px',
                }}
                secondaryButton={{
                    text: 'Không',
                    variant: 'outlined',
                    onClick: setOpenDeletePlanModal,
                    width: '128px',
                }}
            >
                <Box style={{ textAlign: 'center' }}>
                    <Typography
                        style={{
                            color: '#151515',
                            fontSize: '16px',
                            fontWeight: 400,
                            marginBottom: '16px',
                        }}
                    >
                        Bạn có muốn xóa kế hoạch này không?
                    </Typography>
                </Box>
            </CommonDialog>

            {/* Popup confirm khi đã có kế hoạch đang soạn thảo (DRAFT) */}
            <PopupConfirm1
                open={openConfirm1}
                onClose={handleCancelConfirm}
                onEdit={handleEditExisting}
                planId={existingPlanData?.planId}
            />

            {/*
            Popup confirm khi:
            - Đơn vị không có đơn vị con (NO_UNIT_SUB)
            - Tất cả cấp dưới đã duyệt (ALL_APPROVE_UNIT)
            - Có thể nâng cấp phiên bản (CAN_UPGRADE)
        */}
            <PopupConfirm2
                open={openConfirm2}
                onClose={handleCancelConfirm2}
                onAgree={handleAgreeCreate}
                existingData={existingPlanData}
            />

            {/* Popup thông báo đơn vị cấp dưới chưa khai báo */}
            <PopupConfirm3
                open={openConfirm3}
                onClose={handleCloseConfirm3}
                unitsNotDeclared={subordinateUnitsData?.unitsNotDeclared}
                unitsDeclared={subordinateUnitsData?.unitsDeclared}
            />
        </MainLayout>
    );
}
