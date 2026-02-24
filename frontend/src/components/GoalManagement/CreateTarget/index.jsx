import React, { useEffect, useState, useRef } from 'react';
import { useLocation, useHistory } from 'react-router-dom';
import { Box, Typography, Button } from '@material-ui/core';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import MainLayout from '@commons/MainLayout';
import FilterVersions from './FilterVersions/index.';
import MainCreate from './MainCreate';
import CommonDialog from '@newCommon/Dialog';
import { icons } from '@assets/index';
import InputSearchComponent from '@commons/InputSearchComponent';
import BoxStatus from '@helpers/BoxStatus';
import { LoadingHelper, LoadingPageComponent } from '@helpers/index';
import { toastSuccess, toastFail } from '@commons/utils';
import './index.scss';
import useToggle from '@newCommon/useToggle';
import { useParams } from 'react-router-dom';
import {
    getRequestTypesForObjective,
    getTargetMonth,
    addTargetForMonthAction,
    getDetailTargetAction,
    getMonthlyPeriodList,
    createObjective,
    updateObjective,
    submitObjectiveRequest,
    clearTargetDetailData,
    getChildTargetActionSuccess,
} from '@services/actions/targetList';
import { useDispatch, useSelector } from 'react-redux';
import { getUserInfoAruze } from '@commons/storage';
import { COMPONENT_TYPE, STATE } from '@components/GoalManagement/constant';
import * as settingCommonAction from '@services/actions/settingCommon';
import { PATH_ROUTE } from '@constants/pathRoute';
import getDetailRequestIdFromChildren from '@helpers/getDetailRequestIdFromChildren';
import ButtonContainer from '@commons/Button/ButtonContainer';
import Overview from './Overview';
import { getYearlyPeriodListTargetApi } from '@services/apis/targetListApi';

export default function CreateTarget() {
    const dispatch = useDispatch();
    const history = useHistory();
    const userInfo = getUserInfoAruze();
    const location = useLocation();
    
    const searchParams = new URLSearchParams(location.search);
    // service_id từ URL có thể là string "1,2" (mảng join) hoặc "1" (single)
    const serviceIdParam = searchParams.get('service_id');
    const serviceIds = serviceIdParam 
        ? serviceIdParam.split(',').map(id => Number(id.trim())).filter(id => !isNaN(id))
        : [];
    const serviceIdKey = serviceIdParam || ''; // Dùng toàn bộ string "71,72" cho localStorage key
    const serviceId = serviceIds.length > 0 ? serviceIds[0] : null; // ID đầu tiên cho backward compatible
    
    
    const yearlyPeriodId = searchParams.get('yearly_period_id');
    const departmentIdFromUrl = searchParams.get('department_id');

    const DEFAULT_COMPONENT_TYPE = COMPONENT_TYPE.DETAIL;
    const componentType = location?.state?.componentType || DEFAULT_COMPONENT_TYPE;
    const dataTargetSubmenu = location?.state?.dataTargetSubmenu || null;
    const departmentInfo = location?.state?.departmentInfo || null;
    const state = location?.state?.state || '';
    const editTypeFromState = location?.state?.editType || 'year'; // 'year' hoặc 'month'

    const [openOverview, setOpenOverview] = useState(false);
    const [openApplicableMonthModal, setOpenApplicableMonthModal] = useToggle();
    const [openCreateNewTaskModal, setOpenCreateNewTaskModal] = useState(false);
    const [openUndeclaredWarning, setOpenUndeclaredWarning] = useState(false);
    const [undeclaredTypeIds, setUndeclaredTypeIds] = useState([]);
    const [selectedTargetId, setSelectedTargetId] = useState(null);
    const [selectedMonthItem, setSelectedMonthItem] = useState(null);
    const [newMonthGoals, setNewMonthGoals] = useState(['']);
    const [componentTypeNew, setComponentTypeNew] = useState(componentType || DEFAULT_COMPONENT_TYPE);
    const [isInitialLoading, setIsInitialLoading] = useState(true);
    const [isLoadingPreview, setIsLoadingPreview] = useState(false);
    const [selectedTarget, setSelectedTarget] = useState(null);
    const initialObjectiveDataRef = useRef(null); // Lưu dữ liệu ban đầu để so sánh
    const [currentExtraInfo, setCurrentExtraInfo] = useState([]);
    const [mergedExtraInfo, setMergedExtraInfo] = useState(null);
    const [defaultDepartmentCode, setDefaultDepartmentCode] = useState('CNTT');
    const [deletedYearIds, setDeletedYearIds] = useState([]); // Danh sách các ID đã bị xóa

    // Reset selectedTarget khi id thay đổi (chuyển bản ghi)
    const previousIdRef = useRef(id);
    const hasRestoredMonthListRef = useRef(false); // Track đã restore targetMonthList chưa
    const hasRestoredDetailDataRef = useRef(false); // Track đã restore detailData chưa
    
    useEffect(() => {
        if (previousIdRef.current !== id && previousIdRef.current !== undefined) {
            hasRestoredMonthListRef.current = false; // Reset flag khi chuyển record
            hasRestoredDetailDataRef.current = false; // Reset flag khi chuyển record
            setSelectedTarget(null);
            // Clear danh sách ID đã xóa khi chuyển record
            setDeletedYearIds([]);
        }
        previousIdRef.current = id;
    }, [id]);

    // Callback để nhận selectedTarget từ MainCreate
    const handleSelectedTargetChange = (target) => {
        setSelectedTarget(target);
    };

    // LocalStorage key cho draft data - dùng serviceIdKey (toàn bộ string) để tránh trùng
    const DRAFT_OBJECTIVE_KEY = `draft_objective_${serviceIdKey}_${yearlyPeriodId}_${departmentIdFromUrl}`;
    const PREVIEW_DATA_KEY = `preview_objective_${serviceIdKey}_${yearlyPeriodId}_${departmentIdFromUrl}`;
    
    // Function load draft từ localStorage
    const loadDraftFromLocalStorage = () => {
        try {
            const savedDraft = localStorage.getItem(DRAFT_OBJECTIVE_KEY);
            if (savedDraft) {
                const parsed = JSON.parse(savedDraft);
                
                // Migration: Chuyển service_id (cũ) sang service_ids (mới)
                if (parsed.service_id !== undefined && !parsed.service_ids) {
                    parsed.service_ids = typeof parsed.service_id === 'number' 
                        ? [parsed.service_id] 
                        : [];
                    delete parsed.service_id; // Xóa field cũ
                }
                
                // Đảm bảo service_ids luôn là mảng
                if (!Array.isArray(parsed.service_ids)) {
                    parsed.service_ids = [];
                }
                
                return parsed;
            }
        } catch (error) {
            console.error('Error loading draft from localStorage:', error);
        }
        return null;
    };
    
    // State để lưu toàn bộ dữ liệu mục tiêu trước khi submit
    const [objectiveData, setObjectiveData] = useState({
        code: '',
        name: '',
        version: '',
        service_ids: serviceIds.length > 0 ? serviceIds : [], // Mảng service IDs
        edit_type: 'year',
        yearly_period_id: yearlyPeriodId ? Number(yearlyPeriodId) : null,
        yearly_period_name: departmentInfo?.yearly_period_description || '',
        department_id: null,
        department_name: '',
        department_code: '',
        objective_years: []
    });

    // Function sinh mã bảng mục tiêu: MT.{Mã đơn vị}.{Kỳ năm}.00
    const generateObjectiveCode = (departmentCode, year) => {
        return `MT.${departmentCode}.${year}.00`;
    };

    // Function sinh tiêu đề bảng mục tiêu: Mục tiêu {Tên đơn vị} {Diễn giải Kỳ năm}
    const generateObjectiveName = (departmentName, yearlyPeriodYear) => {
        return `Mục tiêu kế hoạch năm ${departmentName} ${yearlyPeriodYear || ''}`;
    };
    

    // Function sinh mã phiên bản: MT.{Kỳ năm}.001
    const generateVersionCode = (year, versionNumber = 1) => {
        const paddedVersion = String(versionNumber).padStart(3, '0');
        return `MT.${year}.${paddedVersion}`;
    };

    // Handler để set department info và auto-generate code, name, version
    const handleSetDepartment = (departmentId, departmentName, departmentNameShort, departmentCode, yearlyPeriodDescription) => {
        const year = new Date().getFullYear();
        
        setObjectiveData(prev => ({
            ...prev,
            department_id: departmentId,
            department_name: departmentName,
            department_code: departmentCode,
            code: generateObjectiveCode(departmentNameShort ? departmentNameShort : departmentCode, year),
            name: generateObjectiveName(departmentName, yearlyPeriodDescription || ''),
            version: generateVersionCode(year, 1)
        }));
    };

    const isReadOnly = [COMPONENT_TYPE.DETAIL, COMPONENT_TYPE.TARGET_SUBMENU].includes(
        componentTypeNew || state !== STATE.DRAFF
    );
    
    // Kiểm tra có disable mục tiêu năm không (chỉ khi edit_type === 'month')
    // Ưu tiên lấy từ objectiveData.edit_type (đã được map từ API), fallback về editTypeFromState
    const isYearObjectiveDisabled = (objectiveData.edit_type || editTypeFromState) === 'month';

    const listMissionFunction = useSelector((state) => state.targetList?.listMissionFunction);
    const targetMonthList = useSelector((state) => {
        const monthList = state?.targetList?.targetMonthList;
        return monthList;
    });
    const isLoadingDetail = useSelector((state) => state?.targetList?.status?.isLoadingDetail);
    const isLoadingMission = useSelector((state) => state.targetList?.status?.isLoadingMission);
    const isLoadingCreateTarget = useSelector((state) => state?.targetList?.status?.isLoadingCreateTarget);
    const detailData = useSelector((state) => state?.targetList?.detailData);
    const childDataRaw = useSelector((state) => state?.targetList?.childData);

    // Ref để đo chiều cao FilterVersions thực tế
    const filterVersionsRef = useRef(null);
    const { id } = useParams();

    // Form for edit target modal
    const {
        control: editControl,
        handleSubmit: handleEditSubmit,
        reset: resetEditForm,
    } = useForm({
        resolver: yupResolver({}),
        defaultValues: {
            targetCode: '',
            nameTarget: '',
        },
    });

    // Load draft khi F5 (reload)
    useEffect(() => {
        const isCreateMode = !id || id === 'null';
        if (!isCreateMode) return;
        
        try {
            const navigationEntry = performance.getEntriesByType('navigation')[0];
            const isReload = navigationEntry && navigationEntry.type === 'reload';
            
            if (isReload) {
                // F5 -> Load draft từ localStorage nếu có
                const draft = loadDraftFromLocalStorage();
                if (draft) {
                    setObjectiveData(draft);
                }
            }
        } catch (error) {
            console.error('Error loading draft:', error);
        }
    }, []); // Chỉ chạy 1 lần khi mount

    // Save objectiveData vào localStorage mỗi khi thay đổi (chỉ ở mode CREATE)
    useEffect(() => {
        // Chỉ save khi đang ở mode CREATE (không có id)
        const isCreateMode = !id || id === 'null';
        if (!isCreateMode) return;
        
        // Chỉ save khi có ít nhất 1 mục tiêu năm hoặc có thông tin cơ bản
        const hasData = objectiveData.objective_years.length > 0 || 
                        objectiveData.code || 
                        objectiveData.name;
        
        if (hasData) {
            try {
                localStorage.setItem(DRAFT_OBJECTIVE_KEY, JSON.stringify(objectiveData));
            } catch (error) {
                console.error('Error saving draft to localStorage:', error);
            }
        }
    }, [objectiveData, id, DRAFT_OBJECTIVE_KEY]);

    // Get list chức năng nhiệm vụ và danh sách tháng
    useEffect(() => {
        // Kiểm tra xem có đang back từ màn view không
        const locationPreserveData = location?.state?.preserveData;
        let storagePreserveData = null;
        try {
            const previewDataRaw = sessionStorage.getItem(PREVIEW_DATA_KEY);
            if (previewDataRaw) {
                storagePreserveData = JSON.parse(previewDataRaw);
            }
        } catch (error) {
            console.error('[CreateTarget] Error parsing preview data from sessionStorage:', error);
        }
        const isBackFromView = location?.state?.fromView === true || storagePreserveData?.fromView === true;
        const preserveData = locationPreserveData || (storagePreserveData?.fromView ? storagePreserveData : null);
        
        // CLEAR DATA NGAY LẬP TỨC để tránh auto-select trên data cũ
        // NHƯNG không clear khi back từ màn view (sẽ restore data)
        if (!isBackFromView) {
            dispatch(clearTargetDetailData());
        } else {
        }
        
        // Nếu back từ màn view, restore lại objectiveData, detailData và targetMonthList
        // TaskList sẽ tự auto-select chức năng nhiệm vụ đầu tiên
        if (isBackFromView && preserveData) {
            setObjectiveData(preserveData.objectiveData || objectiveData);
            // KHÔNG restore selectedTarget để auto-select chức năng nhiệm vụ đầu tiên
            
            // Restore detailData vào Redux để hiển thị đúng "Phiên bản sao chép"
            // CHỈ restore 1 lần duy nhất để tránh conflict với API call sau này
            if (preserveData.detailData && typeof preserveData.detailData === 'object' && !hasRestoredDetailDataRef.current) {
                
                dispatch({
                    type: 'GET_DETAIL_TARGET_SUCCESS',
                    payload: { params: { DATA: preserveData.detailData } }
                });
                
                hasRestoredDetailDataRef.current = true; // Đánh dấu đã restore
            }
            
            // Restore targetMonthList vào Redux để hiển thị đúng kỳ kế hoạch
            // CHỈ restore 1 lần duy nhất để tránh conflict với API call sau này
            if (preserveData.targetMonthList && Array.isArray(preserveData.targetMonthList) && !hasRestoredMonthListRef.current) {
                
                // Chuyển targetMonthList về format API để dispatch vào Redux
                const records = preserveData.targetMonthList.map(item => ({
                    id: item.periodId,
                    sequence: item.month,
                    start_date: item.startDate,
                    to_date: item.toDate,
                    modify_deadline: item.modifyDeadline,
                    description: item.description,
                    code: item.description,
                }));
                
                
                dispatch({
                    type: 'GET_MONTHLY_PERIOD_LIST_SUCCESS',
                    payload: { params: { DATA: { records } } }
                });
                
                hasRestoredMonthListRef.current = true; // Đánh dấu đã restore
            }
        }
        
        // Chỉ gọi API khi đã có serviceId (tránh call với service_id: null)
        // VẪN PHẢI CALL để có data cho panel Chức năng - Nhiệm vụ
        if (serviceId) {
            handleSearchFunction();
        }
        
        // Call API get_detail CHỈ KHI không phải back từ màn view
        // CHỈ skip khi VỪA có fromView: true VỪA có preserveData (thực sự back từ view)
        const shouldSkipGetDetail = isBackFromView && preserveData;
        
        if (id && id !== 'null' && !shouldSkipGetDetail) {
            const params = {
                login: userInfo.login,
                id: Number(id),
            };
            dispatch(getDetailTargetAction({ params }));
        }

        // Load danh sách kỳ tháng (monthly periods)
        // VẪN PHẢI CALL để có data cho panel Kỳ kế hoạch
        // NHƯNG skip khi back từ màn view (đã có data trong preserveData)
        const shouldSkipMonthlyPeriod = isBackFromView && !!(preserveData?.targetMonthList && preserveData.targetMonthList.length > 0);
        
       
        if (yearlyPeriodId && !shouldSkipMonthlyPeriod) {
            const monthlyParams = {
                login: userInfo.login,
                params: {
                    yearly_period_id: Number(yearlyPeriodId),
                },
            };
            dispatch(getMonthlyPeriodList(monthlyParams));
        } else if (shouldSkipMonthlyPeriod) {
        }
        
        if (storagePreserveData?.fromView) {
            try {
                sessionStorage.removeItem(PREVIEW_DATA_KEY);
            } catch (error) {
                console.error('[CreateTarget] Error clearing preview data from sessionStorage:', error);
            }
        }
    }, [id]); // Refresh data khi chuyển bản ghi

    // Không cần resetKey nữa, sẽ pass recordId xuống để detect thay đổi
    // const [resetKey, setResetKey] = useState(0);
    // const previousIdRef = useRef(id);
    // useEffect(() => {
    //     if (previousIdRef.current !== id && previousIdRef.current !== undefined) {
    //         setResetKey(prev => prev + 1);
    //     }
    //     previousIdRef.current = id;
    // }, [id]);

    // Map detailData vào objectiveData khi có thay đổi
    useEffect(() => {
        // CHỈ skip khi VỪA có fromView: true VỪA có preserveData (thực sự back từ view)
        const isBackFromView = location?.state?.fromView === true;
        const preserveData = location?.state?.preserveData;
        const shouldSkipMapping = isBackFromView && preserveData;
        
        if (detailData && id && id !== 'null' && !shouldSkipMapping) {
            
            // Map detailData vào objectiveData từ API
            const mappedObjectiveYearsFromAPI = (detailData.objective_year_item || []).map(yearItem => {
                // Group month_items theo monthly_period_id
                const monthItemsGrouped = {};
                (yearItem.month_items || []).forEach(monthItem => {
                    const periodId = monthItem.monthly_period_id?.id;
                    if (!monthItemsGrouped[periodId]) {
                        monthItemsGrouped[periodId] = [];
                    }
                    monthItemsGrouped[periodId].push({
                        id: monthItem.id,
                        code: monthItem.code,
                        name: monthItem.name,
                    });
                });
                
                // Transform sang format detail_data
                const detail_data = Object.keys(monthItemsGrouped).map(periodId => ({
                    monthly_period_id: Number(periodId),
                    detail_data: monthItemsGrouped[periodId]
                }));
                
                return {
                    id: yearItem.id,
                    name: yearItem.name,
                    code: yearItem.code,
                    type_id: yearItem.type_id?.id,
                    ratio: yearItem.ratio,
                    expect_result: yearItem.expect_result || null,
                    applied_for_months: yearItem.applied_for_months || false,
                    detail_data: detail_data
                };
            });

            // Merge với state hiện tại để giữ lại các mục tiêu năm mới đã thêm và đã chỉnh sửa
            setObjectiveData(prevData => {
                const existingObjectiveYears = prevData?.objective_years || [];
                
                // Tạo Set để kiểm tra nhanh các ID đã có trong local
                const localYearIds = new Set();
                existingObjectiveYears.forEach(year => {
                    const yearId = year.temp_id || year.id;
                    if (yearId) localYearIds.add(yearId);
                });

                // Bắt đầu với dữ liệu local (ưu tiên dữ liệu đã chỉnh sửa)
                const mergedObjectiveYears = [...existingObjectiveYears];
                
                // Chỉ thêm các mục tiêu năm từ API nếu chưa có trong local VÀ chưa bị xóa
                mappedObjectiveYearsFromAPI.forEach(apiYear => {
                    const apiYearId = apiYear.temp_id || apiYear.id;
                    // Chỉ thêm nếu chưa có trong local data VÀ không bị xóa
                    if (!localYearIds.has(apiYearId)) {
                        // Filter các ID đã bị xóa (chỉ check ID thực)
                        const realId = apiYear.id && typeof apiYear.id === 'number' ? apiYear.id : null;
                        if (!realId || !deletedYearIds.includes(realId)) {
                            mergedObjectiveYears.push(apiYear);
                        }
                    }
                });

                const mappedObjectiveYears = mergedObjectiveYears;
            
                // Helper function để extract ID từ service_ids (hỗ trợ cả mảng ID và mảng object)
                const extractServiceIds = (serviceIds) => {
                    if (!serviceIds) return [];
                    if (!Array.isArray(serviceIds)) {
                        // Nếu là object đơn lẻ
                        return serviceIds.id ? [serviceIds.id] : [];
                    }
                    // Nếu là mảng, extract ID từ mỗi phần tử
                    return serviceIds.map(item => typeof item === 'object' && item !== null ? (item.id || item) : item).filter(Boolean);
                };

                const mappedData = {
                    code: detailData.code || '',
                    name: detailData.name || '',
                    version: detailData.version || '',
                    service_ids: extractServiceIds(detailData.service_ids) || 
                        extractServiceIds(detailData.service_id) || 
                        [],
                    yearly_period_id: detailData.yearly_period_id?.id || null,
                    yearly_period_name: detailData.yearly_period_id?.description || detailData.yearly_period_id?.code || '',
                    department_id: detailData.department_id?.id || null,
                    department_name: detailData.department_id?.name || '',
                    department_code: detailData.department_id?.code || '',
                    edit_type: detailData.edit_type || 'year',
                    objective_years: mappedObjectiveYears
                };
                // Lưu dữ liệu ban đầu để so sánh sau này
                initialObjectiveDataRef.current = JSON.parse(JSON.stringify(mappedData));
                return mappedData;
            });
        }
    }, [detailData, id, location?.state?.fromView, location?.state?.preserveData, deletedYearIds]);

    // Check initial loading - khi nào call hết API xong thì set isInitialLoading = false
    useEffect(() => {
        const isBackFromView = location?.state?.fromView === true;
        const preserveData = location?.state?.preserveData;
        
        // Nếu đang loading thì không làm gì
        if (isLoadingMission || isLoadingDetail) {
            return;
        }

        // Check xem đã có data cần thiết chưa
        const hasMissionData = listMissionFunction && listMissionFunction.length >= 0;
        const hasMonthlyData = targetMonthList && targetMonthList.length >= 0;
        
        // Nếu back từ view VỚI preserveData, chỉ cần mission và monthly data (không cần detail)
        if (isBackFromView && preserveData) {
            if (hasMissionData && hasMonthlyData) {
                setIsInitialLoading(false);
            }
        }
        // Nếu có id (edit/view mode), cần đợi cả detail data
        else if (id && id !== 'null') {
            const hasDetailData = detailData && Object.keys(detailData).length > 0;
            if (hasMissionData && hasMonthlyData && hasDetailData) {
                setIsInitialLoading(false);
            }
        } else {
            // Nếu không có id (create mode), chỉ cần mission và monthly data
            if (hasMissionData && hasMonthlyData) {
                setIsInitialLoading(false);
            }
        }
    }, [isLoadingMission, isLoadingDetail, listMissionFunction, targetMonthList, detailData, id, location?.state?.fromView, location?.state?.preserveData]);

    // Lấy default department code từ API khi component mount
    useEffect(() => {
        const fetchDefaultDepartmentCode = async () => {
            try {
                const response = await getYearlyPeriodListTargetApi({
                    login: userInfo.login,
                    params: {
                        limit: 1,
                        page: 1,
                        filter_conditions: {
                            keyword: '',
                            get_past: false,
                        }
                    },
                });
                
                const defaultUnit = response?.data?.result?.DATA?.defaults?.default_unit;
                if (defaultUnit?.code) {
                    setDefaultDepartmentCode(defaultUnit.code);
                }
            } catch (error) {
                console.error('Error fetching default department code:', error);
            }
        };

        if (userInfo?.login) {
            fetchDefaultDepartmentCode();
        }
    }, [userInfo?.login]);

    // Auto-generate code, name, version CHỈ MỘT LẦN (chỉ khi tạo mới và KHÔNG có draft)
    const hasGeneratedRef = useRef(false);
    
    useEffect(() => {
        // Chỉ generate 1 lần duy nhất
        if (hasGeneratedRef.current) return;
        
        // Nếu đang ở chế độ EDIT (có id) thì không auto-generate, vì data đã được map từ API
        if (id && id !== 'null') return;
        
        // Nếu đã có draft từ localStorage thì không auto-generate (đã có code/name rồi)
        if (objectiveData.code || objectiveData.name) {
            hasGeneratedRef.current = true;
            return;
        }
        
        try {
            let year = new Date().getFullYear();
            let departmentId = null;
            let departmentName = '';
            let departmentNameShort = '';
            let departmentCode = '';
            let yearlyPeriodDescription = '';
            let yearCode = '';

            // Ưu tiên 1: Lấy từ departmentInfo (từ popup chọn kỳ năm)
            if (departmentInfo) {
                departmentId = departmentInfo.department_id;
                departmentName = departmentInfo.department_name || '';
                departmentNameShort = departmentInfo.department_name_short || '';
                departmentCode = departmentInfo.department_code || defaultDepartmentCode;
                year = departmentInfo.yearly_period_description || year;
                yearCode = departmentInfo.yearly_period_year || year;
                yearlyPeriodDescription = departmentInfo.yearly_period_description || '';
            }
            // Ưu tiên 2: Lấy từ userInfo (fallback)
            else if (userInfo) {
                departmentId = userInfo.department_id;
                departmentName = userInfo.department_name;
                departmentNameShort = userInfo.name_short;
                departmentCode = defaultDepartmentCode;
                yearlyPeriodDescription = String(year); // Fallback: dùng năm nếu không có description
            }
            
            // Generate code, name, version nếu có thông tin department
            if ((departmentCode && departmentName) || (departmentNameShort && departmentCode)) {
                setObjectiveData(prev => ({
                    ...prev,
                    department_id: departmentId,
                    department_name: departmentName,
                    department_code: departmentCode,
                    code: generateObjectiveCode(departmentNameShort ? departmentNameShort : departmentCode,  yearCode),
                    name: generateObjectiveName(departmentName, year),
                    version: generateVersionCode(yearCode, 1)
                }));
                
                hasGeneratedRef.current = true; // Đánh dấu đã generate
            }
        } catch (error) {
            console.error('Error in auto-generate useEffect:', error);
        }
    }, [departmentInfo, id, objectiveData.code, objectiveData.name, defaultDepartmentCode]);

    // Load các mục tiêu tháng (objective items) khi user chọn một mục tiêu năm cụ thể
    // CHỈ gọi khi KHÔNG PHẢI là màn tạo mới (vì màn tạo mới data lưu trong state)
    useEffect(() => {
        // Nếu không có id trong URL → Đang tạo mới → Không gọi API
        // Nếu có id → DETAIL/EDIT → Gọi API để load objective items
        // const isCreateMode = (id == null || id == 'null');
        // if (selectedTargetId && !isCreateMode) {
        //     const params = {
        //         login: userInfo.login,
        //         params: {
        //             objective_year_id: selectedTargetId,
        //         },
        //     };
        //     dispatch(getTargetMonth(params));
        // }
    }, [selectedTargetId]);

    //

    // Set Breadcrumb
    useEffect(() => {
        // Set breadcrumb for news list page
        dispatch(
            settingCommonAction.setBreadcrumb([
                { label: 'EWG', path: '/home-page' },
                { label: 'Mục tiêu công việc', path: PATH_ROUTE.targetList },
                { label: isReadOnly ? 'Xem chi tiết' : 'Khai báo', path: PATH_ROUTE.createTarget },
            ])
        );
        return () => {
            dispatch(settingCommonAction.clearBreadcrumb());
            dispatch({ type: 'RESET' });
        };
    }, []);

    const handleOpenOverview = () => {
        setOpenOverview(true);
    }

    const handleCloseOverview = () => {
        setOpenOverview(false);
    }

    const handlePreview = () => {
        // Bật loading
        setIsLoadingPreview(true);
        
        // Lưu data vào sessionStorage để khi F5 vẫn có data
        try {
            sessionStorage.setItem(PREVIEW_DATA_KEY, JSON.stringify({
                fromView: true,
                objectiveData: objectiveData,
                listMissionFunction: listMissionFunction,
                detailData: detailData,
                targetMonthList: targetMonthList,
            }));
        } catch (error) {
            console.error('Error saving preview data:', error);
        }
        
        // Delay nhỏ để hiển thị loading rồi mới navigate
        setTimeout(() => {
            // Navigate đến route preview với state
            const previewPath = id && id !== 'null'
                ? `${PATH_ROUTE.previewTarget}/${id}`
                : PATH_ROUTE.previewTarget;
                
            history.push({
                pathname: previewPath,
                search: `?service_id=${serviceIdParam}&yearly_period_id=${yearlyPeriodId}&department_id=${departmentIdFromUrl}`,
                state: {
                    objectiveData: objectiveData,
                    listMissionFunction: listMissionFunction,
                    detailData: detailData,
                    targetMonthList: targetMonthList,
                    selectedTarget: selectedTarget,
                    backUrl: (id && id !== 'null')
                        ? `${PATH_ROUTE.createTarget}/${id}?service_id=${serviceIdParam}&yearly_period_id=${yearlyPeriodId}&department_id=${departmentIdFromUrl}`
                        : `${PATH_ROUTE.createTarget}/null?service_id=${serviceIdParam}&yearly_period_id=${yearlyPeriodId}&department_id=${departmentIdFromUrl}`,
                    componentType: componentTypeNew,
                    departmentInfo: departmentInfo,
                    editType: editTypeFromState,
                }
            });
            
            // Tắt loading sau khi navigate
            setIsLoadingPreview(false);
        }, 300);
    }


    // Search chức năng nhiệm vụ
    const handleSearchFunction = (searchValue) => {
        const params = {
            login: userInfo.login,
            params: {
                filter_conditions: {
                    keyword: (searchValue || '').trim(),
                    service_ids: serviceIds, // Dùng mảng serviceIds
                },
            },
        };
        dispatch(getRequestTypesForObjective(params));
    };

    // Áp dụng kế hoạch
    const handleClickTargetYear = (id) => {
        setSelectedTargetId(id);
        setOpenApplicableMonthModal(!openApplicableMonthModal);
    };

    // Handler để load monthly data của target cũ
    const handleLoadTargetMonthlyData = (target) => {
        if (!target) {
            // Reset khi không có target (không có mục tiêu năm)
            setSelectedTargetId(null);
            return;
        }
        
        const newId = target.id || target.temp_id;
        setSelectedTargetId(newId);
    };

    // Handler để mở modal thêm mới mục tiêu tháng
    const handleCreateNewTask = (item) => {
        
        setSelectedMonthItem(item);
        setOpenCreateNewTaskModal(true);
    };

    // Handler để đóng modal thêm mới mục tiêu tháng
    const handleCloseCreateNewTaskModal = () => {
        setOpenCreateNewTaskModal(false);
        setSelectedMonthItem(null);
        setNewMonthGoals(['']);
    };
    const extractSequenceNumber = (code) => {
        if (!code) return 0;
        const parts = String(code).split('.');
        const lastPart = parts[parts.length - 1];
        const parsed = Number(lastPart);
        return Number.isNaN(parsed) ? 0 : parsed;
    };

    // Function sinh mã tự động cho mục tiêu năm: [Mã bảng mục tiêu].[XX]
    const generateYearObjectiveCode = (sequenceNumber) => {
        const baseCode = objectiveData.code || 'MT.2025.00'; // Lấy từ objectiveData
        const paddedSequence = String(sequenceNumber).padStart(2, '0');
        return `${baseCode}.${paddedSequence}`;
    };

    // Handler thêm mục tiêu năm vào state
    const handleAddYearObjectiveToState = (yearObjective) => {
        const tempId = Date.now();
        
        const newYearObjective = (() => {
            const currentMaxSequence = objectiveData.objective_years.reduce((max, year) => {
                const seq = extractSequenceNumber(year.code || year.objective_year_code);
                return seq > max ? seq : max;
            }, 0);
            const sequenceNumber = currentMaxSequence + 1;
            const autoCode = generateYearObjectiveCode(sequenceNumber);
            
            return {
                name: yearObjective.name,
                code: autoCode,
                type_id: yearObjective.type_id,
                ratio: yearObjective.ratio,
                expect_result: yearObjective.expect_result || '',
                temp_id: tempId,
                detail_data: []
            };
        })();
        
        setObjectiveData(prev => ({
            ...prev,
            objective_years: [...prev.objective_years, newYearObjective]
        }));
        
        setSelectedTargetId(tempId);
        
        return tempId;
    };

    // Handler xóa mục tiêu năm khỏi state
    const handleDeleteYearObjectiveFromState = (yearId) => {
        // Chỉ track ID thực (không phải temp_id) để filter khi API trả về
        const realId = typeof yearId === 'number' ? yearId : null;
        
        // Xóa khỏi objectiveData
        setObjectiveData(prev => ({
            ...prev,
            objective_years: prev.objective_years.filter(
                year => (year.temp_id || year.id) !== yearId
            )
        }));
        
        // Xóa khỏi childData trong Redux nếu có
        if (childDataRaw && Array.isArray(childDataRaw) && childDataRaw.length > 0) {
            const updatedChildData = childDataRaw.filter(
                item => (item.id || item.temp_id) !== yearId
            );
            // Dispatch action để cập nhật childData trong Redux
            dispatch(getChildTargetActionSuccess({
                DATA: {
                    records: updatedChildData
                }
            }));
        }
        
        // Thêm ID vào danh sách đã xóa để filter khi API trả về (chỉ với ID thực)
        if (realId && !deletedYearIds.includes(realId)) {
            setDeletedYearIds(prev => [...prev, realId]);
        }
    };

    // Handler sửa mục tiêu năm trong state
    const handleEditYearObjectiveInState = (yearId, updatedData) => {
        setObjectiveData(prev => ({
            ...prev,
            objective_years: prev.objective_years.map(year => 
                (year.temp_id || year.id) === yearId
                    ? { ...year, ...updatedData }
                    : year
            )
        }));
    };

    // Handler thêm mục tiêu tháng vào state
    const handleAddMonthObjectiveToState = (yearId, monthlyPeriodId, monthObjectiveData) => {
        setObjectiveData(prev => {
            const updatedYears = prev.objective_years.map(year => {
                if ((year.temp_id || year.id) === yearId) {
                    const updatedYear = { ...year };
                    
                    // Đảm bảo detail_data tồn tại
                    if (!updatedYear.detail_data) {
                        updatedYear.detail_data = [];
                    }
                    
                    // Tìm hoặc tạo monthly_period trong detail_data
                    const monthlyPeriodIndex = updatedYear.detail_data.findIndex(
                        item => item.monthly_period_id === monthlyPeriodId
                    );
                    
                    // Tạo object mục tiêu mới với temp_id (sử dụng temp_id từ monthObjectiveData nếu có)
                    const newMonthObjective = {
                        ...monthObjectiveData,
                        temp_id: monthObjectiveData.temp_id || Date.now() + Math.random() // Sử dụng temp_id đã có hoặc tạo mới với random
                    };
                    
                    if (monthlyPeriodIndex === -1) {
                        // Tạo mới monthly_period
                        updatedYear.detail_data.push({
                            monthly_period_id: monthlyPeriodId,
                            detail_data: [newMonthObjective]
                        });
                    } else {
                        // Thêm vào monthly_period đã có
                        const existingGoals = updatedYear.detail_data[monthlyPeriodIndex].detail_data || [];
                        updatedYear.detail_data[monthlyPeriodIndex].detail_data = [
                            ...existingGoals,
                            newMonthObjective
                        ];
                    }
                    
                    return updatedYear;
                }
                return year;
            });
            
            return {
                ...prev,
                objective_years: updatedYears
            };
        });
    };

    // Handler xóa mục tiêu tháng khỏi state
    const handleDeleteMonthObjectiveFromState = (yearId, monthItemId) => {
        setObjectiveData(prev => {
            const updatedYears = prev.objective_years.map(year => {
                if ((year.temp_id || year.id) === yearId) {
                    return {
                        ...year,
                        detail_data: year.detail_data.map(monthPeriod => ({
                            ...monthPeriod,
                            detail_data: monthPeriod.detail_data.filter(
                                item => (item.temp_id || item.id) !== monthItemId
                            )
                        })).filter(monthPeriod => monthPeriod.detail_data.length > 0) // Xóa period rỗng
                    };
                }
                return year;
            });
            
            return {
                ...prev,
                objective_years: updatedYears
            };
        });
    };

    // Handler sửa mục tiêu tháng trong state
    const handleEditMonthObjectiveInState = (yearId, monthItemId, updatedData) => {
        
        setObjectiveData(prev => {
            const updatedYears = prev.objective_years.map(year => {
                if ((year.temp_id || year.id) === yearId) {
                    return {
                        ...year,
                        detail_data: year.detail_data.map(monthPeriod => ({
                            ...monthPeriod,
                            detail_data: monthPeriod.detail_data.map(item => {
                                if ((item.temp_id || item.id) === monthItemId) {
                                    return { ...item, ...updatedData };
                                }
                                return item;
                            })
                        }))
                    };
                }
                return year;
            });
            
            const newState = {
                ...prev,
                objective_years: updatedYears
            };
            return newState;
        });
    };

    // Handler để cập nhật extra_info trong detailData
    const handleUpdateExtraInfo = (updatedInfo) => {
        // updatedInfo là mảng chỉ chứa các items đã thay đổi hoặc mới thêm
        setCurrentExtraInfo(updatedInfo);
        
        // Merge với extra_info hiện tại trong detailData để hiển thị đầy đủ
        const originalExtraInfo = detailData?.extra_info || [];
        const mergedExtraInfo = [...originalExtraInfo];
        updatedInfo.forEach(updatedItem => {
            const index = mergedExtraInfo.findIndex(item => item.type_id === updatedItem.type_id);
            if (index !== -1) {
                mergedExtraInfo[index] = updatedItem;
            } else {
                mergedExtraInfo.push(updatedItem);
            }
        });
        setMergedExtraInfo(mergedExtraInfo);
        
        dispatch({
            type: 'GET_DETAIL_TARGET_SUCCESS',
            payload: { 
                params: { 
                    DATA: {
                        ...detailData,
                        extra_info: mergedExtraInfo
                    }
                } 
            }
        });
    };

    // Handler lưu dữ liệu - Call API create_objective hoặc update_objective
    const handleSaveObjective = () => {
        // Validate tổng trọng số = 100% cho từng CNNV
        // const groupedByType = objectiveData.objective_years.reduce((acc, year) => {
        //     const typeId = year.type_id;
        //     if (!acc[typeId]) acc[typeId] = [];
        //     acc[typeId].push(year);
        //     return acc;
        // }, {});

        // for (const typeId in groupedByType) {
        //     const yearsInGroup = groupedByType[typeId];
        //     const totalRatio = yearsInGroup.reduce((sum, year) => sum + (Number(year.ratio) || 0), 0);
            
        //     if (totalRatio !== 100) {
        //         toastFail('Tổng trọng số của tất cả Mục tiêu năm trong cùng 1 CNNV phải bằng 100%');
        //         return;
        //     }
        // }

        const { department_name, department_code, ...dataToSend } = objectiveData;
        const isEditMode = id && id !== 'null';
        
        if (isEditMode) {
            // MODE EDIT - Call API update_objective
            // Transform objective_years sang objective_year_item
            const objective_year_item = objectiveData.objective_years.map(year => {
                // Flatten tất cả month items từ detail_data
                const month_items = [];
                (year.detail_data || []).forEach(period => {
                    (period.detail_data || []).forEach(monthItem => {
                        month_items.push({
                            id: monthItem.id || false, // Nếu có id thì giữ, không thì false
                            code: monthItem.code,
                            name: monthItem.name,
                            monthly_period_id: period.monthly_period_id
                        });
                    });
                });
                
                return {
                    id: year.id || false,
                    type_id: year.type_id,
                    code: year.code,
                    name: year.name,
                    ratio: year.ratio,
                    expect_result: year.expect_result || null,
                    applied_for_months: year.applied_for_months || false,
                    month_items: month_items
                };
            });
            
            // Extract chỉ ID từ service_ids (hỗ trợ cả mảng ID và mảng object)
            const serviceIdsToSend = Array.isArray(dataToSend.service_ids)
                ? dataToSend.service_ids.map(item => typeof item === 'object' && item !== null ? (item.id || item) : item).filter(Boolean)
                : [];

            const params = {
                login: userInfo.login,
                id: Number(id),
                params: {
                    data: {
                        service_ids: serviceIdsToSend, // Gửi mảng ID đơn giản
                        objective_year_item: objective_year_item,
                        updated_extra_info: mergedExtraInfo
                    }
                }
            };
            
            const callback = (responseData) => {
                toastSuccess('Cập nhật mục tiêu thành công');
                // Navigate đến màn preview sau khi lưu thành công
                history.push({
                    pathname: `${PATH_ROUTE.previewTarget}/${id}`,
                    search: `?service_id=${serviceIdParam}&yearly_period_id=${yearlyPeriodId}&department_id=${departmentIdFromUrl}`,
                    state: {
                        backUrl: PATH_ROUTE.targetList,
                    }
                });
            };
            dispatch(updateObjective({ params, callback }));
            
        } else {
            // MODE CREATE - Call API create_objective
            const params = {
                login: userInfo.login,
                params: {
                    data: {
                        ...dataToSend,
                        extra_info: currentExtraInfo,
                        objective_years: objectiveData.objective_years.map(year => ({
                            name: year.name,
                            code: year.code,
                            type_id: year.type_id,
                            ratio: year?.ratio,
                            expect_result: year.expect_result || null,
                            applied_for_months: year.applied_for_months || false,
                            detail_data: year.detail_data.map(month => ({
                                monthly_period_id: month.monthly_period_id,
                                detail_data: month.detail_data.map(item => ({
                                    name: item.name,
                                    code: item.code
                                }))
                            }))
                        }))
                    }
                }
            };
            
            const callback = (newTargetId) => {
                toastSuccess('Tạo mới mục tiêu thành công');
                // Clear draft từ localStorage sau khi tạo thành công
                try {
                    localStorage.removeItem(DRAFT_OBJECTIVE_KEY);
                } catch (error) {
                    console.error('Error clearing draft from localStorage:', error);
                }
                // Navigate đến màn preview sau khi tạo thành công
                history.push({
                    pathname: `${PATH_ROUTE.previewTarget}/${newTargetId}`,
                    search: `?service_id=${serviceIdParam}&yearly_period_id=${yearlyPeriodId}&department_id=${departmentIdFromUrl}`,
                    state: {
                        backUrl: PATH_ROUTE.targetList,
                    }
                });
            };
            dispatch(createObjective({ params, callback }));
        }
    };

    // Handler trình hồ sơ - Call create/update trước, sau đó call submit request
    const handleSubmitObjective = () => {
        // Validate: Kiểm tra có ít nhất 1 mục tiêu năm
        if (!objectiveData.objective_years || objectiveData.objective_years.length === 0) {
            toastFail('Vui lòng tạo ít nhất một mục tiêu năm trước khi trình hiệu lực');
            return;
        }

        // Kiểm tra các chức năng nhiệm vụ chưa được khai báo mục tiêu năm
        const declaredTypeIds = new Set();
        objectiveData.objective_years.forEach(year => {
            if (year.type_id) declaredTypeIds.add(year.type_id);
        });
        
        const undeclaredTypeIds = [];
        if (listMissionFunction && Array.isArray(listMissionFunction)) {
            listMissionFunction.forEach(category => {
                if (category.id && objectiveData.service_ids.includes(category.id)) {
                    if (category.type_data && category.type_data.length > 0) {
                        // Kiểm tra TẤT CẢ các con đều chưa có mục tiêu năm
                        const allChildrenUndeclared = category.type_data.every(subItem => !declaredTypeIds.has(subItem.id));
                        if (allChildrenUndeclared) {
                            category.type_data.forEach(subItem => undeclaredTypeIds.push(subItem.id));
                        }
                    } else if (!declaredTypeIds.has(category.id)) {
                        undeclaredTypeIds.push(category.id);
                    }
                }
            });
        }

        if (undeclaredTypeIds.length > 0) {
            setUndeclaredTypeIds(undeclaredTypeIds);
            setOpenUndeclaredWarning(true);
            return;
        }

        // Tiếp tục xử lý submit
        proceedWithSubmit();
    };

    // Function xử lý submit sau khi đã validate
    const proceedWithSubmit = () => {

        // Nhóm mục tiêu năm theo type_id (Chức năng - Nhiệm vụ)
        const groupedByType = objectiveData.objective_years.reduce((acc, year) => {
            const typeId = year.type_id;
            if (!acc[typeId]) acc[typeId] = [];
            acc[typeId].push(year);
            return acc;
        }, {});

        // Validate từng nhóm Chức năng - Nhiệm vụ
        for (const typeId in groupedByType) {
            const yearsInGroup = groupedByType[typeId];
            
            // Kiểm tra các mục tiêu năm đã áp dụng kế hoạch phải có mục tiêu tháng
            const yearWithAppliedButNoMonthGoals = yearsInGroup.find(year => {
                if (year.applied_for_months) {
                    if (!year.detail_data || year.detail_data.length === 0) return true;
                    const totalMonthItems = year.detail_data.reduce((sum, period) => {
                        return sum + (period.detail_data?.length || 0);
                    }, 0);
                    return totalMonthItems === 0;
                }
                return false;
            });

            if (yearWithAppliedButNoMonthGoals) {
                toastFail('Vui lòng tạo ít nhất một mục tiêu tháng trước khi trình hiệu lực');
                return;
            }

            // Kiểm tra nhóm này có ít nhất 1 mục tiêu tháng
            const hasAtLeastOneMonthGoal = yearsInGroup.some(year => {
                if (!year.detail_data || year.detail_data.length === 0) return false;
                const totalMonthItems = year.detail_data.reduce((sum, period) => {
                    return sum + (period.detail_data?.length || 0);
                }, 0);
                return totalMonthItems > 0;
            });

            if (!hasAtLeastOneMonthGoal) {
                toastFail('Vui lòng tạo ít nhất một mục tiêu tháng trước khi trình hiệu lực');
                return;
            }
        }

        const { department_name, department_code, ...dataToSend } = objectiveData;
        const isEditMode = id && id !== 'null';
        
        if (isEditMode) {
            // MODE EDIT - Kiểm tra có thay đổi không
            const hasChanges = initialObjectiveDataRef.current 
                ? JSON.stringify(objectiveData) !== JSON.stringify(initialObjectiveDataRef.current)
                : true;
            
            // Nếu có thay đổi thì call API update_objective trước
            if (hasChanges) {
                const objective_year_item = objectiveData.objective_years.map(year => {
                const month_items = [];
                (year.detail_data || []).forEach(period => {
                    (period.detail_data || []).forEach(monthItem => {
                        month_items.push({
                            id: monthItem.id || false,
                            code: monthItem.code,
                            name: monthItem.name,
                            monthly_period_id: period.monthly_period_id
                        });
                    });
                });
                
                return {
                    id: year.id || false,
                    type_id: year.type_id,
                    code: year.code,
                    name: year.name,
                    ratio: year?.ratio,
                    expect_result: year.expect_result || null,
                    applied_for_months: year.applied_for_months || false,
                    month_items: month_items
                };
            });
            
            // Extract chỉ ID từ service_ids (hỗ trợ cả mảng ID và mảng object)
            const serviceIdsToSend = Array.isArray(dataToSend.service_ids)
                ? dataToSend.service_ids.map(item => typeof item === 'object' && item !== null ? (item.id || item) : item).filter(Boolean)
                : [];

            const updateParams = {
                login: userInfo.login,
                id: Number(id),
                params: {
                    data: {
                        service_ids: serviceIdsToSend, // Gửi mảng ID đơn giản
                        objective_year_item: objective_year_item,
                        updated_extra_info: mergedExtraInfo
                    }
                }
            };
            
                const updateCallback = (responseData) => {
                    // Sau khi update thành công, call API trình hồ sơ
                    const submitCallback = (submitResponse) => {
                        history.push(`${PATH_ROUTE.detailRequestNew}/${submitResponse.DATA}`);
                    };
                    
                    const submitErrorCallback = () => {
                        console.log('[CreateTarget] Submit error, navigating to list');
                        history.push(PATH_ROUTE.targetList);
                    };
                    
                    dispatch(submitObjectiveRequest({
                        id: Number(id), 
                        callback: submitCallback,
                        errorCallback: submitErrorCallback
                    }));
                };
                
                dispatch(updateObjective({ params: updateParams, callback: updateCallback }));
            } else {
                // Không có thay đổi, chỉ call API trình hồ sơ
                const submitCallback = (submitResponse) => {
                    history.push(`${PATH_ROUTE.detailRequestNew}/${submitResponse.DATA}`);
                };
                
                const submitErrorCallback = () => {
                    console.log('[CreateTarget] Submit error, navigating to list');
                };
                
                dispatch(submitObjectiveRequest({ 
                    id: Number(id), 
                    callback: submitCallback,
                    errorCallback: submitErrorCallback
                }));
            }
            
        } else {
            // MODE CREATE - Call API create_objective trước
            const createParams = {
                login: userInfo.login,
                params: {
                    data: {
                        ...dataToSend,
                        extra_info: currentExtraInfo,
                        objective_years: objectiveData.objective_years.map(year => ({
                            name: year.name,
                            code: year.code,
                            type_id: year.type_id,
                            ratio: year?.ratio,
                            expect_result: year.expect_result || null,
                            applied_for_months: year.applied_for_months || false,
                            detail_data: year.detail_data.map(month => ({
                                monthly_period_id: month.monthly_period_id,
                                detail_data: month.detail_data.map(item => ({
                                    name: item.name,
                                    code: item.code
                                }))
                            }))
                        }))
                    }
                }
            };
            
            const createCallback = (newTargetId) => {
                // Clear draft
                try {
                    localStorage.removeItem(DRAFT_OBJECTIVE_KEY);
                } catch (error) {
                    console.error('Error clearing draft from localStorage:', error);
                }
                
                // Sau khi create thành công, call API trình hồ sơ
                const submitCallback = (submitResponse) => {
                    history.push(`${PATH_ROUTE.detailRequestNew}/${submitResponse.DATA}`);
                };
                
                const submitErrorCallback = () => {
                    // Nếu submit bị lỗi → Push về màn list
                    console.log('[CreateTarget] Submit error (CREATE mode), navigating to list');
                };
                
                dispatch(submitObjectiveRequest({ 
                    id: Number(newTargetId), 
                    callback: submitCallback,
                    errorCallback: submitErrorCallback
                }));
            };
            
            dispatch(createObjective({ params: createParams, callback: createCallback }));
        }
    };

    // Function sinh mã tự động cho mục tiêu tháng
    const generateMonthObjectiveCode = (yearCode, sequenceNumber) => {
        const paddedSequence = String(sequenceNumber).padStart(2, '0');
        return `${yearCode}.${paddedSequence}`;
    };

    // Xác nhận lưu mục tiêu mới cho tháng đã chọn
    const handleConfirmCreateNewTask = () => {
        // Validate từng input
        const errors = {};
        let hasError = false;
        
        newMonthGoals.forEach((goal, index) => {
            const trimmedGoal = (goal || '').trim();
            
            if (trimmedGoal.length === 0) {
                errors[index] = 'Tên mục tiêu là bắt buộc';
                hasError = true;
            } else if (trimmedGoal.length > 255) {
                errors[index] = 'Tên mục tiêu không được vượt quá 255 ký tự';
                hasError = true;
            }
        });
        
        if (hasError) {
            setMonthGoalErrors(errors);
            return;
        }
        
        const sanitizedGoals = newMonthGoals
            .map((g) => (g || '').trim())
            .filter((g) => g.length > 0);

        if (sanitizedGoals.length === 0) return;

        // Thêm mục tiêu tháng vào state thay vì call API
        setObjectiveData(prev => {
            const updatedYears = [...prev.objective_years];
            
            // Tìm mục tiêu năm đang được chọn (cả temp_id và id)
            const yearIndex = updatedYears.findIndex(year => 
                (year.temp_id || year.id) === selectedTargetId
            );
            
            if (yearIndex !== -1) {
                const currentYear = { ...updatedYears[yearIndex] };
                const yearCode = currentYear.code; // Lấy mã mục tiêu năm để sinh mã con
                
                // Đảm bảo detail_data tồn tại
                if (!currentYear.detail_data) {
                    currentYear.detail_data = [];
                }
                
                // Tìm hoặc tạo monthly_period trong detail_data
                // Sử dụng periodId từ API monthly period
                const monthPeriodId = selectedMonthItem.periodId;
                const existingMaxSequence = currentYear.detail_data.reduce((max, period) => {
                    const periodMax = (period.detail_data || []).reduce((innerMax, goal) => {
                        const seq = extractSequenceNumber(goal.code || goal.month_objective_code);
                        return seq > innerMax ? seq : innerMax;
                    }, 0);
                    return periodMax > max ? periodMax : max;
                }, 0);
                const startSequence = existingMaxSequence + 1;
                let monthlyPeriodIndex = currentYear.detail_data.findIndex(
                    item => item.monthly_period_id === monthPeriodId
                );
                
                if (monthlyPeriodIndex === -1) {
                    // Tạo mới monthly_period
                    currentYear.detail_data.push({
                        monthly_period_id: monthPeriodId,
                        detail_data: sanitizedGoals.map((goal, index) => ({
                            name: goal,
                            code: generateMonthObjectiveCode(yearCode, startSequence + index),
                            temp_id: Date.now() + index
                        }))
                    });
                } else {
                    // Thêm vào monthly_period đã có
                    const existingGoals = currentYear.detail_data[monthlyPeriodIndex].detail_data || [];
                    currentYear.detail_data[monthlyPeriodIndex].detail_data = [
                        ...existingGoals,
                        ...sanitizedGoals.map((goal, index) => ({
                            name: goal,
                            code: generateMonthObjectiveCode(yearCode, startSequence + index),
                            temp_id: Date.now() + index
                        }))
                    ];
                }
                
                updatedYears[yearIndex] = currentYear;
            } else {
                console.warn('Year not found! selectedTargetId:', selectedTargetId);
            }
            
            const newState = {
                ...prev,
                objective_years: updatedYears
            };
            
            return newState;
        });

        handleCloseCreateNewTaskModal();
    };

    // State để lưu validation errors cho từng input
    const [monthGoalErrors, setMonthGoalErrors] = useState({});

    // Handlers for dynamic goal inputs in create-new-task modal
    const handleChangeGoalInput = (index, value) => {
        setNewMonthGoals((prev) => {
            const next = [...prev];
            next[index] = value;
            return next;
        });
        
        // Clear error khi user nhập
        if (monthGoalErrors[index]) {
            setMonthGoalErrors(prev => {
                const next = { ...prev };
                delete next[index];
                return next;
            });
        }
    };

    const handleAddGoalInput = () => {
        setNewMonthGoals((prev) => [...prev, '']);
    };

    const handleRemoveGoalInput = (index) => {
        setNewMonthGoals((prev) => prev.filter((_, i) => i !== index));
        // Clear error của input bị xóa
        setMonthGoalErrors(prev => {
            const next = { ...prev };
            delete next[index];
            return next;
        });
    };

    const renderTitle = () => {
        const isTarget = [COMPONENT_TYPE.TARGET_SUBMENU, COMPONENT_TYPE.DETAIL].includes(componentTypeNew);

        if (isTarget) {
            const { name } = detailData || {};
            return `${name ? `${name}` : ''}`;
        }

        const deptName = departmentInfo?.department_name || detailData?.department_id?.name || '';
        const yearDesc = departmentInfo?.yearly_period_description || detailData?.yearly_period_id?.description || '';
        
        if (!deptName && !yearDesc) {
            return 'Mục tiêu kế hoạch năm';
        }
        
        return `Mục tiêu kế hoạch năm ${deptName} ${yearDesc}`.trim();
    };

    const findBoxId = () => {
        if (componentTypeNew === COMPONENT_TYPE.TARGET_SUBMENU)
            return dataTargetSubmenu?.state;
        else return detailData?.state;
    };

    // Hiển thị loading page khi đang load initial data
    if (isInitialLoading) {
        return (
            <MainLayout>
                <LoadingPageComponent />
            </MainLayout>
        );
    }

    return (
        <MainLayout>
            <LoadingHelper openDialog={isLoadingMission || isLoadingDetail || isLoadingCreateTarget} />

            <Box className='page-header' style={{ display: 'flex', justifyContent: 'space-between', gap: '16px', marginBottom: '22px' }}>
                <Box>
                    <h1 className='page-title'>{renderTitle()}</h1>

                    <Box style={{ display: 'flex', gap: 16,  }}>
                        <Box>
                            <BoxStatus status={findBoxId()} />
                        </Box>

                        {detailData?.request_id?.id > 0 && (() => {
                            const parentId = detailData?.request_id?.id;
                            const children = detailData?.children ?? detailData?.request_id?.children ?? [];
                            const idUserLogin = userInfo?.id ?? userInfo?.uid;
                            const targetId = getDetailRequestIdFromChildren(children, parentId, idUserLogin);
                            const basePath = PATH_ROUTE.detailRequestNew.slice(1);
                            const detailUrl = `${process.env.REDIRECT_URL}${basePath}/${targetId}`;
                            return (
                                <Box display="flex" alignItems="center">
                                    <Typography
                                        style={{ color: '#151515', fontWeight: 400, marginRight: 4 }}
                                    >
                                        Mã tờ trình:
                                    </Typography>
                                    <Typography
                                        style={{
                                            color: '#005FAF',
                                            cursor: 'pointer',
                                            fontWeight: 600,
                                        }}
                                        onClick={() => window.open(detailUrl, '_blank')}
                                    >
                                        {detailData?.request_id?.name}
                                    </Typography>
                                </Box>
                            );
                        })()}
                    </Box>
                </Box>

            </Box>

            <FilterVersions 
                componentType={componentTypeNew} 
                dataTargetSubmenu={dataTargetSubmenu}
                objectiveData={objectiveData}
                departmentInfo={departmentInfo}
            />

            <MainCreate
                    parentRecordId={id}
                    isReadOnly={isReadOnly}
                    isYearObjectiveDisabled={isYearObjectiveDisabled}
                    handleClickTargetYear={handleClickTargetYear}
                    onSearchFunction={handleSearchFunction}
                    onLoadTargetMonthlyData={handleLoadTargetMonthlyData}
                    onCreateNewTask={handleCreateNewTask}
                    listMissionFunction={listMissionFunction}
                    selectedTargetYearId={selectedTargetId}
                    onSelectedTargetChange={handleSelectedTargetChange}
                    initialSelectedTarget={selectedTarget}
                    yearlyPeriodId={yearlyPeriodId}
                    componentType={componentTypeNew}
                    setComponentTypeNew={setComponentTypeNew}
                    dataTargetSubmenu={dataTargetSubmenu}
                    filterVersionsRef={filterVersionsRef}
                    idFromUrl={id}
                    handleAddYearObjectiveToState={handleAddYearObjectiveToState}
                    handleDeleteYearObjectiveFromState={handleDeleteYearObjectiveFromState}
                    handleEditYearObjectiveInState={handleEditYearObjectiveInState}
                    handleAddMonthObjectiveToState={handleAddMonthObjectiveToState}
                    handleDeleteMonthObjectiveFromState={handleDeleteMonthObjectiveFromState}
                    handleEditMonthObjectiveInState={handleEditMonthObjectiveInState}
                    handleSaveObjective={handleSaveObjective}
                    handleSubmitObjective={handleSubmitObjective}
                    objectiveData={objectiveData}
                    onPreview={handlePreview}
                    isLoadingPreview={isLoadingPreview}
                    isLoadingSubmit={isLoadingCreateTarget}
                    undeclaredTypeIds={undeclaredTypeIds}
                    onUpdateExtraInfo={handleUpdateExtraInfo}
                    deletedYearIds={deletedYearIds}
                />
            
            {/* Popup tổng quan */}
            <Overview 
                open={openOverview}
                onClose={handleCloseOverview}
                
            />

            {/* Popup thêm mới mục tiêu tháng */}
            <CommonDialog
                open={openCreateNewTaskModal}
                onClose={handleCloseCreateNewTaskModal}
                nameDialog={`Thêm mới ${selectedMonthItem?.description || `mục tiêu tháng ${selectedMonthItem?.month}`}`}
                title=''
                maxWidth='sm'
                paddingTitle='24px 24px 16px 24px'
                contentPadding='16px 28px'
                actionsPadding='0 24px 20px 24px'
                primaryButton={{
                    text: 'Lưu',
                    variant: 'contained',
                    onClick: handleConfirmCreateNewTask,
                    width: '128px',
                }}
                secondaryButton={{
                    text: 'Hủy',
                    variant: 'outlined',
                    onClick: handleCloseCreateNewTaskModal,
                    width: '128px',
                }}
            >
                <Box>
                    <Typography
                        style={{
                            color: '#151515',
                            fontSize: '16px',
                            fontWeight: 500,
                            marginBottom: '16px',
                        }}
                    >
                        Mục tiêu
                    </Typography>

                    <Box>
                        {newMonthGoals.map((goal, index) => (
                            <Box
                                key={index}
                                display='flex'
                                flexDirection='column'
                                style={{ marginBottom: 12 }}
                            >
                                <Box display='flex' alignItems='center' style={{ gap: 8 }}>
                                    <Box style={{ flex: 1 }}>
                                        <InputSearchComponent
                                            value={goal}
                                            setValue={(val) => handleChangeGoalInput(index, val)}
                                            placeholder={'Nhập mục tiêu'}
                                            isNoLabel
                                            showSearchIcon={false}
                                            style={{ 
                                                height: 40,
                                                border: monthGoalErrors[index] ? '1px solid #E53935' : undefined
                                            }}
                                            maxLength={255}
                                        />
                                    </Box>

                                    {index > 0 && (
                                        <img
                                            src={icons?.iconClose2}
                                            alt='remove'
                                            style={{ cursor: 'pointer' }}
                                            onClick={() => handleRemoveGoalInput(index)}
                                        />
                                    )}
                                </Box>
                                
                                {/* Error message inline */}
                                {monthGoalErrors[index] && (
                                    <Typography
                                        style={{
                                            color: '#E53935',
                                            fontSize: '12px',
                                            marginTop: '4px',
                                            marginLeft: '4px'
                                        }}
                                    >
                                        {monthGoalErrors[index]}
                                    </Typography>
                                )}
                            </Box>
                        ))}

                        <Button
                            onClick={handleAddGoalInput}
                            style={{
                                display: 'flex',
                                alignItems: 'center',
                                padding: '0',
                                background: 'transparent',
                                color: '#005FAF',
                                fontSize: '14px',
                                fontWeight: '500',
                                textTransform: 'math-auto',
                            }}
                        >
                            <img src={icons?.iconPlusBlue} alt='#' style={{ marginRight: '8px' }} />
                            Thêm mục tiêu
                        </Button>
                    </Box>
                </Box>
            </CommonDialog>

            {/* Popup cảnh báo chức năng nhiệm vụ chưa khai báo mục tiêu */}
            <CommonDialog
                open={openUndeclaredWarning}
                onClose={() => setOpenUndeclaredWarning(false)}
                nameDialog=''
                title="Thông báo"
                icon={icons?.bigNoti}
                maxWidth='sm'
                paddingTitle='18px 20px 0px 20px'
                contentPadding='0px 20px 20px 20px'
                primaryButton={{
                    text: 'Đồng ý',
                    variant: 'contained',
                    onClick: () => {
                        setOpenUndeclaredWarning(false);
                        proceedWithSubmit();
                    },
                    width: '160px',
                }}
            >
                <Typography style={{
                    fontSize: '16px',
                    fontWeight: 400,
                    lineHeight: '150%',
                    color: '#151515',
                    maxWidth: '408px',
                    textAlign: 'center',
                    margin: '0 auto'
                }}>
                    Vẫn còn Chức năng nhiệm vụ chưa được khai báo mục tiêu, bạn có chắc chắn muốn trình hiệu lực?
                </Typography>
            </CommonDialog>
        </MainLayout>
    );
}
