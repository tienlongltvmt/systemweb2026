import React, { useRef, useState, useEffect } from 'react';
import { Box } from '@material-ui/core';
import { useLocation, useParams } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import MainLayout from '@commons/MainLayout';
import Header from './Header';
import ZoneLeft from './ZoneLeft';
import ZoneRight from './ZoneRight';
import Footer from './Footer';
import OverviewAssign from './OverviewAssign';

import './index.scss';

// api
import { getListKpiApi, createAssignApi, getDetailAssignApi, updateAssignApi, createRequestApi } from '@services/apis/kpiListApi';
import PopupPlanUpgrade from './PopupPlanUpgrade';
import { getUserInfoAruze } from '@commons/storage';
import { toastFail, toastSuccess } from '@commons/utils';
import { LoadingHelper } from '@helpers/index';
import { COMPONENT_TYPE } from '@constants/options';

import { PATH_ROUTE } from '@constants/pathRoute';
import { useHistory } from 'react-router-dom';
import * as settingCommonAction from '@services/actions/settingCommon';

export default function CreateKPI() {
    const history = useHistory();
    const location = useLocation();
    const { id: assignId } = useParams();
    const dispatch = useDispatch();
    const userInfo = getUserInfoAruze();
    const zoneLeftRef = useRef(null);
    const dragContainerRef = useRef(null);
    const isResizingRef = useRef(false);
    const openOverviewFromStateRef = useRef(false);
    const shouldReloadKpiListRef = useRef(false); // Flag reload KPI list sau khi xóa từ ZoneLeft
    const [objectivesData, setObjectivesData] = useState([]);
    const [kpiList, setKpiList] = useState([]);
    const [searchText, setSearchText] = useState('');
    const [leftPaneWidth, setLeftPaneWidth] = useState(60); // % chiều rộng ZoneLeft (desktop)

    const [isLoading, setIsLoading] = useState(false);

    const [planningPeriod, setPlanningPeriod] = useState('');
    const [componentType, setComponentType] = useState('');
    const [objectiveMonthMainId, setObjectiveMonthMainId] = useState();
    const [kpiPlanId, setKpiPlanId] = useState();
    const [relatedAssignIds, setRelatedAssignIds] = useState([]);
    const [additionalObjectiveIds, setAdditionalObjectiveIds] = useState([]);
    const [departmentId, setDepartmentId] = useState();
    const [departmentName, setDepartmentName] = useState(''); // Tên đơn vị dùng để sinh mã
    const [departmentCode, setDepartmentCode] = useState(''); // Mã đơn vị dùng để sinh mã bảng giao
    const [departmentInfo, setDepartmentInfo] = useState(null); // Thông tin đơn vị (id, name, code)
    const [monthlyPeriodId, setMonthlyPeriodId] = useState();
    const [termData, setTermData] = useState(null); // Thông tin kỳ năm
    const [planningPeriodData, setPlanningPeriodData] = useState(null); // Thông tin kỳ kế hoạch
    const [monthlyPeriodDescription, setMonthlyPeriodDescription] = useState('');
    const [versionCode, setVersionCode] = useState('');
    const [orgName, setOrgName] = useState('');
    const [yearly, setYearly] = useState('');
    const [yearlyCode, setYearlyCode] = useState('');
    const [objectiveVersion, setObjectiveVersion] = useState('');
    const [oldVersionCode, setOldVersionCode] = useState('');
    const [requestName, setRequestName] = useState('');
    const [requestId, setRequestId] = useState(null);
    const [isUpgrade, setIsUpgrade] = useState(false); // Flag để biết đây là upgrade từ case 2
    const [requestChildren, setRequestChildren] = useState([]);
    const [kpiObjectiveMainData, setKpiObjectiveMainData] = useState(null); // Thông tin mục tiêu kế hoạch năm

    const [stateAssign, setStateAssign] = useState('draft')
    const [createdAssignId, setCreatedAssignId] = useState(null);

    const [isOverview, setIsOverview] = useState(false);
    const [showPlanUpgradeDialog, setShowPlanUpgradeDialog] = useState(false);

    // Lấy danh sách tất cả KPI IDs đã được kéo sang (trong kpi_data)
    const getUsedKpiIds = () => {
        const usedIds = new Set();
        objectivesData.forEach((category) => {
            const monthItems = category.obj_month_items || [];
            monthItems.forEach((monthItem) => {
                const kpiDataList = monthItem.kpi_data || [];
                kpiDataList.forEach((kpi) => {
                    const kid = kpi?.id ?? kpi?.kpi_id?.id;
                    if (kid) {
                        usedIds.add(kid);
                    }
                });
            });
        });
        return usedIds;
    };

    // Hàm load KPI list từ API
    const loadKpiList = async (keyword = '') => {
        try {
            const usedIds = getUsedKpiIds();
            const selectedIds = Array.from(usedIds);
            console.log('monthlyPeriodId', monthlyPeriodId)
            const response = await getListKpiApi({
                login: userInfo?.login,
                params: {
                    keyword: keyword || '',
                    // Truyền thêm monthly_period_id để API lọc KPI theo kỳ lập bảng giao
                    ...(monthlyPeriodId && { monthly_period_id: monthlyPeriodId }),
                    // ...(selectedIds.length > 0 && { selected_ids: selectedIds })
                    selected_ids: selectedIds // API search luôn truyền selected_ids trong mọi trường hợp, kể cả khi mảng rỗng.
                }
            });

            const apiData = response?.data?.result?.DATA;
            if (apiData && Array.isArray(apiData)) {
                setKpiList(apiData);
            }
        } catch (error) {
            console.error('[CreateKPI] Error loading KPI list:', error);
            toastFail('Đã có lỗi khi lấy danh sách chỉ tiêu');
        }
    };

    useEffect(() => {
        // Nếu componentType === CREATE thì là "Khai báo", ngược lại là "Xem chi tiết"
        const isCreate = componentType === COMPONENT_TYPE.CREATE;
        const breadcrumbLabel = isCreate ? 'Khai báo' : 'Xem chi tiết';
        
        dispatch(
            settingCommonAction.setBreadcrumb([
                { label: 'EWG', path: '/home-page' },
                { label: 'Giao chỉ tiêu (KPI)', path: PATH_ROUTE.kpiBoardManagement },
                { label: breadcrumbLabel },
            ])
        );
        return () => {
            dispatch(settingCommonAction.clearBreadcrumb());
            dispatch({ type: 'RESET_PLAN' });
        };
    }, [componentType, dispatch]);

    // Khi user kéo KPI từ ZoneLeft sang ZoneRight (bỏ KPI khỏi month item),
    // phải đợi objectivesData cập nhật xong mới gọi loadKpiList.
    // Nếu gọi ngay, API sẽ nhận selected_ids theo state cũ => KPI không xuất hiện đúng ngay.
    useEffect(() => {
        if (!shouldReloadKpiListRef.current) return;
        if (!userInfo?.login) return;

        shouldReloadKpiListRef.current = false;
        loadKpiList(searchText);
    }, [objectivesData, userInfo?.login, searchText]);


    // Load KPI list từ API khi đã có login và monthlyPeriodId
    useEffect(() => {
        if (userInfo?.login && monthlyPeriodId) {
            loadKpiList('');
        }
    }, [userInfo?.login, monthlyPeriodId]);

    // Xử lý kéo giãn thu nhỏ giữa ZoneLeft và ZoneRight
    useEffect(() => {
        const handleMouseMove = (event) => {
            if (!isResizingRef.current) return;
            const container = dragContainerRef.current;
            if (!container) return;

            const rect = container.getBoundingClientRect();
            const offsetX = event.clientX - rect.left;
            if (offsetX <= 0) return;

            let nextPercent = (offsetX / rect.width) * 100;
            // Giới hạn để tránh quá nhỏ hoặc quá to
            nextPercent = Math.max(25, Math.min(75, nextPercent));
            setLeftPaneWidth(nextPercent);
        };

        const handleMouseUp = () => {
            if (isResizingRef.current) {
                isResizingRef.current = false;
            }
        };

        window.addEventListener('mousemove', handleMouseMove);
        window.addEventListener('mouseup', handleMouseUp);

        return () => {
            window.removeEventListener('mousemove', handleMouseMove);
            window.removeEventListener('mouseup', handleMouseUp);
        };
    }, []);

    const handleResizeStart = (event) => {
        event.preventDefault();
        isResizingRef.current = true;
    };

    // Hàm xử lý tìm kiếm KPI
    const handleSearchKpiList = (keyword) => {
        setSearchText(keyword);
        if (userInfo?.login) {
            loadKpiList(keyword);
        }
    };

    // Nếu có id trên router → gọi API chi tiết
    useEffect(() => {
        const fetchDetail = async () => {
            if (!assignId) return;
            try {
                setIsLoading(true);
                const res = await getDetailAssignApi({
                    login: userInfo?.login,
                    id: Number(assignId),
                });
                const result = res?.data?.result;
                if (result?.RESULT === 'SUCCESS') {
                    const data = result?.DATA || {};
                    const items = Array.isArray(data?.items) ? data.items : [];
                    setObjectivesData(items);
                    setPlanningPeriod(data?.monthly_period_id?.description);
                    // Lưu lại id kỳ lập bảng giao để dùng khi gọi get_kpi_list
                    if (data?.monthly_period_id?.id) {
                        setMonthlyPeriodId(data.monthly_period_id.id);
                    }
                    const ver = data?.version;
                    if (ver) setVersionCode(ver);
                    // Lấy version của old_version_id để hiển thị trong "Phiên bản đã sao chép"
                    const oldVersion = data?.old_version_id?.version;
                    if (oldVersion) setOldVersionCode(oldVersion);
                    setOrgName(data?.name)
                    // Chỉ set yearly từ API khi có assignId (không phải case CREATE)
                    // Vì ở case CREATE, yearly đã được set từ termData.description ở useEffect location.state
                    setYearly(data?.yearly_period_id?.description);
                    setYearlyCode(data?.yearly_period_id?.code);
                    setObjectiveVersion(data?.kpi_objective_main_id?.version);
                    setRequestName(data?.request_id?.name)
                    setRequestId(data?.request_id?.id)
                    const state = data?.state;
                    setStateAssign(state);
                    // Lấy request_id và request_name từ API response
                    if (data?.request_id?.id) {
                        setRequestId(data.request_id.id);
                        setRequestName(data.request_id.name || '');
                    }
                    setRequestChildren(data?.children ?? data?.request_id?.children ?? []);
                    // Lấy thông tin đơn vị từ API response, nếu không có thì dùng từ location.state
                    const deptInfo = data?.department_id;
                    if (deptInfo) {
                        setDepartmentInfo(deptInfo);
                        setDepartmentName(deptInfo.name);
                        setDepartmentCode(deptInfo.code || '');
                    } else {
                        const stateFromLocation = location.state || {};
                        const stateDepartmentInfo = stateFromLocation?.departmentInfo;
                        if (stateDepartmentInfo) {
                            setDepartmentInfo(stateDepartmentInfo);
                            setDepartmentName(stateDepartmentInfo.name);
                            setDepartmentCode(stateDepartmentInfo.code || '');
                        }
                    }
                    // Kiểm tra location.state trước để tránh override componentType đã được truyền từ bên ngoài
                    const stateFromLocation = location.state || {};
                    const componentTypeFromLocation = stateFromLocation?.componentType;
                    if (!componentTypeFromLocation) {
                        // Mặc định luôn là VIEW_DETAIL, người dùng phải bấm nút Chỉnh sửa để chuyển sang EDIT
                        setComponentType(COMPONENT_TYPE.VIEW_DETAIL);
                    }
                } else {
                    toastFail('Không lấy được chi tiết bảng giao');
                }
            } catch (error) {
                console.error('[CreateKPI] getDetailAssignApi error:', error);
                toastFail('Đã có lỗi khi lấy chi tiết bảng giao');
            } finally {
                setIsLoading(false);
            }
        };
        fetchDetail();
    }, [assignId]);

    // Nhận data từ location.state
    useEffect(() => {
        const state = location.state || {};
        const {
            objectives_data = [],
            related_assign_ids = [],
            objective_month_main_id,
            kpi_plan_id,
            additional_objective_ids = [],
            planning_period = '',
            componentType: stateComponentType = '',
            departmentId: stateDepartmentId,
            departmentName: stateDepartmentName,
            departmentCode: stateDepartmentCode,
            monthlyPeriodId: stateMonthlyPeriodId,
            termData: stateTermData,
            planningPeriodData: statePlanningPeriodData,
            state: stateFromLocation,
            monthlyPeriodDescription
        } = state;

        // Nếu có data từ API response, set trực tiếp vào objectivesData
        if (objectives_data && objectives_data.length > 0) {
            setObjectivesData(objectives_data);
        }

        // Set planning period nếu có
        if (planning_period) {
            setPlanningPeriod(planning_period);
        }

        // Set componentType nếu có
        if (stateComponentType) {
            setComponentType(stateComponentType);
        }
        if (objective_month_main_id) {
            setObjectiveMonthMainId(objective_month_main_id);
        }
        if (kpi_plan_id) {
            setKpiPlanId(kpi_plan_id);
        }
        if (Array.isArray(related_assign_ids)) {
            setRelatedAssignIds(related_assign_ids);
        }
        if (Array.isArray(additional_objective_ids)) {
            setAdditionalObjectiveIds(additional_objective_ids);
        }
        if (stateDepartmentId) {
            setDepartmentId(stateDepartmentId);
        }
        if (stateMonthlyPeriodId) {
            setMonthlyPeriodId(stateMonthlyPeriodId);
        }
        // Set stateAssign từ location.state nếu có
        if (stateFromLocation) {
            setStateAssign(stateFromLocation);
        }
        if (stateDepartmentName) {
            setDepartmentName(stateDepartmentName);
        }
        if (stateDepartmentCode) {
            setDepartmentCode(stateDepartmentCode);
        }
        if (stateDepartmentId) {
            setDepartmentInfo({
                id: stateDepartmentId,
                name: stateDepartmentName,
                code: stateDepartmentCode
            });
        }
        // Set departmentInfo directly if provided
        const stateDepartmentInfo = state?.departmentInfo;
        if (stateDepartmentInfo) {
            setDepartmentInfo(stateDepartmentInfo);
        }
        if (stateDepartmentId) {
            setDepartmentInfo({
                id: stateDepartmentId,
                name: stateDepartmentName,
                code: stateDepartmentCode
            });
        }
        if (stateTermData) {
            setTermData(stateTermData);
            // Nếu là case CREATE, lấy yearly từ termData.description
            if (stateComponentType === COMPONENT_TYPE.CREATE && stateTermData?.description) {
                setYearly(stateTermData.description);
                setYearlyCode(stateTermData?.code);
            }
        }
        if (statePlanningPeriodData) {
            setPlanningPeriodData(statePlanningPeriodData);
        }
        if (monthlyPeriodDescription) {
            setMonthlyPeriodDescription(monthlyPeriodDescription);
        }
        // Set isUpgrade từ location.state nếu có (case 2 upgrade)
        if (state?.isUpgrade) {
            setIsUpgrade(true);
        }
        // Set kpi_objective_main_data từ location.state
        if (state?.kpi_objective_main_data) {
            setKpiObjectiveMainData(state.kpi_objective_main_data);
            // Set objectiveVersion từ kpi_objective_main_data khi không có assignId
            if (state.kpi_objective_main_data.version) {
                setObjectiveVersion(state.kpi_objective_main_data.version);
            }
        }
    }, [location.state]);

    // Tự động mở dialog Overview khi được dẫn trả về với state openOverview
    useEffect(() => {
        if (location.state?.openOverview) {
            setIsOverview(true);
            openOverviewFromStateRef.current = true;
            const { openOverview, ...restState } = location.state;
            history.replace({
                pathname: location.pathname,
                search: location.search,
                hash: location.hash,
                state: restState,
            });
        }
    }, [history, location]);

    const handleCloseOverview = () => {
        setIsOverview(false);
        if (openOverviewFromStateRef.current) {
            openOverviewFromStateRef.current = false;
            history.goBack();
        }
    };

    // Đồng bộ dữ liệu nhập ở ZoneLeft vào objectivesData để Overview hiển thị
    const updateObjectivesDataWithFormValues = (formValues = []) => {
        if (!Array.isArray(formValues) || formValues.length === 0) {
            return;
        }
        const formValueMap = new Map();
        formValues.forEach((item) => {
            if (!item?.kpi_id || !item?.objective_month_item_id) return;
            const key = `${item.kpi_id}-${item.objective_month_item_id}`;
            formValueMap.set(key, item);
        });
        if (formValueMap.size === 0) return;

        setObjectivesData((prev) =>
            prev.map((category) => ({
                ...category,
                obj_month_items: (category.obj_month_items || []).map((monthItem) => ({
                    ...monthItem,
                    kpi_data: (monthItem.kpi_data || []).map((kpi) => {
                        const kpiId = kpi?.id ?? kpi?.kpi_id?.id;
                        if (!kpiId) return kpi;
                        const formItem = formValueMap.get(`${kpiId}-${monthItem.id}`);
                        if (!formItem) return kpi;
                        const updatedKpi = { ...kpi };
                        if (formItem.weight !== undefined) {
                            updatedKpi.weight = formItem.weight;
                            updatedKpi.assign_ratio = formItem.weight;
                        }
                        // Mục tiêu giao luôn mặc định 100% nếu chưa có
                        if (
                            updatedKpi.assign_amount === undefined ||
                            updatedKpi.assign_amount === null
                        ) {
                            updatedKpi.assign_amount = 100;
                            updatedKpi.target = 100;
                        }
                        if (formItem.value !== undefined) {
                            updatedKpi.value = formItem.value;
                            updatedKpi.amount = formItem.value;

                            // KPI định tính: tự động đẩy giá trị value vào tất cả period_ids.amount
                            // để khi bấm Lưu/Trình hiệu lực dữ liệu tuần đã khớp.
                            const isQualitativeKpi =
                                updatedKpi?.kpi_id?.type === 'qualitative' ||
                                updatedKpi?.kpi_id?.kpi_type === 'qualitative' ||
                                updatedKpi?.type === 'Định tính' ||
                                updatedKpi?.type === 'qualitative';
                            if (isQualitativeKpi && Array.isArray(updatedKpi?.period_ids)) {
                                const vNum = Number(formItem.value);
                                if (!Number.isNaN(vNum)) {
                                    updatedKpi.period_ids = updatedKpi.period_ids.map((p) => ({
                                        ...p,
                                        amount: vNum,
                                    }));
                                }
                            }
                        }
                        return updatedKpi;
                    }),
                })),
            }))
        );
    };

    // Tạo version code giống Header khi CREATE
    // Format: BG.[Kỳ kế hoạch][Kỳ năm].[YY]
    // YY là số thứ tự tăng dần, bắt đầu từ 01
    // Ví dụ: BG.012025.01, BG.012025.02
    const generateVersionCode = () => {
        if (componentType === 'CREATE' && termData && planningPeriodData) {
            // Lấy kỳ kế hoạch từ code (2 ký tự cuối)
            const planningPeriodCode = planningPeriodData?.code || '';
            const planningSequenceFormatted = planningPeriodCode
                ? String(planningPeriodCode).slice(-2).padStart(2, '0')
                : '';
            // Lấy kỳ năm từ termData
            const termYear = termData?.year || termData?.code || '';
            
            if (planningSequenceFormatted && termYear) {
                // Format: BG.[Kỳ kế hoạch][Kỳ năm].[01]
                // Nối kỳ kế hoạch + kỳ năm thành một chuỗi (ví dụ: 012025)
                // Số thứ tự mặc định là 01 (có thể cần API để lấy số thứ tự thực tế sau)
                return `BG.${planningSequenceFormatted}${termYear}.01`;
            }
        }
        return '';
    };

    // Tạo tiêu đề bảng giao (name)
    // Format: Bảng giao chỉ tiêu (KPI) + [Tên đơn vị] + [Kỳ kế hoạch/Kỳ năm]
    // Ví dụ: Bảng giao chỉ tiêu (KPI) Công nghệ thông tin 10/2025
    const generateName = () => {
        if (componentType === 'CREATE' && departmentName && termData && monthlyPeriodDescription) {
            // Lấy tên kỳ năm từ data
            const termName = termData?.description || termData?.name || termData?.year || '';
            // Lấy kỳ kế hoạch từ 2 ký tự cuối cùng của ID Kỳ kế hoạch
            const planningPeriodDes = monthlyPeriodDescription || '';
            
            // Format: Bảng giao chỉ tiêu (KPI) [Tên đơn vị] [Kỳ kế hoạch/Kỳ năm]
            // Nếu có cả tên kỳ năm và kỳ kế hoạch thì dùng format: [Kỳ kế hoạch]/[Kỳ năm]
            // Nếu chỉ có một trong hai thì dùng giá trị có sẵn
            let periodText = '';
            if (termName && planningPeriodDes) {
                periodText = `${planningPeriodDes}/${termName}`;
            } else if (termName) {
                periodText = termName;
            } else if (planningPeriodDes) {
                periodText = planningPeriodDes;
            }
            
            if (periodText) {
                return `Giao chỉ tiêu (KPI) ${departmentName} ${periodText}`;
            }
        }
        return '';
    };

    // Tạo mã bảng giao (code)
    // Format: BG.[Mã đơn vị].[Kỳ năm][Kỳ kế hoạch].[XX]
    // XX là số thứ tự tăng dần, bắt đầu từ 00
    // Ví dụ: BG.CNTT.202501.00
    const generateCode = () => {
        if (componentType === 'CREATE' && departmentCode && termData && planningPeriodData) {
            // Lấy kỳ năm từ termData
            const termYear = termData?.year || termData?.code || '';
            // Lấy kỳ kế hoạch từ code (2 ký tự cuối)
            const planningPeriodCode = planningPeriodData?.code || '';
            const planningSequenceFormatted = planningPeriodCode
                ? String(planningPeriodCode).slice(-2).padStart(2, '0')
                : '';
            
            if (termYear && planningSequenceFormatted) {
                // Format: BG.[Mã đơn vị].[Kỳ năm][Kỳ kế hoạch].[00]
                // Nối kỳ năm + kỳ kế hoạch thành một chuỗi (ví dụ: 202501)
                // Số thứ tự mặc định là 00 (có thể cần API để lấy số thứ tự thực tế sau)
                return `BG.${departmentCode}.${termYear}${planningSequenceFormatted}.00`;
            }
        }
        return '';
    };

    // Kiểm tra xem có KPI nào đã được kéo sang chưa
    const hasAnyKpi = () => {
        return objectivesData.some(category => 
            category?.obj_month_items?.some(monthItem => 
                Array.isArray(monthItem?.kpi_data) && monthItem.kpi_data.length > 0
            )
        );
    };

    // Kiểm tra tổng trọng số phải bằng 100%
    const validateTotalWeight = (formValues = []) => {
        if (!Array.isArray(formValues) || formValues.length === 0) {
            toastFail('Tổng trọng số phải bằng 100%');
            return false;
        }
        const total = formValues.reduce((sum, item) => {
            const w = item?.weight;
            const num = w === null || w === undefined || w === '' ? 0 : Number(w);
            if (Number.isNaN(num)) return sum;
            return sum + num;
        }, 0);

        const isValid = Math.abs(total - 100) < 0.0001;
        if (!isValid) {
            toastFail('Tổng trọng số phải bằng 100%');
        }
        return isValid;
    };

    // Cập nhật period_ids cho một KPI cụ thể trong objectivesData
    const handleUpdateKpiPeriods = (kpiId, monthItemId, periodIds) => {
        setObjectivesData((prev) =>
            (prev || []).map((yearItem) => ({
                ...yearItem,
                obj_month_items: (yearItem.obj_month_items || []).map((monthItem) => {
                    if (monthItem.id !== monthItemId) return monthItem;
                    return {
                        ...monthItem,
                        kpi_data: (monthItem.kpi_data || []).map((kpi) => {
                            const kid = kpi?.id ?? kpi?.kpi_id?.id;
                            if (kid !== kpiId) return kpi;
                            return {
                                ...kpi,
                                period_ids: periodIds,
                            };
                        }),
                    };
                }),
            }))
        );
    };

    /* Hàm xử lý lưu nháp */
    const handleSaveDraft = (formValues) => {
        // Kiểm tra nếu ở mode CREATE và chưa có KPI nào được kéo sang
        if ((componentType === COMPONENT_TYPE.CREATE || componentType === COMPONENT_TYPE.EDIT) && !hasAnyKpi()) {
            toastFail('Bạn chưa gán chỉ tiêu');
            return;
        }
        // Kiểm tra tổng trọng số trước khi lưu
        if (!validateTotalWeight(formValues)) {
            return;
        }
        setIsLoading(true)
        // Chuẩn hóa danh sách items trước
        // Map (kpi_id + objective_month_item_id) -> item_id, assign_amount, period_ids nếu có
        const itemIdMap = new Map();
        const assignAmountMap = new Map();
        const periodMap = new Map();
        const qualitativeMap = new Map(); // key -> true nếu KPI định tính
        try {
            (objectivesData || []).forEach((cat) => {
                (cat.obj_month_items || []).forEach((m) => {
                    (m.kpi_data || []).forEach((k) => {
                        const kid = k?.id ?? k?.kpi_id?.id;
                            if (!kid) return;
                            const key = `${kid}-${m.id}`;
                            if (k?.item_id) itemIdMap.set(key, k.item_id);
                            if (k?.assign_amount !== undefined && k?.assign_amount !== null) {
                                assignAmountMap.set(key, k.assign_amount);
                            }
                            if (Array.isArray(k?.period_ids)) {
                                periodMap.set(key, k.period_ids);
                            }

                            const kpiType = k?.kpi_id?.type ?? k?.kpi_id?.kpi_type ?? k?.type;
                            const isQualitative = kpiType === 'qualitative' || kpiType === 'Định tính';
                            if (isQualitative) {
                                qualitativeMap.set(key, true);
                            }
                    });
                });
            });
        } catch (e) { console.error(e); }

        const items = Array.isArray(formValues)
            ? formValues.map((kpiData) => {
                  const item = {
                      kpi_id: kpiData.kpi_id,
                      objective_month_item_id: kpiData.objective_month_item_id,
                  };
                  const key = `${kpiData.kpi_id}-${kpiData.objective_month_item_id}`;
                  const existingItemId = itemIdMap.get(key);
                  if (existingItemId) item.item_id = existingItemId;
                  if (kpiData.weight !== null && kpiData.weight !== undefined && kpiData.weight !== '') {
                      item.assign_ratio = Number(kpiData.weight);
                  }
                  if (kpiData.value !== null && kpiData.value !== undefined && kpiData.value !== '') {
                      item.amount = Number(kpiData.value);
                  }
                  // Mục tiêu giao: dùng giá trị cũ nếu có, nếu không mặc định 100%
                  const existingAssignAmount = assignAmountMap.get(key);
                  item.assign_amount =
                      existingAssignAmount !== undefined && existingAssignAmount !== null
                          ? Number(existingAssignAmount)
                          : 100;

                  const existingPeriods = periodMap.get(key);
                  if (existingPeriods) {
                      item.period_ids = existingPeriods;
                  }

                  // KPI định tính: period_ids[].amount phải = amount của KPI
                  if (
                      qualitativeMap.get(key) &&
                      Array.isArray(item.period_ids) &&
                      item.amount !== undefined &&
                      item.amount !== null
                  ) {
                      item.period_ids = item.period_ids.map((p) => ({
                          ...p,
                          amount: item.amount,
                      }));
                  }
                  return item;
              })
            : [];

        updateObjectivesDataWithFormValues(formValues);

        const versionCode = generateVersionCode();
        const code = generateCode();
        const name = generateName();
        const isUpdate = componentType === 'EDIT' || assignId;
        const payload = isUpdate
            ? { items }
            : {
                  code: code,
                  name: name,
                  monthly_period_id: monthlyPeriodId,
                  objective_month_main_id: objectiveMonthMainId,
                  kpi_plan_id: kpiPlanId,
                  related_assign_ids: relatedAssignIds,
                  department_id: departmentId,
                  version: versionCode,
                  items,
              };

        // Call API create/update assign
        // Nếu là upgrade từ case 2, truyền thêm upgrade: true ngang hàng data
        const requestParams = (!isUpdate && isUpgrade)
            ? { data: payload, upgrade: true }
            : { data: payload };
        const request = isUpdate
            ? { login: userInfo?.login, id: Number(assignId), params: { data: payload } }
            : { login: userInfo?.login, params: requestParams };
        const caller = isUpdate ? updateAssignApi : createAssignApi;
        caller(request)
            .then((res) => {
                const result = res?.data?.result;
                if (result?.RESULT === 'SUCCESS') {
                    toastSuccess('Lưu nháp bảng giao thành công');
                    const savedId = assignId || result?.DATA?.record?.id;
                    if (!assignId && result?.DATA?.record?.id) {
                        setCreatedAssignId(result?.DATA?.record?.id);
                    }
                    // Redirect về màn xem chi tiết sau khi lưu thành công
                    if (savedId) {
                        history.push({
                            pathname: `${PATH_ROUTE.createKPI}/${savedId}`,
                            state: {
                                componentType: COMPONENT_TYPE.VIEW_DETAIL,
                            },
                        });
                    }
                } else {
                    toastFail(result?.MESSAGE || 'Đã có lỗi khi lưu nháp bảng giao');
                }
            })
            .catch((error) => {
                console.error('[CreateKPI] createAssignApi error:', error);
                toastFail('Đã có lỗi khi lưu nháp bảng giao');
            })
            .finally(() => {
                setIsLoading(false);
            });
    };

    /* Hàm xử lý trình hiệu lực */
    const handleSubmitForApproval = async () => {
        // Mode VIEW_DETAIL: chỉ cần gọi API trình hiệu lực trực tiếp với id, không cần validate hay lưu nháp
        const isViewDetail = componentType === COMPONENT_TYPE.VIEW_DETAIL;
        
        if (isViewDetail) {
            setIsLoading(true);
            if (!assignId) {
                toastFail('Không tìm thấy ID bảng giao để trình hiệu lực');
                setIsLoading(false);
                return;
            }
            
            try {
                // Kiểm tra trạng thái kế hoạch trước khi trình hiệu lực
                const detailRes = await getDetailAssignApi({
                    login: userInfo?.login,
                    id: Number(assignId),
                });
                const detailResult = detailRes?.data?.result;
                
                if (detailResult?.RESULT === 'SUCCESS') {
                    const planState = detailResult?.DATA?.kpi_plan_id?.state;
                    if (planState === 'inactive') {
                        setShowPlanUpgradeDialog(true);
                        setIsLoading(false);
                        return;
                    }
                }
                
                // Tiếp tục trình hiệu lực nếu kế hoạch còn hiệu lực
                const requestRes = await createRequestApi({
                    login: userInfo?.login,
                    id: Number(assignId)
                });
                
                const requestResult = requestRes?.data?.result;
                
                if (requestResult?.RESULT === 'SUCCESS') {
                    history.push(`${PATH_ROUTE.detailRequestNew}/${requestResult?.DATA}`);
                } else {
                    const errorMessage = requestResult?.MESSAGE || 'Đã có lỗi khi trình hiệu lực';
                    toastFail(errorMessage);
                }
            } catch (error) {
                console.error('[CreateKPI] handleSubmitForApproval VIEW_DETAIL error:', error);
                toastFail('Đã có lỗi khi trình hiệu lực!');
            } finally {
                setIsLoading(false);
            }
            return;
        }

        // Mode CREATE và EDIT: cần validate form và lưu nháp trước
        // Kiểm tra nếu ở mode CREATE và chưa có KPI nào được kéo sang
        if ((componentType === COMPONENT_TYPE.CREATE  || componentType === COMPONENT_TYPE.EDIT) && !hasAnyKpi()) {
            toastFail('Bạn chưa gán chỉ tiêu');
            return;
        }
        
        if (!zoneLeftRef?.current) {
            setIsLoading(false);
            return;
        }

        // Validate form trước
        const isValid = await zoneLeftRef.current.validate();
        if (!isValid) {
            return;
        }

        // Lấy giá trị form
        const formValues = zoneLeftRef.current.getFormValues();

        // Kiểm tra tổng trọng số
        if (!validateTotalWeight(formValues)) {
            return;
        }

        // Chỉ bật loading khi dữ liệu hợp lệ
        setIsLoading(true);
        updateObjectivesDataWithFormValues(formValues);

        // Chuẩn hóa danh sách items trước
        const itemIdMap = new Map();
        const assignAmountMap = new Map();
        const periodMap = new Map();
        const qualitativeMap = new Map(); // key -> true nếu KPI định tính
        try {
            (objectivesData || []).forEach((cat) => {
                (cat.obj_month_items || []).forEach((m) => {
                    (m.kpi_data || []).forEach((k) => {
                        const kid = k?.id ?? k?.kpi_id?.id;
                        if (!kid) return;
                        const key = `${kid}-${m.id}`;
                        if (k?.item_id) itemIdMap.set(key, k.item_id);
                        if (k?.assign_amount !== undefined && k?.assign_amount !== null) {
                            assignAmountMap.set(key, k.assign_amount);
                        }
                        if (Array.isArray(k?.period_ids)) {
                            periodMap.set(key, k.period_ids);
                        }

                        const kpiType = k?.kpi_id?.type ?? k?.kpi_id?.kpi_type ?? k?.type;
                        const isQualitative = kpiType === 'qualitative' || kpiType === 'Định tính';
                        if (isQualitative) {
                            qualitativeMap.set(key, true);
                        }
                    });
                });
            });
        } catch (e) { console.error(e); }

        const items = Array.isArray(formValues)
            ? formValues.map((kpiData) => {
                  const item = {
                      kpi_id: kpiData.kpi_id,
                      objective_month_item_id: kpiData.objective_month_item_id,
                  };
                  const key = `${kpiData.kpi_id}-${kpiData.objective_month_item_id}`;
                  const existingItemId = itemIdMap.get(key);
                  if (existingItemId) item.item_id = existingItemId;
                  if (kpiData.weight !== null && kpiData.weight !== undefined && kpiData.weight !== '') {
                      item.assign_ratio = Number(kpiData.weight);
                  }
                  if (kpiData.value !== null && kpiData.value !== undefined && kpiData.value !== '') {
                      item.amount = Number(kpiData.value);
                  }
                  const existingAssignAmount = assignAmountMap.get(key);
                  item.assign_amount =
                      existingAssignAmount !== undefined && existingAssignAmount !== null
                          ? Number(existingAssignAmount)
                          : 100;

                  const existingPeriods = periodMap.get(key);
                  if (existingPeriods) {
                      item.period_ids = existingPeriods;
                  }

                  // KPI định tính: period_ids[].amount phải = amount của KPI
                  if (
                      qualitativeMap.get(key) &&
                      Array.isArray(item.period_ids) &&
                      item.amount !== undefined &&
                      item.amount !== null
                  ) {
                      item.period_ids = item.period_ids.map((p) => ({
                          ...p,
                          amount: item.amount,
                      }));
                  }
                  return item;
              })
            : [];

        const versionCode = generateVersionCode();
        const code = generateCode();
        const name = generateName();
        // Mode CREATE: khi navigate từ handleSubmitSelectYear với case === 3 && case_type === 'create'
        // (componentType === 'CREATE' và không có assignId)
        const isCreate = componentType === 'CREATE' && !assignId;
        // Mode EDIT: khi có assignId từ URL hoặc componentType === 'EDIT'
        const isEdit = componentType === 'EDIT' || assignId;
        
        try {
            let assignIdForRequest;
            
            if (isCreate) {
                // Nếu đã có id sau khi lưu nháp trước đó thì dùng luôn
                if (createdAssignId) {
                    assignIdForRequest = Number(createdAssignId);
                } else {
                    // Bước 1: Ở trạng thái CREATE (từ handleSubmitSelectYear case 3),
                    // bắt buộc phải lưu nháp (tạo assign) trước để có assign_id
                    const payload = {
                        code: code,
                        name: name,
                        monthly_period_id: monthlyPeriodId,
                        objective_month_main_id: objectiveMonthMainId,
                        kpi_plan_id: kpiPlanId,
                        related_assign_ids: relatedAssignIds,
                        additional_objective_ids: Array.isArray(additionalObjectiveIds)
                            ? additionalObjectiveIds
                                .map((x) => Number(x))
                                .filter((x) => !Number.isNaN(x))
                            : [],
                        department_id: departmentId,
                        version: versionCode,
                        items,
                    };

                    // Nếu là upgrade từ case 2, truyền thêm upgrade: true ngang hàng data
                    const requestParams = isUpgrade 
                        ? { data: payload, upgrade: true }
                        : { data: payload };

                    const res = await createAssignApi({
                        login: userInfo?.login,
                        params: requestParams
                    });
                    
                    const result = res?.data?.result;
                    
                    if (result?.RESULT === 'SUCCESS') {
                        // Lấy ID từ response sau khi tạo mới
                        assignIdForRequest = result?.DATA?.record_id?.id || result?.DATA?.record?.id || result?.DATA?.id;
                        if (assignIdForRequest) setCreatedAssignId(assignIdForRequest);
                    } else {
                        // Hiển thị message lỗi từ API lưu nháp nếu có
                        const errorMessage = result?.MESSAGE || 'Đã có lỗi khi lưu bảng giao';
                        toastFail(errorMessage);
                        return;
                    }
                }
            } else if (isEdit) {
                // Bước 1: Ở trạng thái EDIT, cũng phải lưu nháp (update) trước
                // để lưu các thay đổi (weight, target, value) trước khi trình hiệu lực
                const payload = { items };

                const res = await updateAssignApi({
                    login: userInfo?.login,
                    id: Number(assignId),
                    params: { data: payload }
                });
                
                const result = res?.data?.result;
                
                if (result?.RESULT === 'SUCCESS') {
                    // Sử dụng assignId hiện có
                    assignIdForRequest = Number(assignId);
                    const state = result?.DATA?.record?.state;
                    setStateAssign(state);
                } else {
                    // Hiển thị message lỗi từ API lưu nháp nếu có
                    const errorMessage = result?.MESSAGE || 'Đã có lỗi khi lưu bảng giao';
                    toastFail(errorMessage);
                    return;
                }
            }

            // Bước 2: Gọi API trình hiệu lực với assign_id
            if (assignIdForRequest) {
                const requestRes = await createRequestApi({
                    login: userInfo?.login,
                    id: assignIdForRequest
                });
                
                const requestResult = requestRes?.data?.result;
                if (requestResult?.RESULT === 'SUCCESS') {
                    history.push(`${PATH_ROUTE.detailRequestNew}/${requestResult?.DATA}`);
                } else {
                    // Hiển thị message lỗi từ API nếu có
                    // Lưu ý: Dữ liệu đã được lưu nháp ở bước trước, người dùng có thể thử lại trình hiệu lực
                    const errorMessage = requestResult?.MESSAGE || 'Đã có lỗi khi trình hiệu lực';
                    toastFail(`${errorMessage}. Dữ liệu đã được lưu nháp, bạn có thể thử lại.`);
                }
            } else {
                toastFail('Không tìm thấy ID bảng giao để trình hiệu lực');
            }
        } catch (error) {
            console.error('[CreateKPI] handleSubmitForApproval error:', error);
            toastFail('Đã có lỗi khi trình hiệu lực!');
        } finally {
            setIsLoading(false);
        }
    };

    /* Hàm xử lý tổng quan */
    const handleOverview = () => {
        // Lấy dữ liệu mới nhất từ form trước khi hiển thị tổng quan
        if (zoneLeftRef?.current) {
            const formValues = zoneLeftRef.current.getFormValues();
            if (formValues && Array.isArray(formValues) && formValues.length > 0) {
                // Cập nhật objectivesData với dữ liệu mới nhất từ form
                updateObjectivesDataWithFormValues(formValues);
            }
        }
        setIsOverview(true);
    }

    /* Xử lý xác nhận trình hiệu lực khi kế hoạch đã nâng cấp */
    const handleConfirmPlanUpgrade = async () => {
        setShowPlanUpgradeDialog(false);
        setIsLoading(true);
        
        try {
            const idToSubmit = assignId || createdAssignId;
            if (!idToSubmit) {
                toastFail('Không tìm thấy ID bảng giao để trình hiệu lực');
                return;
            }
            
            const requestRes = await createRequestApi({
                login: userInfo?.login,
                id: Number(idToSubmit)
            });
            
            const requestResult = requestRes?.data?.result;
            
            if (requestResult?.RESULT === 'SUCCESS') {
                history.push(`${PATH_ROUTE.detailRequestNew}/${requestResult?.DATA}`);
            } else {
                const errorMessage = requestResult?.MESSAGE || 'Đã có lỗi khi trình hiệu lực';
                toastFail(errorMessage);
            }
        } catch (error) {
            console.error('[CreateKPI] handleConfirmPlanUpgrade error:', error);
            toastFail('Đã có lỗi khi trình hiệu lực!');
        } finally {
            setIsLoading(false);
        }
    }

    // Filter KPI list để ẩn những KPI đã được kéo sang (nhưng vẫn hiển thị group để có thể drop vào)
    const getAvailableKpiList = () => {
        if (!Array.isArray(kpiList) || kpiList.length === 0) {
            return [];
        }
        const usedIds = getUsedKpiIds();
        return kpiList.map((section) => {
            const category = section.category_id || {};
            const kpiListItems = category.kpi_list || [];
            return {
                ...section,
                category_id: {
                    ...category,
                    kpi_list: kpiListItems.filter((item) => item?.id && !usedIds.has(item.id)),
                },
            };
        });
    };

    // Handle drop KPI từ ZoneRight sang ZoneLeft
    const handleDropToMonthItem = (e, targetMonthItemId) => {
        e.preventDefault();
        e.stopPropagation();
        try {
            const payload = JSON.parse(e.dataTransfer.getData('application/json'));
            if (!payload || !payload.kpi) {
                return;
            }

            const { source, kpi, groupId } = payload;

            if (source === 'kpi-list') {
                // Tìm month item target
                setObjectivesData((prev) => {
                    const newTreeData = prev.map((category) => {
                        const monthItems = category.obj_month_items || [];
                        const updatedMonthItems = monthItems.map((monthItem) => {
                            if (monthItem.id === targetMonthItemId) {
                                // Kiểm tra xem KPI đã tồn tại chưa
                                const kpiDataList = monthItem.kpi_data || [];
                                const exists = kpiDataList.some((k) => (k.id ?? k?.kpi_id?.id) === kpi.id);
                                if (!exists) {
                                    // Lưu groupId gốc vào KPI để có thể kéo ngược lại
                                    return {
                                        ...monthItem,
                                        kpi_data: [...kpiDataList, { ...kpi, originalGroupId: groupId }],
                                    };
                                }
                            }
                            return monthItem;
                        });

                        return {
                            ...category,
                            obj_month_items: updatedMonthItems,
                        };
                    });
                    return newTreeData;
                });
            }
        } catch (error) {
            console.error('Error handling drop:', error);
        }
    };

    // Handle drop KPI từ ZoneLeft về ZoneRight
    const handleDropToKpiList = (e, targetGroupId) => {
        e.preventDefault();
        try {
            const payload = JSON.parse(e.dataTransfer.getData('application/json'));
            if (!payload || !payload.kpi) return;

            const { source, kpi, monthItemId } = payload;

            if (source === 'month-item') {
                const removeId = kpi.id ?? kpi?.kpi_id?.id;

                // Xóa giá trị trong form trước
                if (zoneLeftRef?.current && removeId) {
                    const formValues = zoneLeftRef.current.getFormValues();
                    // Lọc ra các KPI còn lại (không bao gồm KPI đang bị xóa)
                    const remainingKpis = formValues.filter(
                        item => item.kpi_id !== removeId
                    );
                    // Reset form với dữ liệu mới
                    // Điều này sẽ trigger useWatch và cập nhật kpiDataValues
                }
                // Xóa KPI khỏi month item - KPI sẽ tự động xuất hiện lại ở ZoneRight khi filter
                setObjectivesData((prev) => {
                    const newTreeData = prev.map((category) => {
                        const monthItems = category.obj_month_items || [];
                        const updatedMonthItems = monthItems.map((monthItem) => {
                            if (monthItem.id === monthItemId) {
                                const kpiDataList = monthItem.kpi_data || [];
                                return {
                                    ...monthItem,
                                    kpi_data: kpiDataList.filter((k) => (k.id ?? k?.kpi_id?.id) !== removeId),
                                };
                            }
                            return monthItem;
                        });

                        return {
                            ...category,
                            obj_month_items: updatedMonthItems,
                        };
                    });
                    return newTreeData;
                });
                // Reload KPI list sau khi objectivesData đã được cập nhật
                shouldReloadKpiListRef.current = true;
            }
        } catch (error) {
            console.error('Error handling drop:', error);
        }
    };

    return (
        <MainLayout>
            <LoadingHelper openDialog={isLoading} />
            <Box className='wrap-create-kpi'>
                <Header 
                    planningPeriod={planningPeriod} 
                    componentType={componentType} 
                    versionCode={versionCode} 
                    oldVersionCode={oldVersionCode} 
                    stateAssign={stateAssign}
                    departmentName={departmentName}
                    departmentCode={departmentCode}
                    request={requestName}
                    requestId={requestId}
                    requestChildren={requestChildren}
                    orgName={orgName}
                    termData={termData}
                    yearly={yearly}
                    yearlyCode={yearlyCode}
                    objectiveVersion={objectiveVersion}
                    planningPeriodData={planningPeriodData}
                />
                <Box className='wrap-rounded rounded'>
                    
                    <Box className='wrap-drag-drop' ref={dragContainerRef}>
                        <ZoneLeft 
                            ref={zoneLeftRef} 
                            objectivesData={objectivesData}
                            componentType={componentType}
                            stateAssign={stateAssign}
                            departmentInfo={departmentInfo}
                            planningPeriod={planningPeriod}
                            yearly={yearly}
                            onUpdateKpiPeriods={handleUpdateKpiPeriods}
                            onDropToMonthItem={handleDropToMonthItem}
                            containerStyle={
                                componentType === COMPONENT_TYPE.VIEW_DETAIL
                                    ? {
                                        flex: '1 1 auto',
                                        width: '100%',
                                    }
                                    : {
                                        flex: '0 0 auto',
                                        width: `calc(${leftPaneWidth}% - 6px)`,
                                        minWidth: '30%',
                                        maxWidth: '75%',
                                    }
                            }
                        />

                        {componentType !== COMPONENT_TYPE.VIEW_DETAIL && (
                            <>
                                <Box
                                    className='resize-divider'
                                    onMouseDown={handleResizeStart}
                                />

                                <ZoneRight 
                                    kpiList={getAvailableKpiList()}
                                    onDropToKpiList={handleDropToKpiList}
                                    searchText={searchText}
                                    onSearchKpiList={handleSearchKpiList}
                                    componentType={componentType}
                                    containerStyle={{
                                        flex: '1 1 auto',
                                        width: `calc(${100 - leftPaneWidth}% - 6px)`,
                                        minWidth: '25%',
                                    }}
                                />
                            </>
                        )}
                    </Box>
                    
                    <Footer 
                        zoneLeftRef={zoneLeftRef}
                        componentType={componentType}
                        stateAssign={stateAssign}
                        onEdit={() => setComponentType('EDIT')}
                        onSaveDraft={handleSaveDraft}
                        onSubmit={handleSubmitForApproval}
                        onOverview={handleOverview}
                    />
                </Box>
            </Box>
            <OverviewAssign 
                open={isOverview} 
                onClose={handleCloseOverview}
                objectivesData={objectivesData}
            />
            
            <PopupPlanUpgrade
                open={showPlanUpgradeDialog}
                onClose={() => setShowPlanUpgradeDialog(false)}
                onConfirm={handleConfirmPlanUpgrade}
            />
        </MainLayout>
    );
}
