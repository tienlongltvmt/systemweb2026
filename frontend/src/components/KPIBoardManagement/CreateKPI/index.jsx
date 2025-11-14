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
import { getListKpiApi, createAssignApi, getDetailAssignApi, updateAssignApi, createRequestApi } from "@services/apis/kpiListApi";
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
    const [objectivesData, setObjectivesData] = useState([]);
    const [kpiList, setKpiList] = useState([]);
    const [searchText, setSearchText] = useState('');

    const [isLoading, setIsLoading] = useState(false);

    const [planningPeriod, setPlanningPeriod] = useState('');
    const [componentType, setComponentType] = useState('');
    const [objectiveMonthMainId, setObjectiveMonthMainId] = useState();
    const [kpiPlanId, setKpiPlanId] = useState();
    const [relatedAssignIds, setRelatedAssignIds] = useState([]);
    const [departmentId, setDepartmentId] = useState();
    const [departmentName, setDepartmentName] = useState(''); // Tên đơn vị dùng để sinh mã
    const [departmentCode, setDepartmentCode] = useState(''); // Mã đơn vị dùng để sinh mã bảng giao
    const [monthlyPeriodId, setMonthlyPeriodId] = useState();
    const [termData, setTermData] = useState(null); // Thông tin kỳ năm
    const [planningPeriodData, setPlanningPeriodData] = useState(null); // Thông tin kỳ kế hoạch
    const [versionCode, setVersionCode] = useState('');
    const [orgName, setOrgName] = useState('');
    const [oldVersionCode, setOldVersionCode] = useState('');
    const [requestName, setRequestName] = useState('');
    const [requestId, setRequestId] = useState(null);

    const [stateAssign, setStateAssign] = useState(null)
    const [createdAssignId, setCreatedAssignId] = useState(null);

    const [isOverview, setIsOverview] = useState(false);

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
            
            const response = await getListKpiApi({
                login: userInfo?.login,
                params: {
                    keyword: keyword || '',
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
            toastFail('Đã có lỗi khi lấy danh sách KPI');
        }
    };

    useEffect(() => {
        // Nếu componentType === CREATE thì là "Khai báo", ngược lại là "Xem chi tiết"
        const isCreate = componentType === COMPONENT_TYPE.CREATE;
        const breadcrumbLabel = isCreate ? 'Khai báo' : 'Xem chi tiết';
        
        dispatch(
            settingCommonAction.setBreadcrumb([
                { label: 'EWH', path: '/home-page' },
                { label: 'Bảng giao chỉ tiêu (KPI)', path: PATH_ROUTE.createKPI },
                { label: breadcrumbLabel },
            ])
        );
        return () => {
            dispatch(settingCommonAction.clearBreadcrumb());
            dispatch({ type: 'RESET_PLAN' });
        };
    }, [componentType, dispatch]);


    // Load KPI list từ API khi component mount
    useEffect(() => {
        if (userInfo?.login) {
            loadKpiList('');
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [userInfo?.login]);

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
                    const seq = data?.monthly_period_id?.sequence;
                    const yearCode = data?.yearly_period_id?.code;
                    if (seq && yearCode) {
                        setPlanningPeriod(`${String(seq).padStart(2, '0')}/${yearCode}`);
                    }
                    const ver = data?.version;
                    if (ver) setVersionCode(ver);
                    // Lấy version của old_version_id để hiển thị trong "Phiên bản đã sao chép"
                    const oldVersion = data?.old_version_id?.version;
                    if (oldVersion) setOldVersionCode(oldVersion);
                    setOrgName(data?.name)
                    setRequestName(data?.request_id?.name)
                    setRequestId(data?.request_id?.id)
                    const state = data?.state;
                    setStateAssign(state);
                    // Lấy tên đơn vị từ API response
                    const deptName = data?.department_id?.name;
                    if (deptName) {
                        setDepartmentName(deptName);
                    }
                    // Lấy mã đơn vị từ API response
                    const deptCode = data?.department_id?.code || '';
                    if (deptCode) {
                        setDepartmentCode(deptCode);
                    }
                    // Chỉ set componentType = 'EDIT' nếu chưa có componentType từ location.state
                    // Kiểm tra location.state trước để tránh override componentType đã được truyền từ bên ngoài
                    const stateFromLocation = location.state || {};
                    const componentTypeFromLocation = stateFromLocation?.componentType;
                    if (!componentTypeFromLocation) {
                        // Nếu chưa có componentType từ location.state thì mặc định là 'EDIT'
                        setComponentType('EDIT');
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
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [assignId]);

    // Nhận data từ location.state
    useEffect(() => {
        const state = location.state || {};
        const {
            objectives_data = [],
            related_assign_ids = [],
            objective_month_main_id,
            kpi_plan_id,
            planning_period = '',
            componentType: stateComponentType = '',
            departmentId: stateDepartmentId,
            departmentName: stateDepartmentName,
            departmentCode: stateDepartmentCode,
            monthlyPeriodId: stateMonthlyPeriodId,
            termData: stateTermData,
            planningPeriodData: statePlanningPeriodData,
            state: stateFromLocation,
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
        if (stateTermData) {
            setTermData(stateTermData);
        }
        if (statePlanningPeriodData) {
            setPlanningPeriodData(statePlanningPeriodData);
        }
    }, [location.state]);

    // Tự động mở dialog Overview khi được dẫn trả về với state openOverview
    useEffect(() => {
        if (location.state?.openOverview) {
            setIsOverview(true);
            const { openOverview, ...restState } = location.state;
            history.replace({
                pathname: location.pathname,
                search: location.search,
                hash: location.hash,
                state: restState,
            });
        }
    }, [history, location]);

    // Tạo version code giống Header khi CREATE
    // Format: BG.[Kỳ kế hoạch][Kỳ năm].[YY]
    // YY là số thứ tự tăng dần, bắt đầu từ 01
    // Ví dụ: BG.012025.01, BG.012025.02
    const generateVersionCode = () => {
        if (componentType === 'CREATE' && termData && planningPeriodData) {
            // Lấy kỳ kế hoạch từ 2 ký tự cuối cùng của ID Kỳ kế hoạch
            const planningPeriodId = planningPeriodData?.id || '';
            const planningSequenceFormatted = planningPeriodId 
                ? String(planningPeriodId).slice(-2).padStart(2, '0') 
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
        if (componentType === 'CREATE' && departmentName && termData && planningPeriodData) {
            // Lấy tên kỳ năm từ data
            const termName = termData?.name || termData?.year || '';
            // Lấy kỳ kế hoạch từ 2 ký tự cuối cùng của ID Kỳ kế hoạch
            const planningPeriodId = planningPeriodData?.id || '';
            const planningPeriodName = planningPeriodId 
                ? String(planningPeriodId).slice(-2).padStart(2, '0') 
                : planningPeriodData?.name || '';
            
            // Format: Bảng giao chỉ tiêu (KPI) [Tên đơn vị] [Kỳ kế hoạch/Kỳ năm]
            // Nếu có cả tên kỳ năm và kỳ kế hoạch thì dùng format: [Kỳ kế hoạch]/[Kỳ năm]
            // Nếu chỉ có một trong hai thì dùng giá trị có sẵn
            let periodText = '';
            if (termName && planningPeriodName) {
                periodText = `${planningPeriodName}/${termName}`;
            } else if (termName) {
                periodText = termName;
            } else if (planningPeriodName) {
                periodText = planningPeriodName;
            }
            
            if (periodText) {
                return `Bảng giao chỉ tiêu (KPI) ${departmentName} ${periodText}`;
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
            // Lấy kỳ kế hoạch từ 2 ký tự cuối cùng của ID Kỳ kế hoạch
            const planningPeriodId = planningPeriodData?.id || '';
            const planningSequenceFormatted = planningPeriodId 
                ? String(planningPeriodId).slice(-2).padStart(2, '0') 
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

    /* Hàm xử lý lưu nháp */
    const handleSaveDraft = (formValues) => {
        setIsLoading(true)
        // Chuẩn hóa danh sách items trước
        // Map (kpi_id + objective_month_item_id) -> item_id nếu có
        const itemIdMap = new Map();
        try {
            (objectivesData || []).forEach((cat) => {
                (cat.obj_month_items || []).forEach((m) => {
                    (m.kpi_data || []).forEach((k) => {
                        const kid = k?.id ?? k?.kpi_id?.id;
                        if (kid) {
                            const key = `${kid}-${m.id}`;
                            if (k?.item_id) itemIdMap.set(key, k.item_id);
                        }
                    });
                });
            });
        } catch (e) {}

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
                      item.assign_ratio = kpiData.weight;
                  }
                  if (kpiData.target !== null && kpiData.target !== undefined && kpiData.target !== '') {
                      item.assign_amount = kpiData.target;
                  }
                  if (kpiData.value !== null && kpiData.value !== undefined && kpiData.value !== '') {
                      item.amount = kpiData.value;
                  }
                  return item;
              })
            : [];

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
        const request = isUpdate
            ? { login: userInfo?.login, id: Number(assignId), params: { data: payload } }
            : { login: userInfo?.login, params: { data: payload } };
        const caller = isUpdate ? updateAssignApi : createAssignApi;
        caller(request)
            .then((res) => {
                const result = res?.data?.result;
                if (result?.RESULT === 'SUCCESS') {
                    toastSuccess('Lưu nháp bảng giao thành công');
                    if (!assignId && result?.DATA?.record?.id) {
                        setCreatedAssignId(result?.DATA?.record?.id);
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
        setIsLoading(true);
        
        // Mode VIEW_DETAIL: chỉ cần gọi API trình hiệu lực trực tiếp với id, không cần validate hay lưu nháp
        const isViewDetail = componentType === COMPONENT_TYPE.VIEW_DETAIL;
        
        if (isViewDetail) {
            if (!assignId) {
                toastFail('Không tìm thấy ID bảng giao để trình hiệu lực');
                setIsLoading(false);
                return;
            }
            
            try {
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
        if (!zoneLeftRef?.current) {
            setIsLoading(false);
            return;
        }

        // Validate form trước
        const isValid = await zoneLeftRef.current.validate();
        if (!isValid) {
            setIsLoading(false);
            return;
        }

        // Lấy giá trị form
        const formValues = zoneLeftRef.current.getFormValues();

        // Chuẩn hóa danh sách items trước
        const itemIdMap = new Map();
        try {
            (objectivesData || []).forEach((cat) => {
                (cat.obj_month_items || []).forEach((m) => {
                    (m.kpi_data || []).forEach((k) => {
                        const kid = k?.id ?? k?.kpi_id?.id;
                        if (kid) {
                            const key = `${kid}-${m.id}`;
                            if (k?.item_id) itemIdMap.set(key, k.item_id);
                        }
                    });
                });
            });
        } catch (e) {}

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
                      item.assign_ratio = kpiData.weight;
                  }
                  if (kpiData.target !== null && kpiData.target !== undefined && kpiData.target !== '') {
                      item.assign_amount = kpiData.target;
                  }
                  if (kpiData.value !== null && kpiData.value !== undefined && kpiData.value !== '') {
                      item.amount = kpiData.value;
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
                        department_id: departmentId,
                        version: versionCode,
                        items,
                    };

                    const res = await createAssignApi({
                        login: userInfo?.login,
                        params: { data: payload }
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
        setIsOverview(true);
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
                // Xóa KPI khỏi month item - KPI sẽ tự động xuất hiện lại ở ZoneRight khi filter
                setObjectivesData((prev) => {
                    const newTreeData = prev.map((category) => {
                        const monthItems = category.obj_month_items || [];
                        const updatedMonthItems = monthItems.map((monthItem) => {
                            if (monthItem.id === monthItemId) {
                                const kpiDataList = monthItem.kpi_data || [];
                                const removeId = kpi.id ?? kpi?.kpi_id?.id;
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
                    request={requestName}
                    requestId={requestId}
                    orgName={orgName}
                    termData={termData}
                    planningPeriodData={planningPeriodData}
                />
                <Box className='wrap-rounded rounded'>
                    
                    <Box className='wrap-drag-drop'>
                        <ZoneLeft 
                            ref={zoneLeftRef} 
                            objectivesData={objectivesData}
                            componentType={componentType}
                            onDropToMonthItem={handleDropToMonthItem}
                        />

                        <ZoneRight 
                            kpiList={getAvailableKpiList()}
                            onDropToKpiList={handleDropToKpiList}
                            searchText={searchText}
                            onSearchKpiList={handleSearchKpiList}
                            componentType={componentType}
                        />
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
                onClose={() => 
                    setIsOverview(false)
                }
                objectivesData={objectivesData}
            />
        </MainLayout>
    );
}
