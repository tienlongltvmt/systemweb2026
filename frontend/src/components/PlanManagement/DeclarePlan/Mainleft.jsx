/**
 * Mainleft Component - Cây mục tiêu và công việc
 * 
 * Props:
 * - draftRequests: Object { [monthItemId]: [requests...] } - Draft requests chưa save
 * - draftRequestIds: Set<id> - IDs trong draftRequests (để hiển thị icon drag)
 * - onDropToMonth: Function - Handler khi drop từ ListWork sang
 * 
 * Chức năng:
 * 1. Hiển thị tree: Category > MonthItem > Requests (có thể có children)
 * 2. Merge draftRequests vào treeData từ API
 * 3. Hỗ trợ kéo thả draft items về ListWork
 * 4. Draft items có icon drag handle (6 chấm xám)
 * 5. Tự động expand parent khi drop child vào
 * 
 * Cấu trúc:
 * - Category (na10, ne) - expandedCategories
 *   - MonthItem (gggg) - expandedMonthItems  
 *     - Request (GV.25.002064) - expandedRequests
 *       - Children (GV.25.002065)
 */

import React, { useEffect, useState, useRef, useCallback } from 'react';
import { Box, Typography, Collapse, Tooltip } from '@material-ui/core';
import { icons } from '@assets/index';
import getIconByType from '@helpers/DisplayIconByType';
import { getUserInfoAruze } from '@commons/storage';
import InputSearchOutline from '@commons/InputSearchOutline';
import ButtonIconText from '@commons/Button/ButtomIconText';
import { useDispatch, useSelector } from 'react-redux';
import { deleteJobsAction } from '@services/actions/planList';
import CommonDialog from '@newCommon/Dialog';
import useToggle from '@newCommon/useToggle';
import { MdUnfoldMore, MdUnfoldLess } from 'react-icons/md';
import moment from 'moment';

export default function Mainleft(props) {
    const {
        onDropToMonth,
        onToggleMonthItemDetail,
        id = 0,
        onGetDetailWork,
        handleGetDataTreeList,
        componentType,
        isReadOnly,
        setSelectedMonthItemId,
        selectedMonthItemId,
        draftRequests = {},
        draftRequestIds = new Set(),
        treeDataProp, // TreeData từ parent (mappedTreeData)
        removedFromMainleft = new Set(), // Set IDs đã bị kéo về ListWork
        onMergedTreeDataChange, // Callback để expose mergedTreeData lên parent
        objectivesWithoutWorkIds = [], // Danh sách IDs mục tiêu chưa gắn công việc (để highlight)
        onMonthItemClick, // Callback khi click vào level 2 (monthItem) - truyền obj_month_items data
        onOpenSelectObjectives, // Mở popup chọn mục tiêu (kỳ khác) — chỉ truyền khi có kpi_objective_main_id
    } = props;
    
    // Ở CREATE mode (không có id), cho phép kéo tất cả items
    const isCreateMode = !id;
    const userInfo = getUserInfoAruze();
    const dispatch = useDispatch();

    const [expandedCategories, setExpandedCategories] = useState([]); // Các category đang mở (na10, ne, ...)
    const [expandedMonthItems, setExpandedMonthItems] = useState([]); // Các month_item đang mở (gggg, ...)
    const [expandedRequests, setExpandedRequests] = useState({}); // Các request (task cha) đang mở
    const [searchText, setSearchText] = useState('');
    const [jobSelected, setJobSelected] = useState('');
    const [openDeletePlanModal, setOpenDeletePlanModal] = useToggle();
    const [isAllExpanded, setIsAllExpanded] = useState(false); // Track trạng thái expand all
    const [mainLeftWidth, setMainLeftWidth] = useState(null); // Width bảng trái để giới hạn text + ellipsis
    const mainLeftRef = useRef(null);
    const hasInitialized = useRef(false); // Track xem đã init lần đầu chưa
    const [mainLeftMaxHeight, setMainLeftMaxHeight] = useState(520);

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
            const calculatedMaxHeight = viewportHeightPx - totalOffset - 168;
            setMainLeftMaxHeight(calculatedMaxHeight < 332 ? 530 : calculatedMaxHeight);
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
    const treeDataFromRedux = useSelector((state) => state?.planList?.treeData); // Data từ API (Redux)
    const countUpdateJobs = useSelector((state) => state?.planList?.countUpdateJobs);
    
    // Dùng treeDataProp từ parent (nếu có), fallback về Redux
    const treeData = treeDataProp || treeDataFromRedux;

    /**
     * Merge draftRequests vào treeData để hiển thị
     * draftRequests: Object { [monthItemId]: [request1, request2, ...] }
     * - Merge draft requests với existing requests
     * - Tránh duplicate bằng cách check ID
     * - Filter removedFromMainleft để ẩn các requests đã kéo về ListWork
     * - Return: treeData đã merge với draft và filter removedFromMainleft
     */
    const mergedTreeData = React.useMemo(() => {
        if (!treeData || !Array.isArray(treeData)) return treeData;

        // Helper: Filter removedFromMainleft đệ quy với format "monthItemId:requestId"
        // QUAN TRỌNG: không được mutate `req.children` vì `treeDataProp` có thể bị dùng lại ở nơi khác.
        // Nếu mutate, khi kéo qua lại (trái -> phải -> trái) children có thể bị mất vĩnh viễn trong session.
        const filterRemovedRequests = (requests, monthItemId) => {
            if (!Array.isArray(requests)) return [];
            return requests.reduce((acc, req) => {
                if (!req || !req.id) return acc;
                const key = `${monthItemId}:${req.id}`;
                if (removedFromMainleft.has(key)) return acc;

                const nextChildren =
                    req.children && Array.isArray(req.children)
                        ? filterRemovedRequests(req.children, monthItemId)
                        : req.children;

                acc.push({
                    ...req,
                    ...(req.children ? { children: nextChildren } : {}),
                });
                return acc;
            }, []);
        };

        const merged = treeData.map((category) => ({
            ...category,
            month_items: (category.month_items || []).map((monthItem) => {
                const draftRequestsForMonth = draftRequests[monthItem.id] || [];
                const existingRequests = monthItem.requests || [];
                
                // Filter removedFromMainleft cho draftRequests với format "monthItemId:requestId"
                const filteredDraftRequests = filterRemovedRequests(draftRequestsForMonth, monthItem.id);
                
                // Filter removedFromMainleft cho existingRequests với format "monthItemId:requestId"
                const filteredExistingRequests = filterRemovedRequests(existingRequests, monthItem.id);
                
                // Merge draft requests với existing requests, tránh duplicate
                // Nếu parent đã tồn tại trong existingRequests, merge children từ draftRequests
                const existingIds = new Set(filteredExistingRequests.map((r) => r.id));
                const mergedRequests = [...filteredExistingRequests];
                
                filteredDraftRequests.forEach((dr) => {
                    if (existingIds.has(dr.id)) {
                        // Parent đã tồn tại → merge children
                        const existingIndex = mergedRequests.findIndex(r => r.id === dr.id);
                        if (existingIndex >= 0) {
                            const existingRequest = mergedRequests[existingIndex];
                            const existingChildIds = new Set(
                                (existingRequest.children || []).map(c => c.id)
                            );
                            
                            // Merge children từ draft request
                            const mergedChildren = [...(existingRequest.children || [])];
                            if (dr.children && Array.isArray(dr.children)) {
                                dr.children.forEach(child => {
                                    if (!existingChildIds.has(child.id)) {
                                        mergedChildren.push(child);
                                        existingChildIds.add(child.id);
                                    }
                                });
                            }
                            
                            mergedRequests[existingIndex] = {
                                ...existingRequest,
                                ...dr, // Preserve các thuộc tính từ draft (như isNewJobDrag)
                                children: mergedChildren
                            };
                        }
                    } else {
                        // Parent chưa tồn tại → thêm mới
                        mergedRequests.push(dr);
                        existingIds.add(dr.id);
                    }
                });
                
                return {
                    ...monthItem,
                    requests: mergedRequests,
                };
            }),
        }));

        return merged;
    }, [treeData, draftRequests, removedFromMainleft]);

    /**
     * Filter tree data dựa trên searchText (client-side search)
     * Chỉ search theo mục tiêu cấp 2 (monthItem), không search theo công việc (request)
     * Nếu tìm thấy match ở monthItem, giữ lại toàn bộ cấu trúc (category, monthItem, và tất cả requests)
     */
    const filteredTreeData = React.useMemo(() => {
        if (!searchText || !searchText.trim()) {
            return mergedTreeData;
        }

        if (!mergedTreeData || !Array.isArray(mergedTreeData)) return mergedTreeData;

        const searchTermLower = searchText.toLowerCase().trim();

        // Helper: lọc requests theo keyword, đồng thời kiểm tra match ở level thấp nhất
        const filterRequestsBySearch = (requests) => {
            if (!Array.isArray(requests)) return [];
            return requests.reduce((acc, req) => {
                const code = (req?.name || '').toLowerCase();
                const title = (req?.name_request || '').toLowerCase();
                const childFiltered = filterRequestsBySearch(req.children || []);
                const isMatch =
                    (code && code.includes(searchTermLower)) ||
                    (title && title.includes(searchTermLower));
                if (isMatch || childFiltered.length > 0) {
                    acc.push({
                        ...req,
                        children: childFiltered,
                    });
                }
                return acc;
            }, []);
        };

        // Filter tree data - tìm trong name của category, monthItem và các request
        return mergedTreeData
            .map(category => {
                const categoryNameMatch = (category?.name || '')
                    .toLowerCase()
                    .includes(searchTermLower);

                const filteredMonthItems = (category.month_items || []).reduce((acc, monthItem) => {
                    const monthItemNameMatch = monthItem?.name
                        ?.toLowerCase()
                        .includes(searchTermLower);
                    const filteredRequests = filterRequestsBySearch(monthItem?.requests || []);
                    if (monthItemNameMatch) {
                        acc.push(monthItem); // Giữ nguyên toàn bộ khi tên monthItem match
                    } else if (filteredRequests.length > 0) {
                        acc.push({
                            ...monthItem,
                            requests: filteredRequests,
                        });
                    }
                    return acc;
                }, []);
                
                if (categoryNameMatch) {
                    return {
                        ...category,
                        month_items: category.month_items || [],
                    };
                }

                if (filteredMonthItems.length > 0) {
                    return {
                        ...category,
                        month_items: filteredMonthItems
                    };
                }
                return null;
            })
            .filter(category => category !== null);
    }, [mergedTreeData, searchText]);

    // Đo width bảng trái để giới hạn text và hiển thị ellipsis khi quá width
    useEffect(() => {
        const el = mainLeftRef.current;
        if (!el) return;
        const ro = new ResizeObserver((entries) => {
            for (const entry of entries) {
                const w = entry.contentRect?.width;
                if (typeof w === 'number') setMainLeftWidth(w);
            }
        });
        ro.observe(el);
        setMainLeftWidth(el.getBoundingClientRect().width);
        return () => ro.disconnect();
    }, []);

    // Expose mergedTreeData lên parent để dùng cho GanttPreview
    useEffect(() => {
        if (onMergedTreeDataChange && typeof onMergedTreeDataChange === 'function') {
            onMergedTreeDataChange(mergedTreeData);
        }
    }, [mergedTreeData, onMergedTreeDataChange]);

    useEffect(() => {
        if (!selectedMonthItemId || !treeData?.length) return;

        if(countUpdateJobs > 0) return;

        for (const category of treeData) {
            const foundMonthItem = category.month_items?.find(
                (item) => item.id === selectedMonthItemId
            );
            if (foundMonthItem) {
                setExpandedCategories((prev) =>
                    prev.includes(category.id) ? prev : [...prev, category.id]
                );
                setExpandedMonthItems((prev) =>
                    prev.includes(selectedMonthItemId) ? prev : [...prev, selectedMonthItemId]
                );
                break;
            }
        }
    }, [selectedMonthItemId, treeData, countUpdateJobs]);

    // Handler khi onChange search text - logic giống GanttSidebar (chỉ update state, không gọi API)
    const handleSearchChange = React.useCallback((val) => {
        setSearchText(val || '');
    }, []);

    const toggleCategory = (category) => {
        const hasChildren = Array.isArray(category?.month_items) && category.month_items.length > 0;
        if (!hasChildren) return;
        const id = category.id;
        setExpandedCategories((prev) =>
            prev.includes(id) ? prev.filter((pid) => pid !== id) : [...prev, id]
        );
    };

    const toggleMonthItem = (child) => {
        const id = child?.id;
        setSelectedMonthItemId(child?.id);
        
        // Gọi callback để lưu thông tin obj_month_items khi click vào row level 2
        if (typeof onMonthItemClick === 'function') {
            onMonthItemClick(child);
        }
        
        setExpandedMonthItems((prev) => {
            const isCurrentlyOpen = prev.includes(id);
            const next = isCurrentlyOpen ? prev.filter((itemId) => itemId !== id) : [...prev, id];
            if (!isCurrentlyOpen && typeof onToggleMonthItemDetail === 'function') {
                onToggleMonthItemDetail(child);
            }
            return next;
        });
    };

    /**
     * Hàm chung để expand tất cả các cấp
     */
    const expandAll = React.useCallback(() => {
        if (!mergedTreeData || !Array.isArray(mergedTreeData)) return;
        
        // Expand tất cả categories
        const allCategoryIds = mergedTreeData.map(cat => cat.id);
        setExpandedCategories(allCategoryIds);
        
        // Expand tất cả monthItems
        const allMonthItemIds = [];
        mergedTreeData.forEach(cat => {
            cat.month_items?.forEach(month => {
                allMonthItemIds.push(month.id);
            });
        });
        setExpandedMonthItems(allMonthItemIds);
        
        // Expand tất cả requests có children
        const allRequestsWithChildren = {};
        const findRequestsWithChildren = (requests) => {
            requests?.forEach(req => {
                if (req.children && req.children.length > 0) {
                    allRequestsWithChildren[req.id] = true;
                    // Đệ quy cho children
                    findRequestsWithChildren(req.children);
                }
            });
        };
        mergedTreeData.forEach(cat => {
            cat.month_items?.forEach(month => {
                findRequestsWithChildren(month.requests);
            });
        });
        setExpandedRequests(allRequestsWithChildren);
        setIsAllExpanded(true);
    }, [mergedTreeData]);

    /**
     * Hàm chung để collapse tất cả các cấp
     */
    const collapseAll = React.useCallback(() => {
        setExpandedCategories([]);
        setExpandedMonthItems([]);
        setExpandedRequests({});
        setIsAllExpanded(false);
    }, []);

    // Tự động mở tất cả items khi vào màn hình lần đầu
    useEffect(() => {
        // Chỉ chạy 1 lần khi mergedTreeData có data lần đầu tiên
        if (hasInitialized.current || !mergedTreeData || 
            !Array.isArray(mergedTreeData) || mergedTreeData.length === 0) return;
        
        // Sau khi thêm mới/xóa => tăng countUpdateJobs => ko set lại
        if (countUpdateJobs > 0) return;

        // Dùng hàm chung expandAll để đảm bảo đồng nhất
        expandAll();
        hasInitialized.current = true;
    }, [mergedTreeData, countUpdateJobs, expandAll]);

    const getDetailWork = (job) => {
        if (typeof onGetDetailWork === 'function') {
            onGetDetailWork(job);
        }
    };

    /**
     * Toggle mở/đóng dropdown của request (task cha)
     */
    const toggleRequest = (requestId) => {
        setExpandedRequests(prev => ({
            ...prev,
            [requestId]: !prev[requestId]
        }));
    };


    /**
     * Toggle expand/collapse tất cả các cấp
     */
    const toggleExpandAll = () => {
        if (isAllExpanded) {
            collapseAll();
        } else {
            expandAll();
        }
    };

    /**
     * Tách code và name từ text có format: "MT.30000002.2027.00.01. R&D và Phát triển đối tác"
     * Trả về: { displayName: "R&D và Phát triển đối tác", fullText: fullText }
     */
    const extractDisplayName = (fullText) => {
        if (!fullText) return { displayName: '', fullText: '' };
        
        // Pattern: CODE. NAME hoặc CODE NAME
        // Tìm pattern code (có nhiều dấu chấm và số, kết thúc bằng dấu chấm và khoảng trắng hoặc chỉ dấu chấm)
        const codePattern = /^([A-Z]{2,}\.[\d.]+\.?)\s*(.+)$/;
        const match = fullText.match(codePattern);
        
        if (match) {
            const code = match[1].trim();
            const name = match[2].trim();
            return {
                displayName: name || fullText, // Nếu không có name, dùng fullText
                fullText: fullText
            };
        }
        
        // Nếu không match pattern, trả về fullText
        return {
            displayName: fullText,
            fullText: fullText
        };
    };

    /**
     * Tự động mở dropdown của request khi drop từ ListWork
     * Dùng khi kéo task con → cần mở parent để hiển thị child
     */
    const autoExpandRequest = (requestId) => {
        setExpandedRequests(prev => ({
            ...prev,
            [requestId]: true
        }));
    };

    /**
     * Giữ month_item (gggg) mở sau khi drop
     * Tránh bị đóng lại do re-render
     */
    const keepMonthItemOpen = (monthItemId) => {
        setExpandedMonthItems((prev) => {
            if (!prev.includes(monthItemId)) {
                return [...prev, monthItemId];
            }
            return prev;
        });
    };

    const findNodeParentOfJobs = (data, requestId) => {
        const searchInRequests = (requests) => {
            for (const request of requests) {
                if (request.id === requestId) {
                    return true;
                }
                // Tìm trong children
                if (request.children && request.children.length > 0) {
                    if (searchInRequests(request.children)) {
                        return true;
                    }
                }
            }
            return false;
        };

        for (const category of data) {
            for (const monthItem of category.month_items || []) {
                if (searchInRequests(monthItem.requests || [])) {
                        return monthItem.id;
                }
            }
        }
        return null;
    };

    const onDeleteJob = (job) => {
        const parentIdOfJob = findNodeParentOfJobs(mergedTreeData, job?.id);
        setSelectedMonthItemId(parentIdOfJob);
        setJobSelected(job);
        setOpenDeletePlanModal();
    };

    const handleConfirmDeletePlan = () => {
        const params = {
            login: userInfo.login,
            params: {
                objective_month_item_id: selectedMonthItemId,
                plan_id: Number(id),
                request_id: jobSelected?.id,
                kpi_id: jobSelected?.kpi_data?.kpi_id?.id,
            },
        };

        const callback = () => {
            setOpenDeletePlanModal();
            handleGetDataTreeList();
        };
        dispatch(deleteJobsAction({ params, callback }));
    };

    /**
     * Format tooltip text cho task
     * Format: "Mã công việc - Deadline: dd/mm/yyyy - Đơn vị thực hiện: xxxxxxxxxxxxxxxxxxxxxxxxxx"
     * @param {Object} job - Request/task object
     * @returns {string} - Tooltip text
     */
    const formatTaskTooltip = (job) => {
        if (!job) return '';
        
        // Mã công việc
        const taskCode = job?.name || '';
        
        // Deadline
        let deadlineText = '';
        if (job?.deadline_date) {
            const deadline = moment(job.deadline_date);
            if (deadline.isValid()) {
                deadlineText = `Deadline: ${deadline.format('DD/MM/YYYY')}`;
            }
        }
        
        // Đơn vị thực hiện
        let unitText = '';
        // Lấy từ assign_department.name
        const unitName = job?.assign_department?.name || '';
        if (unitName) {
            unitText = `Đơn vị thực hiện: ${unitName}`;
        }
        
        // Kết hợp các phần theo format: "Mã công việc - Deadline: dd/mm/yyyy - Đơn vị thực hiện: ..."
        const result = [];
        if (taskCode && deadlineText) {
            result.push(`${taskCode} - ${deadlineText}`);
        } else if (taskCode) {
            result.push(taskCode);
        } else if (deadlineText) {
            result.push(deadlineText);
        }
        
        if (unitText) {
            result.push(unitText);
        }
        
        return result.join(' - ');
    };

    /**
     * Render request (task) với khả năng kéo thả và hiển thị children đệ quy
     * @param {Object} job - Request/task cần render
     * @param {number} childId - ID của month_item chứa request này
     * @param {number} level - Cấp độ (0: root, 1: con, 2: cháu, ...)
     * @param {number} idx - Index trong array
     * @param {Object} parentRequestInMonth - Parent request (nếu có)
     * @param {boolean} isParentDraft - Parent có phải là draft không
     * @param {boolean} isParentDisabled - Parent có bị disable không
     */
    const renderRequest = (
        job, childId, level = 0, idx, 
        parentRequestInMonth = null, isParentDraft = false, isParentDisabled = false,
        monthItem = null // Mục tiêu kế hoạch (month item) chứa công việc này - dùng để chọn đúng mục tiêu khi click công việc
    ) => {
        const hasChildren = job?.children && job.children.length > 0;
        const isExpanded = expandedRequests[job.id];
        
        // Check xem request này có trong draftRequests của monthId không
        const draftRequestsForMonth = draftRequests[childId] || [];
        const isInDraftRequests = draftRequestsForMonth.some(r => r.id === job.id);
        
        // Item là draft (có icon kéo thả + có thể kéo về ListWork) nếu:
        // 1. Chính nó có trong draftRequestIds HOẶC
        // 2. Nó nằng trong draftRequests của month này HOẶC
        // 3. Parent của nó là draft HOẶC
        // 4. Parent trực tiếp có trong draftRequestIds HOẶC
        // 5. CREATE mode (tất cả items đều xem như draft) (bỏ logic ngày 9/12 2h20)
        const isDraft = draftRequestIds.has(job.id) || 
                        isInDraftRequests || 
                        isParentDraft ||
                        (parentRequestInMonth && draftRequestIds.has(parentRequestInMonth.id));
        
        // Check xem có phải người tạo không
        // Chỉ người tạo mới có quyền kéo thả (kể cả draft)
        const isCreatedByCurrentUser = !job.item_create_uid || 
                                       !job.item_create_uid.id || 
                                       job.item_create_uid.id === userInfo?.uid;
        
        // Logic kéo thả dựa trên source_item_id và isNewJobDrag:
        // - Nếu isNewJobDrag = true => luôn cho phép kéo (task được kéo từ ListWork)
        // - Nếu source_item_id khác false => không cho kéo thả
        // - Nếu source_item_id là false:
        //   + Nếu user hiện tại là item_create_uid => cho kéo thả
        //   + Nếu user hiện tại không phải item_create_uid => không cho kéo thả
        const isNewJobDrag = job.isNewJobDrag === true; // Task được kéo từ ListWork (bên phải)
        const sourceItemIdIsFalse = job.source_item_id === false;
        const hasSourceItemId = !sourceItemIdIsFalse;
        
        // Disable kéo thả nếu:
        // 1. isReadOnly = true (chế độ chỉ đọc) HOẶC
        // 2. Parent bị disabled HOẶC
        // 3. is_from_child_plan = true (công việc từ kế hoạch con) HOẶC
        // 4. (KHÔNG phải CREATE mode) VÀ (KHÔNG phải isNewJobDrag) VÀ 
        //    (source_item_id khác false HOẶC (source_item_id là false NHƯNG user hiện tại không phải người tạo))
        // Lưu ý: CREATE mode (không có id) → Cho phép kéo tất cả items
        // Lưu ý: isNewJobDrag = true → Luôn cho phép kéo (task từ ListWork)
        const isDisabled = isReadOnly ||
                          isParentDisabled ||
                          job.is_from_child_plan === true ||
                          (!isCreateMode && !isNewJobDrag && (
                              hasSourceItemId ||
                              (sourceItemIdIsFalse && !isCreatedByCurrentUser)
                          ));

        const tooltipText = formatTaskTooltip(job);
        
        return (
            <React.Fragment key={job.id || idx}>
                <Box
                    className='grand-child-item flex-title'
                    style={{ 
                        paddingLeft: level > 0 ? `${level * 24}px` : '0',
                        cursor: isDisabled ? 'not-allowed' : 'default',
                        overflow: 'hidden'
                    }}
                    title={tooltipText}
                    draggable={!isDisabled}
                    onDragStart={(e) => {
                        if (isDisabled) {
                            e.preventDefault();
                            return;
                        }
                        const dragData = {
                                source: 'month',
                                request: job,
                                monthId: childId,
                                isDraft: isDraft,
                                parentRequestInMonth: parentRequestInMonth,
                        };
                        e.dataTransfer.setData('application/json', JSON.stringify(dragData));
                    }}
                    onTouchStart={(e) => {
                        if (isDisabled) {
                            e.preventDefault();
                            return;
                        }
                        e.preventDefault();
                        const dragData = JSON.stringify({
                            source: 'month',
                            request: job,
                            monthId: childId,
                            isDraft: isDraft,
                            parentRequestInMonth: parentRequestInMonth,
                        });
                        e.target.setAttribute('data-drag', dragData);
                        e.target.style.opacity = '0.5';
                    }}
                    onTouchMove={(e) => {
                        if (isDisabled) {
                            e.preventDefault();
                            return;
                        }
                        e.preventDefault();
                    }}
                    onTouchEnd={(e) => {
                        if (isDisabled) {
                            e.preventDefault();
                            return;
                        }
                        e.preventDefault();
                        e.target.style.opacity = '1';
                    }}
                >
                    <Box
                        style={{
                            position: 'relative',
                            display: 'flex',
                            gap: '8px',
                            alignItems: 'center',
                            flex: '1',
                            minWidth: 0
                        }}
                    >
                        {/* Icon kéo thả cho draft items - Ẩn nếu disabled */}
                        {isDraft && !isDisabled && (
                            <svg
                                width='15'
                                height='22'
                                viewBox='0 0 15 22'
                                fill='none'
                                xmlns='http://www.w3.org/2000/svg'
                                style={{ cursor: 'move', flexShrink: 0 }}
                            >
                                <path
                                    d='M4.8383 0.52124H4.79762C4.21904 0.52124 3.75 0.990275 3.75 1.56886C3.75 2.14744 4.21904 2.61648 4.79762 2.61648H4.8383C5.41689 2.61648 5.88592 2.14744 5.88592 1.56886C5.88592 0.990275 5.41689 0.52124 4.8383 0.52124Z'
                                    fill='#87909C'
                                />
                                <path
                                    d='M10.1777 0.52124H10.137C9.55839 0.52124 9.08936 0.990275 9.08936 1.56886C9.08936 2.14744 9.55839 2.61648 10.137 2.61648H10.1777C10.7562 2.61648 11.2253 2.14744 11.2253 1.56886C11.2253 0.990275 10.7562 0.52124 10.1777 0.52124Z'
                                    fill='#87909C'
                                />
                                <path
                                    d='M4.8383 6.80615H4.79762C4.21904 6.80615 3.75 7.27519 3.75 7.85377C3.75 8.43236 4.21904 8.90139 4.79762 8.90139H4.8383C5.41689 8.90139 5.88592 8.43236 5.88592 7.85377C5.88592 7.27519 5.41689 6.80615 4.8383 6.80615Z'
                                    fill='#87909C'
                                />
                                <path
                                    d='M10.1777 6.80615H10.137C9.55839 6.80615 9.08936 7.27519 9.08936 7.85377C9.08936 8.43236 9.55839 8.90139 10.137 8.90139H10.1777C10.7562 8.90139 11.2253 8.43236 11.2253 7.85377C11.2253 7.27519 10.7562 6.80615 10.1777 6.80615Z'
                                    fill='#87909C'
                                />
                                <path
                                    d='M4.8383 13.0911H4.79762C4.21904 13.0911 3.75 13.5601 3.75 14.1387C3.75 14.7173 4.21904 15.1863 4.79762 15.1863H4.8383C5.41689 15.1863 5.88592 14.7173 5.88592 14.1387C5.88592 13.5601 5.41689 13.0911 4.8383 13.0911Z'
                                    fill='#87909C'
                                />
                                <path
                                    d='M10.1777 13.0911H10.137C9.55839 13.0911 9.08936 13.5601 9.08936 14.1387C9.08936 14.7173 9.55839 15.1863 10.137 15.1863H10.1777C10.7562 15.1863 11.2253 14.7173 11.2253 14.1387C11.2253 13.5601 10.7562 13.0911 10.1777 13.0911Z'
                                    fill='#87909C'
                                />
                                <path
                                    d='M4.8383 19.376H4.79762C4.21904 19.376 3.75 19.845 3.75 20.4236C3.75 21.0022 4.21904 21.4712 4.79762 21.4712H4.8383C5.41689 21.4712 5.88592 21.0022 5.88592 20.4236C5.88592 19.845 5.41689 19.376 4.8383 19.376Z'
                                    fill='#87909C'
                                />
                                <path
                                    d='M10.1777 19.376H10.137C9.55839 19.376 9.08936 19.845 9.08936 20.4236C9.08936 21.0022 9.55839 21.4712 10.137 21.4712H10.1777C10.7562 21.4712 11.2253 21.0022 11.2253 20.4236C11.2253 19.845 10.7562 19.376 10.1777 19.376Z'
                                    fill='#87909C'
                                />
                            </svg>
                        )}

                        {hasChildren ? (
                            <svg
                                width='16'
                                height='16'
                                viewBox='0 0 16 16'
                                fill='none'
                                xmlns='http://www.w3.org/2000/svg'
                                style={{ 
                                    cursor: 'pointer',
                                    transform: isExpanded ? 'rotate(90deg)' : 'rotate(0deg)',
                                    transition: 'transform 0.2s',
                                    flexShrink: 0
                                }}
                                onClick={(e) => {
                                    e.stopPropagation();
                                    toggleRequest(job.id);
                                }}
                            >
                                <path
                                    d='M6 4L10 8L6 12'
                                    stroke='#87909C'
                                    strokeWidth='2'
                                    strokeLinecap='round'
                                    strokeLinejoin='round'
                                />
                            </svg>
                        ) : (
                            level > 0 && <Box style={{ width: '16px', flexShrink: 0 }} />
                        )}

                        <img
                            src={getIconByType(job?.type)}
                            alt={job?.type || '#'}
                            style={{ 
                                flexShrink: 0
                            }}
                        />

                        {(() => {
                            const workName = job?.name_request || '';
                            const implementer = job?.user_id?.name || '';
                            
                            // Tạo displayText: chỉ nối với " - " nếu cả 2 đều có giá trị
                            let displayText = '';
                            if (workName && implementer) {
                                displayText = `${workName} - ${implementer}`;
                            } else if (workName) {
                                displayText = workName;
                            } else if (implementer) {
                                displayText = implementer;
                            }
                            
                            const needsTruncate = displayText.length > 50;

                            // Tạo tooltipText: chỉ nối với " - " những phần có giá trị
                            const tooltipParts = [];
                            if (workName) tooltipParts.push(workName);
                            if (job?.name) tooltipParts.push(job.name);
                            if (implementer) tooltipParts.push(implementer);
                            const tooltipText = tooltipParts.join(' - ');

                            return (
                                <Box
                                    onClick={() => {
                                        // Khi chọn công việc con => chọn mục tiêu kế hoạch tương ứng (UX)
                                        if (setSelectedMonthItemId && childId) {
                                            setSelectedMonthItemId(childId);
                                        }
                                        if (onMonthItemClick && monthItem) {
                                            onMonthItemClick(monthItem);
                                        }
                                        getDetailWork(job);
                                    }}
                                    onTouchEnd={(e) => {
                                        e.stopPropagation();
                                        if (setSelectedMonthItemId && childId) {
                                            setSelectedMonthItemId(childId);
                                        }
                                        if (onMonthItemClick && monthItem) {
                                            onMonthItemClick(monthItem);
                                        }
                                        getDetailWork(job);
                                    }}
                                    style={{
                                        display: 'flex',
                                        alignItems: 'center',
                                        gap: '4px',
                                        flex: 1,
                                        minWidth: 0,
                                        cursor: isDisabled ? 'not-allowed' : 'pointer',
                                        overflow: 'hidden',
                                        maxWidth: mainLeftWidth != null
                                            ? Math.max(0, mainLeftWidth - (level * 24) - 80)
                                            : undefined
                                    }}
                                >
                                    <Typography 
                                        style={{ 
                                            color: isDisabled ? '#515E71' : '#005FAF',
                                            fontWeight: 500,
                                            fontSize: '12px',
                                            overflow: 'hidden',
                                            textOverflow: 'ellipsis',
                                            whiteSpace: 'nowrap',
                                            maxWidth: '100%',
                                            minWidth: 0
                                        }}
                                        title={needsTruncate ? tooltipText : ''}
                                    >
                                        {displayText}
                                    </Typography>
                                </Box>
                            );
                        })()}
                    </Box>
                </Box>

                {hasChildren && isExpanded && (
                    <Box>
                        {job.children.map((childJob, childIdx) => 
                            renderRequest(
                                childJob, 
                                childId, 
                                level + 1, 
                                childIdx, 
                                job, 
                                isDraft,        // isParentDraft
                                isDisabled,     // isParentDisabled - Pass disabled state xuống children
                                monthItem       // Truyền xuống để click công việc con vẫn chọn đúng mục tiêu
                            )
                        )}
                    </Box>
                )}
            </React.Fragment>
        );
    };

    return (
        <>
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
                        Bạn có muốn xóa công việc này không?
                    </Typography>
                </Box>
            </CommonDialog>

            <Box className='main-left rounded' ref={mainLeftRef} style={{height: '100%'}}>
                <Box style={{ 
                    marginBottom: 12,
                    display: 'flex',
                    flexWrap: 'wrap',
                    gap: '8px',
                    alignItems: 'center',
                    rowGap: 8,
                }}>
                    {/* minWidth: 0 để ô search không chiếm hết width và đẩy nút ra ngoài viewport */}
                    <Box style={{ flex: '1 1 120px', minWidth: 0 }}>
                        <InputSearchOutline
                            value={searchText || ''}
                            setValue={(val) => handleSearchChange && handleSearchChange(val)}
                            handleOnChange={(val) => handleSearchChange && handleSearchChange(val)}
                            handleSearch={() => { 
                                if (handleGetDataTreeList) {
                                    handleGetDataTreeList(searchText);
                                }
                            }}
                            placeholder='Chi tiết kế hoạch/Mục tiêu/Công việc'
                            isShowSearchIcon={true}
                        />
                    </Box>

                    {!isReadOnly && onOpenSelectObjectives && (
                        <Box style={{ flexShrink: 0, display: 'flex', alignItems: 'center' }}>
                            <ButtonIconText
                                iconSvg={icons.iconPlusBlue}
                                style={{
                                    alignItems: 'center',
                                    width: 'auto',
                                    minWidth: '152px',
                                    height: 'unset',
                                    padding: '8px 16px',
                                    background: 'transparent',
                                    borderRadius: '50px',
                                    border: '1px solid #005FAF',
                                    whiteSpace: 'nowrap',
                                }}
                                styleTitle={{
                                    color: '#005FAF',
                                    fontSize: '12px',
                                    fontWeight: '500',
                                    marginLeft: '8px',
                                    whiteSpace: 'nowrap',
                                }}
                                iconStyle={{
                                    width: 18,
                                    height: 18,
                                }}
                                title='Chọn mục tiêu'
                                onClick={onOpenSelectObjectives}
                            />
                        </Box>
                    )}
                    
                    {/* Button Expand/Collapse All */}
                    <Box
                        onClick={toggleExpandAll}
                        style={{
                            cursor: 'pointer',
                            padding: '6px',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            flexShrink: 0
                        }}
                        title={isAllExpanded ? 'Đóng tất cả' : 'Mở tất cả'}
                    >
                        {isAllExpanded ? (
                            <MdUnfoldLess size={24} color='#005FAF' />
                        ) : (
                            <MdUnfoldMore size={24} color='#005FAF' />
                        )}
                    </Box>
                </Box>

                <Box
                    className='list-item'
                    style={{
                        height: '100%',
                        maxHeight: `${mainLeftMaxHeight}px`,
                        overflowY: 'auto',
                    }}
                >
                    {filteredTreeData?.map((item) => {
                        const categoryDisplay = extractDisplayName(item.name);
                        const hasMonthItems = Array.isArray(item?.month_items) && item.month_items.length > 0;
                        return (
                        <Box className='parent-item' key={item.id}>
                            <Typography
                                className='title flex-title'
                                onClick={() => toggleCategory(item)}
                            >
                                {hasMonthItems && (
                                    expandedCategories.includes(item.id) ? (
                                        <img
                                            src={icons?.ArrowDownBlack}
                                            className='arrow-icon'
                                            alt='arrow down'
                                        />
                                    ) : (
                                        <img
                                            src={icons?.altArrowRight}
                                            className='arrow-icon'
                                            alt='arrow right'
                                        />
                                    )
                                )}
                                {!hasMonthItems && (
                                    <Box style={{ width: '24px', flexShrink: 0 }} />
                                )}
                                <span
                                    style={{
                                        display: '-webkit-box',
                                        WebkitLineClamp: 3,
                                        WebkitBoxOrient: 'vertical',
                                        overflow: 'hidden',
                                        textOverflow: 'ellipsis',
                                        wordBreak: 'break-word',
                                        width: '100%',
                                    }}
                                    title={categoryDisplay.fullText}
                                >
                                    {categoryDisplay.displayName}
                                </span>
                            </Typography>

                            <Collapse
                                in={expandedCategories.includes(item.id)}
                                className='child-list'
                            >
                                {item?.month_items?.map((child) => {
                                    const requests = Array.isArray(child?.requests)
                                        ? child.requests
                                        : [];
                                    const hasRequests = requests.length > 0;
                                    const isOpen = expandedMonthItems.includes(child.id);
                                    const monthItemDisplay = extractDisplayName(child.name);
                                    const periodDesc = child?.monthly_period_id?.description || '';
                                    return (
                                        <Box
                                            key={child.id}
                                            onDragOver={(e) => e.preventDefault()}
                                            onDrop={(e) => {
                                                onDropToMonth && onDropToMonth(
                                                    e, child.id, autoExpandRequest, keepMonthItemOpen
                                                );
                                            }}
                                            onTouchStart={(e) => e.preventDefault()}
                                            onTouchMove={(e) => e.preventDefault()}
                                        >
                                            <Typography
                                                className='child-item flex-title'
                                                onClick={() => toggleMonthItem(child)}
                                                style={{
                                                    backgroundColor: selectedMonthItemId === child.id 
                                                        ? '#005FAF' 
                                                        : (objectivesWithoutWorkIds.includes(child.id) ? '#FFF3CD' : undefined),
                                                    color: selectedMonthItemId === child.id ? '#fff' : undefined,
                                                    borderRadius: selectedMonthItemId === child.id ? '12px' : undefined,
                                                    padding: selectedMonthItemId === child.id ? '11px 12px' : undefined,
                                                    border: objectivesWithoutWorkIds.includes(child.id) && selectedMonthItemId !== child.id
                                                        ? '2px solid #FFC107' 
                                                        : undefined,
                                                    transition: 'all 0.2s ease'
                                                }}
                                            >
                                                {hasRequests && (
                                                    isOpen ? (
                                                        <img
                                                            src={icons?.ArrowDownBlack}
                                                            className='arrow-icon'
                                                            alt='arrow down'
                                                            style={{
                                                                filter: selectedMonthItemId === child.id ? 'brightness(0) invert(1)' : 'none'
                                                            }}
                                                        />
                                                    ) : (
                                                        <img
                                                            src={icons?.altArrowRight}
                                                            className='arrow-icon'
                                                            alt='arrow right'
                                                            style={{
                                                                filter: selectedMonthItemId === child.id ? 'brightness(0) invert(1)' : 'none'
                                                            }}
                                                        />
                                                    )
                                                )}
                                                {!hasRequests && (
                                                    <Box style={{ width: '24px', flexShrink: 0 }} />
                                                )}
                                                <span
                                                    style={{
                                                        display: '-webkit-box',
                                                        WebkitLineClamp: 3,
                                                        WebkitBoxOrient: 'vertical',
                                                        overflow: 'hidden',
                                                        textOverflow: 'ellipsis',
                                                        wordBreak: 'break-word',
                                                        width: '100%',
                                                    }}
                                                    title={periodDesc ? `${monthItemDisplay.fullText} - ${periodDesc}` : monthItemDisplay.fullText}
                                                >
                                                    {monthItemDisplay.displayName}
                                                    {periodDesc && (
                                                        <span style={{ color: selectedMonthItemId === child.id ? 'rgba(255,255,255,0.75)' : '#87909C' }}>
                                                            {' - '}{periodDesc}
                                                        </span>
                                                    )}
                                                </span>
                                            </Typography>

                                            <Collapse in={isOpen} className='grand-child-list'>
                                                {requests.map((job, idx) => renderRequest(job, child.id, 0, idx, null, false, false, child))}
                                            </Collapse>
                                        </Box>
                                    );
                                })}
                            </Collapse>
                        </Box>
                    );
                    })}
                </Box>
            </Box>
        </>
    );
}
