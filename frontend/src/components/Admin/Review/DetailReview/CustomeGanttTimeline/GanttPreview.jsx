import React, { useState, useMemo } from 'react';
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
    const periodEnd = planPeriod?.to_date ? moment(planPeriod.to_date).endOf('day') : null;

    // Helper: Transform requests đệ quy
    const transformRequests = (requests, level = 1, expandedState = {}, monthItemId) => {
        if (!requests || !Array.isArray(requests)) return [];
        
        const now = moment().startOf('day');
        
        return requests.map(request => {
                const hasChildren = request.children && request.children.length > 0;
                
                // Skip if no valid dates and no children
                if (!request.deadline_date && !request.date_assigned && !hasChildren) return null;
                
                // Start date: Ưu tiên date_assigned, không có thì lấy start_date của kỳ
                let startDate = request.date_assigned
                    ? moment(request.date_assigned)
                    : (periodStart ? periodStart.clone() : moment());
                
                // End date: Lấy deadline_date
                let endDate = request.deadline_date
                    ? moment(request.deadline_date)
                    : (periodEnd ? periodEnd.clone() : moment());
                
                // Check xem task có bắt đầu trước kỳ không (TRƯỚC KHI clamp)
                const isStartedBeforePeriod = periodStart && 
                    request.date_assigned && 
                    moment(request.date_assigned).isBefore(periodStart);
                
                // Clamp startDate vào kỳ: nếu < start_date → gán = start_date
                if (periodStart && startDate.isBefore(periodStart)) {
                    startDate = periodStart.clone();
                }
                
                // Clamp endDate vào kỳ: nếu > to_date → gán = to_date
                if (periodEnd && endDate.isAfter(periodEnd)) {
                    endDate = periodEnd.clone();
                }
                // Build assignee text với user_id.email
                const assigneeText = request.user_id?.name;

                const isExpanded = expandedState[request.id] === true;
                const node = {
                    id: request.id,
                    title: `${request.name} - ${request.name_request}`,
                    type: hasChildren ? 'group' : 'task',
                    isExpanded: isExpanded,
                    level: level,
                    task: {
                        id: request.id,
                        title: request.name_request,
                        startDate: startDate.format('YYYY-MM-DD'),
                        endDate: endDate.format('YYYY-MM-DD'),
                        displayEndDate: endDate.format('DD/MM/YYYY'),
                        assignee: assigneeText,
                        assigneeId: request.user_id?.id,
                        isStartedBeforePeriod: isStartedBeforePeriod, // Flag để hiển thị icon
                        canCheckDetail: !hasChildren,
                        stateName: request?.state?.name || '',
                        stateCode: request?.state?.code || '',
                        stateLabelColor: request?.state?.light_mode?.label_color || '',
                        stateBgColor: request?.state?.light_mode?.bg_color || '',
                        requestProgress: request?.request_progress || 0,
                        monthItemId,
                    },
                };

                if (hasChildren) {
                    // Đệ quy cho children
                    node.children = transformRequests(request.children, level + 1, expandedState, monthItemId);
                }

                return node;
            }).filter(node => node !== null);
    };

    // Loop qua categories (Mục tiêu năm - Level 0)
    treeData.forEach(category => {
        if (!category.month_items || category.month_items.length === 0) return;

        // Loop qua month_items (Mục tiêu tháng - Level 0 - bỏ category level)
        category.month_items.forEach(monthItem => {
            if (!monthItem.requests || monthItem.requests.length === 0) return;

            // Transform requests first
            const transformedRequests = transformRequests(monthItem.requests, 1, expandedState, monthItem.id);
            
            // Calculate min/max dates from actual requests
            let minDate = monthItem.date_assigned 
                ? moment(monthItem.date_assigned).format('YYYY-MM-DD')
                : (periodStart ? periodStart.format('YYYY-MM-DD') : moment().format('YYYY-MM-DD'));
            
            let maxDate = monthItem.deadline_date 
                ? moment(monthItem.deadline_date).format('YYYY-MM-DD')
                : (periodEnd ? periodEnd.format('YYYY-MM-DD') : moment().format('YYYY-MM-DD'));
            
            // Chỉ thêm month_item nếu còn request sau khi filter
            if (transformedRequests.length === 0) return;

            // Month item node (Level 0 - bỏ category level)
            const monthItemName = removeCodeFromName(monthItem.name);
            const isMonthExpanded = expandedState[monthItem.id] === true;
            const monthNode = {
                id: monthItem.id,
                title: monthItemName, // Sidebar: không có mã số
                type: 'group',
                isExpanded: isMonthExpanded,
                level: 0,
                task: {
                    id: monthItem.id,
                    startDate: minDate,
                    endDate: maxDate,
                    canCheckDetail: false
                },
                children: transformedRequests
            };

            result.push(monthNode);
        });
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
    departmentInfo = null
}) => {
    // Transform treeData sang format Gantt
    const tree = useMemo(() => {
        console.log('GanttPreview expandedState:', expandedState);
        const result = transformToGanttFormat(treeData, planPeriod, expandedState || {});
        console.log('GanttPreview transformed tree:', JSON.stringify(result, null, 2));
        return result;
    }, [treeData, planPeriod, expandedState]);
    
    const [searchTerm, setSearchTerm] = useState('');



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
                />

                <GanttTimeline
                    tree={filteredTree}
                    startDate={timelineStart} 
                    endDate={timelineEnd}
                    showDetailView={showDetailView}
                    selectedStaff={selectedStaff}
                    onStaffChange={onStaffChange}
                    rowHeight={rowHeight}
                    ganttBodyRef={ganttBodyRef}
                    onGanttScroll={onGanttScroll}
                    departmentInfo={departmentInfo}
                />
            </Box>
        </Box>
    );
};

export default GanttPreview;

