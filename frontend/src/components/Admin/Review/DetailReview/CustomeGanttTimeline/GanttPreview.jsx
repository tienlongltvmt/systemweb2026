import React, { useMemo, useState, useRef, useEffect } from 'react';
import { GanttSidebar } from './GanttSidebar';
import { GanttTimeline } from './GanttTimeline';
import './index.scss';
import { Box } from '@material-ui/core';
import moment from 'moment';

/**
 * Loại bỏ mã số khỏi tên (ví dụ: "MT.30000002.2027.00.01. R&D và Phát triển đối tác" -> "R&D và Phát triển đối tác")
 * @param {string} name - Tên có thể chứa mã số
 * @returns {string} - Tên đã loại bỏ mã số
 */
const removeCodeFromName = (name) => {
    if (!name) return '';
    // Nếu không bắt đầu bằng MT. thì trả về nguyên bản
    if (!name.startsWith('MT.')) return name;
    
    // Tìm vị trí khoảng trắng đầu tiên sau mã số (sau dấu chấm cuối cùng của mã số)
    // Pattern: MT. theo sau bởi các số và dấu chấm, kết thúc bằng dấu chấm và khoảng trắng
    const match = name.match(/^MT\.[\d.]+\.\s+/);
    if (match) {
        return name.substring(match[0].length).trim();
    }
    
    // Fallback: Tìm khoảng trắng đầu tiên sau "MT." và lấy phần sau
    const spaceIndex = name.indexOf(' ', 3); // Bắt đầu tìm từ vị trí 3 (sau "MT.")
    if (spaceIndex > 0) {
        return name.substring(spaceIndex + 1).trim();
    }
    
    return name; // Nếu không tìm thấy thì trả về nguyên bản
};

/**
 * Transform treeData từ Mainleft sang format Gantt Chart
 * @param {Array} treeData - Data từ mergedTreeData (category > month_items > requests)
 * @param {Object} planPeriod - {start_date, to_date} từ monthly_period_id
 * @param {Object} expandedState - State của expanded items
 * @returns {Array} - Gantt tree format
 */
const transformToGanttFormat = (treeData, planPeriod = null, expandedState = {}) => {
    if (!treeData || !Array.isArray(treeData)) return [];
    const result = [];

    // Lấy start_date và to_date từ kỳ lập kế hoạch
    const periodStart = planPeriod?.start_date ? moment(planPeriod.start_date).startOf('day') : null;
    const periodEnd = planPeriod?.to_date ? moment(planPeriod.to_date).startOf('day') : null;

    // Helper: Transform requests đệ quy
    const transformRequests = (requests, level = 1, expandedState = {}, monthItemId) => {
        if (!requests || !Array.isArray(requests)) return [];
        
        const now = moment().startOf('day');
        
        return requests.map(request => {
                const hasChildren =
                    (request.children && request.children.length > 0) || request.has_child === true;
                
                // Skip only if no dates AND no children
                if (!request.date_assigned && !request.deadline_date && !hasChildren) return null;
                
                // Parse dates
                const assignedDate = request.date_assigned ? moment(request.date_assigned) : null;
                const deadlineDate = request.deadline_date ? moment(request.deadline_date) : null;
                
                // Check if task is completely outside the period
                const isCompletelyOutside = 
                    (periodEnd && assignedDate && assignedDate.isAfter(periodEnd)) ||
                    (periodStart && deadlineDate && deadlineDate.isBefore(periodStart));
                
                // Skip only if no dates AND no children
                // Keep nodes that are outside period to maintain alignment
                if (!request.date_assigned && !request.deadline_date && !hasChildren) {
                    return null;
                }
                
                // Determine startDate
                let startDate;
                if (assignedDate) {
                    // Nếu date_assigned nằm trong khoảng start-end thì hiển thị từ date_assigned
                    // Nếu date_assigned nằm trước start thì bắt đầu từ start
                    startDate = (periodStart && assignedDate.isBefore(periodStart)) 
                        ? periodStart.clone() 
                        : assignedDate.clone();
                } else {
                    // Không có date_assigned thì bắt đầu từ start
                    startDate = periodStart ? periodStart.clone() : moment();
                }
                
                // Check xem task có bắt đầu trước kỳ không
                const isStartedBeforePeriod = periodStart && assignedDate && assignedDate.isBefore(periodStart);
                
                // Determine endDate
                let endDate;
                if (deadlineDate) {
                    endDate = (periodEnd && deadlineDate.isAfter(periodEnd)) 
                        ? periodEnd.clone() 
                        : deadlineDate.clone();
                } else {
                    endDate = periodEnd ? periodEnd.clone() : startDate.clone();
                }
                const task = {
                    taskId: request.taskId,
                    id: request.id,
                    title: request.name_request,
                    displayType: request.display_type || request.type,
                    type: request.type || request.display_type,
                    isParent: hasChildren,
                    has_child: request.has_child,
                    startDate: startDate.format('YYYY-MM-DD'),
                    endDate: endDate.format('YYYY-MM-DD'),
                    displayEndDate: endDate.format('DD/MM/YYYY'),
                    deadlineDate: request.deadline_date ? moment(request.deadline_date).format('DD/MM/YYYY') : null,
                    assignee: request.user_id?.name,
                    assigneeId: request.user_id?.id,
                    isStartedBeforePeriod: isStartedBeforePeriod, // Flag để hiển thị icon
                    isOutsidePeriod: isCompletelyOutside, // Flag to hide task bar
                    canCheckDetail: !hasChildren,
                    stateName: request?.state?.name || '',
                    stateCode: request?.state?.code || '',
                    stateLabelColor: request?.state?.light_mode?.label_color || '',
                    stateBgColor: request?.state?.light_mode?.bg_color || '',
                    requestProgress: request?.request_progress || 0,
                    monthItemId,
                    kpiId: request.kpiData?.id,
                    kpiName: request.kpiData?.name,
                    reportId: request.reportData?.id,
                    reportName: request.reportData?.name,
                    user_id: request.user_id, // Lưu user_id để hiển thị avatar
                    can_edit: request.can_edit,
                    // Lưu thông tin request gốc để hiển thị trong tooltip
                    requestData: {
                        id: request.id, // ID của request để mở detail
                        code: request.name, // Mã công việc (ID)
                        name: request.name_request, // Tên công việc
                        user: request.user_id, // Thông tin người thực hiện (có thể có avatar)
                        dateAssigned: request.date_assigned 
                            ? moment(request.date_assigned).format('YYYY-MM-DD') 
                            : null,
                        deadlineDate: request.deadline_date 
                            ? moment(request.deadline_date).format('YYYY-MM-DD') 
                            : null,
                    }
                };

                const isExpanded = expandedState[request.id] === true;
                const node = {
                    id: request.id,
                    title: `${request.name} - ${request.name_request}`,
                    type: hasChildren ? 'group' : 'task',
                    isExpanded: isExpanded,
                    level: level,
                    task: task
                };

                if (hasChildren) {
                    // Đệ quy cho children
                    node.children = transformRequests(request.children, level + 1, expandedState, monthItemId);
                }

                return node;
            }).filter(node => node !== null);
    };

    // Loop qua month_items (treeData đã là mảng các month items)
    treeData.forEach(monthItem => {
        // Transform requests first
        const transformedRequests = monthItem.requests && monthItem.requests.length > 0
            ? transformRequests(monthItem.requests, 1, expandedState, monthItem.obj_month_item_id)
            : [];

        // Remove duplicates by id
        const uniqueRequests = [];
        const seenIds = new Set();
        transformedRequests.forEach(req => {
            if (!seenIds.has(req.id)) {
                seenIds.add(req.id);
                uniqueRequests.push(req);
            }
        });

        // Calculate min/max dates - only if has children
        let minDate = null;
        let maxDate = null;
        if (uniqueRequests.length > 0) {
            // Calculate min/max dates from actual requests
            minDate = monthItem.date_assigned 
                ? moment(monthItem.date_assigned).format('YYYY-MM-DD')
                : (periodStart ? periodStart.format('YYYY-MM-DD') : moment().format('YYYY-MM-DD'));
            
            maxDate = monthItem.deadline_date 
                ? moment(monthItem.deadline_date).format('YYYY-MM-DD')
                : (periodEnd ? periodEnd.format('YYYY-MM-DD') : moment().format('YYYY-MM-DD'));
        }

        // Month item node (Level 0)
        const monthItemName = removeCodeFromName(monthItem.obj_month_item_name);
        const isMonthExpanded = expandedState[monthItem.obj_month_item_id] === true;
        
        const monthNode = {
            id: monthItem.obj_month_item_id,
            title: monthItemName,
            type: 'group',
            isExpanded: isMonthExpanded,
            level: 0,
            task: {
                id: monthItem.obj_month_item_id,
                title: monthItemName,
                startDate: minDate,
                endDate: maxDate,
                deadlineDate: maxDate ? moment(maxDate).format('DD/MM/YYYY') : null,
                canCheckDetail: false,
                requestProgress: 0,
                stateName: '',
                stateBgColor: '#F5F5F5',
                stateLabelColor: '#151515',
            },
            children: uniqueRequests
        };

        result.push(monthNode);
    });

    return result;
};

const GanttPreview = ({ 
    treeData = [], 
    planPeriod = null, 
    showDetailView = false, 
    selectedStaff = '', 
    onStaffChange = (value, label) => {},
    expandedState = null,
    onExpandChange = null,
    rowHeight = 49,
    ganttBodyRef = null,
    onGanttScroll = null,
    reqAssignData = null,
    onTaskUpdate = null
}) => {
    // Transform treeData sang format Gantt
    const tree = useMemo(() => {
        const result = transformToGanttFormat(treeData, planPeriod, expandedState || {});
        return result;
    }, [treeData, planPeriod, expandedState]);
    
    const [searchTerm, setSearchTerm] = useState('');

    // Refs để sync scroll dọc giữa sidebar-content và gantt-body
    const sidebarContentRef = useRef(null);
    const ganttBodyRefInternal = useRef(null);
    const actualGanttBodyRef = ganttBodyRef || ganttBodyRefInternal;

    // Đồng bộ scroll dọc giữa sidebar và gantt body
    useEffect(() => {
        const sidebar = sidebarContentRef.current;
        const ganttBody = actualGanttBodyRef.current;
        if (!sidebar || !ganttBody) return;

        let isSyncing = false;

        const handleSidebarScroll = () => {
            if (isSyncing) return;
            isSyncing = true;
            ganttBody.scrollTop = sidebar.scrollTop;
            requestAnimationFrame(() => { isSyncing = false; });
        };

        const handleGanttBodyScroll = () => {
            if (isSyncing) return;
            isSyncing = true;
            sidebar.scrollTop = ganttBody.scrollTop;
            requestAnimationFrame(() => { isSyncing = false; });
        };

        sidebar.addEventListener('scroll', handleSidebarScroll);
        ganttBody.addEventListener('scroll', handleGanttBodyScroll);

        return () => {
            sidebar.removeEventListener('scroll', handleSidebarScroll);
            ganttBody.removeEventListener('scroll', handleGanttBodyScroll);
        };
    }, [actualGanttBodyRef]);

    /**
     * Filter tree dựa trên searchTerm
     * Tìm kiếm trong: node.title, node.task.assignee
     * Logic: Nếu tìm thấy match ở bất kỳ level nào, giữ lại toàn bộ cấu trúc parent
     */
    const filteredTree = useMemo(() => {
        if (!searchTerm || !searchTerm.trim()) {
            return tree;
        }

        if (!tree || !Array.isArray(tree)) return tree;

        const searchTermLower = searchTerm.toLowerCase().trim();

        // Helper: Check xem node có match không (bao gồm cả children)
        const nodeMatches = (node) => {
            const titleMatch = node.title?.toLowerCase().includes(searchTermLower);
            const assigneeMatch = node.task?.assignee?.toLowerCase().includes(searchTermLower);
            
            // Check children nếu có
            if (node.children && node.children.length > 0) {
                const childrenMatch = node.children.some(child => nodeMatches(child));
                return titleMatch || assigneeMatch || childrenMatch;
            }
            
            return titleMatch || assigneeMatch;
        };

        // Helper: Filter nodes (bao gồm cả children)
        const filterNodes = (nodes) => {
            if (!nodes || !Array.isArray(nodes)) return [];
            
            return nodes
                .map(node => {
                    // Nếu có children, filter children trước
                    let filteredChildren = [];
                    if (node.children && node.children.length > 0) {
                        filteredChildren = filterNodes(node.children);
                    }
                    
                    // Check xem node có match không
                    const nodeMatch = nodeMatches(node);
                    
                    // Giữ lại node nếu:
                    // - Node match, hoặc
                    // - Có children match (sau khi filter)
                    if (nodeMatch || filteredChildren.length > 0) {
                        return {
                            ...node,
                            children: filteredChildren.length > 0 ? filteredChildren : node.children
                        };
                    }
                    return null;
                })
                .filter(node => node !== null);
        };

        return filterNodes(tree);
    }, [tree, searchTerm]);

    // Tính startDate và endDate cho timeline
    // Dùng start_date và to_date từ kỳ lập kế hoạch
    const { timelineStart, timelineEnd } = useMemo(() => {
        if (planPeriod?.start_date && planPeriod?.to_date) {
            // Dùng kỳ lập kế hoạch làm timeline
            return {
                timelineStart: moment(planPeriod.start_date).format('YYYY-MM-DD'),
                timelineEnd: moment(planPeriod.to_date).format('YYYY-MM-DD')
            };
        }
        
        // Fallback: Tính từ data (logic cũ)
        const allStartDates = [];
        const allEndDates = [];
        
        const collectAllDates = (nodes) => {
            nodes.forEach(node => {
                if (node.task) {
                    if (node.task.startDate) {
                        allStartDates.push(moment(node.task.startDate));
                    }
                    if (node.task.endDate) {
                        allEndDates.push(moment(node.task.endDate));
                    }
                }
                if (node.children) {
                    collectAllDates(node.children);
                }
            });
        };
        
        collectAllDates(filteredTree);
        
        if (allStartDates.length === 0 || allEndDates.length === 0) {
            return {
                timelineStart: moment().format('YYYY-MM-DD'),
                timelineEnd: moment().add(30, 'days').format('YYYY-MM-DD')
            };
        }
        
        const minStartDate = moment.min(allStartDates);
        const maxEndDate = moment.max(allEndDates);
        
        return {
            timelineStart: minStartDate.format('YYYY-MM-DD'),
            timelineEnd: maxEndDate.format('YYYY-MM-DD')
        };
    }, [filteredTree, planPeriod]);

    return (
        <Box id='detail-review-gantt-chart' className='wrap-rounded rounded' style={{ height: '100%', padding: showDetailView ? '0 0 0 12px' : '12px', background: '#f6f6f6' }}>
            <Box className='gantt-container' style={{ height: '100%' }}>
                <GanttSidebar
                    tree={filteredTree}
                    onToggleNode={() => {}}
                    searchTerm={searchTerm}
                    onSearchChange={setSearchTerm}
                    sidebarContentRef={sidebarContentRef}
                />

                <GanttTimeline
                    tree={filteredTree}
                    startDate={timelineStart} 
                    endDate={timelineEnd}
                    showDetailView={showDetailView}
                    selectedStaff={selectedStaff}
                    onStaffChange={onStaffChange}
                    rowHeight={rowHeight}
                    ganttBodyRef={actualGanttBodyRef}
                    onGanttScroll={onGanttScroll}
                    reqAssignData={reqAssignData}
                    onTaskUpdate={onTaskUpdate}
                />
            </Box>
        </Box>
    );
};

export default GanttPreview;

