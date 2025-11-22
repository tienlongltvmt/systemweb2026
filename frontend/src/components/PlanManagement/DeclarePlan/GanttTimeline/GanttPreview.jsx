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
 * @returns {Array} - Gantt tree format
 */
const transformToGanttFormat = (treeData, planPeriod = null) => {
    if (!treeData || !Array.isArray(treeData)) return [];
    const result = [];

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
                // Build assignee text với user_id.email
                const assigneeText = request.user_id?.email 
                    ? `${request.name_request || request.name} - ${request.user_id.email}`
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
                        assignee: assigneeText,
                        isStartedBeforePeriod: isStartedBeforePeriod, // Flag để hiển thị icon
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
            // Dùng start_date và to_date của kỳ lập kế hoạch
            let minDate = periodStart 
                ? periodStart.format('YYYY-MM-DD')
                : moment().format('YYYY-MM-DD');
            
            let maxDate = periodEnd 
                ? periodEnd.format('YYYY-MM-DD')
                : moment().format('YYYY-MM-DD');

            // Transform requests (chỉ lấy deadline >= now) - Level 2+
            const transformedRequests = transformRequests(monthItem.requests, 2);
            
            // Chỉ thêm month_item nếu còn request sau khi filter
            if (transformedRequests.length === 0) return;

            // Month item node (Level 1)
            const monthItemName = removeCodeFromName(monthItem.name);
            const monthNode = {
                id: `month-${monthItem.id}`,
                title: monthItemName, // Sidebar: không có mã số
                type: 'group',
                isExpanded: true,
                level: 1,
                task: {
                    id: `task-month-${monthItem.id}`,
                    title: monthItemName,
                    startDate: minDate,
                    endDate: maxDate,
                    assignee: monthItem.name, // Timeline: giữ nguyên mã số
                },
                children: transformedRequests
            };

            categoryMonthNodes.push(monthNode);
        });

        // Chỉ thêm category nếu có month_items sau khi filter
        if (categoryMonthNodes.length === 0) return;

        // Tính startDate và endDate cho category (Level 0)
        // Dùng start_date và to_date của kỳ lập kế hoạch
        const categoryStartDate = periodStart 
            ? periodStart.format('YYYY-MM-DD')
            : moment().format('YYYY-MM-DD');
        
        const categoryEndDate = periodEnd 
            ? periodEnd.format('YYYY-MM-DD')
            : moment().format('YYYY-MM-DD');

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

const GanttPreview = ({ 
    treeData = [], 
    planPeriod = null, 
    showDetailView = false, 
    selectedStaff = '', 
    onStaffChange = (value, label) => {},
    expandedState = null,
    onExpandChange = null
}) => {
    // Transform treeData sang format Gantt
    const ganttData = useMemo(() => {
        const transformed = transformToGanttFormat(treeData, planPeriod);
        return transformed;
    }, [treeData, planPeriod]);
    
    const [tree, setTree] = useState(ganttData);
    const [searchTerm, setSearchTerm] = useState('');

    // Update tree khi ganttData thay đổi, đồng bộ với expandedState từ parent
    React.useEffect(() => {
        if (expandedState) {
            // Đồng bộ isExpanded từ expandedState
            const syncExpandedState = (nodes) => {
                return nodes.map(node => {
                    // Extract ID gốc từ gantt ID (month-123 -> 123, request-456 -> 456)
                    const originalId = node.id.replace(/^(month|request|category)-/, '');
                    const isExpanded = expandedState[originalId] !== undefined 
                        ? expandedState[originalId] 
                        : node.isExpanded;
                    
                    return {
                        ...node,
                        isExpanded,
                        children: node.children ? syncExpandedState(node.children) : node.children
                    };
                });
            };
            setTree(syncExpandedState(ganttData));
        } else {
            setTree(ganttData);
        }
    }, [ganttData, expandedState]);

    const toggleNode = (nodeId) => {
        const toggleNodeRecursive = (nodes) => {
            return nodes.map((node) => {
                if (node.id === nodeId) {
                    const newExpandedState = !node.isExpanded;
                    
                    // Nếu có callback từ parent, gọi để đồng bộ state
                    if (onExpandChange) {
                        const originalId = nodeId.replace(/^(month|request|category)-/, '');
                        onExpandChange(prev => ({ ...prev, [originalId]: newExpandedState }));
                    }
                    
                    return { ...node, isExpanded: newExpandedState };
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
        <Box className='wrap-rounded rounded' style={{ height: '100%', padding: showDetailView ? '12px 0 12px 12px' : '12px', background: '#f6f6f6' }}>
            <Box className='gantt-container' style={{ height: '100%' }}>
                <GanttSidebar
                    tree={filteredTree}
                    onToggleNode={toggleNode}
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
                />
            </Box>
        </Box>
    );
};

export default GanttPreview;

