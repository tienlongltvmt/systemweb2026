import React, { useState, useMemo, useRef, useEffect } from 'react';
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
 * @returns {Array} - Gantt tree format
 */
const transformToGanttFormat = (treeData, planPeriod = null) => {
    if (!treeData || !Array.isArray(treeData)) return [];
    const result = [];

    // Helper: lấy min/max start/end từ danh sách node (đệ quy)
    const getMinMaxDates = (nodes) => {
        let min = null;
        let max = null;

        const scan = (list) => {
            if (!list || !Array.isArray(list)) return;
            list.forEach((node) => {
                if (!node || !node.task) return;
                const s = node.task.startDate ? moment(node.task.startDate) : null;
                const e = node.task.endDate ? moment(node.task.endDate) : null;
                if (s && s.isValid()) {
                    if (!min || s.isBefore(min)) min = s;
                }
                if (e && e.isValid()) {
                    if (!max || e.isAfter(max)) max = e;
                }
                if (node.children) scan(node.children);
            });
        };

        scan(nodes);
        return {
            minDate: min ? min.format('YYYY-MM-DD') : null,
            maxDate: max ? max.format('YYYY-MM-DD') : null,
        };
    };

    // Lấy start_date và to_date từ kỳ lập kế hoạch
    const periodStart = planPeriod?.start_date ? moment(planPeriod.start_date).startOf('day') : null;
    const periodEnd = planPeriod?.to_date ? moment(planPeriod.to_date).endOf('day') : null;

    // Helper: Transform requests đệ quy
    const transformRequests = (requests, level = 2) => {
        if (!requests || !Array.isArray(requests)) return [];
        
        const now = moment().startOf('day');
        
        return requests
            .filter(request => {
                // Chỉ filter request không có deadline
                if (!request.deadline_date) return false;
                return true;
            })
            .map(request => {
                // Start date: Ưu tiên date_assigned, không có thì lấy start_date của kỳ
                let startDate = request.date_assigned
                    ? moment(request.date_assigned)
                    : (periodStart ? periodStart.clone() : moment());
                
                // Check xem task có bắt đầu trước kỳ không (TRƯỚC KHI clamp)
                const isStartedBeforePeriod = periodStart && 
                    request.date_assigned && 
                    moment(request.date_assigned).isBefore(periodStart);
                
                // Clamp startDate vào kỳ: nếu < start_date → gán = start_date
                if (periodStart && startDate.isBefore(periodStart)) {
                    startDate = periodStart.clone();
                }
                
                // End date: Lấy deadline_date
                let endDate = request.deadline_date
                    ? moment(request.deadline_date)
                    : (periodEnd ? periodEnd.clone() : moment());
                
                // Clamp endDate vào kỳ: nếu > to_date → gán = to_date
                if (periodEnd && endDate.isAfter(periodEnd)) {
                    endDate = periodEnd.clone();
                }

                const hasChildren = request.children && request.children.length > 0;
                // Build assignee text với user_id.name
                const assigneeText = request.user_id?.name 
                    ? `${request.name_request || request.name} - ${request.user_id.name}`
                    : (request.name_request || request.name);

                const node = {
                    id: `request-${request.id}`,
                    title: `${request.name} - ${request.name_request}`,
                    type: hasChildren ? 'group' : 'task',
                    isExpanded: true,
                    level: level,
                    task: {
                        id: `task-${request.id}`,
                        title: `${request.name} - ${request.name_request}`,
                        startDate: startDate.format('YYYY-MM-DD'),
                        endDate: endDate.format('YYYY-MM-DD'),
                        // Lưu date_assigned gốc
                        date_assigned: request.date_assigned 
                            ? moment(request.date_assigned).format('YYYY-MM-DD') 
                            : null,
                        assignee: assigneeText,
                        isStartedBeforePeriod: isStartedBeforePeriod, // Flag để hiển thị icon
                        requestProgress: request?.request_progress || 0, // Progress percentage
                        stateCode: request?.state?.code || '', // State code để check completed
                        stateName: request?.state?.name || '', // State name để hiển thị
                        stateLabelColor: request?.state?.light_mode?.label_color || '', // Màu chữ trạng thái
                        stateBgColor: request?.state?.light_mode?.bg_color || '', // Màu nền trạng thái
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
                    }
                };

                if (hasChildren) {
                    // Đệ quy cho children, cũng sẽ bị filter
                    const filteredChildren = transformRequests(request.children, level + 1);
                    if (filteredChildren.length > 0) {
                        node.children = filteredChildren;
                    }
                }

                return node;
            });
    };

    // Loop qua categories (Mục tiêu năm - Level 0)
    treeData.forEach(category => {
        if (!category.month_items || category.month_items.length === 0) return;

        const categoryMonthNodes = [];
        const now = moment().startOf('day');

        // Loop qua month_items (Mục tiêu tháng - Level 1)
        category.month_items.forEach(monthItem => {
            if (!monthItem.requests || monthItem.requests.length === 0) return;

            // Tính min startDate và max endDate cho month_item
            // Transform requests (chỉ lấy deadline >= now) - Level 2+
            const transformedRequests = transformRequests(monthItem.requests, 2);
            
            // Chỉ thêm month_item nếu còn request sau khi filter
            if (transformedRequests.length === 0) return;

            // Month item node (Level 1)
            const monthItemName = removeCodeFromName(monthItem.name);
            const { minDate: monthMin, maxDate: monthMax } = getMinMaxDates(transformedRequests);
            const monthStart = monthMin || (periodStart ? periodStart.format('YYYY-MM-DD') : moment().format('YYYY-MM-DD'));
            const monthEnd = monthMax || (periodEnd ? periodEnd.format('YYYY-MM-DD') : moment().format('YYYY-MM-DD'));

            const monthNode = {
                id: `month-${monthItem.id}`,
                title: monthItemName, // Sidebar: không có mã số
                type: 'group',
                isExpanded: true,
                level: 1,
                task: {
                    id: `task-month-${monthItem.id}`,
                    title: monthItemName,
                    startDate: monthStart,
                    endDate: monthEnd,
                    assignee: monthItem.name, // Timeline: giữ nguyên mã số
                },
                children: transformedRequests
            };

            categoryMonthNodes.push(monthNode);
        });

        // Chỉ thêm category nếu có month_items sau khi filter
        if (categoryMonthNodes.length === 0) return;

        // Tính startDate và endDate cho category (Level 0) theo min/max của month_items
        const { minDate: categoryMin, maxDate: categoryMax } = getMinMaxDates(categoryMonthNodes);
        const categoryStartDate = categoryMin || (periodStart ? periodStart.format('YYYY-MM-DD') : moment().format('YYYY-MM-DD'));
        const categoryEndDate = categoryMax || (periodEnd ? periodEnd.format('YYYY-MM-DD') : moment().format('YYYY-MM-DD'));

        // Category node (Level 0)
        const categoryName = removeCodeFromName(category.name);
        const categoryNode = {
            id: `category-${category.id}`,
            title: categoryName, // Sidebar: không có mã số
            type: 'group',
            isExpanded: true,
            level: 0,
            task: {
                id: `task-category-${category.id}`,
                title: categoryName,
                startDate: categoryStartDate,
                endDate: categoryEndDate,
                assignee: category.name, // Timeline: giữ nguyên mã số
            },
            children: categoryMonthNodes
        };

        result.push(categoryNode);
    });

    return result;
};

const GanttPreview = ({ treeData = [], planPeriod = null }) => {
    // Transform treeData sang format Gantt
    const ganttData = useMemo(() => {
        const transformed = transformToGanttFormat(treeData, planPeriod);
        return Array.isArray(transformed) ? transformed : [];
    }, [treeData, planPeriod]);
    
    const [tree, setTree] = useState(() => Array.isArray(ganttData) ? ganttData : []);
    const [searchTerm, setSearchTerm] = useState('');
    
    // Wrapper để đảm bảo searchTerm luôn là string
    const handleSearchChange = React.useCallback((val) => {
        const safeVal = val != null ? String(val) : '';
        setSearchTerm(safeVal);
    }, []);

    // Update tree khi ganttData thay đổi
    React.useEffect(() => {
        setTree(Array.isArray(ganttData) ? ganttData : []);
    }, [ganttData]);

    const toggleNode = (nodeId) => {
        const toggleNodeRecursive = (nodes) => {
            return nodes.map((node) => {
                if (node.id === nodeId) {
                    return { ...node, isExpanded: !node.isExpanded };
                }
                if (node.children) {
                    return {
                        ...node,
                        children: toggleNodeRecursive(node.children),
                    };
                }
                return node;
            });
        };

        setTree(toggleNodeRecursive(tree));
    };

    /**
     * Filter tree dựa trên searchTerm
     * Tìm kiếm trong: node.title, node.task.assignee
     * Logic: Nếu tìm thấy match ở bất kỳ level nào, giữ lại toàn bộ cấu trúc parent
     */
    const filteredTree = useMemo(() => {
        if (!searchTerm || !searchTerm.trim()) {
            return Array.isArray(tree) ? tree : [];
        }

        if (!tree || !Array.isArray(tree)) return [];

        const searchTermLower = searchTerm.toLowerCase().trim();

        // Helper: Check xem node có match không (bao gồm cả children)
        const nodeMatches = (node) => {
            if (!node) return false;
            
            const titleMatch = node.title?.toLowerCase()?.includes(searchTermLower) || false;
            const assigneeMatch = node.task?.assignee?.toLowerCase()?.includes(searchTermLower) || false;
            
            // Check children nếu có
            if (node.children && Array.isArray(node.children) && node.children.length > 0) {
                const childrenMatch = node.children.some(child => child && nodeMatches(child));
                return titleMatch || assigneeMatch || childrenMatch;
            }
            
            return titleMatch || assigneeMatch;
        };

        // Helper: Filter nodes (bao gồm cả children)
        const filterNodes = (nodes) => {
            if (!nodes || !Array.isArray(nodes)) return [];
            
            return nodes
                .filter(node => node != null) // Loại bỏ null/undefined trước
                .map(node => {
                    // Nếu có children, filter children trước
                    let filteredChildren = [];
                    if (node.children && Array.isArray(node.children) && node.children.length > 0) {
                        filteredChildren = filterNodes(node.children);
                    }
                    
                    // Check xem node có match không
                    const nodeMatch = nodeMatches(node);
                    
                    // Giữ lại node nếu:
                    // - Node match, hoặc
                    // - Có children match (sau khi filter)
                    if (nodeMatch || filteredChildren.length > 0) {
                        const childrenToKeep = filteredChildren.length > 0 
                            ? filteredChildren 
                            : (Array.isArray(node.children) ? node.children : []);
                        return {
                            ...node,
                            children: childrenToKeep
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

    // Refs để sync scroll dọc giữa sidebar-content và gantt-body
    const sidebarContentRef = useRef(null);
    const ganttBodyRef = useRef(null);

    // Đồng bộ scroll dọc giữa sidebar và gantt body
    useEffect(() => {
        const sidebar = sidebarContentRef.current;
        const ganttBody = ganttBodyRef.current;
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
    }, []);

    return (
        <Box id='review-gantt-chart' className='wrap-rounded rounded' style={{ height: '100%', padding: '12px', background: '#f6f6f6' }}>
            <Box className='gantt-container' style={{ height: '100%' }}>
                <GanttSidebar
                    tree={filteredTree}
                    onToggleNode={toggleNode}
                    searchTerm={searchTerm}
                    onSearchChange={handleSearchChange}
                    sidebarContentRef={sidebarContentRef}
                />

                <GanttTimeline
                    tree={filteredTree}
                    startDate={timelineStart} 
                    endDate={timelineEnd}
                    ganttBodyRef={ganttBodyRef}
                />
            </Box>
        </Box>
    );
};

export default GanttPreview;

