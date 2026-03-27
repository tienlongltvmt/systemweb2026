/**
 * DeclarePlan Component - Khai báo kế hoạch công việc
 * 
 * Chức năng chính:
 * 1. Hiển thị 2 panels: Mainleft (trái) và ListWork (phải)
 * 2. Kéo thả tasks giữa 2 panels với hỗ trợ cấu trúc cha-con
 * 3. Draft mode: Không save API ngay, lưu tạm vào state
 * 
 * Flow kéo thả:
 * - ListWork → Mainleft: Thêm vào draftRequests, mark vào movedRequestIds
 * - Mainleft → ListWork: Xóa khỏi draftRequests, xóa khỏi movedRequestIds
 * 
 * State quan trọng:
 * - draftRequests: { [monthItemId]: [requests...] } - Draft chưa save
 * - movedRequestIds: Set<id> - IDs đã kéo sang Mainleft
 */

/** Số bản ghi mỗi trang danh sách công việc (ListWork) - dùng cho API getWorkList và pagination */
const WORK_LIST_PAGE_SIZE = 20;

/**
 * Chuẩn hóa objective_month_main_id: API có thể trả số (1806) hoặc object { id }.
 */
function normalizeObjectiveMonthMainId(raw) {
    if (raw == null) return null;
    if (typeof raw === 'object' && raw !== null && 'id' in raw) {
        const n = Number(raw.id);
        return Number.isNaN(n) ? null : n;
    }
    const n = Number(raw);
    return Number.isNaN(n) ? null : n;
}

/**
 * Merge extra objectives (được chọn từ popup) trực tiếp vào baseTree mà không cần đợi API refetch.
 * Extra objective format:
 *   { objectiveMonthItemId, code, name, obj_year_item_id, monthly_period_id }
 *
 * Nhóm theo obj_year_item_id (category):
 * - Nếu category đã có trong baseTree → chỉ thêm month_item mới, tránh trùng lặp.
 * - Nếu chưa có → tạo category mới kèm month_item.
 */
function mergeExtraObjectivesIntoTree(baseTree, extraObjectives) {
    if (!Array.isArray(extraObjectives) || extraObjectives.length === 0) return baseTree;
    if (!Array.isArray(baseTree)) return baseTree;

    const result = baseTree.map((cat) => ({
        ...cat,
        month_items: Array.isArray(cat.month_items) ? [...cat.month_items] : [],
    }));

    // Map yearItemId → index trong result để tra nhanh
    const catIdxMap = {};
    result.forEach((cat, i) => {
        catIdxMap[cat.id] = i;
    });

    for (const extra of extraObjectives) {
        const { objectiveMonthItemId, code, name, obj_year_item_id, monthly_period_id } = extra;
        if (!obj_year_item_id) continue;
        const yearItemId = Number(obj_year_item_id.id);
        if (Number.isNaN(yearItemId)) continue;

        const monthItemEntry = {
            id: objectiveMonthItemId,
            name: code && name ? `${code}. ${name}` : name || code || `${objectiveMonthItemId}`,
            code: code || '',
            monthly_period_id: monthly_period_id || null,
            requests: [],
        };

        if (catIdxMap[yearItemId] != null) {
            const catIdx = catIdxMap[yearItemId];
            const alreadyExists = result[catIdx].month_items.some(
                (mi) => mi.id === objectiveMonthItemId
            );
            if (!alreadyExists) {
                result[catIdx].month_items = [...result[catIdx].month_items, monthItemEntry];
            }
        } else {
            const newCat = {
                id: yearItemId,
                name:
                    obj_year_item_id.code && obj_year_item_id.name
                        ? `${obj_year_item_id.code}. ${obj_year_item_id.name}`
                        : obj_year_item_id.name || `${yearItemId}`,
                code: obj_year_item_id.code || '',
                month_items: [monthItemEntry],
            };
            catIdxMap[yearItemId] = result.length;
            result.push(newCat);
        }
    }

    return result;
}

import React, { useEffect, useRef, useState } from 'react';
import { Box, Typography } from '@material-ui/core';
import MainLayout from '@commons/MainLayout';
import Header from './Header';
import Mainleft from './Mainleft';
import ListWork from './ListWork';
import FooterCpn from './Footer';
import ViewTarget from './ViewTarget';
import ViewWork from './ViewWork';
import { useLocation } from 'react-router-dom';
import { COMPONENT_TYPE, PAGE_ROOT, SIDEBAR_TYPE } from '../constant';
import './index.scss';
import * as settingCommonAction from '@services/actions/settingCommon';
import { useParams } from 'react-router-dom';
import { getUserInfoAruze } from '@commons/storage';
import { useDispatch, useSelector } from 'react-redux';
import {
    getDetailAfterAddAction,
    getDetailPlanAction,
    getObjectiveMonthItemDetail,
    getWorkListAction,
    treeListPlanAction,
    addPlanAction,
} from '@services/actions/planList';
import { PATH_ROUTE } from '@constants/pathRoute';
import { LoadingHelper } from '@helpers/index';
import { useHistory } from 'react-router-dom';
import { checkCreatePlanApi, updatePlanApi } from '@services/apis/planListApi';
import { toastFail } from '@commons/utils';
import { getMonthlyPeriodListApi } from '@services/apis/targetListApi';
import GanttPreview from './GanttTimeline/GanttPreview';
import CommonDialog from '@newCommon/Dialog';
import { icons } from '@assets/index';
import PopupSelectObjectives from './PopupSelectObjectives';

export default function DeclarePlan() {
    const dispatch = useDispatch();
    const userInfo = getUserInfoAruze();
    const location = useLocation();
    const history = useHistory();
    
    // id lấy từ url
    const { id: rawId } = useParams();
    // Clean id: loại bỏ phần query string nếu có (ví dụ: "294?jobId=688217" -> "294")
    const id = rawId ? rawId.split('?')[0] : rawId;

    // Lấy query params từ URL
    const queryParams = new URLSearchParams(location.search);
    const queryParamsData = {
        departmentId: queryParams.get('department_id'),
        monthlyPeriodId: queryParams.get('monthly_period_id'),
        departmentName: decodeURIComponent(queryParams.get('department_name') || ''),
        departmentCode: queryParams.get('department_code') || '',
        planTime: decodeURIComponent(queryParams.get('plan_time') || ''),
        monthlyPeriodName: decodeURIComponent(queryParams.get('monthly_period_name') || ''),
        monthlyPeriodCode: queryParams.get('monthly_period_code') || '',
        yearlyPeriodName: decodeURIComponent(queryParams.get('yearly_period_name') || ''),
        yearlyPeriodCode: decodeURIComponent(queryParams.get('yearly_period_code') || ''),
        objectiveMonthMainId: queryParams.get('objective_month_main_id') || '',
        upgrade: queryParams.get('upgrade') === 'true' || location?.state?.upgrade === true,
    };
    
    // Lấy jobId và targetId từ URL query params (để tự động kéo job sang Mainleft)
    const jobIdFromUrl = queryParams.get('jobId');
    const targetIdFromUrl = queryParams.get('targetId');

    // Xác định DEFAULT_COMPONENT_TYPE dựa trên URL
    // - Nếu không có id và có query params → CREATE mode
    // - Nếu có id hoặc không có gì → VIEW_DETAIL mode
    const DEFAULT_COMPONENT_TYPE = !id && queryParamsData.departmentId && queryParamsData.monthlyPeriodId
        ? COMPONENT_TYPE.CREATE
        : COMPONENT_TYPE.VIEW_DETAIL;

    const componentType = location?.state?.componentType || DEFAULT_COMPONENT_TYPE;
    const [componentTypeNew, setComponentTypeNew] = useState(componentType || DEFAULT_COMPONENT_TYPE);
    
    // Cập nhật componentTypeNew khi location.state.componentType thay đổi (khi redirect)
    // Đảm bảo ưu tiên location.state.componentType nếu có (đặc biệt khi redirect từ Footer)
    useEffect(() => {
        if (location?.state?.componentType) {
            setComponentTypeNew(location.state.componentType);
        }
    }, [location?.state?.componentType, location?.pathname]);
    const pageRoot = location?.state?.pageRoot || '';
    // Convert monthItemId sang number để so sánh đúng với child.id (number)
    const monthItemIdRaw = location?.state?.monthItemId;
    const monthItemId = monthItemIdRaw ? Number(monthItemIdRaw) : null;
    const isReadOnly = [COMPONENT_TYPE.SUB_MENU, COMPONENT_TYPE.VIEW_DETAIL].includes(
        componentTypeNew
    );
    const isEdit = [COMPONENT_TYPE.EDIT].includes(
        componentTypeNew,
    );
    
    // Helper: Check xem request có bị disable không (đồng bộ với logic disable trong Mainleft)
    // Logic disable:
    // 1. isReadOnly = true (chế độ chỉ đọc) HOẶC
    // 2. (KHÔNG phải CREATE mode) VÀ (KHÔNG phải isNewJobDrag) VÀ 
    //    (source_item_id khác false HOẶC (source_item_id là false NHƯNG user hiện tại không phải người tạo))
    const checkRequestDisabled = (request) => {
        if (!request) return true;
        
        // Check isReadOnly
        if (isReadOnly) return true;
        
        // CREATE mode (không có id) → Cho phép kéo tất cả items
        const isCreateMode = !id;
        if (isCreateMode) return false;
        
        // isNewJobDrag = true → Luôn cho phép kéo (task từ ListWork)
        const isNewJobDrag = request.isNewJobDrag === true;
        if (isNewJobDrag) return false;
        
        // Check source_item_id và item_create_uid
        const sourceItemIdIsFalse = request.source_item_id === false;
        const hasSourceItemId = !sourceItemIdIsFalse;
        
        // Check xem có phải người tạo không
        const isCreatedByCurrentUser = !request.item_create_uid || 
                                       !request.item_create_uid.id || 
                                       request.item_create_uid.id === userInfo?.uid;
        
        // Disable nếu:
        // - source_item_id khác false HOẶC
        // - source_item_id là false NHƯNG user hiện tại không phải người tạo
        return hasSourceItemId || (sourceItemIdIsFalse && !isCreatedByCurrentUser);
    };

    const objectiveMonthItemDetail = useSelector(
        (state) => state?.planList?.objectiveMonthItemDetail
    );
    const detailData = useSelector((state) => state?.planList?.detailData);
    const isLoadingSecondFloor = useSelector(
        (state) => state?.planList?.status?.isLoadingSecondFloor
    );
    const isLoadingDetail = useSelector((state) => state?.planList?.status?.isLoadingDetail);
    const isLoadingWork = useSelector((state) => state?.planList?.status?.isLoadingWork);
    const isLoadingAfterAddWork = useSelector(
        (state) => state?.planList?.status?.isLoadingAfterAddWork
    );
    const treeData = useSelector((state) => state?.planList?.treeData);
    const workListStore = useSelector((state) => state?.planList?.workList);
    const [sidebarType, setSidebarType] = useState(SIDEBAR_TYPE.HIDE);
    const [informationWork, setInformationWork] = useState(null);
    const [selectedMonthItemId, setSelectedMonthItemId] = useState(null);
    const [planDataFromQuery, setPlanDataFromQuery] = useState(null); // Data từ API khi có query params
    const [monthlyPeriodDetail, setMonthlyPeriodDetail] = useState(null); // Monthly period detail cho CREATE mode
    const [isLoadingSavePlan, setIsLoadingSavePlan] = useState(false); // Loading khi save/update plan
    const [isPreviewMode, setIsPreviewMode] = useState(false); // Control preview mode (toggle view)
    // Data từ Mainleft (đã merge draft) để dùng cho GanttPreview
    const [mergedTreeDataFromMainleft, setMergedTreeDataFromMainleft] = useState(null);
    const [shouldAutoOpenChart, setShouldAutoOpenChart] = useState(false); // Flag để nhớ cần mở chart
    
    // State cho popup cảnh báo mục tiêu chưa gắn công việc
    const [openWarningDialog, setOpenWarningDialog] = useState(false);
    const [objectivesWithoutWorkList, setObjectivesWithoutWorkList] = useState([]);

    // Popup chọn mục tiêu bổ sung cho các kỳ kế hoạch khác
    const [openPopupSelectObjectives, setOpenPopupSelectObjectives] = useState(false);
    const [selectedAdditionalObjectiveIds, setSelectedAdditionalObjectiveIds] = useState([]);
    // Objectives mới chọn từ popup - thêm trực tiếp vào tree để Mainleft hiển thị ngay
    // (sẽ tự clear khi treeData từ API trả về thay thế)
    const [extraTreeObjectives, setExtraTreeObjectives] = useState([]);

    const kpiObjectiveMainId = React.useMemo(() => {
        return (
            detailData?.kpi_objective_main_id?.id ||
            planDataFromQuery?.kpi_objective_main_id?.id ||
            planDataFromQuery?.kpi_objective_main_id ||
            null
        );
    }, [detailData, planDataFromQuery]);

    const currentObjectiveMonthMainId = React.useMemo(() => {
        return (
            normalizeObjectiveMonthMainId(detailData?.objective_month_main_id) ||
            normalizeObjectiveMonthMainId(planDataFromQuery?.objective_month_main_id) ||
            null
        );
    }, [detailData, planDataFromQuery]);

    const currentMonthlyPeriodId = React.useMemo(() => {
        return (
            detailData?.monthly_period_id?.id ||
            Number(queryParamsData.monthlyPeriodId) ||
            planDataFromQuery?.monthly_period_id?.id ||
            planDataFromQuery?.monthly_period_id ||
            null
        );
    }, [detailData, planDataFromQuery, queryParamsData.monthlyPeriodId]);

    const baseAdditionalObjectiveIds = React.useMemo(() => {
        return (
            detailData?.additional_objective_ids ||
            planDataFromQuery?.additional_objective_ids ||
            planDataFromQuery?.current_version_data?.additional_objective_ids ||
            planDataFromQuery?.lastest_division_objective_data?.additional_objective_ids ||
            []
        );
    }, [detailData, planDataFromQuery]);

    const additionalObjectiveIdsToSend = React.useMemo(() => {
        const base = Array.isArray(baseAdditionalObjectiveIds) ? baseAdditionalObjectiveIds : [];
        const picked = Array.isArray(selectedAdditionalObjectiveIds) ? selectedAdditionalObjectiveIds : [];

        // Gộp và loại bỏ objective của kỳ hiện tại (để tránh checkbox disable bị gửi lại)
        const merged = Array.from(
            new Set(
                [...base, ...picked]
                    .map((x) => Number(x))
                    .filter((x) => !Number.isNaN(x))
            )
        );
        if (currentObjectiveMonthMainId != null) {
            const cur = Number(currentObjectiveMonthMainId);
            return merged.filter((id) => id !== cur);
        }
        return merged;
    }, [baseAdditionalObjectiveIds, selectedAdditionalObjectiveIds, currentObjectiveMonthMainId]);

    const initialSelectedAdditionalObjectiveIdsForPopup = additionalObjectiveIdsToSend;
    
    // State lưu thông tin obj_month_items khi click vào level 2 (monthItem)
    const [selectedObjMonthItems, setSelectedObjMonthItems] = useState(null);
    
    // Tự động cập nhật highlight khi draftRequests hoặc treeData thay đổi
    // (chỉ khi đã có highlight từ lần click "Trình hiệu lực" trước đó)
    useEffect(() => {
        // Chỉ update nếu đã có objectivesWithoutWorkList (đã click "Trình hiệu lực" trước đó)
        if (objectivesWithoutWorkList.length > 0) {
            const currentObjectivesWithoutWork = checkObjectivesWithoutWork();
            // Chỉ update nếu danh sách thay đổi (có mục tiêu đã được thêm task)
            const currentIds = new Set(currentObjectivesWithoutWork.map(obj => obj.id));
            const existingIds = new Set(objectivesWithoutWorkList.map(obj => obj.id));
            
            // Nếu danh sách thay đổi (có mục tiêu đã được thêm task hoặc có mục tiêu mới chưa có task)
            if (currentIds.size !== existingIds.size || 
                !Array.from(currentIds).every(id => existingIds.has(id))) {
                setObjectivesWithoutWorkList(currentObjectivesWithoutWork);
            }
        }
    }, [draftRequests, mappedTreeData, removedFromMainleft, objectivesWithoutWorkList]);
    
    // Resizable panels state
    const [leftPanelWidth, setLeftPanelWidth] = useState(50); // % width của panel trái
    const [isResizing, setIsResizing] = useState(false);
    
    // Header collapse state
    const [isHeaderCollapsed, setIsHeaderCollapsed] = useState(false);
    
    // State cho maxHeight của wrap-drag-drop
    const [wrapDragDropMaxHeight, setWrapDragDropMaxHeight] = useState(520);
    
    // Tính maxHeight cho wrap-drag-drop dựa trên các elements khác
    useEffect(() => {
        const calculateMaxHeight = () => {
            const headerPageEl = document.querySelector('.header-page');
            const headerPageHeight = headerPageEl 
                ? headerPageEl.getBoundingClientRect().height
                : 0;
            
            const headerAreaEl = document.querySelector('.header-area');
            const headerAreaHeight = headerAreaEl 
                ? headerAreaEl.getBoundingClientRect().height
                : 0;

            const wrapBottomEl = document.querySelector('.wrap-bottom');
            const wrapBottomHeight = wrapBottomEl
                ? wrapBottomEl.getBoundingClientRect().height
                : 0;
            
            const viewportHeightPx = window.innerHeight;
            const totalOffset = headerPageHeight + headerAreaHeight + wrapBottomHeight;
            const calculatedMaxHeight = viewportHeightPx - totalOffset - 90;
            setWrapDragDropMaxHeight(calculatedMaxHeight < 410 ? 620 : calculatedMaxHeight);
        };

        const timeoutId = setTimeout(calculateMaxHeight, 0);
        window.addEventListener('resize', calculateMaxHeight);
        
        const headerPageEl = document.querySelector('.header-page');
        const headerAreaEl = document.querySelector('.header-area');
        const wrapBottomEl = document.querySelector('.wrap-bottom');
        
        const resizeObserver = new ResizeObserver(() => {
            calculateMaxHeight();
        });
        
        if (headerPageEl) resizeObserver.observe(headerPageEl);
        if (headerAreaEl) resizeObserver.observe(headerAreaEl);
        if (wrapBottomEl) resizeObserver.observe(wrapBottomEl);
        
        return () => {
            clearTimeout(timeoutId);
            window.removeEventListener('resize', calculateMaxHeight);
            resizeObserver.disconnect();
        };
    }, []);

    // Lưu flag openChart khi navigate
    useEffect(() => {
        if (location?.state?.openChart === true) {
            setShouldAutoOpenChart(true);
        }
    }, [location?.state?.openChart]);

    // Auto mở chart SAU KHI có data
    useEffect(() => {
        if (shouldAutoOpenChart && (detailData?.items || mappedTreeData?.length > 0)) {
            setIsPreviewMode(true);
            setShouldAutoOpenChart(false); // Reset flag
            
            // Clear location.state để tránh auto-open lại khi F5
            if (location?.state?.openChart) {
                history.replace({
                    pathname: location.pathname,
                    search: location.search,
                    state: {
                        ...location.state,
                        openChart: undefined, // Clear openChart flag
                    }
                });
            }
        }
    }, [shouldAutoOpenChart, detailData?.items, mappedTreeData]);

    /**
     * Set chứa IDs của các items từ API đã bị kéo về ListWork
     * Dùng để filter ra khỏi mappedTreeData (để ẩn khỏi Mainleft)
     */
    const [removedFromMainleft, setRemovedFromMainleft] = useState(new Set());

    /**
     * Map objectives_data/items từ API sang format treeData cho Mainleft
     * Input: 
     * - detailData.items (khi có id - từ get_detail API)
     * - objectives_data (khi không có id - từ check_create API)
     * Output: format giống treeData từ API tree_list
     */
    const mappedTreeData = React.useMemo(() => {
        /**
         * Helper: xác định quan hệ cha - con theo pattern mã công việc
         * Ví dụ: "HS.25.023107" là cha của "HS.25.023107.01"
         */
        const detectParentChildByName = (globalRequestMap) => {
            const allRequests = Array.from(globalRequestMap.values());
            const isChildByName = (parent, child) => {
                if (!parent?.name || !child?.name) return false;
                const parentName = String(parent.name).trim();
                const childName = String(child.name).trim();
                // Child bắt đầu bằng "parentName."
                return childName.startsWith(`${parentName}.`);
            };

            allRequests.forEach((child) => {
                // Bỏ qua nếu đã có parent explicit
                if (child.parent && child.parent.id && child.parent.id !== 0) return;
                for (const parent of allRequests) {
                    if (parent.id === child.id) continue;
                    if (isChildByName(parent, child)) {
                        if (!parent.children) parent.children = [];
                        parent.children.push(child);
                        child._parentId = parent.id; // đánh dấu để không hiển thị ở root
                        break; // mỗi child chỉ có 1 parent
                    }
                }
            });
        };

        // Case 1: Có id và có detailData.items → map items từ get_detail API
        if (id && detailData?.items) {
            // Build GLOBAL request map trước (cho tất cả objectives)
            const globalRequestMap = new Map();
            let hasExplicitParent = false;

            detailData.items.forEach((yearItem) => {
                yearItem.obj_month_items.forEach((monthItem) => {
                    const allRequests = monthItem.requests || [];
                    allRequests.forEach((req) => {
                        if (req.parent && req.parent.id && req.parent.id !== 0) {
                            hasExplicitParent = true;
                        }
                        globalRequestMap.set(req.id, {
                            ...req,
                            children: [],
                            _monthItemId: monthItem.id, // track which objective this belongs to
                        });
                    });
                });
            });

            // Build parent-child relationships globally
            if (hasExplicitParent) {
                // Dùng dữ liệu parent từ backend (version cũ)
                globalRequestMap.forEach((req) => {
                    if (req.parent && req.parent.id && req.parent.id !== 0) {
                        const parentReq = globalRequestMap.get(req.parent.id);
                        if (parentReq) {
                            parentReq.children.push(req);
                        }
                    }
                });
            } else {
                // Version mới (v2) không trả parent → tự detect theo mã công việc
                detectParentChildByName(globalRequestMap);
            }

            // Map lại vào từng objective
            return detailData.items.map((yearItem) => {
                return {
                    id: yearItem.obj_year_item_id,
                    name: `${yearItem.obj_year_item_code}. ${yearItem.obj_year_item_name}`,
                    code: yearItem.obj_year_item_code,
                    month_items: yearItem.obj_month_items.map((monthItem) => {
                        const allRequests = monthItem.requests || [];
                        const currentRequestIds = new Set(allRequests.map((r) => r.id));

                        // Helper: Clone request và filter children đệ quy
                        const cloneWithFilteredChildren = (req) => {
                            const cloned = { ...req };
                            if (cloned.children && cloned.children.length > 0) {
                                cloned.children = cloned.children
                                    .filter((child) => currentRequestIds.has(child.id))
                                    .map((child) => cloneWithFilteredChildren(child));
                            }
                            return cloned;
                        };

                        // Thu thập tất cả requests cần hiển thị:
                        // 1. Root requests của objective này
                        // 2. Parent requests từ objective khác (nếu children ở đây, chỉ khi có parent explicit)
                        const displayRequests = [];
                        const addedIds = new Set();

                        allRequests.forEach((req) => {
                            const mappedReq = globalRequestMap.get(req.id);
                            if (!mappedReq) return;

                            const hasParentExplicit =
                                mappedReq.parent && mappedReq.parent.id && mappedReq.parent.id !== 0;
                            const hasInferredParent = !hasExplicitParent && !!mappedReq._parentId;

                            // Nếu request có parent explicit và parent KHÔNG ở trong objective này
                            // → Lấy parent từ global map và add vào display
                            if (hasExplicitParent && hasParentExplicit) {
                                const parentReq = globalRequestMap.get(mappedReq.parent.id);
                                if (
                                    parentReq &&
                                    !currentRequestIds.has(parentReq.id) &&
                                    !addedIds.has(parentReq.id)
                                ) {
                                    // Parent ở objective khác → clone và filter children
                                    displayRequests.push(cloneWithFilteredChildren(parentReq));
                                    addedIds.add(parentReq.id);
                                }
                            }

                            // Nếu request có inferred parent (detected từ tên) và parent KHÔNG ở trong objective này
                            // → Lấy parent từ global map và add vào display
                            if (hasInferredParent) {
                                const parentReq = globalRequestMap.get(mappedReq._parentId);
                                if (
                                    parentReq &&
                                    !currentRequestIds.has(parentReq.id) &&
                                    !addedIds.has(parentReq.id)
                                ) {
                                    // Parent ở objective khác → clone và filter children
                                    displayRequests.push(cloneWithFilteredChildren(parentReq));
                                    addedIds.add(parentReq.id);
                                }
                            }

                            // Nếu là root request (không có parent explicit/inferred trong objective này)
                            // HOẶC là parent có children trong cùng objective này
                            if (!hasParentExplicit && !hasInferredParent) {
                                if (!addedIds.has(mappedReq.id)) {
                                    // Clone request và đảm bảo children được filter đúng
                                    const clonedReq = cloneWithFilteredChildren(mappedReq);
                                    displayRequests.push(clonedReq);
                                    addedIds.add(mappedReq.id);
                                }
                            }
                        });

                        // Filter ra các requests đã bị kéo về ListWork
                        const filterRemovedRequests = (requests) => {
                            // QUAN TRỌNG: không mutate `req.children` (tránh mất children khi kéo qua lại)
                            if (!Array.isArray(requests)) return [];
                            return requests.reduce((acc, req) => {
                                if (!req || !req.id) return acc;
                                const key = `${monthItem.id}:${req.id}`;
                                if (removedFromMainleft.has(key)) return acc;

                                const nextChildren =
                                    req.children && Array.isArray(req.children)
                                        ? filterRemovedRequests(req.children)
                                        : req.children;

                                acc.push({
                                    ...req,
                                    ...(req.children ? { children: nextChildren } : {}),
                                });
                                return acc;
                            }, []);
                        };

                        const filteredRequests = filterRemovedRequests(displayRequests);

                        return {
                            id: monthItem.id,
                            name: `${monthItem.code}. ${monthItem.name}`,
                            code: monthItem.code,
                            type_id: monthItem.type_id,
                            service_id: monthItem.service_id,
                            monthly_period_id:
                                monthItem?.monthly_period_id ||
                                detailData?.monthly_period_id ||
                                planDataFromQuery?.monthly_period_id ||
                                null,
                            requests: filteredRequests,
                        };
                    }),
                };
            });
        }

        // Case 2: Có id nhưng chưa có detailData.items → dùng treeData từ Redux
        // và bổ sung monthly_period_id fallback cho month_items (nếu API tree_list không trả field này).
        if (id && treeData) {
            return (Array.isArray(treeData) ? treeData : []).map((cat) => ({
                ...cat,
                month_items: (Array.isArray(cat?.month_items) ? cat.month_items : []).map((mi) => ({
                    ...mi,
                    monthly_period_id:
                        mi?.monthly_period_id || detailData?.monthly_period_id || planDataFromQuery?.monthly_period_id || null,
                })),
            }));
        }

        // Helper chọn mảng objectives ưu tiên mảng có dữ liệu (tránh bị "nuốt" bởi mảng rỗng).
        const pickFirstNonEmptyArray = (...arrays) =>
            arrays.find((arr) => Array.isArray(arr) && arr.length > 0) || null;

        // Case CREATE/CLONE: xác định trước objectivesData từ check_create để quyết định nguồn render.
        // Nếu có objectivesData thì phải ưu tiên map objectivesData (vì chứa requests thực tế),
        // không để treeData từ tree_list đè mất requests.
        const caseType = planDataFromQuery?.case_type;
        const hasChildDepartment = planDataFromQuery?.has_child_department;
        const objectivesDataForCreate =
            caseType === 'can_upgrade' && hasChildDepartment === false
                ? pickFirstNonEmptyArray(
                      planDataFromQuery?.lastest_division_objective_data?.objectives_data,
                      planDataFromQuery?.current_version_data?.items,
                      planDataFromQuery?.objectives_data
                  )
                : pickFirstNonEmptyArray(
                      planDataFromQuery?.current_version_data?.items,
                      planDataFromQuery?.lastest_division_objective_data?.objectives_data,
                      planDataFromQuery?.objectives_data
                  );

        // Case 2b: Không có id (CREATE/CLONE) nhưng đã có treeData từ tree_list API
        // Chỉ ưu tiên treeData khi KHÔNG có objectivesData để map requests.
        // Đồng thời gắn monthly_period_id fallback để Mainleft hiển thị " - <description>".
        if (!id && treeData && !objectivesDataForCreate) {
            return (Array.isArray(treeData) ? treeData : []).map((cat) => ({
                ...cat,
                month_items: (Array.isArray(cat?.month_items) ? cat.month_items : []).map((mi) => ({
                    ...mi,
                    monthly_period_id:
                        mi?.monthly_period_id || planDataFromQuery?.monthly_period_id || detailData?.monthly_period_id || null,
                })),
            }));
        }

        // Case 3: Không có id nhưng có planDataFromQuery → map objectives_data
        // Logic ưu tiên:
        // - Nếu case_type = 'can_upgrade' và has_child_department = false → ưu tiên lastest_division_objective_data.objectives_data
        // - Ngược lại → ưu tiên current_version_data.items
        let objectivesData = objectivesDataForCreate;
        
        if (objectivesData) {
            // Build GLOBAL request map trước (cho tất cả objectives)
            const globalRequestMap = new Map();
            let hasExplicitParent = false;

            objectivesData.forEach((yearItem) => {
                yearItem.obj_month_items.forEach((monthItem) => {
                    const allRequests = monthItem.requests || [];
                    allRequests.forEach((req) => {
                        if (req.parent && req.parent.id && req.parent.id !== 0) {
                            hasExplicitParent = true;
                        }
                        globalRequestMap.set(req.id, {
                            ...req,
                            children: [],
                            _monthItemId: monthItem.id, // track which objective this belongs to
                        });
                    });
                });
            });

            // Build parent-child relationships globally
            if (hasExplicitParent) {
                globalRequestMap.forEach((req) => {
                    if (req.parent && req.parent.id && req.parent.id !== 0) {
                        const parentReq = globalRequestMap.get(req.parent.id);
                        if (parentReq) {
                            parentReq.children.push(req);
                        }
                    }
                });
            } else {
                detectParentChildByName(globalRequestMap);
            }

            // Map lại vào từng objective
            return objectivesData.map((yearItem) => ({
                id: yearItem.obj_year_item_id,
                name: `${yearItem.obj_year_item_code}. ${yearItem.obj_year_item_name}`,
                code: yearItem.obj_year_item_code,
                month_items: yearItem.obj_month_items.map((monthItem) => {
                    const allRequests = monthItem.requests || [];
                    const currentRequestIds = new Set(allRequests.map((r) => r.id));

                    // Helper: Clone request và filter children đệ quy
                    const cloneWithFilteredChildren = (req) => {
                        const cloned = { ...req };
                        if (cloned.children && cloned.children.length > 0) {
                            cloned.children = cloned.children
                                .filter((child) => currentRequestIds.has(child.id))
                                .map((child) => cloneWithFilteredChildren(child));
                        }
                        return cloned;
                    };

                    // Thu thập tất cả requests cần hiển thị:
                    // 1. Root requests của objective này
                    // 2. Parent requests từ objective khác (nếu children ở đây, chỉ khi có parent explicit)
                    const displayRequests = [];
                    const addedIds = new Set();

                    allRequests.forEach((req) => {
                        const mappedReq = globalRequestMap.get(req.id);
                        if (!mappedReq) return;

                        const hasParentExplicit =
                            mappedReq.parent && mappedReq.parent.id && mappedReq.parent.id !== 0;
                        const hasInferredParent = !hasExplicitParent && !!mappedReq._parentId;

                        // Nếu request có parent explicit và parent KHÔNG ở trong objective này
                        // → Lấy parent từ global map và add vào display
                        if (hasExplicitParent && hasParentExplicit) {
                            const parentReq = globalRequestMap.get(mappedReq.parent.id);
                            if (
                                parentReq &&
                                !currentRequestIds.has(parentReq.id) &&
                                !addedIds.has(parentReq.id)
                            ) {
                                // Parent ở objective khác → clone và filter children đệ quy
                                displayRequests.push(cloneWithFilteredChildren(parentReq));
                                addedIds.add(parentReq.id);
                            }
                        }

                        // Nếu request có inferred parent (detected từ tên) và parent KHÔNG ở trong objective này
                        // → Lấy parent từ global map và add vào display
                        if (hasInferredParent) {
                            const parentReq = globalRequestMap.get(mappedReq._parentId);
                            if (
                                parentReq &&
                                !currentRequestIds.has(parentReq.id) &&
                                !addedIds.has(parentReq.id)
                            ) {
                                // Parent ở objective khác → clone và filter children đệ quy
                                displayRequests.push(cloneWithFilteredChildren(parentReq));
                                addedIds.add(parentReq.id);
                            }
                        }

                        // Nếu là root request (không có parent explicit/inferred trong objective này)
                        if (!hasParentExplicit && !hasInferredParent) {
                            if (!addedIds.has(mappedReq.id)) {
                                // Clone và filter children đệ quy
                                displayRequests.push(cloneWithFilteredChildren(mappedReq));
                                addedIds.add(mappedReq.id);
                            }
                        }
                    });

                    // Filter ra các requests đã bị kéo về ListWork (giống Case 1)
                    const filterRemovedRequests = (requests) => {
                        // QUAN TRỌNG: không mutate `req.children` (tránh mất children khi kéo qua lại)
                        if (!Array.isArray(requests)) return [];
                        return requests.reduce((acc, req) => {
                            if (!req || !req.id) return acc;
                            const key = `${monthItem.id}:${req.id}`;
                            if (removedFromMainleft.has(key)) return acc;

                            const nextChildren =
                                req.children && Array.isArray(req.children)
                                    ? filterRemovedRequests(req.children)
                                    : req.children;

                            acc.push({
                                ...req,
                                ...(req.children ? { children: nextChildren } : {}),
                            });
                            return acc;
                        }, []);
                    };

                    const filteredRequests = filterRemovedRequests(displayRequests);

                    return {
                        id: monthItem.id,
                        name: `${monthItem.code}. ${monthItem.name}`,
                        code: monthItem.code,
                        type_id: monthItem.type_id,
                        service_id: monthItem.service_id,
                        monthly_period_id:
                            monthItem?.monthly_period_id ||
                            detailData?.monthly_period_id ||
                            planDataFromQuery?.monthly_period_id ||
                            null,
                        requests: filteredRequests,
                    };
                }),
            }));
        }

        return treeData || [];
    }, [id, treeData, detailData?.items, planDataFromQuery, removedFromMainleft]);

    /**
     * Merge extra objectives (từ popup) vào mappedTreeData để Mainleft hiển thị ngay.
     * Khi treeData từ Redux cập nhật (API trả về), extraTreeObjectives sẽ được clear.
     */
    const finalTreeDataProp = React.useMemo(
        () => mergeExtraObjectivesIntoTree(mappedTreeData, extraTreeObjectives),
        [mappedTreeData, extraTreeObjectives]
    );


    /**
     * State lưu draft requests chưa save API
     * Format: { 
     *   [monthItemId]: [
     *     { id, name, children: [...] }, // request có thể có children
     *     ...
     *   ]
     * }
     */
    const [draftRequests, setDraftRequests] = useState({});

    /**
     * Set chứa IDs của các requests đã kéo sang Mainleft
     * Dùng để:
     * - Ẩn items khỏi ListWork (đã kéo sang rồi)
     * - Xác định items nào là draft (có icon kéo thả ở Mainleft)
     */
    const [movedRequestIds, setMovedRequestIds] = useState(new Set());

    /**
     * Array chứa items được kéo từ Mainleft về ListWork
     * Dùng để merge với workListStore trong ListWork
     */
    const [returnedToPool, setReturnedToPool] = useState([]);

    /**
     * Flag để track xem có hành động kéo thả THỦ CÔNG từ ListWork sang Mainleft chưa
     * Dùng để phân biệt với auto-drag (tự động sau khi tạo công việc mới)
     * - true: Có hành động kéo thả thủ công chưa lưu → cần cảnh báo
     * - false: Không có hành động kéo thả thủ công → không cảnh báo
     */
    const [hasManualDragAction, setHasManualDragAction] = useState(false);

    /** Tăng key này khi cần ListWork reset pagination về page 1 ngay (ví dụ sau khi Lưu) */
    const [resetListWorkPageKey, setResetListWorkPageKey] = useState(0);

    /**
     * Sync movedRequestIds với items từ detailData hoặc objectives_data
     * Khi có plan detail, các items đã được gán vào plan phải ẩn khỏi ListWork
     * Extract tất cả request IDs (bao gồm cả children) từ cấu trúc lồng nhau
     */
    useEffect(() => {
        // Case 1: Có detailData.items (từ get_detail API)
        if (detailData?.items && Array.isArray(detailData.items)) {
            const extractAllRequestIds = () => {
                const ids = [];
                detailData.items.forEach(yearItem => {
                    yearItem.obj_month_items?.forEach(monthItem => {
                        monthItem.requests?.forEach(request => {
                            ids.push(request.id);
                            // Không cần đệ quy children vì API trả flat array
                            // Children được identify qua parent.id
                        });
                    });
                });
                return ids;
            };

            const itemIds = extractAllRequestIds();
            setMovedRequestIds(prev => {
                const newSet = new Set(prev);
                itemIds.forEach(id => newSet.add(id));
                return newSet;
            });
        }
        // Case 2: Có objectives_data (từ check_create API khi tạo mới)
        // Logic ưu tiên:
        // - Nếu case_type = 'can_upgrade' và has_child_department = false → ưu tiên lastest_division_objective_data.objectives_data
        // - Ngược lại → ưu tiên current_version_data.items
        const pickFirstNonEmptyArray = (...arrays) =>
            arrays.find((arr) => Array.isArray(arr) && arr.length > 0) || null;

        let objectivesDataForIds = null;
        const caseTypeForIds = planDataFromQuery?.case_type;
        const hasChildDepartmentForIds = planDataFromQuery?.has_child_department;

        if (caseTypeForIds === 'can_upgrade' && hasChildDepartmentForIds === false) {
            objectivesDataForIds = pickFirstNonEmptyArray(
                planDataFromQuery?.lastest_division_objective_data?.objectives_data,
                planDataFromQuery?.current_version_data?.items,
                planDataFromQuery?.objectives_data
            );
        } else {
            objectivesDataForIds = pickFirstNonEmptyArray(
                planDataFromQuery?.current_version_data?.items,
                planDataFromQuery?.lastest_division_objective_data?.objectives_data,
                planDataFromQuery?.objectives_data
            );
        }
        
        if (objectivesDataForIds && Array.isArray(objectivesDataForIds)) {
            const extractAllRequestIds = () => {
                const ids = [];
                objectivesDataForIds.forEach(yearItem => {
                    yearItem.obj_month_items?.forEach(monthItem => {
                        monthItem.requests?.forEach(request => {
                            ids.push(request.id);
                        });
                    });
                });
                return ids;
            };

            const itemIds = extractAllRequestIds();
            setMovedRequestIds(prev => {
                const newSet = new Set(prev);
                itemIds.forEach(id => newSet.add(id));
                return newSet;
            });
        }
    }, [detailData?.items, planDataFromQuery?.current_version_data?.items, planDataFromQuery?.lastest_division_objective_data?.objectives_data, planDataFromQuery?.objectives_data, planDataFromQuery?.case_type, planDataFromQuery?.has_child_department]);

    const refDetailData = useRef();

    useEffect(() => {
        if (
            [COMPONENT_TYPE.CREATE, COMPONENT_TYPE.CLONE, COMPONENT_TYPE.EDIT].includes(
                componentTypeNew
            ) &&
            pageRoot === PAGE_ROOT.PLAN
        ) {
            const params = {
                login: userInfo.login,
                id,
            };
            dispatch(getDetailAfterAddAction({ params }));
            setSelectedMonthItemId(monthItemId);
            setSidebarType(SIDEBAR_TYPE.SECOND_FLOOR);

            //get detail after add work
            dispatch(getDetailPlanAction(params));
        }
    }, [pageRoot]);


    // Ref để track đã auto-select chưa (chỉ select 1 lần khi vào màn hình)
    const hasAutoSelectedRef = useRef(false);

    useEffect(() => {
        // Tự động chọn công việc đầu tiên để hiển thị ở bên phải (không active/highlight)
        if (
            !hasAutoSelectedRef.current &&
            componentType === COMPONENT_TYPE.VIEW_DETAIL && 
            mappedTreeData?.length > 0
        ) {
            if (mappedTreeData[0]?.month_items?.length > 0) {
                const firstMonthItem = mappedTreeData[0].month_items[0];
                // Gọi handleToggleMonthItemDetail để hiển thị sidebar và công việc
                // Nhưng KHÔNG set selectedMonthItemId để tránh active (highlight)
                handleToggleMonthItemDetail(firstMonthItem);
                hasAutoSelectedRef.current = true;
            }
        }
    }, [mappedTreeData, componentType, handleToggleMonthItemDetail]);

    useEffect(() => {
        if (
            [COMPONENT_TYPE.CLONE, COMPONENT_TYPE.EDIT, COMPONENT_TYPE.CREATE].includes(
                componentTypeNew
            )
        ) {
            setSidebarType(SIDEBAR_TYPE.SECOND_FLOOR);
        }

        if(id) {
            dispatch(getDetailPlanAction({ login: userInfo.login, id }));
        } else if (queryParamsData.departmentId && queryParamsData.monthlyPeriodId) {
            // Case: Không có id nhưng có query params → Call API check_create
            getWorkList('', 1, WORK_LIST_PAGE_SIZE);
            
            (async () => {
                try {
                    // Call API check_create
                    const response = await checkCreatePlanApi({
                        login: userInfo?.login,
                        params: {
                            department_id: Number(queryParamsData.departmentId),
                            monthly_period_id: Number(queryParamsData.monthlyPeriodId),
                        }
                    });
        
                    const result = response?.data?.result;
                    if (result?.RESULT === 'SUCCESS' && result?.DATA) {
                        setPlanDataFromQuery(result.DATA);
                        // Trong CREATE mode, luôn hiển thị ListWork (bên phải)
                        setSidebarType(SIDEBAR_TYPE.SECOND_FLOOR);
                    }

                    // Call API để lấy monthly_period detail
                    const periodResponse = await getMonthlyPeriodListApi({
                        login: userInfo?.login,
                    });

                    const periodResult = periodResponse?.data?.result;
                    if (periodResult?.RESULT === 'SUCCESS' && periodResult?.DATA?.data) {
                        // Tìm period theo ID từ query params
                        const period = periodResult.DATA.data.find(
                            p => p.id === Number(queryParamsData.monthlyPeriodId)
                        );
                        if (period) {
                            setMonthlyPeriodDetail(period);
                        }
                    }
                } catch (error) {
                    console.error('Error checking existing plan:', error);
                }
            })();
        }

    }, [id]);

    // Case: CREATE mode (không có id) cần load tree list dựa trên objective_month_main_id từ check_create
    useEffect(() => {
        if (id) return;
        const hasObjectiveMainId = Boolean(
            planDataFromQuery?.objective_month_main_id?.id || planDataFromQuery?.objective_month_main_id
        );
        if (hasObjectiveMainId) {
            handleGetDataTreeList('');
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [id, planDataFromQuery, additionalObjectiveIdsToSend]);

    useEffect(() => {
        if (detailData?.id) {
           refDetailData.current = detailData;
        }
        if (normalizeObjectiveMonthMainId(detailData?.objective_month_main_id)) {
            handleGetDataTreeList();
        }
        if (detailData?.department_id?.id) {
            getWorkList('', 1, WORK_LIST_PAGE_SIZE);
        }
        if (componentTypeNew === COMPONENT_TYPE.EDIT) {
            setSidebarType(SIDEBAR_TYPE.SECOND_FLOOR);
        }
    }, [detailData, componentTypeNew]);

    // Ref để track xem đã xử lý auto-drag chưa (tránh re-run khi dependencies thay đổi)
    const hasProcessedAutoDragRef = useRef(false);
    const processedJobIdRef = useRef(null);
    // Ref để track xem cần auto-save sau khi auto-drag xong
    const shouldAutoSaveAfterDragRef = useRef(false);
    
    /**
     * Tự động kéo job từ ListWork sang Mainleft khi có jobId trong URL
     * Được gọi sau khi tạo xong công việc và redirect về màn chi tiết plan
     * targetId có thể lấy từ URL hoặc từ location.state.monthItemId
     */
    useEffect(() => {
        // Chỉ xử lý khi có jobId
        if (!jobIdFromUrl) {
            hasProcessedAutoDragRef.current = false;
            processedJobIdRef.current = null;
            return;
        }
        
        // Lấy targetId từ URL hoặc từ location.state.monthItemId
        const targetId = targetIdFromUrl || location?.state?.monthItemId;
        
        // Nếu không có targetId, bỏ qua (không tự động kéo)
        if (!targetId) {
            hasProcessedAutoDragRef.current = false;
            processedJobIdRef.current = null;
            return;
        }
        
        // Kiểm tra xem đã xử lý jobId này chưa
        if (hasProcessedAutoDragRef.current && processedJobIdRef.current === jobIdFromUrl) {
            return;
        }
        
        // Chỉ xử lý khi workListStore và mappedTreeData đã có data
        if (!workListStore || !Array.isArray(workListStore) || workListStore.length === 0) return;
        if (!mappedTreeData || !Array.isArray(mappedTreeData) || mappedTreeData.length === 0) return;
        
        // Kiểm tra xem targetMonthId có tồn tại trong mappedTreeData không
        const targetMonthIdNum = Number(targetId);
        let targetMonthItemExists = false;
        for (const category of mappedTreeData) {
            if (category.month_items?.some(m => m.id === targetMonthIdNum)) {
                targetMonthItemExists = true;
                break;
            }
        }
        
        // Nếu targetMonthId không tồn tại trong mappedTreeData → bỏ qua
        if (!targetMonthItemExists) {
            const newSearchParams = new URLSearchParams(location.search);
            newSearchParams.delete('jobId');
            newSearchParams.delete('targetId');
            history.replace({
                pathname: location.pathname,
                search: newSearchParams.toString(),
                state: location.state,
            });
            hasProcessedAutoDragRef.current = true;
            processedJobIdRef.current = jobIdFromUrl;
            return;
        }
        
        // Helper: Tìm job trong workListStore (đệ quy)
        const findJobInList = (items, jobId) => {
            for (const item of items) {
                if (item.id === Number(jobId)) {
                    return item;
                }
                if (item.children && item.children.length > 0) {
                    const found = findJobInList(item.children, jobId);
                    if (found) return found;
                }
            }
            return null;
        };
        
        // Helper: Tìm parent của job trong workListStore
        const findParentOfJob = (items, jobId, parent = null) => {
            for (const item of items) {
                if (item.id === Number(jobId)) {
                    return parent;
                }
                if (item.children && item.children.length > 0) {
                    const found = findParentOfJob(item.children, jobId, item);
                    if (found !== null) return found;
                }
            }
            return null;
        };
        
        // Tìm job trong workListStore
        const job = findJobInList(workListStore, jobIdFromUrl);
        
        // Nếu không tìm thấy job → bỏ qua và xóa URL params
        if (!job) {
            const newSearchParams = new URLSearchParams(location.search);
            newSearchParams.delete('jobId');
            newSearchParams.delete('targetId');
            history.replace({
                pathname: location.pathname,
                search: newSearchParams.toString(),
                state: location.state,
            });
            hasProcessedAutoDragRef.current = true;
            processedJobIdRef.current = jobIdFromUrl;
            return;
        }
        
        // Tìm parent của job (nếu có)
        const parentJob = findParentOfJob(workListStore, jobIdFromUrl);
        
        // Tạo payload tương tự drag-drop từ ListWork sang Mainleft
        // Đánh dấu isNewJobDrag = true vì task này được kéo từ ListWork
        const requestToAdd = { ...job, isNewJobDrag: true };
        const targetMonthId = Number(targetId);
        
        // Helper: Check xem request đã tồn tại trong mappedTreeData hoặc draftRequests
        const checkRequestExists = (requestId, monthId) => {
            // Check trong draftRequests
            const drafts = draftRequests[monthId] || [];
            const inDraft = drafts.some(r => r.id === requestId);
            
            // Check trong mappedTreeData (items từ API)
            let inMapped = false;
            if (mappedTreeData && Array.isArray(mappedTreeData)) {
                for (const category of mappedTreeData) {
                    const monthItem = category.month_items?.find(m => m.id === monthId);
                    if (monthItem) {
                        // Check trong requests (đệ quy)
                        const findInRequests = (requests) => {
                            for (const req of requests) {
                                if (req.id === requestId) return true;
                                if (req.children && findInRequests(req.children)) return true;
                            }
                            return false;
                        };
                        inMapped = findInRequests(monthItem.requests || []);
                        break;
                    }
                }
            }
            
            return inDraft || inMapped;
        };
        
        // Kiểm tra xem parent đã tồn tại trong Mainleft chưa
        const parentExists = parentJob && checkRequestExists(parentJob.id, targetMonthId);
        const currentMonthRequests = draftRequests[targetMonthId] || [];
        const parentExistsInDraft = parentJob && currentMonthRequests.some(r => r.id === parentJob.id);
        
        // Tự động thêm job vào draftRequests (logic tương tự handleDropToMonth)
        setDraftRequests((prev) => {
            const monthRequests = prev[targetMonthId] || [];

            if (parentJob) {
                // Case: Job là task con
                const existingParentIndex = monthRequests.findIndex(r => r.id === parentJob.id);

                if (existingParentIndex >= 0) {
                    // Parent đã tồn tại trong draftRequests → thêm child vào parent.children
                    const updatedParent = { ...monthRequests[existingParentIndex] };
                    if (!updatedParent.children) {
                        updatedParent.children = [];
                    }
                    // Check duplicate
                    if (!updatedParent.children.some(c => c.id === job.id)) {
                        updatedParent.children = [...updatedParent.children, requestToAdd];
                    }

                    const newRequests = [...monthRequests];
                    newRequests[existingParentIndex] = updatedParent;
                    return {
                        ...prev,
                        [targetMonthId]: newRequests,
                    };
                } else if (checkRequestExists(parentJob.id, targetMonthId)) {
                    // Parent đã tồn tại trong mappedTreeData nhưng chưa có trong draftRequests
                    // Tìm parent trong mappedTreeData
                    let existingParent = null;
                    for (const category of mappedTreeData) {
                        const monthItem = category.month_items?.find(m => m.id === targetMonthId);
                        if (monthItem) {
                            const findParent = (requests) => {
                                for (const req of requests) {
                                    if (req.id === parentJob.id) return req;
                                    if (req.children) {
                                        const found = findParent(req.children);
                                        if (found) return found;
                                    }
                                }
                                return null;
                            };
                            existingParent = findParent(monthItem.requests || []);
                            break;
                        }
                    }
                    
                    if (existingParent) {
                        const mergedChildren = [...(existingParent.children || [])];
                        if (!mergedChildren.some(c => c.id === job.id)) {
                            mergedChildren.push(requestToAdd);
                        }
                        
                        const updatedParent = {
                            ...existingParent,
                            children: mergedChildren
                        };
                        
                        return {
                            ...prev,
                            [targetMonthId]: [...monthRequests, updatedParent],
                        };
                    }
                    
                    // Fallback: tạo mới parent với child
                    const newParent = {
                        ...parentJob,
                        children: [requestToAdd],
                    };
                    return {
                        ...prev,
                        [targetMonthId]: [...monthRequests, newParent],
                    };
                } else {
                    // Parent chưa có trong Mainleft → tạo mới parent với child
                    const newParent = {
                        ...parentJob,
                        children: [requestToAdd],
                    };
                    return {
                        ...prev,
                        [targetMonthId]: [...monthRequests, newParent],
                    };
                }
            } else {
                // Case: Job không có parent (hoặc là parent)
                const existingIndexInDraft = monthRequests.findIndex((r) => r.id === job.id);
                
                if (existingIndexInDraft >= 0) {
                    // Job đã tồn tại trong draftRequests → merge children
                    const existingRequest = monthRequests[existingIndexInDraft];
                    const updatedRequest = { ...existingRequest };
                    
                    if (requestToAdd.children && requestToAdd.children.length > 0) {
                        if (!updatedRequest.children) {
                            updatedRequest.children = [];
                        }
                        requestToAdd.children.forEach(newChild => {
                            if (!updatedRequest.children.some(c => c.id === newChild.id)) {
                                updatedRequest.children.push(newChild);
                            }
                        });
                    }
                    
                    const newRequests = [...monthRequests];
                    newRequests[existingIndexInDraft] = updatedRequest;
                    return {
                        ...prev,
                        [targetMonthId]: newRequests,
                    };
                } else if (checkRequestExists(job.id, targetMonthId)) {
                    // Job đã tồn tại trong mappedTreeData
                    // Tìm job trong mappedTreeData
                    let existingJob = null;
                    for (const category of mappedTreeData) {
                        const monthItem = category.month_items?.find(m => m.id === targetMonthId);
                        if (monthItem) {
                            const findJob = (requests) => {
                                for (const req of requests) {
                                    if (req.id === job.id) return req;
                                    if (req.children) {
                                        const found = findJob(req.children);
                                        if (found) return found;
                                    }
                                }
                                return null;
                            };
                            existingJob = findJob(monthItem.requests || []);
                            break;
                        }
                    }
                    
                    if (existingJob) {
                        const mergedChildren = [...(existingJob.children || [])];
                        if (requestToAdd.children && requestToAdd.children.length > 0) {
                            requestToAdd.children.forEach(newChild => {
                                if (!mergedChildren.some(c => c.id === newChild.id)) {
                                    mergedChildren.push(newChild);
                                }
                            });
                        }
                        
                        const updatedJob = {
                            ...existingJob,
                            children: mergedChildren
                        };
                        
                        return {
                            ...prev,
                            [targetMonthId]: [...monthRequests, updatedJob],
                        };
                    }
                    
                    // Fallback: thêm mới
                    return {
                        ...prev,
                        [targetMonthId]: [...monthRequests, requestToAdd],
                    };
                } else {
                    // Job chưa tồn tại → thêm mới
                    return {
                        ...prev,
                        [targetMonthId]: [...monthRequests, requestToAdd],
                    };
                }
            }
        });

        // Đánh dấu IDs vào movedRequestIds (để ẩn khỏi ListWork)
        const getAllRequestIds = (req) => {
            const ids = [req.id];
            if (req.children && req.children.length > 0) {
                req.children.forEach(child => {
                    ids.push(...getAllRequestIds(child));
                });
            }
            return ids;
        };

        let allIds = [];
        if (parentJob) {
            // Case: Job là task con
            allIds = [job.id];
            if (!parentExistsInDraft && !parentExists) {
                allIds.push(parentJob.id);
            }
        } else {
            // Case: Job không có parent
            const requestExists = checkRequestExists(job.id, targetMonthId);
            
            if (requestExists) {
                // Job đã tồn tại → chỉ mark children mới
                const getChildrenIds = (req) => {
                    const ids = [];
                    if (req.children && req.children.length > 0) {
                        req.children.forEach(child => {
                            ids.push(...getAllRequestIds(child));
                        });
                    }
                    return ids;
                };
                
                const checkChildExists = (childId, monthId) => {
                    const drafts = draftRequests[monthId] || [];
                    const findInDrafts = (requests) => {
                        for (const req of requests) {
                            if (req.id === childId) return true;
                            if (req.children && findInDrafts(req.children)) return true;
                        }
                        return false;
                    };
                    if (findInDrafts(drafts)) return true;
                    
                    if (mappedTreeData && Array.isArray(mappedTreeData)) {
                        for (const category of mappedTreeData) {
                            const monthItem = category.month_items?.find(m => m.id === monthId);
                            if (monthItem) {
                                const findInRequests = (requests) => {
                                    for (const req of requests) {
                                        if (req.id === childId) return true;
                                        if (req.children && findInRequests(req.children)) return true;
                                    }
                                    return false;
                                };
                                if (findInRequests(monthItem.requests || [])) return true;
                            }
                        }
                    }
                    return false;
                };
                
                const childrenIds = getChildrenIds(job);
                allIds = childrenIds.filter(childId => !checkChildExists(childId, targetMonthId));
            } else {
                // Job chưa tồn tại → mark toàn bộ cây
                allIds = getAllRequestIds(job);
            }
        }

        setMovedRequestIds(prev => {
            const newSet = new Set(prev);
            allIds.forEach(id => newSet.add(id));
            return newSet;
        });
        
        // Auto select month item
        if (selectedMonthItemId !== targetMonthId) {
            setSelectedMonthItemId(targetMonthId);
        }
        
        // Xóa jobId và targetId khỏi URL
        const newSearchParams = new URLSearchParams(location.search);
        newSearchParams.delete('jobId');
        newSearchParams.delete('targetId');
        // Giữ lại monthItemId trong state nếu có
        const newState = { ...location.state };
        history.replace({
            pathname: location.pathname,
            search: newSearchParams.toString(),
            state: newState,
        });
        
        // Đánh dấu đã xử lý
        hasProcessedAutoDragRef.current = true;
        processedJobIdRef.current = jobIdFromUrl;
        
        // Đánh dấu cần auto-save sau khi draftRequests được cập nhật
        // Xử lý cả EDIT mode (có id) và CREATE mode (không có id)
        if ((componentTypeNew === COMPONENT_TYPE.EDIT && id) || 
            (componentTypeNew === COMPONENT_TYPE.CREATE && !id)) {
            // Set flag để useEffect theo dõi và gọi API khi draftRequests thay đổi
            shouldAutoSaveAfterDragRef.current = true;
        }
    }, [
        jobIdFromUrl, 
        targetIdFromUrl, 
        workListStore, 
        mappedTreeData, 
        location.state?.monthItemId, 
        location, 
        history, 
        componentTypeNew, 
        id
    ]);

    /**
     * useEffect để tự động save sau khi auto-drag xong và draftRequests đã được cập nhật
     * Chỉ chạy khi shouldAutoSaveAfterDragRef = true và draftRequests có thay đổi
     */
    useEffect(() => {
        // Chỉ xử lý khi flag được set
        if (!shouldAutoSaveAfterDragRef.current) return;
        
        // Xử lý cả EDIT mode (có id) và CREATE mode (không có id)
        const isEditMode = componentTypeNew === COMPONENT_TYPE.EDIT && id;
        const isCreateMode = componentTypeNew === COMPONENT_TYPE.CREATE && !id;
        
        if (!isEditMode && !isCreateMode) return;
        
        // Đảm bảo draftRequests đã có data (có ít nhất 1 monthItemId có requests)
        const hasDraftData = Object.keys(draftRequests).some(
            monthId => draftRequests[monthId] && draftRequests[monthId].length > 0
        );
        
        if (!hasDraftData) return; // Chưa có data, đợi thêm
        
        // Reset flag để tránh gọi lại
        shouldAutoSaveAfterDragRef.current = false;
        
        // Collect data với draftRequests mới nhất
        const planDataToSave = collectPlanData ? collectPlanData() : null;
        if (!planDataToSave) {
            return;
        }
        
        // Kiểm tra xem có items mới không
        const hasNewItems = planDataToSave.items && planDataToSave.items.length > 0;
        if (!hasNewItems) {
            return;
        }
        
        setIsLoadingSavePlan && setIsLoadingSavePlan(true);
        
        if (isEditMode) {
            // Case: EDIT mode → Gọi update_plan
            const params = {
                login: userInfo.login,
                id: Number(id),
                params: {
                    data: {
                        items: planDataToSave.items,
                        additional_objective_ids: planDataToSave.additional_objective_ids
                    }
                }
            };
            
            updatePlanApi(params)
                .then((response) => {
                    if (response?.data?.result?.RESULT === 'SUCCESS') {
                        // Sau khi save thành công, giữ nguyên ở EDIT mode
                        // Chỉ reset draft states và refresh data
                        setDraftRequests({});
                        setMovedRequestIds(new Set());
                        setRemovedFromMainleft(new Set());
                        setHasManualDragAction(false); // Clear flag sau khi save thành công
                        // Refresh data để lấy data mới từ API (bao gồm job vừa kéo)
                        dispatch(getDetailPlanAction({ 
                            login: userInfo.login, 
                            id 
                        }));
                        setIsLoadingSavePlan && setIsLoadingSavePlan(false);
                    } else {
                        // Hiển thị toast lỗi với message từ API
                        const errorMessage = response?.data?.result?.MESSAGE || 'Cập nhật kế hoạch thất bại!';
                        toastFail(errorMessage);
                        setIsLoadingSavePlan && setIsLoadingSavePlan(false);
                    }
                })
                .catch((error) => {
                    console.error('Update plan error:', error);
                    const errorMessage = error?.response?.data?.result?.MESSAGE || 'Cập nhật kế hoạch thất bại!';
                    toastFail(errorMessage);
                    setIsLoadingSavePlan && setIsLoadingSavePlan(false);
                });
        } else if (isCreateMode) {
            // Case: CREATE mode → Gọi create_plan
            const params = {
                login: userInfo.login,
                params: {
                    data: planDataToSave,
                    ...(queryParamsData.upgrade ? { upgrade: true } : {})
                }
            };
            
            const callback = (newPlanId) => {
                if (newPlanId) {
                    // Sau khi tạo thành công, reset draft states và redirect đến URL mới
                    setDraftRequests({});
                    setMovedRequestIds(new Set());
                    setRemovedFromMainleft(new Set());
                    setHasManualDragAction(false); // Clear flag sau khi save thành công
                    
                    // Redirect đến URL mới với id và giữ nguyên ở CREATE mode
                    history.push({
                        pathname: `${PATH_ROUTE.createPlanConfig}/${newPlanId}`,
                        search: '', // Xóa jobId và targetId khỏi URL
                        state: {
                            componentType: COMPONENT_TYPE.CREATE,
                            pageRoot: location.state?.pageRoot || PAGE_ROOT.PLAN,
                        }
                    });
                    
                    // Refresh data với id mới
                    dispatch(getDetailPlanAction({ 
                        login: userInfo.login, 
                        id: newPlanId 
                    }));
                    
                    setIsLoadingSavePlan && setIsLoadingSavePlan(false);
                } else {
                    setIsLoadingSavePlan && setIsLoadingSavePlan(false);
                }
            };
            
            const errorCallback = () => {
                setIsLoadingSavePlan && setIsLoadingSavePlan(false);
            };
            
            // Dispatch create_plan action
            dispatch(addPlanAction({ params, callback, errorCallback }));
        }
    }, [draftRequests, componentTypeNew, id, collectPlanData, userInfo, dispatch, history, location.state]);

    
    useEffect(() => {
        dispatch(
            settingCommonAction.setBreadcrumb([
                { label: 'EWG', path: '/home-page' },
                { label: 'Kế hoạch công việc', path: PATH_ROUTE.planConfig },
                { label: isReadOnly ? 'Xem chi tiết' : 'Khai báo' },
            ])
        );
        return () => {
            dispatch(settingCommonAction.clearBreadcrumb());
            dispatch({ type: 'RESET_PLAN' });
        };
    }, [isReadOnly]);

    const getWorkList = (keyword, page = 1, limit = WORK_LIST_PAGE_SIZE) => {
        const deptId = detailData?.department_id?.id || Number(queryParamsData.departmentId) || 2525;
        const periodId = detailData?.monthly_period_id?.id || Number(queryParamsData.monthlyPeriodId) || 41;

        const params = {
            login: userInfo.login,
            params: {
                filter_conditions: {
                    department_id: deptId,
                    monthly_period_id: periodId,
                    keyword,
                },
                page,
                limit,
            },
        };
        dispatch(getWorkListAction({ params }));
    };

    const handleGetDataTreeList = (val, overrideAdditionalObjectiveIds) => {
        const objectiveMonthMainId =
            normalizeObjectiveMonthMainId(refDetailData.current?.objective_month_main_id) ||
            normalizeObjectiveMonthMainId(detailData?.objective_month_main_id) ||
            normalizeObjectiveMonthMainId(planDataFromQuery?.objective_month_main_id);
        
        // Trong mode View/Edit (có id), luôn gọi API với id
        // Trong mode Create (không có id), cần có objectiveMonthMainId
        if (!id && !objectiveMonthMainId) {
            // Không có cả id và objectiveMonthMainId → không thể search
            return;
        }
        
        const additionalObjectiveIdsForFilter = Array.isArray(overrideAdditionalObjectiveIds)
            ? overrideAdditionalObjectiveIds
            : additionalObjectiveIdsToSend;

        // Khi gọi từ popup (có overrideAdditionalObjectiveIds), bỏ id kế hoạch
        // để backend không ưu tiên snapshot cũ mà filter theo objective_month_main_id + additional_objective_ids.
        const shouldSkipPlanId = Array.isArray(overrideAdditionalObjectiveIds);

        const params = {
            login: userInfo.login,
            ...(!shouldSkipPlanId && id ? { id: Number(id) } : {}),
            params: {
                filter_conditions: {
                    ...(objectiveMonthMainId ? { objective_month_main_id: objectiveMonthMainId } : {}),
                    ...(additionalObjectiveIdsForFilter && additionalObjectiveIdsForFilter.length > 0
                        ? { additional_objective_ids: additionalObjectiveIdsForFilter }
                        : {}),
                    keyword: val || '',
                },
            },
        };
        dispatch(treeListPlanAction({ params }));
    };

    const handleOpenSelectObjectives = () => {
        if (isReadOnly) return;
        if (!kpiObjectiveMainId) return;
        setOpenPopupSelectObjectives(true);
    };


    /**
     * Xử lý kéo items từ Mainleft (trái) về ListWork (phải)
     * Hỗ trợ cả draft items và items từ API
     * @param {Event} e - Drop event
     * @param {Function} autoExpandParent - Callback để auto expand parent ở ListWork
     */
    const handleDropToPool = (e, autoExpandParent) => {
        e.preventDefault();
        try {
            // Validation: Parse và validate drag data
            let payload;
            try {
                const data = e.dataTransfer.getData('application/json');
                if (!data) {
                    console.warn('No drag data found');
                    return;
                }
                payload = JSON.parse(data);
            } catch (parseError) {
                console.error('Failed to parse drag data:', parseError);
                return;
            }
            
            // Validation: Kiểm tra payload có đầy đủ thông tin không
            if (!payload || typeof payload !== 'object') {
                console.warn('Invalid payload format');
                return;
            }
            
            if (!payload.request || typeof payload.request !== 'object' || !payload.request.id) {
                console.warn('Invalid request data in payload');
                return;
            }
            
            if (!payload.source || (payload.source !== 'pool' && payload.source !== 'month')) {
                console.warn('Invalid source in payload:', payload.source);
                return;
            }
            
            const { source, request, monthId: sourceMonthId, isDraft, parentRequestInMonth } = payload;

            // Cho phép drop tất cả items từ month về pool (cả draft và từ API)
            if (source === 'month') {
                // Validation: Check xem request có bị disable không (đồng bộ với logic disable)
                // Chỉ cho phép kéo nếu không bị disable hoặc là draft item
                if (!isDraft && checkRequestDisabled(request)) {
                    console.warn('Cannot drag disabled request:', request.id);
                    return;
                }
                // Helper: Lấy tất cả IDs của request và children đệ quy
                const getAllRequestIds = (req) => {
                    const ids = [req.id];
                    if (req.children && req.children.length > 0) {
                        req.children.forEach(child => {
                            ids.push(...getAllRequestIds(child));
                        });
                    }
                    return ids;
                };

                // Check xem item có phải từ draftRequests không (kể cả khi là task con)
                const currentMonthRequests = draftRequests[sourceMonthId] || [];
                const existsInDraft = (requests) => {
                    if (!Array.isArray(requests)) return false;
                    return requests.some((r) => {
                        if (r.id === request.id) return true;
                        if (r.children && r.children.length > 0) {
                            return existsInDraft(r.children);
                        }
                        return false;
                    });
                };
                const isFromDraft = existsInDraft(currentMonthRequests);
                
                // Trong CREATE mode (không có id), items từ API check_create cũng coi như "draft"
                // vì chúng chưa được save, user có thể xóa bỏ tự do
                const isCreateMode = !id;
                const treatAsFromDraft = isFromDraft || isCreateMode;
                
                // Helper: Kiểm tra parent có hết children không (trong cả draftRequests và treeData)
                const checkParentHasNoChildren = (parentId, monthId, excludeChildId) => {
                    // Kiểm tra trong draftRequests
                    const monthRequests = draftRequests[monthId] || [];
                    const parentInDraft = monthRequests.find(r => r.id === parentId);
                    if (parentInDraft && parentInDraft.children) {
                        const remainingInDraft = parentInDraft.children.filter(
                            c => c.id !== excludeChildId
                        );
                        if (remainingInDraft.length > 0) {
                            return false; // Còn children trong draft
                        }
                    }
                    
                    // Kiểm tra trong treeData (mappedTreeData)
                    if (mappedTreeData && Array.isArray(mappedTreeData)) {
                        for (const category of mappedTreeData) {
                            const monthItem = category.month_items?.find(m => m.id === monthId);
                            if (monthItem) {
                                const findParent = (requests) => {
                                    for (const req of requests) {
                                        if (req.id === parentId) return req;
                                        if (req.children) {
                                            const found = findParent(req.children);
                                            if (found) return found;
                                        }
                                    }
                                    return null;
                                };
                                const parent = findParent(monthItem.requests || []);
                                if (parent && parent.children) {
                                    // Kiểm tra số children còn lại sau khi xóa child này
                                    const remainingChildren = parent.children.filter(
                                        c => c.id !== excludeChildId && !removedFromMainleft.has(`${monthId}:${c.id}`)
                                    );
                                    if (remainingChildren.length > 0) {
                                        return false; // Còn children trong treeData
                                    }
                                }
                                break;
                            }
                        }
                    }
                    
                    return true; // Không còn children
                };

                // Bước 1: Xử lý theo loại item
                if (isFromDraft) {
                    // Case A: Items trong draftRequests → xóa khỏi draftRequests
                    setDraftRequests((prev) => {
                    const monthRequests = prev[sourceMonthId] || [];

                    if (parentRequestInMonth) {
                        // Case: Kéo task con về ListWork
                        // → Xóa child khỏi parent.children trong draftRequests
                        const updatedRequests = monthRequests.map(r => {
                            if (r.id === parentRequestInMonth.id) {
                                const updatedParent = { ...r };
                                if (updatedParent.children) {
                                    updatedParent.children = updatedParent.children.filter(
                                        c => c.id !== request.id
                                    );
                                }
                                return updatedParent;
                            }
                            return r;
                        }).filter(r => {
                            // Chỉ xóa parent khỏi draftRequests nếu parent không còn children
                            // ở CẢ draftRequests VÀ treeData
                            if (r.id === parentRequestInMonth.id) {
                                const hasNoChildren = checkParentHasNoChildren(
                                    parentRequestInMonth.id, 
                                    sourceMonthId, 
                                    request.id
                                );
                                // Giữ parent nếu còn children, xóa nếu hết children
                                return !hasNoChildren;
                            }
                            return true;
                        });

                        return {
                            ...prev,
                            [sourceMonthId]: updatedRequests,
                        };
                    } else {
                        // Case: Kéo parent hoặc task độc lập về ListWork
                        // → Xóa trực tiếp khỏi draftRequests
                        const filteredRequests = monthRequests.filter((r) => r.id !== request.id);
                        return {
                            ...prev,
                            [sourceMonthId]: filteredRequests,
                        };
                    }
                    });
                    
                    // Thêm vào removedFromMainleft để ẩn khỏi treeData gốc (nếu task con đó cũng có trong treeData)
                    setRemovedFromMainleft(prev => {
                        const newSet = new Set(prev);
                        if (parentRequestInMonth) {
                            // Kéo child: chỉ thêm child ID với format "sourceMonthId:requestId"
                            newSet.add(`${sourceMonthId}:${request.id}`);
                            
                            // Kiểm tra xem parent có hết children không
                            const parentHasNoChildren = checkParentHasNoChildren(
                                parentRequestInMonth.id, 
                                sourceMonthId, 
                                request.id
                            );
                            
                            // Nếu parent hết children ở cả 2 nơi → thêm parent ID để ẩn parent
                            if (parentHasNoChildren) {
                                newSet.add(`${sourceMonthId}:${parentRequestInMonth.id}`);
                            }
                        } else {
                            // Kéo parent: thêm parent + tất cả children IDs
                            // với format "sourceMonthId:requestId"
                            // Cần lấy đầy đủ children từ cả draftRequests và mappedTreeData
                            
                            // Helper: Tìm parent trong mappedTreeData để lấy đầy đủ children
                            let fullParent = null;
                            if (mappedTreeData && Array.isArray(mappedTreeData)) {
                                for (const category of mappedTreeData) {
                                    const monthItem = category.month_items?.find(m => m.id === sourceMonthId);
                                    if (monthItem) {
                                        const findParent = (requests) => {
                                            for (const req of requests) {
                                                if (req.id === request.id) return req;
                                                if (req.children) {
                                                    const found = findParent(req.children);
                                                    if (found) return found;
                                                }
                                            }
                                            return null;
                                        };
                                        fullParent = findParent(monthItem.requests || []);
                                        if (fullParent) break;
                                    }
                                }
                            }
                            
                            // Lấy tất cả IDs từ fullParent (nếu có) hoặc từ request
                            const parentToUse = fullParent || request;
                            const allIds = getAllRequestIds(parentToUse);
                            
                            // Cũng cần lấy children từ draftRequests nếu có
                            const monthRequests = draftRequests[sourceMonthId] || [];
                            const parentInDraft = monthRequests.find(r => r.id === request.id);
                            if (parentInDraft && parentInDraft.children) {
                                parentInDraft.children.forEach(child => {
                                    const childIds = getAllRequestIds(child);
                                    childIds.forEach(id => {
                                        if (!allIds.includes(id)) {
                                            allIds.push(id);
                                        }
                                    });
                                });
                            }
                            
                            // QUAN TRỌNG: Tìm tất cả requests trong cùng monthItem có quan hệ với parent
                            // (có thể là children hoặc có cùng name_request)
                            // để đảm bảo ẩn hết tất cả requests liên quan
                            // Tìm trong detailData.items (dữ liệu gốc, chưa bị filter) thay vì mappedTreeData
                            
                            const parentName = request.name || (fullParent && fullParent.name);
                            const parentNameRequest = request.name_request || (fullParent && fullParent.name_request);
                            
                            // Tìm trong detailData.items (dữ liệu gốc, chưa bị filter)
                            if (id && detailData?.items) {
                                for (const yearItem of detailData.items) {
                                    for (const monthItem of yearItem.obj_month_items || []) {
                                        if (monthItem.id === sourceMonthId) {
                                            const allRequests = monthItem.requests || [];
                                            
                                            // Tìm tất cả requests có quan hệ với parent
                                            allRequests.forEach(req => {
                                                if (req.id === request.id) return; // Bỏ qua parent
                                                
                                                // Check xem có phải là child của parent không
                                                // 1. Check parent.id explicit
                                                // 2. Check pattern name: "HS.25.023125.02" startsWith "HS.25.023125."
                                                // 3. Check pattern name_request: "TT_2025_P872_01 [sub-task] ..." startsWith "TT_2025_P872_01 [sub-task]"
                                                const isChildByParentId = req.parent && req.parent.id === request.id;
                                                const isChildByName = req.name && parentName && String(req.name).startsWith(`${parentName}.`);
                                                const isChildByNameRequest = req.name_request && parentNameRequest && 
                                                    String(req.name_request).startsWith(`${parentNameRequest} [sub-task]`);
                                                
                                                const isChild = isChildByParentId || isChildByName || isChildByNameRequest;
                                                
                                                if (isChild && !allIds.includes(req.id)) {
                                                    allIds.push(req.id);
                                                }
                                            });
                                            break;
                                        }
                                    }
                                }
                            } else if (mappedTreeData && Array.isArray(mappedTreeData)) {
                                // Fallback: Tìm trong mappedTreeData nếu không có detailData.items
                                for (const category of mappedTreeData) {
                                    const monthItem = category.month_items?.find(m => m.id === sourceMonthId);
                                    if (monthItem) {
                                        // Helper: Tìm tất cả requests có quan hệ với parent
                                        const findRelatedRequests = (requests, parentId, parentName, parentNameRequest) => {
                                            const relatedIds = [];
                                            requests.forEach(req => {
                                                // Check xem có phải là child của parent không
                                                const isChild = (req.parent && req.parent.id === parentId) ||
                                                    (req.name && parentName && String(req.name).startsWith(`${parentName}.`)) ||
                                                    (req._parentId === parentId) ||
                                                    // Trường hợp đặc biệt: có cùng name_request với parent VÀ name bắt đầu bằng parentName + '.'
                                                    // (như trong API get_detail: cả parent và child đều có name_request = "TT_2025_P872_01")
                                                    (req.name_request && parentNameRequest && 
                                                     req.name_request === parentNameRequest && 
                                                     req.name && parentName && 
                                                     String(req.name).startsWith(`${parentName}.`) &&
                                                     req.id !== parentId);
                                                
                                                if (isChild && !allIds.includes(req.id)) {
                                                    relatedIds.push(req.id);
                                                    // Đệ quy tìm children của child này
                                                    if (req.children) {
                                                        const childIds = findRelatedRequests(req.children, parentId, parentName, parentNameRequest);
                                                        relatedIds.push(...childIds);
                                                    }
                                                }
                                            });
                                            return relatedIds;
                                        };
                                        
                                        const relatedIds = findRelatedRequests(monthItem.requests || [], request.id, parentName, parentNameRequest);
                                        
                                        relatedIds.forEach(id => {
                                            if (!allIds.includes(id)) {
                                                allIds.push(id);
                                            }
                                        });
                                        break;
                                    }
                                }
                            }
                            
                            const keysToAdd = allIds.map(id => `${sourceMonthId}:${id}`);
                            
                            allIds.forEach(id => {
                                const key = `${sourceMonthId}:${id}`;
                                newSet.add(key);
                            });

                            // SAFETY: Đảm bảo luôn ẩn parent ở Mainleft khi user kéo parent về ListWork.
                            // Thực tế có case allIds có thể thiếu parentId (do nguồn dữ liệu/merge),
                            // dẫn đến Mainleft còn lại "parent trơ" không có children.
                            newSet.add(`${sourceMonthId}:${request.id}`);
                        }
                        
                        return newSet;
                    });
                    
                    // Log để kiểm tra removedFromMainleft ngay sau khi setRemovedFromMainleft được gọi
                } else if (isCreateMode) {
                    // Case B: CREATE mode - Items từ API check_create
                    // → add vào removedFromMainleft
                    // Cần lấy đầy đủ children từ cả mappedTreeData và draftRequests
                    setRemovedFromMainleft(prev => {
                        const newSet = new Set(prev);
                        
                        if (!parentRequestInMonth) {
                            // Kéo parent → lấy đầy đủ children
                            // Helper: Tìm parent trong mappedTreeData để lấy đầy đủ children
                            let fullParent = null;
                            if (mappedTreeData && Array.isArray(mappedTreeData)) {
                                for (const category of mappedTreeData) {
                                    const monthItem = category.month_items?.find(m => m.id === sourceMonthId);
                                    if (monthItem) {
                                        const findParent = (requests) => {
                                            for (const req of requests) {
                                                if (req.id === request.id) return req;
                                                if (req.children) {
                                                    const found = findParent(req.children);
                                                    if (found) return found;
                                                }
                                            }
                                            return null;
                                        };
                                        fullParent = findParent(monthItem.requests || []);
                                        if (fullParent) break;
                                    }
                                }
                            }
                            
                            // Lấy tất cả IDs từ fullParent (nếu có) hoặc từ request
                            const parentToUse = fullParent || request;
                            const allIds = getAllRequestIds(parentToUse);
                            
                            // Cũng cần lấy children từ draftRequests nếu có
                            const monthRequests = draftRequests[sourceMonthId] || [];
                            const parentInDraft = monthRequests.find(r => r.id === request.id);
                            if (parentInDraft && parentInDraft.children) {
                                parentInDraft.children.forEach(child => {
                                    const childIds = getAllRequestIds(child);
                                    childIds.forEach(id => {
                                        if (!allIds.includes(id)) {
                                            allIds.push(id);
                                        }
                                    });
                                });
                            }
                            
                            // QUAN TRỌNG: Tìm tất cả requests trong cùng monthItem có quan hệ với parent
                            // (có thể là children hoặc có cùng name_request)
                            // để đảm bảo ẩn hết tất cả requests liên quan
                            // Tìm trong detailData.items (dữ liệu gốc, chưa bị filter) thay vì mappedTreeData
                            
                            const parentName = request.name || (fullParent && fullParent.name);
                            const parentNameRequest = request.name_request || (fullParent && fullParent.name_request);
                            
                            // Tìm trong detailData.items (dữ liệu gốc, chưa bị filter)
                            if (id && detailData?.items) {
                                for (const yearItem of detailData.items) {
                                    for (const monthItem of yearItem.obj_month_items || []) {
                                        if (monthItem.id === sourceMonthId) {
                                            const allRequests = monthItem.requests || [];
                                            
                                            // Tìm tất cả requests có quan hệ với parent
                                            allRequests.forEach(req => {
                                                if (req.id === request.id) return; // Bỏ qua parent
                                                
                                                // Check xem có phải là child của parent không
                                                // 1. Check parent.id explicit
                                                // 2. Check pattern name: "HS.25.023125.02" startsWith "HS.25.023125."
                                                // 3. Check pattern name_request: "TT_2025_P872_01 [sub-task] ..." startsWith "TT_2025_P872_01 [sub-task]"
                                                const isChildByParentId = req.parent && req.parent.id === request.id;
                                                const isChildByName = req.name && parentName && String(req.name).startsWith(`${parentName}.`);
                                                const isChildByNameRequest = req.name_request && parentNameRequest && 
                                                    String(req.name_request).startsWith(`${parentNameRequest} [sub-task]`);
                                                
                                                const isChild = isChildByParentId || isChildByName || isChildByNameRequest;
                                                
                                                if (isChild && !allIds.includes(req.id)) {
                                                    allIds.push(req.id);
                                                }
                                            });
                                            break;
                                        }
                                    }
                                }
                            } else if (mappedTreeData && Array.isArray(mappedTreeData)) {
                                // Fallback: Tìm trong mappedTreeData nếu không có detailData.items
                                for (const category of mappedTreeData) {
                                    const monthItem = category.month_items?.find(m => m.id === sourceMonthId);
                                    if (monthItem) {
                                        // Helper: Tìm tất cả requests có quan hệ với parent
                                        const findRelatedRequests = (requests, parentId, parentName, parentNameRequest) => {
                                            const relatedIds = [];
                                            requests.forEach(req => {
                                                // Check xem có phải là child của parent không
                                                const isChild = (req.parent && req.parent.id === parentId) ||
                                                    (req.name && parentName && String(req.name).startsWith(`${parentName}.`)) ||
                                                    (req._parentId === parentId) ||
                                                    // Trường hợp đặc biệt: có cùng name_request với parent VÀ name bắt đầu bằng parentName + '.'
                                                    // (như trong API get_detail: cả parent và child đều có name_request = "TT_2025_P872_01")
                                                    (req.name_request && parentNameRequest && 
                                                     req.name_request === parentNameRequest && 
                                                     req.name && parentName && 
                                                     String(req.name).startsWith(`${parentName}.`) &&
                                                     req.id !== parentId);
                                                
                                                if (isChild && !allIds.includes(req.id)) {
                                                    relatedIds.push(req.id);
                                                    // Đệ quy tìm children của child này
                                                    if (req.children) {
                                                        const childIds = findRelatedRequests(req.children, parentId, parentName, parentNameRequest);
                                                        relatedIds.push(...childIds);
                                                    }
                                                }
                                            });
                                            return relatedIds;
                                        };
                                        
                                        const relatedIds = findRelatedRequests(monthItem.requests || [], request.id, parentName, parentNameRequest);
                                        
                                        
                                        relatedIds.forEach(id => {
                                            if (!allIds.includes(id)) {
                                                allIds.push(id);
                                            }
                                        });
                                        break;
                                    }
                                }
                            }
                            
                            allIds.forEach(id => newSet.add(`${sourceMonthId}:${id}`));
                        } else {
                            // Kéo child → chỉ thêm child ID
                            const allIds = getAllRequestIds(request);
                            allIds.forEach(id => newSet.add(`${sourceMonthId}:${id}`));
                        }
                        
                        return newSet;
                    });
                } else {
                    // Case C: EDIT/VIEW mode - Item từ API
                    // → add vào removedFromMainleft để ẩn khỏi Mainleft
                    // VÀ xóa khỏi draftRequests nếu parent đã có trong draftRequests
                    // (có thể đã được thêm vào khi merge với children từ API)
                    
                    // Kiểm tra xem parent có trong draftRequests không
                    // (có thể đã được thêm vào khi merge với children từ API)
                    if (!parentRequestInMonth) {
                        // Kéo parent → cần xóa parent và tất cả children khỏi draftRequests
                        setDraftRequests((prev) => {
                            const monthRequests = prev[sourceMonthId] || [];
                            
                            // Helper: Lấy tất cả IDs của parent và children
                            const allIds = getAllRequestIds(request);
                            const idsSet = new Set(allIds);
                            
                            // Filter: Xóa parent và tất cả children khỏi draftRequests
                            const filteredRequests = monthRequests
                                .filter((r) => !idsSet.has(r.id))
                                .map((r) => {
                                    // Nếu request có children, filter children đã bị xóa
                                    if (r.children && r.children.length > 0) {
                                        const filteredChildren = r.children.filter(
                                            (c) => !idsSet.has(c.id)
                                        );
                                        return {
                                            ...r,
                                            children: filteredChildren,
                                        };
                                    }
                                    return r;
                                })
                                .filter((r) => {
                                    // Xóa parent nếu không còn children
                                    if (r.children && r.children.length === 0) {
                                        return false;
                                    }
                                    return true;
                                });
                            
                            return {
                                ...prev,
                                [sourceMonthId]: filteredRequests,
                            };
                        });
                    }
                    
                    setRemovedFromMainleft(prev => {
                        const newSet = new Set(prev);
                        
                        if (parentRequestInMonth) {
                            // Kéo child từ API → chỉ thêm child ID
                            newSet.add(`${sourceMonthId}:${request.id}`);
                            
                            // Kiểm tra xem parent có hết children không
                            const parentHasNoChildren = checkParentHasNoChildren(
                                parentRequestInMonth.id, 
                                sourceMonthId, 
                                request.id
                            );
                            
                            // Nếu parent hết children ở cả 2 nơi → thêm parent ID để ẩn parent
                            if (parentHasNoChildren) {
                                newSet.add(`${sourceMonthId}:${parentRequestInMonth.id}`);
                            }
                        } else {
                            // Kéo parent từ API → thêm parent + tất cả children IDs
                            // Cần lấy đầy đủ children từ cả mappedTreeData và draftRequests
                            // để đảm bảo ẩn hết tất cả children
                            
                            // Helper: Tìm parent trong mappedTreeData để lấy đầy đủ children
                            let fullParent = null;
                            if (mappedTreeData && Array.isArray(mappedTreeData)) {
                                for (const category of mappedTreeData) {
                                    const monthItem = category.month_items?.find(m => m.id === sourceMonthId);
                                    if (monthItem) {
                                        const findParent = (requests) => {
                                            for (const req of requests) {
                                                if (req.id === request.id) return req;
                                                if (req.children) {
                                                    const found = findParent(req.children);
                                                    if (found) return found;
                                                }
                                            }
                                            return null;
                                        };
                                        fullParent = findParent(monthItem.requests || []);
                                        if (fullParent) break;
                                    }
                                }
                            }
                            
                            // Lấy tất cả IDs từ fullParent (nếu có) hoặc từ request
                            const parentToUse = fullParent || request;
                            const allIds = getAllRequestIds(parentToUse);
                            
                            // Cũng cần lấy children từ draftRequests nếu có
                            const monthRequests = draftRequests[sourceMonthId] || [];
                            const parentInDraft = monthRequests.find(r => r.id === request.id);
                            if (parentInDraft && parentInDraft.children) {
                                parentInDraft.children.forEach(child => {
                                    const childIds = getAllRequestIds(child);
                                    childIds.forEach(id => {
                                        if (!allIds.includes(id)) {
                                            allIds.push(id);
                                        }
                                    });
                                });
                            }
                            
                            // QUAN TRỌNG: Tìm tất cả requests trong cùng monthItem có quan hệ với parent
                            // (có thể là children hoặc có cùng name_request)
                            // để đảm bảo ẩn hết tất cả requests liên quan
                            // Tìm trong detailData.items (dữ liệu gốc, chưa bị filter) thay vì mappedTreeData
                            
                            const parentName = request.name || (fullParent && fullParent.name);
                            const parentNameRequest = request.name_request || (fullParent && fullParent.name_request);
                            
                            // Tìm trong detailData.items (dữ liệu gốc, chưa bị filter)
                            if (id && detailData?.items) {
                                for (const yearItem of detailData.items) {
                                    for (const monthItem of yearItem.obj_month_items || []) {
                                        if (monthItem.id === sourceMonthId) {
                                            const allRequests = monthItem.requests || [];
                                            
                                            // Tìm tất cả requests có quan hệ với parent
                                            allRequests.forEach(req => {
                                                if (req.id === request.id) return; // Bỏ qua parent
                                                
                                                // Check xem có phải là child của parent không
                                                // 1. Check parent.id explicit
                                                // 2. Check pattern name: "HS.25.023125.02" startsWith "HS.25.023125."
                                                // 3. Check pattern name_request: "TT_2025_P872_01 [sub-task] ..." startsWith "TT_2025_P872_01 [sub-task]"
                                                const isChildByParentId = req.parent && req.parent.id === request.id;
                                                const isChildByName = req.name && parentName && String(req.name).startsWith(`${parentName}.`);
                                                const isChildByNameRequest = req.name_request && parentNameRequest && 
                                                    String(req.name_request).startsWith(`${parentNameRequest} [sub-task]`);
                                                
                                                const isChild = isChildByParentId || isChildByName || isChildByNameRequest;
                                                
                                                if (isChild && !allIds.includes(req.id)) {
                                                    allIds.push(req.id);
                                                }
                                            });
                                            
                                            break;
                                        }
                                    }
                                }
                            } else if (mappedTreeData && Array.isArray(mappedTreeData)) {
                                // Fallback: Tìm trong mappedTreeData nếu không có detailData.items
                                for (const category of mappedTreeData) {
                                    const monthItem = category.month_items?.find(m => m.id === sourceMonthId);
                                    if (monthItem) {
                                        // Helper: Tìm tất cả requests có quan hệ với parent
                                        const findRelatedRequests = (requests, parentId, parentName, parentNameRequest) => {
                                            const relatedIds = [];
                                            requests.forEach(req => {
                                                // Check xem có phải là child của parent không
                                                const isChild = (req.parent && req.parent.id === parentId) ||
                                                    (req.name && parentName && String(req.name).startsWith(`${parentName}.`)) ||
                                                    (req._parentId === parentId) ||
                                                    // Trường hợp đặc biệt: có cùng name_request với parent VÀ name bắt đầu bằng parentName + '.'
                                                    // (như trong API get_detail: cả parent và child đều có name_request = "TT_2025_P872_01")
                                                    (req.name_request && parentNameRequest && 
                                                     req.name_request === parentNameRequest && 
                                                     req.name && parentName && 
                                                     String(req.name).startsWith(`${parentName}.`) &&
                                                     req.id !== parentId);
                                                
                                                if (isChild && !allIds.includes(req.id)) {
                                                    relatedIds.push(req.id);
                                                    // Đệ quy tìm children của child này
                                                    if (req.children) {
                                                        const childIds = findRelatedRequests(req.children, parentId, parentName, parentNameRequest);
                                                        relatedIds.push(...childIds);
                                                    }
                                                }
                                            });
                                            return relatedIds;
                                        };
                                        
                                        const relatedIds = findRelatedRequests(monthItem.requests || [], request.id, parentName, parentNameRequest);
                                        
                                        relatedIds.forEach(id => {
                                            if (!allIds.includes(id)) {
                                                allIds.push(id);
                                            }
                                        });
                                        break;
                                    }
                                }
                            }
                            
                            allIds.forEach(id => newSet.add(`${sourceMonthId}:${id}`));
                        }
                        
                        return newSet;
                    });
                }

                // Bước 2: Xóa khỏi movedRequestIds (để item xuất hiện lại ở ListWork)
                // - Nếu kéo parent: xóa parent + tất cả children IDs
                //   (từ cả draftRequests và treeData)
                // - Nếu kéo child: chỉ xóa child ID
                //   (và parent ID nếu parent hết children)
                let allIds = [];
                
                if (parentRequestInMonth) {
                    // Kéo child: chỉ xóa child ID
                    allIds = [request.id];
                    // Kiểm tra xem parent có hết children không
                    const shouldDeleteParent = checkParentHasNoChildren(
                        parentRequestInMonth.id, 
                        sourceMonthId, 
                        request.id
                    );
                    if (shouldDeleteParent) {
                        allIds.push(parentRequestInMonth.id);
                    }
                } else {
                    // Kéo parent: cần lấy tất cả children từ cả draftRequests và treeData
                    const monthRequests = draftRequests[sourceMonthId] || [];
                    const parentInDraft = monthRequests.find(r => r.id === request.id);
                    
                    // Tìm parent trong treeData gốc
                    let parentInMapped = null;
                    if (treeData && Array.isArray(treeData)) {
                        for (const category of treeData) {
                            const monthItem = category.month_items?.find(m => m.id === sourceMonthId);
                            if (monthItem) {
                                const findParent = (requests) => {
                                    for (const req of requests) {
                                        if (req.id === request.id) return req;
                                        if (req.children) {
                                            const found = findParent(req.children);
                                            if (found) return found;
                                        }
                                    }
                                    return null;
                                };
                                parentInMapped = findParent(monthItem.requests || []);
                                break;
                            }
                        }
                    }
                    
                    // Lấy tất cả children IDs từ cả ba nguồn
                    const allChildrenIds = new Set();
                    
                    // Từ request (drag data)
                    if (request.children) {
                        request.children.forEach(child => {
                            getAllRequestIds(child).forEach(id => allChildrenIds.add(id));
                        });
                    }
                    
                    // Từ parentInDraft
                    if (parentInDraft && parentInDraft.children) {
                        parentInDraft.children.forEach(child => {
                            getAllRequestIds(child).forEach(id => allChildrenIds.add(id));
                        });
                    }
                    
                    // Từ parentInMapped
                    if (parentInMapped && parentInMapped.children) {
                        parentInMapped.children.forEach(child => {
                            getAllRequestIds(child).forEach(id => allChildrenIds.add(id));
                        });
                    }
                    
                    // Xóa parent ID + tất cả children IDs
                    allIds = [request.id, ...Array.from(allChildrenIds)];
                }
                
                setMovedRequestIds(prev => {
                    const newSet = new Set(prev);
                    allIds.forEach(id => newSet.delete(id));
                    return newSet;
                });
                
                // Bước 2.5: Xóa khỏi removedFromMainleft (chỉ khi item là draft, không phải từ API)
                // - Nếu item từ draftRequests: Không cần thêm vào removedFromMainleft (vì không có trong treeData gốc)
                //   → Có thể xóa nếu đã có (nhưng thường không có)
                // - Nếu item từ API (treeData): Đã thêm vào removedFromMainleft ở bước 1 để ẩn khỏi Mainleft
                //   → KHÔNG xóa, giữ nguyên để ẩn khỏi Mainleft
                // Sử dụng format "monthItemId:requestId" để khớp với logic trong mappedTreeData
                if (isFromDraft) {
                    // Kéo PARENT từ Mainleft về ListWork:
                    // Không thực hiện cleanup removedFromMainleft ở bước 2.5.
                    // Lý do: có trường hợp parent là "foreign parent" được inject vào UI (do logic map/merge),
                    // `isInTreeData` theo monthItem có thể trả false, và cleanup sẽ xóa nhầm key hide của parent,
                    // gây ra bug: bên trái còn lại parent trơ (không children) thay vì biến mất.
                    if (!parentRequestInMonth) {
                        // Skip cleanup cho parent-drag
                    } else
                    // Chỉ xóa khi item là draft (từ draftRequests)
                    // QUAN TRỌNG: Chỉ xóa các IDs thực sự có trong draftRequests VÀ không có trong treeData (từ API)
                    setRemovedFromMainleft(prev => {
                        const newSet = new Set(prev);
                        const monthRequests = draftRequests[sourceMonthId] || [];
                        
                        // Helper: Check xem một ID có trong draftRequests không
                        const isInDraftRequests = (requestId) => {
                            const existsInDraft = (requests) => {
                                if (!Array.isArray(requests)) return false;
                                return requests.some((r) => {
                                    if (r.id === requestId) return true;
                                    if (r.children && r.children.length > 0) {
                                        return existsInDraft(r.children);
                                    }
                                    return false;
                                });
                            };
                            return existsInDraft(monthRequests);
                        };
                        
                        // Helper: Check xem một ID có trong treeData (từ API) không
                        const isInTreeData = (requestId) => {
                            if (!id || !detailData?.items) return false;
                            for (const yearItem of detailData.items) {
                                for (const monthItem of yearItem.obj_month_items || []) {
                                    if (monthItem.id === sourceMonthId) {
                                        const allRequests = monthItem.requests || [];
                                        return allRequests.some(r => r.id === requestId);
                                    }
                                }
                            }
                            return false;
                        };
                        
                        // Chỉ xóa các IDs thực sự có trong draftRequests VÀ không có trong treeData
                        allIds.forEach(id => {
                            const inDraft = isInDraftRequests(id);
                            const inTreeData = isInTreeData(id);
                            
                            if (inDraft && !inTreeData) {
                                // Xóa nếu chỉ có trong draftRequests, không có trong treeData
                                newSet.delete(`${sourceMonthId}:${id}`);
                            }
                        });
                        
                        return newSet;
                    });
                }
                // Nếu item từ API (isFromDraft = false), không xóa khỏi removedFromMainleft
                // để giữ nguyên việc ẩn item khỏi Mainleft

                // Bước 3: Thêm item vào returnedToPool để hiển thị ở ListWork
                // Cần merge children từ cả draftRequests và mappedTreeData
                // Preserve _originalPage từ request nếu có (để tự động chuyển về đúng page)
                setReturnedToPool(prev => {
                    // Check duplicate
                    const exists = prev.some(r => r.id === request.id);
                    if (exists) return prev;
                    
                    // Preserve _originalPage từ request nếu có
                    const requestWithOriginalPage = request._originalPage 
                        ? { ...request, _originalPage: request._originalPage }
                        : request;
                    
                    // Nếu kéo child, cần merge child vào parent ở ListWork
                    if (parentRequestInMonth) {
                        // Tìm parent trong returnedToPool trước
                        let parentInReturned = prev.find(r => r.id === parentRequestInMonth.id);
                        
                        // Nếu không tìm thấy, tìm trong workListStore
                        let parentInWorkList = null;
                        if (!parentInReturned && workListStore && Array.isArray(workListStore)) {
                            const findParent = (requests) => {
                                for (const req of requests) {
                                    if (req.id === parentRequestInMonth.id) return req;
                                    if (req.children) {
                                        const found = findParent(req.children);
                                        if (found) return found;
                                    }
                                }
                                return null;
                            };
                            parentInWorkList = findParent(workListStore);
                        }
                        
                        // Merge child vào parent
                        if (parentInReturned) {
                            // Parent đã có trong returnedToPool → merge child vào
                            const updatedParent = { ...parentInReturned };
                            if (!updatedParent.children) {
                                updatedParent.children = [];
                            }
                            // Check duplicate
                            if (!updatedParent.children.some(c => c.id === request.id)) {
                                updatedParent.children = [...updatedParent.children, requestWithOriginalPage];
                            }
                            
                            // Thay thế parent cũ bằng parent mới
                            return prev.map(r => r.id === parentRequestInMonth.id ? updatedParent : r);
                        } else if (parentInWorkList) {
                            // Parent có trong workListStore nhưng chưa có trong returnedToPool
                            // → Thêm parent vào returnedToPool với child mới
                            const updatedParent = {
                                ...parentInWorkList,
                                children: [
                                    ...(parentInWorkList.children || []).filter(c => c.id !== request.id),
                                    requestWithOriginalPage
                                ]
                            };
                            return [...prev, updatedParent];
                        } else {
                            // Parent chưa có trong cả returnedToPool và workListStore
                            // → Tạo parent mới với child
                            const newParent = {
                                ...parentRequestInMonth,
                                children: [requestWithOriginalPage]
                            };
                            return [...prev, newParent];
                        }
                    }
                    
                    // Nếu kéo parent, cần merge children từ cả draftRequests, mappedTreeData và returnedToPool
                    if (!parentRequestInMonth) {
                        // Tìm parent trong draftRequests
                        const monthRequests = draftRequests[sourceMonthId] || [];
                        const parentInDraft = monthRequests.find(r => r.id === request.id);
                        
                        // Tìm parent trong mappedTreeData (đã merge với draftRequests)
                        let parentInMapped = null;
                        if (mappedTreeData && Array.isArray(mappedTreeData)) {
                            for (const category of mappedTreeData) {
                                const monthItem = category.month_items?.find(m => m.id === sourceMonthId);
                                if (monthItem) {
                                    const findParent = (requests) => {
                                        for (const req of requests) {
                                            if (req.id === request.id) return req;
                                            if (req.children) {
                                                const found = findParent(req.children);
                                                if (found) return found;
                                            }
                                        }
                                        return null;
                                    };
                                    parentInMapped = findParent(monthItem.requests || []);
                                    break;
                                }
                            }
                        }
                        
                        // Tìm parent trong returnedToPool (nếu đã kéo children trước đó)
                        const parentInReturned = prev.find(r => r.id === request.id);
                        
                        // Nếu có children, merge từ tất cả nguồn
                        const hasChildren = request.children || 
                            (parentInDraft && parentInDraft.children) || 
                            (parentInMapped && parentInMapped.children) ||
                            (parentInReturned && parentInReturned.children);
                        if (hasChildren) {
                            const mergedChildren = [];
                            const childIds = new Set();
                            
                            // Thêm children từ request (từ drag data - có thể từ draftRequests hoặc mergedTreeData)
                            if (request.children) {
                                request.children.forEach(child => {
                                    if (!childIds.has(child.id)) {
                                        mergedChildren.push(child);
                                        childIds.add(child.id);
                                    }
                                });
                            }
                            
                            // Thêm children từ parentInDraft (nếu có và khác với request)
                            if (parentInDraft && parentInDraft.children) {
                                parentInDraft.children.forEach(child => {
                                    if (!childIds.has(child.id)) {
                                        mergedChildren.push(child);
                                        childIds.add(child.id);
                                    }
                                });
                            }
                            
                            // Thêm children từ parentInMapped (nếu có và khác với request và parentInDraft)
                            if (parentInMapped && parentInMapped.children) {
                                parentInMapped.children.forEach(child => {
                                    if (!childIds.has(child.id)) {
                                        mergedChildren.push(child);
                                        childIds.add(child.id);
                                    }
                                });
                            }
                            
                            // Thêm children từ parentInReturned (nếu đã kéo children trước đó)
                            if (parentInReturned && parentInReturned.children) {
                                parentInReturned.children.forEach(child => {
                                    if (!childIds.has(child.id)) {
                                        mergedChildren.push(child);
                                        childIds.add(child.id);
                                    }
                                });
                            }
                            
                            // Tạo parent với tất cả children đã merge
                            // Preserve _originalPage từ request nếu có
                            const mergedParent = {
                                ...requestWithOriginalPage,
                                children: mergedChildren.map(child => {
                                    // Preserve _originalPage từ child nếu có
                                    return child._originalPage 
                                        ? { ...child, _originalPage: child._originalPage }
                                        : child;
                                })
                            };
                            
                            // Nếu parent đã có trong returnedToPool, thay thế nó
                            if (parentInReturned) {
                                return prev.map(r => r.id === request.id ? mergedParent : r);
                            }
                            
                            return [...prev, mergedParent];
                        }
                    }
                    
                    // Nếu không phải parent hoặc không có children, thêm request như cũ
                    return [...prev, requestWithOriginalPage];
                });

                // Bước 4: Giữ nguyên trạng thái dropdown (không auto expand)
            }
        } catch (err) {
            // Error handling
        }
    };

    /**
     * Xử lý kéo từ ListWork (phải) sang Mainleft (trái)
     * @param {Event} e - Drop event
     * @param {number} targetMonthId - ID của month_item đích
     * @param {Function} autoExpandRequestIds - Callback để auto expand request có children
     * @param {Function} keepMonthItemOpen - Callback để giữ month_item mở
     */
    const handleDropToMonth = (e, targetMonthId, autoExpandRequestIds, keepMonthItemOpen) => {
        e.preventDefault();
        try {
            // Validation: Parse và validate drag data
            let payload;
            try {
                const data = e.dataTransfer.getData('application/json');
                if (!data) {
                    console.warn('No drag data found');
                    return;
                }
                payload = JSON.parse(data);
            } catch (parseError) {
                console.error('Failed to parse drag data:', parseError);
                return;
            }
            
            // Validation: Kiểm tra payload có đầy đủ thông tin không
            if (!payload || typeof payload !== 'object') {
                console.warn('Invalid payload format');
                return;
            }
            
            if (!payload.request || typeof payload.request !== 'object' || !payload.request.id) {
                console.warn('Invalid request data in payload');
                return;
            }
            
            if (!payload.source || (payload.source !== 'pool' && payload.source !== 'month')) {
                console.warn('Invalid source in payload:', payload.source);
                return;
            }
            
            const { source, request, monthId: sourceMonthId, isDraft, parentRequest, isNewJobDrag } = payload;

            if (source === 'pool') {
                // Validation: Check isReadOnly - không cho phép kéo từ ListWork nếu readonly
                if (isReadOnly) {
                    console.warn('Cannot drag in readonly mode');
                    return;
                }
                
                // Đánh dấu có hành động kéo thả THỦ CÔNG (không phải auto-drag)
                setHasManualDragAction(true);
                
                // Lưu isNewJobDrag vào request để biết task này được kéo từ ListWork
                const requestToAdd = { 
                    ...request, 
                    isNewJobDrag: isNewJobDrag || false 
                };

                // Helper: Deep clone và preserve isNewJobDrag cho tất cả children đệ quy
                const deepPreserveIsNewJobDrag = (obj) => {
                    const cloned = { ...obj, isNewJobDrag: true };
                    if (cloned.children && Array.isArray(cloned.children)) {
                        cloned.children = cloned.children.map(child => deepPreserveIsNewJobDrag(child));
                    }
                    return cloned;
                };

                // Helper: Check xem request đã tồn tại trong mappedTreeData
                // hoặc draftRequests (đệ quy đầy đủ)
                const checkRequestExists = (
                    requestId, 
                    monthId, 
                    currentDraftRequests = null, 
                    currentMappedTreeData = null
                ) => {
                    // Sử dụng state hiện tại nếu được truyền vào, nếu không dùng từ closure
                    const drafts = (currentDraftRequests || draftRequests)[monthId] || [];
                    
                    // Helper đệ quy để tìm trong requests
                    const findInRequests = (requests) => {
                        if (!Array.isArray(requests)) return false;
                        for (const req of requests) {
                            if (req && req.id === requestId) return true;
                            if (req && req.children && Array.isArray(req.children)) {
                                if (findInRequests(req.children)) return true;
                            }
                        }
                        return false;
                    };
                    
                    // Check trong draftRequests (đệ quy)
                    const inDraft = findInRequests(drafts);
                    
                    // Check trong mappedTreeData (items từ API) - đệ quy đầy đủ
                    const treeDataToCheck = currentMappedTreeData || mappedTreeData;
                    let inMapped = false;
                    if (treeDataToCheck && Array.isArray(treeDataToCheck)) {
                        for (const category of treeDataToCheck) {
                            if (!category || !category.month_items) continue;
                            const monthItem = category.month_items.find(m => m && m.id === monthId);
                            if (monthItem && monthItem.requests) {
                                inMapped = findInRequests(monthItem.requests);
                                if (inMapped) break;
                            }
                        }
                    }
                    
                    return inDraft || inMapped;
                };


                // Bước 1: Thêm request vào draftRequests
                // Sử dụng functional update để đảm bảo dùng state mới nhất
                // và tránh race condition
                setDraftRequests((prev) => {
                    const monthRequests = prev[targetMonthId] || [];
                    
                    // Kiểm tra parent tồn tại trong state hiện tại (prev) để đảm bảo nhất quán
                    const parentExistsInDraft = parentRequest &&
                        monthRequests.some(r => r && r.id === parentRequest.id);
                    const parentExists = parentRequest && 
                        checkRequestExists(parentRequest.id, targetMonthId, prev, mappedTreeData);

                    if (parentRequest) {
                        // Case: Kéo task con sang Mainleft
                        // → Cần tìm parent đã có HOẶC tạo parent mới

                        const existingParentIndex = monthRequests.findIndex(
                            r => r && r.id === parentRequest.id
                        );

                        if (existingParentIndex >= 0) {
                            // Parent đã tồn tại trong draftRequests → merge children từ:
                            // 1. existingParent.children (đã có trong draftRequests)
                            // 2. requestToAdd (child mới được kéo)
                            // LƯU Ý: KHÔNG merge tất cả children từ parentRequest vì các children khác chưa được kéo sang Mainleft
                            const existingParent = monthRequests[existingParentIndex];
                            const updatedParent = { 
                                ...existingParent,
                                isNewJobDrag: true // Preserve isNewJobDrag flag for parent
                            };
                            if (!updatedParent.children) {
                                updatedParent.children = [];
                            }
                            
                            // Preserve isNewJobDrag cho existing children đệ quy
                            const existingChildren = updatedParent.children.map(
                                child => deepPreserveIsNewJobDrag(child)
                            );
                            
                            // Check duplicate và merge - đảm bảo không có duplicate
                            const childIds = new Set(existingChildren.map(c => c && c.id).filter(Boolean));
                            const mergedChildren = [...existingChildren];
                            
                            // CHỈ merge child được kéo (requestToAdd), KHÔNG merge tất cả children từ parentRequest
                            // vì các children khác chưa được kéo sang Mainleft
                            if (!childIds.has(request.id)) {
                                mergedChildren.push(deepPreserveIsNewJobDrag(requestToAdd));
                                childIds.add(request.id);
                            }
                            
                            updatedParent.children = mergedChildren;

                            const newRequests = [...monthRequests];
                            newRequests[existingParentIndex] = updatedParent;
                            return {
                                ...prev,
                                [targetMonthId]: newRequests,
                            };
                        } else if (
                            checkRequestExists(
                                parentRequest.id, 
                                targetMonthId, 
                                prev, 
                                mappedTreeData
                            )
                        ) {
                            // Parent đã tồn tại trong mappedTreeData (từ API)
                            // nhưng chưa có trong draftRequests
                            // → Tìm parent trong mappedTreeData, merge child vào,
                            // rồi thêm vào draftRequests
                            
                            // Tìm parent trong detailData.items (dữ liệu gốc) để lấy đầy đủ children
                            // Nếu không có, fallback về mappedTreeData
                            let existingParent = null;
                            
                            // Helper: Tìm parent và tất cả children của nó trong detailData.items
                            // (API trả về flat structure, không có children nested)
                            const findParentWithChildrenInDetailData = (items, targetParentId, targetMonthId) => {
                                for (const yearItem of items || []) {
                                    for (const monthItem of yearItem.obj_month_items || []) {
                                        if (monthItem.id !== targetMonthId) continue;
                                        
                                        const allRequests = monthItem.requests || [];
                                        
                                        // Tìm parent
                                        const parent = allRequests.find(req => req.id === targetParentId);
                                        if (!parent) return null;
                                        
                                        // Tìm tất cả children của parent
                                        // Có thể detect theo parent.id hoặc theo mã công việc
                                        const children = [];
                                        
                                        // Method 1: Tìm theo parent.id (nếu API có trả về)
                                        allRequests.forEach(req => {
                                            if (req.id !== targetParentId && req.parent && req.parent.id === targetParentId) {
                                                children.push(req);
                                            }
                                        });
                                        
                                        // Method 2: Detect theo mã công việc (nếu không có parent.id)
                                        // Check theo cả name và name_request
                                        if (children.length === 0) {
                                            const parentName = String(parent.name || '').trim();
                                            const parentNameRequest = String(parent.name_request || '').trim();
                                            
                                            allRequests.forEach(req => {
                                                if (req.id === targetParentId) return;
                                                
                                                const childName = String(req.name || '').trim();
                                                const childNameRequest = String(req.name_request || '').trim();
                                                
                                                // Child bắt đầu bằng "parentName." hoặc "parentNameRequest."
                                                if (parentName && childName.startsWith(`${parentName}.`)) {
                                                    children.push(req);
                                                } else if (parentNameRequest && childNameRequest.startsWith(`${parentNameRequest}.`)) {
                                                    children.push(req);
                                                } else if (parentNameRequest && childNameRequest === parentNameRequest) {
                                                    // Trường hợp đặc biệt: child có cùng name_request với parent
                                                    // (như trong API get_detail: cả parent và child đều có name_request = "TT_2025_P872_01")
                                                    // Nhưng child có name khác (HS.25.023125.01 vs HS.25.023125)
                                                    // → Không thêm vào đây vì không chắc chắn là child
                                                }
                                            });
                                        }
                                        
                                        return {
                                            ...parent,
                                            children: children
                                        };
                                    }
                                }
                                return null;
                            };
                            
                            // Ưu tiên tìm trong detailData.items (dữ liệu gốc, chưa filter)
                            if (id && detailData?.items) {
                                existingParent = findParentWithChildrenInDetailData(
                                    detailData.items, 
                                    parentRequest.id, 
                                    targetMonthId
                                );
                            }
                            
                            // Fallback: Tìm trong mappedTreeData
                            if (!existingParent) {
                                for (const category of mappedTreeData) {
                                    const monthItem = category.month_items?.find(m => m.id === targetMonthId);
                                    if (monthItem) {
                                        const findParent = (requests) => {
                                            for (const req of requests) {
                                                if (req.id === parentRequest.id) {
                                                    return req;
                                                }
                                                if (req.children) {
                                                    const found = findParent(req.children);
                                                    if (found) return found;
                                                }
                                            }
                                            return null;
                                        };
                                        existingParent = findParent(monthItem.requests || []);
                                        break;
                                    }
                                }
                            }
                            
                            // FIX: Nếu không tìm thấy existingParent, tạo parent mới từ parentRequest
                            if (!existingParent) {
                                existingParent = { ...parentRequest };
                            }

                            // Merge children từ:
                            // 1. existingParent.children (từ API - đã có trong Mainleft)
                            // 2. requestToAdd (child mới được kéo)
                            // LƯU Ý: KHÔNG merge tất cả children từ parentRequest vì các children khác chưa được kéo sang Mainleft
                            // Preserve isNewJobDrag flag cho tất cả children đệ quy

                            // Bắt đầu với children từ existingParent (API)
                            const existingChildren = (existingParent.children || []).map(
                                child => deepPreserveIsNewJobDrag(child)
                            );

                            // Check duplicate và merge - đảm bảo không có duplicate
                            const childIds = new Set(existingChildren.map(c => c && c.id).filter(Boolean));
                            const mergedChildren = [...existingChildren];

                            // CHỈ merge child được kéo (requestToAdd), KHÔNG merge tất cả children từ parentRequest
                            // vì các children khác chưa được kéo sang Mainleft
                            if (!childIds.has(request.id)) {
                                mergedChildren.push(deepPreserveIsNewJobDrag(requestToAdd));
                                childIds.add(request.id);
                            }

                            const updatedParent = {
                                ...existingParent,
                                isNewJobDrag: true, // Mark parent as draggable
                                children: mergedChildren
                            };

                            return {
                                ...prev,
                                [targetMonthId]: [...monthRequests, updatedParent],
                            };
                        } else {
                            // Parent chưa có trong Mainleft → tạo mới parent với child
                            // Áp dụng deepPreserveIsNewJobDrag để đảm bảo tất cả children đều có isNewJobDrag: true
                            const newParent = {
                                ...parentRequest,
                                isNewJobDrag: true, // Mark parent as draggable
                                children: [deepPreserveIsNewJobDrag(requestToAdd)],
                            };
                            return {
                                ...prev,
                                [targetMonthId]: [...monthRequests, newParent],
                            };
                        }
                    } else {
                        // Case: Kéo task không có parent (hoặc kéo parent) sang Mainleft
                        const existingIndexInDraft = monthRequests.findIndex((r) => r.id === request.id);
                        
                        if (existingIndexInDraft >= 0) {
                            // Parent đã tồn tại trong draftRequests → merge children
                            const existingRequest = monthRequests[existingIndexInDraft];
                            const updatedRequest = { 
                                ...existingRequest,
                                isNewJobDrag: true // Preserve isNewJobDrag flag
                            };
                            
                            // Merge children từ request được kéo sang
                            if (requestToAdd.children && requestToAdd.children.length > 0) {
                                if (!updatedRequest.children) {
                                    updatedRequest.children = [];
                                }
                                // Add children mới, tránh duplicate
                                // Áp dụng deepPreserveIsNewJobDrag cho tất cả children đệ quy
                                requestToAdd.children.forEach(newChild => {
                                    if (!updatedRequest.children.some(c => c.id === newChild.id)) {
                                        updatedRequest.children.push(deepPreserveIsNewJobDrag(newChild));
                                    }
                                });
                            }
                            
                            const newRequests = [...monthRequests];
                            newRequests[existingIndexInDraft] = updatedRequest;
                            return {
                                ...prev,
                                [targetMonthId]: newRequests,
                            };
                        } else if (
                            checkRequestExists(
                                request.id, 
                                targetMonthId, 
                                prev, 
                                mappedTreeData
                            )
                        ) {
                            // Parent đã tồn tại trong mappedTreeData (từ API)
                            // → Tạo copy trong draftRequests và merge children
                            
                            // Helper đệ quy để tìm parent trong requests
                            const findParentInRequests = (requests, targetId) => {
                                if (!Array.isArray(requests)) return null;
                                for (const req of requests) {
                                    if (req && req.id === targetId) return req;
                                    if (req && req.children && Array.isArray(req.children)) {
                                        const found = findParentInRequests(req.children, targetId);
                                        if (found) return found;
                                    }
                                }
                                return null;
                            };
                            
                            // Tìm parent trong detailData.items (dữ liệu gốc) để lấy đầy đủ children
                            // Nếu không có, fallback về mappedTreeData
                            let existingParent = null;
                            
                            // Helper: Build children structure từ detailData.items (giống như mappedTreeData)
                            // để lấy đầy đủ children structure
                            const buildRequestWithChildren = (items, targetRequestId, targetMonthId) => {
                                if (!items || !Array.isArray(items)) return null;
                                
                                // Build globalRequestMap (giống như mappedTreeData)
                                const globalRequestMap = new Map();
                                let hasExplicitParent = false;
                                
                                items.forEach((yearItem) => {
                                    yearItem.obj_month_items?.forEach((monthItem) => {
                                        if (monthItem.id !== targetMonthId) return;
                                        const allRequests = monthItem.requests || [];
                                        allRequests.forEach((req) => {
                                            if (req.parent && req.parent.id && req.parent.id !== 0) {
                                                hasExplicitParent = true;
                                            }
                                            globalRequestMap.set(req.id, {
                                                ...req,
                                                children: [],
                                            });
                                        });
                                    });
                                });
                                
                                // Build parent-child relationships
                                if (hasExplicitParent) {
                                    globalRequestMap.forEach((req) => {
                                        if (req.parent && req.parent.id && req.parent.id !== 0) {
                                            const parentReq = globalRequestMap.get(req.parent.id);
                                            if (parentReq) {
                                                parentReq.children.push(req);
                                            }
                                        }
                                    });
                                } else {
                                    // Detect theo mã công việc
                                    const allRequests = Array.from(globalRequestMap.values());
                                    const isChildByName = (parent, child) => {
                                        if (!parent?.name || !child?.name) return false;
                                        const parentName = String(parent.name).trim();
                                        const childName = String(child.name).trim();
                                        return childName.startsWith(`${parentName}.`);
                                    };
                                    
                                    allRequests.forEach((child) => {
                                        if (child.parent && child.parent.id && child.parent.id !== 0) return;
                                        for (const parent of allRequests) {
                                            if (parent.id === child.id) continue;
                                            if (isChildByName(parent, child)) {
                                                if (!parent.children) parent.children = [];
                                                parent.children.push(child);
                                                break;
                                            }
                                        }
                                    });
                                }
                                
                                // Tìm request trong globalRequestMap
                                return globalRequestMap.get(targetRequestId) || null;
                            };
                            
                            // Ưu tiên build từ detailData.items (dữ liệu gốc, chưa filter)
                            // để lấy đầy đủ children structure
                            if (id && detailData?.items) {
                                existingParent = buildRequestWithChildren(
                                    detailData.items, 
                                    request.id, 
                                    targetMonthId
                                );
                            }
                            
                            // Fallback: Tìm trong mappedTreeData
                            if (!existingParent && mappedTreeData && Array.isArray(mappedTreeData)) {
                                for (const category of mappedTreeData) {
                                    if (!category || !category.month_items) continue;
                                    const monthItem = category.month_items.find(
                                        m => m && m.id === targetMonthId
                                    );
                                    if (monthItem && monthItem.requests) {
                                        existingParent = findParentInRequests(monthItem.requests, request.id);
                                        if (existingParent) {
                                            break;
                                        }
                                    }
                                }
                            }
                            
                            if (existingParent) {

                                // Merge children từ existing parent (API) và request được kéo
                                // (ListWork) - Preserve isNewJobDrag flag cho tất cả children đệ quy
                                // Ưu tiên children từ existingParent (đầy đủ từ detailData) 
                                // và chỉ thêm children mới từ requestToAdd nếu chưa có
                                
                                // Helper: Lấy tất cả children IDs đệ quy
                                const getAllChildrenIds = (req) => {
                                    if (!req || !req.id) return new Set();
                                    const ids = new Set([req.id]);
                                    if (req.children && Array.isArray(req.children)) {
                                        req.children.forEach(child => {
                                            const childIds = getAllChildrenIds(child);
                                            childIds.forEach(id => ids.add(id));
                                        });
                                    }
                                    return ids;
                                };
                                
                                // Lấy tất cả children IDs từ existingParent (để check duplicate)
                                const existingChildrenIds = getAllChildrenIds(existingParent);
                                
                                // Bắt đầu với children từ existingParent (đầy đủ từ detailData)
                                const mergedChildren = (existingParent.children || []).map(
                                    child => deepPreserveIsNewJobDrag(child)
                                );
                                
                                // Thêm children mới từ requestToAdd nếu chưa có trong existingParent
                                if (
                                    requestToAdd.children && 
                                    Array.isArray(requestToAdd.children) && 
                                    requestToAdd.children.length > 0
                                ) {
                                    requestToAdd.children.forEach(newChild => {
                                        if (newChild && newChild.id && !existingChildrenIds.has(newChild.id)) {
                                            mergedChildren.push(deepPreserveIsNewJobDrag(newChild));
                                            existingChildrenIds.add(newChild.id);
                                        }
                                    });
                                }
                                
                                const updatedParent = {
                                    ...existingParent,
                                    isNewJobDrag: true, // Mark parent as draggable
                                    children: mergedChildren
                                };
                                
                                return {
                                    ...prev,
                                    [targetMonthId]: [...monthRequests, updatedParent],
                                };
                            }
                            
                            // Fallback: thêm mới
                            // Áp dụng deepPreserveIsNewJobDrag để đảm bảo tất cả children đều có isNewJobDrag: true
                            const newRequest = deepPreserveIsNewJobDrag(requestToAdd);
                            return {
                                ...prev,
                                [targetMonthId]: [...monthRequests, newRequest],
                            };
                        } else {
                            // Parent chưa tồn tại → thêm mới
                            // Áp dụng deepPreserveIsNewJobDrag để đảm bảo tất cả children đều có isNewJobDrag: true
                            const newRequest = deepPreserveIsNewJobDrag(requestToAdd);
                            return {
                                ...prev,
                                [targetMonthId]: [...monthRequests, newRequest],
                            };
                        }
                    }
                });

                // Bước 2: Đánh dấu IDs vào movedRequestIds (để ẩn khỏi ListWork)
                // Helper: Lấy tất cả IDs đệ quy
                const getAllRequestIds = (req) => {
                    if (!req || !req.id) return [];
                    const ids = [req.id];
                    if (req.children && Array.isArray(req.children) && req.children.length > 0) {
                        req.children.forEach(child => {
                            const childIds = getAllRequestIds(child);
                            ids.push(...childIds);
                        });
                    }
                    return ids;
                };

                // Helper: Lấy children IDs từ request
                const getChildrenIds = (req) => {
                    if (!req || !req.children || !Array.isArray(req.children)) return [];
                    const ids = [];
                    req.children.forEach(child => {
                        const childIds = getAllRequestIds(child);
                        ids.push(...childIds);
                    });
                    return ids;
                };

                // Helper: Check xem child ID đã tồn tại trong MainLeft chưa (đệ quy đầy đủ)
                const checkChildExists = (childId, monthId, currentDraftRequests = null) => {
                    // Helper đệ quy để tìm trong requests
                    const findInRequests = (requests) => {
                        if (!Array.isArray(requests)) return false;
                        for (const req of requests) {
                            if (req && req.id === childId) return true;
                            if (req && req.children && Array.isArray(req.children)) {
                                if (findInRequests(req.children)) return true;
                            }
                        }
                        return false;
                    };
                    
                    // Check trong draftRequests (sử dụng state hiện tại hoặc được truyền vào)
                    const drafts = (currentDraftRequests || draftRequests)[monthId] || [];
                    if (findInRequests(drafts)) return true;
                    
                    // Check trong mappedTreeData
                    if (mappedTreeData && Array.isArray(mappedTreeData)) {
                        for (const category of mappedTreeData) {
                            if (!category || !category.month_items) continue;
                            const monthItem = category.month_items.find(m => m && m.id === monthId);
                            if (monthItem && monthItem.requests) {
                                if (findInRequests(monthItem.requests)) return true;
                            }
                        }
                    }
                    return false;
                };

                // Helper: Kiểm tra xem parent còn children nào chưa được kéo sang không
                const checkParentHasRemainingChildren = (parentId, currentChildId) => {
                    // Tìm parent trong workListStore để lấy tất cả children gốc
                    let parentInWorkList = null;
                    if (workListStore && Array.isArray(workListStore)) {
                        const findParent = (requests) => {
                            for (const req of requests) {
                                if (req.id === parentId) return req;
                                if (req.children) {
                                    const found = findParent(req.children);
                                    if (found) return found;
                                }
                            }
                            return null;
                        };
                        parentInWorkList = findParent(workListStore);
                    }

                    // Tìm parent trong returnedToPool để lấy children đã được kéo về
                    const parentInReturned = returnedToPool.find(r => r.id === parentId);

                    // Merge tất cả children từ cả 2 nguồn
                    const allChildren = [];
                    const childIds = new Set();

                    if (parentInWorkList && parentInWorkList.children) {
                        parentInWorkList.children.forEach(child => {
                            if (!childIds.has(child.id)) {
                                allChildren.push(child);
                                childIds.add(child.id);
                            }
                        });
                    }

                    if (parentInReturned && parentInReturned.children) {
                        parentInReturned.children.forEach(child => {
                            if (!childIds.has(child.id)) {
                                allChildren.push(child);
                                childIds.add(child.id);
                            }
                        });
                    }

                    if (allChildren.length === 0) return false;

                    // Kiểm tra xem có child nào chưa bị moved không
                    // (bao gồm cả child đang được kéo - currentChildId)
                    return allChildren.some(child => {
                        // Bỏ qua child đang được kéo
                        if (child.id === currentChildId) return false;
                        // Kiểm tra child khác đã bị moved chưa
                        return !movedRequestIds.has(child.id);
                    });
                };

                // Tính toán allIds dựa trên logic: sau khi setDraftRequests, request sẽ được thêm vào
                // Nên ta tính toán dựa trên state hiện tại và logic đã biết
                let allIds = [];
                
                // Kiểm tra parent tồn tại trong state hiện tại (trước khi update)
                const currentMonthRequests = draftRequests[targetMonthId] || [];
                const parentExistsInDraft = parentRequest &&
                    currentMonthRequests.some(r => r && r.id === parentRequest.id);
                const parentExists = parentRequest && 
                    checkRequestExists(parentRequest.id, targetMonthId);
                
                if (parentRequest) {
                    // Case: Kéo task con
                    // → CHỈ mark child ID
                    allIds = [request.id];

                    // QUAN TRỌNG: Kiểm tra xem sau khi kéo child này, parent còn children nào không
                    // Nếu không còn children nào → mark parent ID để ẩn parent
                    const hasRemainingChildren = checkParentHasRemainingChildren(parentRequest.id, request.id);
                    if (!hasRemainingChildren) {
                        allIds.push(parentRequest.id);
                    }
                } else {
                    // Case: Kéo parent hoặc task độc lập
                    const requestExists = checkRequestExists(request.id, targetMonthId);
                    
                    if (requestExists) {
                        // Parent đã tồn tại trong MainLeft → chỉ mark children mới (chưa tồn tại)
                        const childrenIds = getChildrenIds(request);
                        allIds = childrenIds.filter(childId => !checkChildExists(childId, targetMonthId));
                    } else {
                        // Parent chưa tồn tại → mark toàn bộ cây (parent + tất cả children)
                        allIds = getAllRequestIds(request);
                    }
                }

                // Update movedRequestIds với allIds đã tính toán
                setMovedRequestIds(prev => {
                    const newSet = new Set(prev);
                    allIds.forEach(id => {
                        if (id) newSet.add(id);
                    });
                    return newSet;
                });

                // Bước 3: Xóa khỏi returnedToPool (đã kéo sang Mainleft rồi)
                setReturnedToPool(prev => {
                    if (parentRequest) {
                        // Kéo child → xóa child khỏi parent trong returnedToPool (đệ quy)
                        const removeChildFromItem = (item) => {
                            // Nếu item là child bị kéo → xóa item
                            if (allIds.includes(item.id)) {
                                return null;
                            }
                            
                            // Nếu item có children, xóa child khỏi children
                            if (item.children && item.children.length > 0) {
                                const updatedChildren = item.children
                                    .map(removeChildFromItem)
                                    .filter(child => child !== null);
                                
                                return {
                                    ...item,
                                    children: updatedChildren
                                };
                            }
                            
                            return item;
                        };
                        
                        return prev.map(removeChildFromItem).filter(item => item !== null);
                    } else {
                        // Kéo parent → xóa parent và tất cả children
                        return prev.filter(r => !allIds.includes(r.id));
                    }
                });

                // Bước 4: Update removedFromMainleft - xóa khỏi removed để hiển thị lại
                setRemovedFromMainleft(prev => {
                    const newSet = new Set(prev);

                    // Lấy tất cả IDs (parent + children) để xóa khỏi removedFromMainleft
                    const requestIds = getAllRequestIds(request);
                    
                    // Xóa tất cả keys có format "targetMonthId:requestId"
                    requestIds.forEach(id => {
                        newSet.delete(`${targetMonthId}:${id}`);
                    });

                    // QUAN TRỌNG: Nếu kéo child và parent đã bị ẩn, cần xóa parent khỏi removed
                    // để parent hiển thị lại khi có child
                    if (parentRequest) {
                        newSet.delete(`${targetMonthId}:${parentRequest.id}`);
                    }
                    
                    return newSet;
                });

                // Bước 4: Giữ nguyên trạng thái dropdown (không auto expand)
            }
        } catch (err) {
            // Error handling
        }
    };

    const handleToggleMonthItemDetail = (monthItem) => {
        const itemId = monthItem?.id;
        const params = {
            login: userInfo?.login,
            id: Number(id),
            params: {
                item_id: itemId,
            },
        };
        dispatch(getObjectiveMonthItemDetail(params));

        setSidebarType(SIDEBAR_TYPE.SECOND_FLOOR);
    };

    const handleGetDetailWork = async (work) => {
        setInformationWork(work);
        setSidebarType(SIDEBAR_TYPE.THIRD_FLOOR);
    };

    const handleCloseViewWork = () => {
        setInformationWork(null);
        setSidebarType(SIDEBAR_TYPE.SECOND_FLOOR);
    };

    const handleEdit = () => {
        // Call API để refresh data trước khi vào EDIT mode
        if (id) {
            dispatch(getDetailPlanAction({ login: userInfo.login, id }));
        }
        setComponentTypeNew(COMPONENT_TYPE.EDIT);
        // Reset hasManualDragAction vì data đã được refresh từ API
        setHasManualDragAction(false);
    };

    const handleAfterSave = () => {
        // Xác định có thay đổi dữ liệu trước khi reset (công việc phải→trái hoặc thêm công việc)
        const hadDraftRequests = Object.keys(draftRequests).length > 0 &&
            Object.values(draftRequests).some(requests => requests && requests.length > 0);
        const hadRemovedFromMainleft = removedFromMainleft && removedFromMainleft.size > 0;
        const hadDataChanges = hadDraftRequests || hadRemovedFromMainleft;

        // Reset draft states
        setDraftRequests({});
        setMovedRequestIds(new Set());
        setRemovedFromMainleft(new Set());
        setHasManualDragAction(false);
        // Refresh data
        if (id) {
            dispatch(getDetailPlanAction({ login: userInfo.login, id }));
        }
        // Gọi lại API lấy danh sách công việc với page 1 sau khi lưu
        setResetListWorkPageKey((k) => k + 1); // Báo ListWork set currentPage = 1 ngay để UI active đúng
        getWorkList('', 1, WORK_LIST_PAGE_SIZE);
        // Không có thay đổi → sang màn Chi tiết; có thay đổi → giữ mode chỉnh sửa
        if (!hadDataChanges) {
            setComponentTypeNew(COMPONENT_TYPE.VIEW_DETAIL);
        }
    };

    /**
     * Handle resize panels - Start dragging
     */
    const handleMouseDown = (e) => {
        e.preventDefault();
        setIsResizing(true);
    };

    /**
     * Handle resize panels - Dragging
     */
    const handleMouseMove = React.useCallback((e) => {
        if (!isResizing) return;
        
        const container = document.querySelector('.wrap-drag-drop');
        if (!container) return;
        
        const containerRect = container.getBoundingClientRect();
        const containerWidth = containerRect.width;
        const mouseX = e.clientX - containerRect.left;
        
        // Calculate percentage (min 20%, max 80%)
        let newLeftWidth = (mouseX / containerWidth) * 100;
        newLeftWidth = Math.max(20, Math.min(80, newLeftWidth));
        
        setLeftPanelWidth(newLeftWidth);
    }, [isResizing]);

    /**
     * Handle resize panels - Stop dragging
     */
    const handleMouseUp = React.useCallback(() => {
        setIsResizing(false);
    }, []);

    // Add event listeners for resize
    useEffect(() => {
        if (isResizing) {
            document.addEventListener('mousemove', handleMouseMove);
            document.addEventListener('mouseup', handleMouseUp);
            document.body.style.cursor = 'col-resize';
            document.body.style.userSelect = 'none';
            
            return () => {
                document.removeEventListener('mousemove', handleMouseMove);
                document.removeEventListener('mouseup', handleMouseUp);
                document.body.style.cursor = '';
                document.body.style.userSelect = '';
            };
        }
    }, [isResizing, handleMouseMove, handleMouseUp]);

    /**
     * Kiểm tra mục tiêu chưa gắn công việc
     * Sử dụng logic tương tự collectPlanData để đảm bảo tính nhất quán
     * @returns {Array} Danh sách mục tiêu (month_items) chưa có công việc
     */
    const checkObjectivesWithoutWork = () => {
        const objectivesWithoutWork = [];
        const monthItemItemsMap = new Map(); // Map: monthItemId -> số lượng items
        
        // Sử dụng mappedTreeData (giống collectPlanData)
        if (mappedTreeData && Array.isArray(mappedTreeData)) {
            mappedTreeData.forEach((category) => {
                const yearItemId = category.id;
                
                category.month_items?.forEach((monthItem) => {
                    const monthItemId = monthItem.id;
                    let itemCount = 0;
                    
                    // Đếm requests từ API (treeData) - giống collectPlanData
                    monthItem.requests?.forEach((request) => {
                        // Filter removedFromMainleft
                        if (!removedFromMainleft.has(request.id)) {
                            itemCount++;
                            
                            // Đếm children đệ quy
                            const countChildren = (parentRequest) => {
                                if (parentRequest.children && parentRequest.children.length > 0) {
                                    parentRequest.children.forEach((child) => {
                                        if (!removedFromMainleft.has(child.id)) {
                                            itemCount++;
                                        }
                                        countChildren(child);
                                    });
                                }
                            };
                            countChildren(request);
                        }
                    });
                    
                    monthItemItemsMap.set(monthItemId, itemCount);
                });
            });
        }
        
        // Đếm draft requests - giống collectPlanData
        Object.keys(draftRequests).forEach((monthItemId) => {
            const monthRequests = draftRequests[monthItemId] || [];
            let draftCount = 0;
            
            monthRequests.forEach((request) => {
                if (!removedFromMainleft.has(request.id)) {
                    draftCount++;
                    
                    // Đếm children đệ quy
                    const countChildren = (parentRequest) => {
                        if (parentRequest.children && parentRequest.children.length > 0) {
                            parentRequest.children.forEach((child) => {
                                if (!removedFromMainleft.has(child.id)) {
                                    draftCount++;
                                }
                                countChildren(child);
                            });
                        }
                    };
                    countChildren(request);
                }
            });
            
            // Cộng vào tổng số items của monthItem
            const currentCount = monthItemItemsMap.get(Number(monthItemId)) || 0;
            monthItemItemsMap.set(Number(monthItemId), currentCount + draftCount);
        });
        
        // Tìm các month_items không có items
        if (mappedTreeData && Array.isArray(mappedTreeData)) {
            mappedTreeData.forEach((category) => {
                category.month_items?.forEach((monthItem) => {
                    const itemCount = monthItemItemsMap.get(monthItem.id) || 0;
                    
                    if (itemCount === 0) {
                        objectivesWithoutWork.push({
                            id: monthItem.id,
                            name: monthItem.name,
                            categoryId: category.id,
                            categoryName: category.name
                        });
                    }
                });
            });
        }
        
        return objectivesWithoutWork;
    };

    /**
     * Kiểm tra xem có thay đổi gì không (có công việc được kéo sang hoặc kéo về)
     * @returns {boolean} true nếu có thay đổi, false nếu không có thay đổi
     */
    const hasAnyChanges = () => {
        // Kiểm tra draftRequests có dữ liệu không (có công việc được kéo sang từ ListWork)
        const hasDraftRequests = Object.keys(draftRequests).length > 0 && 
            Object.values(draftRequests).some(requests => requests && requests.length > 0);
        
        // Kiểm tra removedFromMainleft có dữ liệu không (có công việc được kéo về ListWork)
        const hasRemovedFromMainleft = removedFromMainleft && removedFromMainleft.size > 0;
        
        // Chỉ cần kiểm tra 2 điều kiện trên vì:
        // - draftRequests: công việc mới được kéo sang (thay đổi mới)
        // - removedFromMainleft: công việc được kéo về (thay đổi mới)
        // movedRequestIds có thể chứa IDs từ data gốc, không phải thay đổi mới
        return hasDraftRequests || hasRemovedFromMainleft;
    };

    /**
     * Tiếp tục trình hiệu lực sau khi user xác nhận trong popup cảnh báo
     */
    const continueSubmitForApproval = async (createRequestCallback, errorCallback) => {
        const planData = collectPlanData ? collectPlanData() : null;
        
        if (!planData) {
            errorCallback && errorCallback();
            return;
        }

        setIsLoadingSavePlan && setIsLoadingSavePlan(true);

        if (!id) {
            // Case: Chưa có id → Gọi create_plan trước
            const params = {
                login: userInfo.login,
                params: {
                    data: planData,
                    ...(queryParamsData.upgrade ? { upgrade: true } : {})
                }
            };

            // Trường hợp can_upgrade (case 2): truyền upgrade và objective_month_main_id giống khi Lưu
            const objectiveMonthMainId =
                (planDataFromQuery?.lastest_division_objective_data?.objective_month_main_id
                ?? planDataFromQuery?.current_version_data?.objective_month_main_id)
                || (queryParamsData.objectiveMonthMainId ? Number(queryParamsData.objectiveMonthMainId) : null);
            if (planDataFromQuery?.case === 2 && planDataFromQuery?.case_type === 'can_upgrade') {
                params.params.upgrade = true;
                if (objectiveMonthMainId) {
                    params.params.data.objective_month_main_id = objectiveMonthMainId;
                }
            }
            // Callback sau khi create_plan thành công
            const callback = (newPlanId) => {
                if (newPlanId) {
                    // Gọi create_request với planId vừa tạo
                    createRequestCallback(newPlanId);
                } else {
                    setIsLoadingSavePlan && setIsLoadingSavePlan(false);
                    errorCallback && errorCallback();
                }
            };

            const createPlanErrorCallback = () => {
                setIsLoadingSavePlan && setIsLoadingSavePlan(false);
                errorCallback && errorCallback();
            };

            // Dispatch create_plan action
            dispatch(addPlanAction({ params, callback, errorCallback: createPlanErrorCallback }));
        } else {
            // Case: Đã có id → Kiểm tra xem có thay đổi gì không
            const hasChanges = hasAnyChanges();
            
            if (!hasChanges) {
                // Không có thay đổi → Gọi create_request trực tiếp, không cần update_plan
                createRequestCallback(id);
            } else {
                // Có thay đổi → Gọi update_plan trước, sau đó gọi create_request
                const params = {
                    login: userInfo.login,
                    id: Number(id),
                    params: {
                        data: {
                            items: planData.items,
                            additional_objective_ids: planData.additional_objective_ids
                        }
                    }
                };

                try {
                    const response = await updatePlanApi(params);
                    if (response?.data?.result?.RESULT === 'SUCCESS') {
                        // Sau khi update thành công, gọi create_request
                        createRequestCallback(id);
                    } else {
                        // Hiển thị toast lỗi với message từ API
                        const errorMessage = response?.data?.result?.MESSAGE || 'Cập nhật kế hoạch thất bại!';
                        toastFail(errorMessage);
                        setIsLoadingSavePlan && setIsLoadingSavePlan(false);
                        errorCallback && errorCallback();
                    }
                } catch (error) {
                    console.error('Update plan error:', error);
                    const errorMessage = error?.response?.data?.result?.MESSAGE || 'Cập nhật kế hoạch thất bại!';
                    toastFail(errorMessage);
                    setIsLoadingSavePlan && setIsLoadingSavePlan(false);
                    errorCallback && errorCallback();
                }
            }
        }
    };

    // Lưu callbacks để dùng khi user click "Tiếp tục" trong popup
    const submitCallbacksRef = useRef({ createRequestCallback: null, errorCallback: null });

    /**
     * Handle "Trình hiệu lực"
     * - Nếu không có id: Gọi create_plan trước, lấy planId, sau đó gọi create_request
     * - Nếu có id: Gọi update_plan trước, sau đó gọi create_request
     */
    const handleSubmitForApproval = async (createRequestCallback, errorCallback) => {
        try {
            // Kiểm tra mục tiêu chưa gắn công việc
            const objectivesWithoutWork = checkObjectivesWithoutWork();
            
            if (objectivesWithoutWork.length > 0) {
                // Có mục tiêu chưa gắn công việc → hiển thị popup cảnh báo (không bật loading)
                setObjectivesWithoutWorkList(objectivesWithoutWork);
                setOpenWarningDialog(true);
                // Lưu callbacks để dùng khi user click "Tiếp tục"
                submitCallbacksRef.current = { createRequestCallback, errorCallback };
                return; // Dừng lại, không tiếp tục trình hiệu lực
            }
            
            // Không có mục tiêu chưa gắn công việc → tiếp tục trình hiệu lực
            // (sẽ bật loading trong continueSubmitForApproval)
            await continueSubmitForApproval(createRequestCallback, errorCallback);
        } catch (error) {
            setIsLoadingSavePlan && setIsLoadingSavePlan(false);
            errorCallback && errorCallback();
        }
    };

    /**
     * Kiểm tra xem có công việc nào đã được kéo sang Mainleft chưa
     * @returns {boolean} true nếu có ít nhất 1 công việc đã được kéo sang
     */
    const hasAnyWork = () => {
        // Kiểm tra draftRequests có items không
        const hasDraftRequests = Object.keys(draftRequests).some(monthItemId => {
            const monthRequests = draftRequests[monthItemId] || [];
            return monthRequests.length > 0;
        });
        
        if (hasDraftRequests) return true;
        
        // Kiểm tra mappedTreeData có requests không (sau khi filter bởi removedFromMainleft)
        if (mappedTreeData && Array.isArray(mappedTreeData)) {
            for (const category of mappedTreeData) {
                for (const monthItem of category.month_items || []) {
                    const requests = monthItem.requests || [];
                    // Kiểm tra xem có request nào không bị removedFromMainleft không
                    const hasVisibleRequests = requests.some(request => {
                        // Helper để kiểm tra request và children có bị removed không
                        const checkRequest = (req) => {
                            if (removedFromMainleft.has(req.id)) return false;
                            if (req.children && req.children.length > 0) {
                                return req.children.some(child => checkRequest(child));
                            }
                            return true;
                        };
                        return checkRequest(request);
                    });
                    if (hasVisibleRequests) return true;
                }
            }
        }
        
        return false;
    };

    /**
     * Collect data từ Mainleft để submit khi click "Lưu" hoặc "Trình hiệu lực"
     * Format theo API requirements:
     * - Create API: { code, name, version, monthly_period_id, department_id, items }
     * - Update API: { items: [{ request_id, item_id, objective_month_item_id, 
     *                           objective_year_item_id }] }
     */
    const collectPlanData = () => {
        const items = [];
        
        // Loop qua mergedTreeData để lấy tất cả requests
        if (mappedTreeData && Array.isArray(mappedTreeData)) {
            mappedTreeData.forEach((category) => {
                const yearItemId = category.id;
                
                category.month_items?.forEach((monthItem) => {
                    const monthItemId = monthItem.id;
                    
                    // Collect requests từ API (treeData)
                    monthItem.requests?.forEach((request) => {
                        items.push({
                            request_id: request.id,
                            item_id: request.item_id || false, // false nếu không có (item mới)
                            objective_month_item_id: monthItemId,
                            objective_year_item_id: yearItemId
                        });
                        
                        // Collect children đệ quy
                        const collectChildren = (parentRequest) => {
                            if (parentRequest.children && parentRequest.children.length > 0) {
                                parentRequest.children.forEach((child) => {
                                    items.push({
                                        request_id: child.id,
                                        item_id: child.item_id || false,
                                        objective_month_item_id: monthItemId,
                                        objective_year_item_id: yearItemId
                                    });
                                    collectChildren(child);
                                });
                            }
                        };
                        collectChildren(request);
                    });
                });
            });
        }
        
        // Collect draft requests
        Object.keys(draftRequests).forEach((monthItemId) => {
            const monthRequests = draftRequests[monthItemId] || [];
            
            // Tìm yearItemId tương ứng với monthItemId này
            let yearItemId = null;
            if (mappedTreeData && Array.isArray(mappedTreeData)) {
                for (const category of mappedTreeData) {
                    const monthItem = category.month_items?.find(m => m.id === Number(monthItemId));
                    if (monthItem) {
                        yearItemId = category.id;
                        break;
                    }
                }
            }
            
            monthRequests.forEach((request) => {
                items.push({
                    request_id: request.id,
                    item_id: false, // Draft items luôn là items mới
                    objective_month_item_id: Number(monthItemId),
                    objective_year_item_id: yearItemId
                });
                
                // Collect children đệ quy
                const collectChildren = (parentRequest) => {
                    if (parentRequest.children && parentRequest.children.length > 0) {
                        parentRequest.children.forEach((child) => {
                            items.push({
                                request_id: child.id,
                                item_id: false, // Children cũng là items mới
                                objective_month_item_id: Number(monthItemId),
                                objective_year_item_id: yearItemId
                            });
                            collectChildren(child);
                        });
                    }
                };
                collectChildren(request);
            });
        });
        
        // Remove duplicates (dùng Set với JSON.stringify)
        const uniqueItems = Array.from(
            new Map(items.map(item => [item.request_id, item])).values()
        );
        
        // Tính version và code tự động cho trường hợp tạo mới
        let autoVersion = '';
        let autoCode = '';
        let autoName = '';
        
        // Logic tạo code/version cho CREATE mode (không có id)
        if (!id) {
            // Extract năm từ plan_time hoặc yearly_period_name
            // plan_time có thể là: "Tháng 11" hoặc "11/Năm 2027" hoặc "11/2027" hoặc "Quý 1"
            // yearly_period_name có thể là: "Năm 2027" hoặc "2027" hoặc "Kỳ năm 2030"
            const planTime = queryParamsData.planTime || '';
            let year = '';
            
            // Tìm 4 số liên tiếp đại diện cho năm trong plan_time
            const yearMatchInPlanTime = planTime.match(/\d{4}/);
            if (yearMatchInPlanTime) {
                year = yearMatchInPlanTime[0];
            } else {
                // Nếu không có trong plan_time, tìm trong yearly_period_name
                const yearlyPeriodName = queryParamsData.yearlyPeriodName || '';
                const yearMatchInYearly = yearlyPeriodName.match(/\d{4}/);
                if (yearMatchInYearly) {
                    year = yearMatchInYearly[0];
                }
            }
            
            // Lấy 2 số cuối của monthly_period_id.code (không phải id)
            // Ưu tiên lấy từ detailData, fallback về queryParamsData,
            // planDataFromQuery, cuối cùng là monthlyPeriodDetail
            let monthlyPeriodCode = '';
            if (detailData?.monthly_period_id?.code) {
                monthlyPeriodCode = detailData.monthly_period_id.code;
            } else if (queryParamsData.monthlyPeriodCode) {
                monthlyPeriodCode = queryParamsData.monthlyPeriodCode;
            } else if (planDataFromQuery?.lastest_version_detail?.monthly_period_id?.code) {
                monthlyPeriodCode = planDataFromQuery.lastest_version_detail.monthly_period_id.code;
            } else if (monthlyPeriodDetail?.code) {
                monthlyPeriodCode = monthlyPeriodDetail.code;
            }
            
            // Lấy 2 số cuối của code
            // Nếu không có monthlyPeriodCode, thử dùng monthlyPeriodId làm fallback (format: pad 2 chữ số)
            let last2Digits = '';
            if (monthlyPeriodCode) {
                last2Digits = monthlyPeriodCode.slice(-2).padStart(2, '0');
            } else if (queryParamsData.monthlyPeriodId) {
                // Fallback: dùng monthlyPeriodId nếu không có code
                const periodIdStr = String(queryParamsData.monthlyPeriodId);
                last2Digits = periodIdStr.slice(-2).padStart(2, '0');
            }
            
            // Format version: KH.[2_số_cuối_monthly_period_code][năm].01
            // Ví dụ: monthly_period_code có 2 số cuối là "57", year=2027 → KH.572027.01
            if (year && last2Digits) {
                autoVersion = `KH.${last2Digits}${year}.01`;
            }
            
            // Format code: KH.[department_code].[năm][2_số_cuối_monthly_period_code].00
            // Ví dụ: department_code="CNTT", monthly_period_code có 2 số cuối là "01", year=2025 → KH.CNTT.202501.00
            const departmentCode = detailData?.department_id?.code 
                || queryParamsData.departmentCode 
                || '';
            if (departmentCode && year && last2Digits) {
                autoCode = `KH.${departmentCode}.${year}${last2Digits}.00`;
            }
            
            // Tạo name theo format: "Kế hoạch" + tên đơn vị + "kỳ kế hoạch/Kỳ năm"
            // Ví dụ: "Kế hoạch Phòng Quản lý Đầu tư Xây dựng Tháng 11/Năm 2027"
            const monthlyPeriodName = queryParamsData.monthlyPeriodName || '';
            const yearlyPeriodName = queryParamsData.yearlyPeriodName || '';
            
            if (queryParamsData.departmentName) {
                if (monthlyPeriodName && yearlyPeriodName) {
                    // Có đủ cả 2: "Kế hoạch {departmentName} {monthlyPeriodName}/{yearlyPeriodName}"
                    autoName = `Kế hoạch ${queryParamsData.departmentName} ${monthlyPeriodName}/${yearlyPeriodName}`;
                } else if (planTime) {
                    // Fallback về planTime nếu không có monthlyPeriodName hoặc yearlyPeriodName
                    autoName = `Kế hoạch ${queryParamsData.departmentName} ${planTime}`;
                }
            }
        }
        
        /**
         * LOGIC TẠO CODE (theo thứ tự ưu tiên):
         * 1. detailData?.code - Nếu đang EDIT mode và có data từ API
         * 2. Tăng code từ version cũ (nếu có) theo pattern: KH.xxx.00 -> KH.xxx.01 -> KH.xxx.02
         *    - Lấy từ planDataFromQuery?.lastest_version_detail?.code
         * 3. autoCode - Tạo tự động nếu có đủ: planTime + monthlyPeriodCode + departmentCode + year
         * 4. autoVersion - Fallback cuối cùng
         * 5. null/undefined nếu không có gì
         */
        const incrementCode = (code) => {
            if (!code) return code;
            const match = code.match(/^(.*\.)(\d+)$/);
            if (!match) return code;
            const prefix = match[1];
            const num = match[2];
            const next = String(Number(num) + 1).padStart(num.length, '0');
            return `${prefix}${next}`;
        };

        let finalCode = detailData?.code || null;

        if (!finalCode) {
            const oldCode = planDataFromQuery?.lastest_version_detail?.code || '';
            if (oldCode) {
                finalCode = incrementCode(oldCode);
            }
        }

        if (!finalCode) {
            finalCode = autoCode || autoVersion || null;
        }
        
        /**
         * LOGIC TẠO NAME (theo thứ tự ưu tiên):
         * 1. detailData?.name - Nếu đang EDIT mode và có data từ API
         * 2. autoName - Tạo tự động nếu có: departmentName + monthlyPeriodName/yearlyPeriodName
         *    Format: "Kế hoạch {departmentName} {monthlyPeriodName}/{yearlyPeriodName}"
         *    VD: "Kế hoạch Phòng Quản lý Đầu tư Xây dựng Tháng 11/Năm 2027"
         *    Fallback: Nếu không có monthlyPeriodName/yearlyPeriodName thì dùng planTime
         * 3. autoVersion - Fallback nếu không có autoName
         * 4. Fallback: null/undefined nếu không có gì (không tự gán giá trị mặc định)
         */
        let finalName = detailData?.name || autoName || autoVersion || null;
        
        // Nếu đang EDIT mode và có detailData, nhưng không có name, thử tạo từ monthly_period_id và yearly_period_id
        if (!finalName && detailData && id) {
            const monthlyPeriodDesc = detailData?.monthly_period_id?.description || '';
            const yearlyPeriodDesc = detailData?.yearly_period_id?.description || '';
            const departmentName = detailData?.department_id?.name || '';
            
            if (departmentName && monthlyPeriodDesc && yearlyPeriodDesc) {
                finalName = `Kế hoạch ${departmentName} ${monthlyPeriodDesc}/${yearlyPeriodDesc}`;
            } else if (departmentName && monthlyPeriodDesc) {
                // Fallback nếu không có yearlyPeriodDesc
                finalName = `Kế hoạch ${departmentName} ${monthlyPeriodDesc}`;
            }
        }
        
        /**
         * LOGIC TẠO VERSION (theo thứ tự ưu tiên):
         * 1. detailData?.version - Nếu đang EDIT mode và có data từ API (giữ nguyên)
         * 2. Tăng version từ version cũ (nếu có):
         *    - Lấy từ planDataFromQuery?.lastest_version_detail?.version
         *    - Hoặc từ detailData?.version (nếu đang tạo version mới)
         *    - Format: KH.202501.01 → KH.202501.02
         * 3. autoVersion - Tạo tự động nếu có: planTime + monthlyPeriodId + year
         *    Format: KH.{last2Digits}{year}.01
         *    VD: KH.572027.01
         * 4. finalCode - Fallback nếu không có autoVersion
         * 5. null - Nếu không có gì
         */
        let finalVersion = null;
        
        if (id && detailData?.version) {
            // EDIT mode: Giữ nguyên version hiện tại
            finalVersion = detailData.version;
        } else {
            // CREATE mode: Tăng version từ version cũ hoặc tạo mới
            const oldVersion = planDataFromQuery?.lastest_version_detail?.version 
                || detailData?.version 
                || '';
            
            if (oldVersion) {
                // Tăng version: KH.202501.01 → KH.202501.02
                const versionMatch = oldVersion.match(/^(.+\.)(\d+)$/);
                if (versionMatch) {
                    const prefix = versionMatch[1]; // "KH.202501."
                    const number = parseInt(versionMatch[2]); // 1
                    finalVersion = `${prefix}${String(number + 1).padStart(2, '0')}`; // "KH.202501.02"
                } else {
                    // Nếu không match pattern, dùng autoVersion
                    finalVersion = autoVersion || finalCode || null;
                }
            } else {
                // Không có version cũ → dùng autoVersion hoặc finalCode
                finalVersion = autoVersion || finalCode || null;
            }
        }
        
        // Prepare final data
        const planData = {
            code: finalCode,
            name: finalName,
            version: finalVersion,
            monthly_period_id: detailData?.monthly_period_id?.id 
                || (queryParamsData.monthlyPeriodId ? Number(queryParamsData.monthlyPeriodId) : null),
            department_id: detailData?.department_id?.id 
                || (queryParamsData.departmentId ? Number(queryParamsData.departmentId) : null),
            objective_month_main_id:
                normalizeObjectiveMonthMainId(detailData?.objective_month_main_id) ||
                normalizeObjectiveMonthMainId(planDataFromQuery?.objective_month_main_id),
            related_plan_ids: detailData?.related_plan_ids 
                || planDataFromQuery?.related_plan_ids || [],
            additional_objective_ids: additionalObjectiveIdsToSend,
            items: uniqueItems
        };
        
        return planData;
    };

    return (
        <MainLayout>
            <Box className='wrap-declare-plan'>
                <Header
                    pageRoot={pageRoot}
                    componentType={componentTypeNew}
                    isReadOnly={isReadOnly}
                    isEdit={isEdit}
                    planDataFromQuery={planDataFromQuery}
                    departmentNameFromQuery={queryParamsData.departmentName}
                    planTimeFromQuery={queryParamsData.planTime}
                    monthlyPeriodIdFromQuery={queryParamsData.monthlyPeriodId}
                    monthlyPeriodCodeFromQuery={queryParamsData.monthlyPeriodCode}
                    monthlyPeriodNameFromQuery={queryParamsData.monthlyPeriodName}
                    yearlyPeriodNameFromQuery={queryParamsData.yearlyPeriodName}
                    yearlyPeriodCodeFromQuery={queryParamsData.yearlyPeriodCode}
                    id={id}
                    isCollapsed={isHeaderCollapsed}
                />

                {/* Button Expand/Collapse - Ngay trên container */}
                <Box style={{ 
                    display: 'flex', 
                    justifyContent: 'flex-end',
                    marginBottom: '8px'
                }}>
                    <Box
                        onClick={() => setIsHeaderCollapsed(!isHeaderCollapsed)}
                        style={{
                            cursor: 'pointer',
                            padding: '4px',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center'
                        }}
                        title={isHeaderCollapsed ? 'Mở rộng header' : 'Thu gọn header'}
                    >
                        {!isHeaderCollapsed ? (
                            // Đang hiển thị → Icon THU NHỎ (2 arrow VÀO NHAU)
                            <svg
                                width='20'
                                height='20'
                                viewBox='0 0 20 20'
                                fill='none'
                                xmlns='http://www.w3.org/2000/svg'
                            >
                                <path
                                    d='M16 3L12 7L16 7M12 3L12 7'
                                    stroke='#005FAF'
                                    strokeWidth='2.5'
                                    strokeLinecap='round'
                                    strokeLinejoin='round'
                                />
                                <path
                                    d='M4 17L8 13L4 13M8 17L8 13'
                                    stroke='#005FAF'
                                    strokeWidth='2.5'
                                    strokeLinecap='round'
                                    strokeLinejoin='round'
                                />
                            </svg>
                        ) : (
                            // ĐÃ thu nhỏ → Icon MỞ RỘNG (2 arrow RA NGOÀI)
                            <svg
                                width='20'
                                height='20'
                                viewBox='0 0 20 20'
                                fill='none'
                                xmlns='http://www.w3.org/2000/svg'
                            >
                                <path
                                    d='M12 3L16 3L16 7M12 7L16 3'
                                    stroke='#005FAF'
                                    strokeWidth='2.5'
                                    strokeLinecap='round'
                                    strokeLinejoin='round'
                                />
                                <path
                                    d='M8 17L4 17L4 13M8 13L4 17'
                                    stroke='#005FAF'
                                    strokeWidth='2.5'
                                    strokeLinecap='round'
                                    strokeLinejoin='round'
                                />
                            </svg>
                        )}
                    </Box>
                </Box>

                <Box className='wrap-rounded rounded'>
                    
                    {/* Toggle giữa view thường và view preview */}
                    {isPreviewMode ? (
                        // Preview mode: Hiển thị Gantt Timeline thay thế Mainleft + ListWork
                        <Box style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
                            <GanttPreview 
                                treeData={mergedTreeDataFromMainleft || finalTreeDataProp} 
                                planPeriod={
                                    detailData?.monthly_period_id || 
                                    monthlyPeriodDetail ||
                                    planDataFromQuery?.lastest_version_detail?.monthly_period_id
                                }
                            />
                        </Box>
                    ) : (
                        // Normal mode: Hiển thị Mainleft + ListWork
                    <Box
                        className='wrap-drag-drop'
                        style={{
                            display: 'flex',
                            gap: 0,
                            position: 'relative',
                            maxHeight: `${wrapDragDropMaxHeight}px`,
                        }}
                    >
                        {/* Left Panel - Mainleft */}
                        <Box style={{ 
                            width: `${leftPanelWidth}%`,
                            minWidth: '300px',
                            flexShrink: 0,
                            transition: isResizing ? 'none' : 'width 0.1s ease'
                        }}>
                        <Mainleft
                            objectivesWithoutWorkIds={objectivesWithoutWorkList.map(obj => obj.id)}
                                key={componentTypeNew}
                            componentType={componentTypeNew}
                            isReadOnly={isReadOnly}
                            selectedMonthItemId={selectedMonthItemId}
                            setSelectedMonthItemId={setSelectedMonthItemId}
                            id={id}
                            onOpenSelectObjectives={
                                kpiObjectiveMainId ? handleOpenSelectObjectives : undefined
                            }
                            handleGetDataTreeList={handleGetDataTreeList}
                            onDropToMonth={handleDropToMonth}
                            onToggleMonthItemDetail={handleToggleMonthItemDetail}
                            onGetDetailWork={handleGetDetailWork}
                                draftRequests={draftRequests}
                                draftRequestIds={movedRequestIds}
                                treeDataProp={finalTreeDataProp}
                                removedFromMainleft={removedFromMainleft}
                                onMergedTreeDataChange={setMergedTreeDataFromMainleft}
                                onMonthItemClick={setSelectedObjMonthItems}
                            />
                        </Box>

                        {/* Resizer Divider */}
                        <Box
                            onMouseDown={handleMouseDown}
                            style={{
                                width: '12px',
                                cursor: 'col-resize',
                                backgroundColor: 'transparent',
                                flexShrink: 0,
                                position: 'relative',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                '&:hover': {
                                    backgroundColor: '#e0e0e0'
                                }
                            }}
                        >
                            <Box style={{
                                width: '2px',
                                height: '40px',
                                backgroundColor: isResizing ? '#005FAF' : '#ccc',
                                borderRadius: '2px',
                                transition: 'background-color 0.2s'
                            }} />
                        </Box>

                        {/* Right Panel - ListWork */}
                        <Box
                            className='main-right rounded'
                            style={{
                                flex: 1,
                                minWidth: '300px',
                                width:
                                componentTypeNew === COMPONENT_TYPE.VIEW_DETAIL &&
                                    sidebarType === SIDEBAR_TYPE.HIDE
                                        ? '0px'
                                        : 'auto',
                                opacity:
                                componentTypeNew === COMPONENT_TYPE.VIEW_DETAIL &&
                                    sidebarType === SIDEBAR_TYPE.HIDE
                                        ? 0
                                        : 1,
                                pointerEvents:
                                componentTypeNew === COMPONENT_TYPE.VIEW_DETAIL &&
                                    sidebarType === SIDEBAR_TYPE.HIDE
                                        ? 'none'
                                        : 'auto',
                                padding:
                                componentTypeNew === COMPONENT_TYPE.VIEW_DETAIL &&
                                    sidebarType === SIDEBAR_TYPE.HIDE
                                        ? '0px'
                                        : '18px 18px 18px 16px',
                            }}
                        >
                            {
                                // Khai báo kế hoạch
                                [
                                    COMPONENT_TYPE.CREATE,
                                    COMPONENT_TYPE.CLONE,
                                    COMPONENT_TYPE.EDIT,
                                ].includes(componentTypeNew) && (
                                    <Box
                                        style={{
                                            display: sidebarType === SIDEBAR_TYPE.SECOND_FLOOR ? 'flex' : 'none',
                                            flexDirection: 'column',
                                            height: '100%',
                                            flex: 1,
                                            opacity: sidebarType === SIDEBAR_TYPE.SECOND_FLOOR ? 1 : 0,
                                            transition: 'opacity 0.2s ease-in-out',
                                        }}
                                    >
                                        <ListWork
                                            getWorkList={getWorkList}
                                            workListPageSize={WORK_LIST_PAGE_SIZE}
                                            resetPageToOneKey={resetListWorkPageKey}
                                            componentType={componentTypeNew}
                                            id={id}
                                            isReadOnly={isReadOnly}
                                            movedRequestIds={movedRequestIds}
                                            onDropToPool={handleDropToPool}
                                            draftRequests={draftRequests}
                                            planTimeFromQuery={queryParamsData.planTime}
                                            returnedToPool={returnedToPool}
                                            selectedMonthItemId={selectedMonthItemId}
                                            hasManualDragAction={hasManualDragAction}
                                            selectedObjMonthItems={selectedObjMonthItems}
                                        />
                                    </Box>
                                )
                            }

                            {
                                // Xem mục tiêu
                                [COMPONENT_TYPE.VIEW_TARGET, COMPONENT_TYPE.VIEW_DETAIL].includes(
                                    componentTypeNew
                                ) && (
                                    <Box
                                        style={{
                                            display: sidebarType === SIDEBAR_TYPE.SECOND_FLOOR ? 'block' : 'none',
                                            opacity: sidebarType === SIDEBAR_TYPE.SECOND_FLOOR ? 1 : 0,
                                            transition: 'opacity 0.2s ease-in-out',
                                        }}
                                    >
                                        <ViewTarget
                                            dataDetail={objectiveMonthItemDetail}
                                            isReadOnly={isReadOnly}
                                        />
                                    </Box>
                                )
                            }

                            <Box
                                style={{
                                    display: sidebarType === SIDEBAR_TYPE.THIRD_FLOOR ? 'block' : 'none',
                                    opacity: sidebarType === SIDEBAR_TYPE.THIRD_FLOOR ? 1 : 0,
                                    transition: 'opacity 0.2s ease-in-out',
                                }}
                            >
                                {
                                    // Xem công việc
                                    sidebarType === SIDEBAR_TYPE.THIRD_FLOOR && (
                                        <ViewWork 
                                            dataDetail={informationWork} 
                                            onClose={handleCloseViewWork}
                                        />
                                    )
                                }
                            </Box>
                        </Box>
                    </Box>
                    )}

                    <FooterCpn 
                        componentType={componentTypeNew} 
                        isReadOnly={isReadOnly}
                        handleEdit={handleEdit}
                        id={id}
                        collectPlanData={collectPlanData}
                        setIsLoadingSavePlan={setIsLoadingSavePlan}
                        handleAfterSave={handleAfterSave}
                        isPreviewMode={isPreviewMode}
                        onTogglePreview={() => setIsPreviewMode(!isPreviewMode)}
                        handleSubmitForApproval={handleSubmitForApproval}
                        hasAnyWork={hasAnyWork}
                        backUrl={location?.state?.backUrl}
                        upgrade={queryParamsData.upgrade}
                        planDataFromQuery={planDataFromQuery}
                    />
                </Box>
            </Box>

            {/* Popup chọn mục tiêu bổ sung */}
            <PopupSelectObjectives
                open={openPopupSelectObjectives}
                onClose={() => setOpenPopupSelectObjectives(false)}
                onConfirm={(ids, newlySelectedFull) => {
                    const normalizedIds = Array.isArray(ids) ? ids : [];
                    setSelectedAdditionalObjectiveIds(normalizedIds);

                    // Lưu raw objectives mới chọn để finalTreeDataProp merge vào tree.
                    // Không gọi lại API get_objective_month_item để tránh ghi đè.
                    // Mỗi lần confirm, newlySelectedFull đã chứa toàn bộ selection hiện tại
                    // (không bị locked), nên set thẳng thay vì accumulate.
                    setExtraTreeObjectives(
                        Array.isArray(newlySelectedFull) ? newlySelectedFull : []
                    );
                }}
                kpiObjectiveMainId={kpiObjectiveMainId}
                currentMonthlyPeriodId={currentMonthlyPeriodId}
                initialSelectedAdditionalObjectiveIds={initialSelectedAdditionalObjectiveIdsForPopup}
                lockedObjectiveMainIds={Array.isArray(baseAdditionalObjectiveIds) ? baseAdditionalObjectiveIds : []}
            />

            {/* Popup cảnh báo mục tiêu chưa gắn công việc */}
            <CommonDialog
                open={openWarningDialog}
                onClose={() => {
                    setOpenWarningDialog(false);
                    // Không clear objectivesWithoutWorkList để giữ highlight
                }}
                nameDialog=''
                title='Thông báo'
                icon={icons?.bigNoti}
                maxWidth='xs'
                paddingTitle='16px 16px 0 16px'
                contentPadding='0 24px'
                actionsPadding='0 24px 20px 24px'
                titleStyle={{
                    margin: '20px 0 10px 0',
                }}
                primaryButton={{
                    text: 'Tiếp tục',
                    variant: 'contained',
                    onClick: async () => {
                        setOpenWarningDialog(false);
                        const { createRequestCallback, errorCallback } = submitCallbacksRef.current;
                        if (createRequestCallback && errorCallback) {
                            await continueSubmitForApproval(createRequestCallback, errorCallback);
                            // Clear highlight sau khi trình hiệu lực thành công
                            setObjectivesWithoutWorkList([]);
                        }
                    },
                    width: '128px',
                }}
                secondaryButton={{
                    text: 'Không',
                    variant: 'outlined',
                    onClick: () => {
                        setOpenWarningDialog(false);
                        // Không clear objectivesWithoutWorkList để giữ highlight cho user biết
                    },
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
                        Vẫn còn mục tiêu chưa được khai báo kế hoạch, bạn có chắc chắn trình hiệu lực?
                    </Typography>
                </Box>
            </CommonDialog>

            <LoadingHelper
                openDialog={
                    isLoadingSecondFloor || 
                    isLoadingWork || 
                    isLoadingAfterAddWork || 
                    isLoadingDetail || 
                    isLoadingSavePlan
                }
                />
        </MainLayout>
    );
}
