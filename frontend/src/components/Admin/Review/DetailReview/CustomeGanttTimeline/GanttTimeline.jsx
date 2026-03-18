import React, { useMemo, useRef, useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { useForm } from 'react-hook-form';
import { useParams, useLocation } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { createReviewDetailAction, getEmployeeWorkDetail } from '@services/actions/requestAssign';
import SelectWithPagination from '@commons/Pagination/components/SelectWithPagination';
import TaskDialog from '@components/Admin/Review/DetailReview/TaskDialog';
import './index.scss';
import { generateClamp } from '@components/Admin/Review/DetailReview/constant';
import { staffOptions } from '@components/Admin/Review/DetailReview/mockData';
import { getEmployeeListApi } from '@services/apis/requestAssignApi';
import { getUserInfoAruze } from '@commons/storage';
import { Box } from '@material-ui/core';

export const GanttTimeline = ({
                                  tree = [],
                                  startDate = '',
                                  endDate = '',
                                  showDetailView = false,
                                  onStaffChange = (value, label) => {
                                  },
                                  rowHeight = 49,
                                  ganttBodyRef = null,
                                  onGanttScroll = null,
                                  reqAssignData = null,
                                  onTaskUpdate = null,
                              }) => {
    const msPerDay = 1000 * 60 * 60 * 24;
    const MAX_DAY_DISPLAY = 31;
    const { control } = useForm();
    const { id } = useParams();
    const location = useLocation();
    const searchParams = new URLSearchParams(location.search);
    const mode = searchParams.get('mode');
    const dispatch = useDispatch();
    const [staffValue, setStaffValue] = useState(staffOptions[0]);
    const [assigneeId, setAssigneeId] = useState(null);
    const [openTaskDialog, setOpenTaskDialog] = useState(false);
    const [selectedTask, setSelectedTask] = useState(null);
    const [newTaskList, setNewTaskList] = useState([]);
    const [tasks, setTasks] = useState(tree);
    // Hover popup state - dùng ID giống như DropdownMenu
    const [hoveredTaskId, setHoveredTaskId] = useState(null);
    const [hoveredTask, setHoveredTask] = useState(null);
    const [hoverPosition, setHoverPosition] = useState({ top: 0, left: 0 });
    const hoverPopupRef = useRef(null);
    const hoverTimeoutRef = useRef(null);
    const userInfo = getUserInfoAruze();
    const requestAssignDetailData = useSelector((state) => state.requestAssign?.requestAssignDetail);
    const [requestAssignDetail, setRequestAssignDetail] = useState([]);

    useEffect(() => {
        setTasks(tree);
    }, [tree]);

    useEffect(() => {
        if (requestAssignDetailData) {
            setRequestAssignDetail(requestAssignDetailData?.items || []);
        }
    }, [requestAssignDetailData]);

    // --- Header luôn là ngày ---
    const normalizeDate = (d) => {
        if (!d) return null;
        if (d instanceof Date) return d;
        const [year, month, day] = d.split('-').map(Number);
        return new Date(year, month - 1, day);
    };

    const start = normalizeDate(startDate);
    const end = normalizeDate(endDate);

    // Tính toán view type (day/week/month)
    const getViewType = () => {
        if (!start || !end) return 'day';
        const totalDays = Math.ceil((end - start) / msPerDay) + 1;
        if (totalDays <= MAX_DAY_DISPLAY) return 'day';
        const remainder = totalDays % 7;
        return remainder > 2 ? 'month' : 'week';
    };

    const viewType = useMemo(() => getViewType(), [start, end]);

    // Tạo dữ liệu ngày/tuần/tháng dựa trên viewType
    const days = useMemo(() => {
        if (!start || !end) return [];
        const totalDays = Math.ceil((end - start) / msPerDay) + 1;

        if (viewType === 'day') {
            return Array.from({ length: totalDays }, (_, i) => {
                const date = new Date(start.getTime() + i * msPerDay);
                return {
                    date,
                    day: date.getDate(),
                    month: date.getMonth() + 1,
                    year: date.getFullYear(),
                    isWeekend: date.getDay() === 0 || date.getDay() === 6,
                    type: 'day',
                };
            });
        }

        if (viewType === 'week') {
            const weeks = [];
            const numWeeks = Math.ceil(totalDays / 7);
            for (let i = 0; i < numWeeks; i++) {
                const weekStart = new Date(start.getTime() + i * 7 * msPerDay);
                const weekEnd = new Date(Math.min(weekStart.getTime() + 6 * msPerDay, end.getTime()));
                const displayWeek = `${String(weekStart.getDate()).padStart(2, '0')}/${String(weekStart.getMonth() + 1).padStart(2, '0')} - ${String(weekEnd.getDate()).padStart(2, '0')}/${String(weekEnd.getMonth() + 1).padStart(2, '0')}`;
                weeks.push({
                    date: weekStart,
                    weekStart,
                    weekEnd,
                    type: 'week',
                    weekNumber: i + 1,
                    displayWeek,
                });
            }
            return weeks;
        }

        // viewType === 'month' - Hiển thị theo tháng lịch thực tế
        const months = [];
        let currentDate = new Date(start.getFullYear(), start.getMonth(), 1);
        while (currentDate <= end) {
            const monthStart = currentDate < start ? start : currentDate;
            const monthEnd = new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 0);
            const actualEnd = monthEnd > end ? end : monthEnd;
            months.push({
                date: monthStart,
                monthStart,
                monthEnd: actualEnd,
                type: 'month',
                month: currentDate.getMonth() + 1,
                year: currentDate.getFullYear(),
            });
            currentDate = new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 1);
        }
        return months;
    }, [start, end, viewType]);

    const headerRef = useRef(null);
    const bodyRef = ganttBodyRef || useRef(null);
    const [containerWidth, setContainerWidth] = useState(0);
    const [ganttBodyMaxHeight, setGanttBodyMaxHeight] = useState(520);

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

            const detailReviewFooterEl = document.querySelector('.detail-review-footer');
            const detailReviewFooterHeight = detailReviewFooterEl
                ? detailReviewFooterEl.getBoundingClientRect().height
                : 0;
            
            const viewportHeightPx = window.innerHeight;
            const totalOffset = headerPageHeight + headerAreaHeight + detailReviewFooterHeight;
            const calculatedMaxHeight = viewportHeightPx - totalOffset - 220;
            setGanttBodyMaxHeight(calculatedMaxHeight < 295 ? 380 : calculatedMaxHeight);
        };

        const timeoutId = setTimeout(calculateMaxHeight, 0);
        window.addEventListener('resize', calculateMaxHeight);
        
        const headerPageEl = document.querySelector('.header-page');
        const headerAreaEl = document.querySelector('.header-area');
        const detailReviewFooterEl = document.querySelector('.detail-review-footer');
        
        const resizeObserver = new ResizeObserver(() => {
            calculateMaxHeight();
        });
        
        if (headerPageEl) resizeObserver.observe(headerPageEl);
        if (headerAreaEl) resizeObserver.observe(headerAreaEl);
        if (detailReviewFooterEl) resizeObserver.observe(detailReviewFooterEl);
        
        return () => {
            clearTimeout(timeoutId);
            window.removeEventListener('resize', calculateMaxHeight);
            resizeObserver.disconnect();
        };
    }, []);

    useEffect(() => {
        const updateWidth = () => {
            if (bodyRef.current) {
                // Dùng clientWidth thay vì offsetWidth để lấy width không bao gồm scrollbar
                const newWidth = bodyRef.current.clientWidth;
                setContainerWidth(newWidth);
            }
        };
        
        updateWidth();
        
        const resizeObserver = new ResizeObserver(() => {
            updateWidth();
        });
        
        if (bodyRef.current) {
            resizeObserver.observe(bodyRef.current);
        }
        
        window.addEventListener('resize', updateWidth);
        
        return () => {
            resizeObserver.disconnect();
            window.removeEventListener('resize', updateWidth);
        };
    }, [bodyRef]);

    // đồng bộ cuộn ngang giữa header và body
    useEffect(() => {
        const body = bodyRef.current;
        const header = headerRef.current;
        if (!body || !header) return;

        const handleBodyScroll = () => {
            header.scrollLeft = body.scrollLeft;
            if (onGanttScroll) {
                onGanttScroll(body.scrollTop);
            }
        };

        const handleHeaderScroll = () => {
            body.scrollLeft = header.scrollLeft;
        };

        body.addEventListener('scroll', handleBodyScroll);
        header.addEventListener('scroll', handleHeaderScroll);
        return () => {
            body.removeEventListener('scroll', handleBodyScroll);
            header.removeEventListener('scroll', handleHeaderScroll);
        };
    }, [onGanttScroll]);

    // --- Lọc task theo assigneeId ---
    const filterTasksByAssignee = (nodes, assigneeId) => {
        if (!assigneeId) return nodes;
        return nodes.reduce((acc, node) => {
            const hasMatchingTask = node.task?.assigneeId === assigneeId;
            const filteredChildren = node.children ? filterTasksByAssignee(node.children, assigneeId) : [];
            if (hasMatchingTask || filteredChildren.length > 0) {
                acc.push({ ...node, children: filteredChildren });
            }
            return acc;
        }, []);
    };

    // --- Flatten cây (giữ lại level) - chỉ lấy node visible ---
    const flattenTree = (nodes, level = 0) => {
        return nodes.reduce((acc, node) => {
            const hasChildren = node.children && node.children.length > 0;
            const isExpanded = node.isExpanded === true;
            
            // Luôn thêm node vào flatNodes (để hiển thị node, giống như left panel)
            // Left panel: month item luôn hiển thị, request luôn hiển thị (khi parent expanded)
            acc.push({ ...node, level });
            
            // Chỉ flatten children khi node thực sự được expanded (isExpanded === true)
            // Điều này đảm bảo children chỉ hiển thị khi parent expanded (giống như left panel)
            // Left panel: month item expanded → hiển thị requests, request expanded → hiển thị children
            if (hasChildren && isExpanded) {
                acc.push(...flattenTree(node.children, level + 1));
            }
            return acc;
        }, []);
    }

    const filteredTasks = useMemo(() => {
        const assigneeId = staffValue?.value ? parseInt(staffValue.value) : null;
        return filterTasksByAssignee(tasks, assigneeId);
    }, [tasks, staffValue]);

    const flatNodes = useMemo(() => {
        const result = flattenTree(filteredTasks);
        console.log('GanttTimeline - flatNodes:', result.map(n => ({
            id: n.id,
            title: n.title,
            level: n.level,
            isExpanded: n.isExpanded,
            hasChildren: !!(n.children && n.children.length > 0)
        })));
        return result;
    }, [filteredTasks]);

    const cellWidthPercent = useMemo(() => {
        if (viewType === 'day' || !days.length) return null;
        if (viewType === 'month') {
            const totalDays = days.reduce((sum, month) => {
                const monthDays = Math.ceil((month.monthEnd - month.monthStart) / msPerDay) + 1;
                return sum + monthDays;
            }, 0);
            return days.map(month => {
                const monthDays = Math.ceil((month.monthEnd - month.monthStart) / msPerDay) + 1;
                return (monthDays / totalDays) * 100;
            });
        }
        return 100 / days.length;
    }, [viewType, days.length, days]);

    // --- Hàm chia task thành các chunk ---
    const getTaskChunks = (node, nodeIndex, allFlatNodes) => {
        const { task } = node;
        if (!task) return [];
        
        if (task.isOutsidePeriod) return [];
        
        if (!task.startDate || !task.endDate) return [];
        
        const taskStart = new Date(task.startDate);
        const taskEnd = new Date(task.endDate);
        
        if (isNaN(taskStart.getTime()) || isNaN(taskEnd.getTime())) return [];
        if (taskEnd < start || taskStart > end) return [];
        
        // Nếu là group node (có children), kiểm tra xem có children nào được hiển thị trong flatNodes không
        if (node.type === 'group') {
            // Mục tiêu (level 0): luôn hiển thị bar khi có dates hợp lệ để có thể click/hover
            if (node.level === 0) {
                // Bỏ qua check hasVisibleChildren cho mục tiêu
            } else {
                // Tìm tất cả children của node này trong flatNodes (những node có level lớn hơn và đến trước node tiếp theo cùng level)
                const childrenInFlat = [];
                for (let i = nodeIndex + 1; i < allFlatNodes.length; i++) {
                    const nextNode = allFlatNodes[i];
                    if (nextNode.level <= node.level) break; // Hết children
                    if (nextNode.level === node.level + 1) {
                        childrenInFlat.push(nextNode);
                    }
                }
                
                // Nếu node collapsed (isExpanded: false), vẫn hiển thị line của chính nó (nếu có task data)
                // Chỉ ẩn line cover khi node expanded và không có children visible
                const isExpanded = node.isExpanded === true;
                if (!isExpanded) {
                    // Node collapsed: hiển thị line của chính nó (nếu có task data)
                    // Logic tiếp tục để tính chunks cho chính node này
                } else {
                    // Node expanded: chỉ hiển thị line cover nếu có children visible
                    const hasVisibleChildren = childrenInFlat.some(child => {
                        if (child.type === 'group') {
                            // Nếu child cũng là group, kiểm tra xem nó có descendants không
                            const childIndex = allFlatNodes.indexOf(child);
                            const childChunks = getTaskChunks(child, childIndex, allFlatNodes);
                            return childChunks && childChunks.length > 0;
                        } else {
                            // Nếu là task node, kiểm tra xem nó có chart không
                            return child.task && child.task.startDate && child.task.endDate && !child.task.isOutsidePeriod;
                        }
                    });
                    
                    // Nếu không có children nào có chart, không hiển thị chart cover
                    if (!hasVisibleChildren) return [];
                }
            }
        }

        const effectiveStart = taskStart < start ? start : taskStart;
        const effectiveEnd = taskEnd > end ? end : taskEnd;

        if (viewType === 'day') {
            const startDay = Math.floor((effectiveStart - start) / msPerDay);
            const endDay = Math.floor((effectiveEnd - start) / msPerDay);
            const left = startDay * 40;
            const width = (endDay - startDay + 1) * 40;
            return [{ left, width }];
        }

        if (viewType === 'week') {
            if (days.length === 0) return [];
            
            const daysFromStart = Math.floor((effectiveStart - start) / msPerDay);
            const startWeekIdx = Math.floor(daysFromStart / 7);
            const startDayInWeek = daysFromStart % 7;
            
            const daysFromEnd = Math.floor((effectiveEnd - start) / msPerDay) + 1;
            const endWeekIdx = Math.floor((daysFromEnd - 1) / 7);
            const endDayInWeek = (daysFromEnd - 1) % 7;
            
            const weekWidthPx = 150;
            let left = 0;
            let width = 0;
            
            for (let weekIdx = 0; weekIdx <= endWeekIdx; weekIdx++) {
                const weekData = days[weekIdx];
                const weekDays = Math.ceil((weekData.weekEnd - weekData.weekStart) / msPerDay) + 1;
                const dayWidthPx = weekWidthPx / weekDays;
                
                if (weekIdx < startWeekIdx) {
                    left += weekWidthPx;
                } else if (weekIdx === startWeekIdx) {
                    left += startDayInWeek * dayWidthPx;
                    if (startWeekIdx === endWeekIdx) {
                        width = (endDayInWeek - startDayInWeek + 1) * dayWidthPx;
                    } else {
                        width = (weekDays - startDayInWeek) * dayWidthPx;
                    }
                } else if (weekIdx < endWeekIdx) {
                    width += weekWidthPx;
                } else if (weekIdx === endWeekIdx) {
                    width += (endDayInWeek + 1) * dayWidthPx;
                }
            }
            
            return [{ left, width }];
        }

        // viewType === 'month'
        if (!containerWidth || containerWidth === 0) return [];
        const monthWidths = Array.isArray(cellWidthPercent) ? cellWidthPercent : Array(days.length).fill(cellWidthPercent);
        
        let startMonthIdx = -1;
        let endMonthIdx = -1;
        let startDayOffsetPx = 0;
        let endDayOffsetPx = 0;
        
        const currentContainerWidth = containerWidth;
        
        days.forEach((monthItem, idx) => {
            const monthStart = new Date(monthItem.monthStart);
            monthStart.setHours(0, 0, 0, 0);
            const monthEnd = new Date(monthItem.monthEnd);
            monthEnd.setHours(0, 0, 0, 0);
            
            const monthDays = Math.round((monthEnd - monthStart) / msPerDay) + 1;
            const monthWidthPx = (currentContainerWidth * monthWidths[idx]) / 100;
            const dayWidthPx = monthWidthPx / monthDays;
            
            const taskStartDate = new Date(effectiveStart);
            taskStartDate.setHours(0, 0, 0, 0);
            const taskEndDate = new Date(effectiveEnd);
            taskEndDate.setHours(0, 0, 0, 0);
            
            if (startMonthIdx === -1 && taskStartDate >= monthStart && taskStartDate <= monthEnd) {
                startMonthIdx = idx;
                const daysFromMonthStart = Math.round((taskStartDate - monthStart) / msPerDay);
                startDayOffsetPx = daysFromMonthStart * dayWidthPx;
            }
            if (taskEndDate >= monthStart && taskEndDate <= monthEnd) {
                endMonthIdx = idx;
                const daysFromMonthStart = Math.round((taskEndDate - monthStart) / msPerDay);
                endDayOffsetPx = (daysFromMonthStart + 1) * dayWidthPx;
            }
        });
        
        if (startMonthIdx === -1) {
            startMonthIdx = 0;
            startDayOffsetPx = 0;
        }
        if (endMonthIdx === -1) {
            endMonthIdx = days.length - 1;
            const monthWidthPx = (containerWidth * monthWidths[endMonthIdx]) / 100;
            endDayOffsetPx = monthWidthPx;
        }
        
        let leftPx = 0;
        for (let i = 0; i < startMonthIdx; i++) {
            leftPx += (currentContainerWidth * monthWidths[i]) / 100;
        }
        leftPx += startDayOffsetPx;
        
        let widthPx = 0;
        if (startMonthIdx === endMonthIdx) {
            widthPx = endDayOffsetPx - startDayOffsetPx;
        } else {
            const startMonthWidthPx = (currentContainerWidth * monthWidths[startMonthIdx]) / 100;
            widthPx = startMonthWidthPx - startDayOffsetPx;
            for (let i = startMonthIdx + 1; i < endMonthIdx; i++) {
                widthPx += (currentContainerWidth * monthWidths[i]) / 100;
            }
            widthPx += endDayOffsetPx;
        }
        
        return [{ left: leftPx, width: widthPx }];
    };

    // --- Tạo header dựa trên viewType ---
    const headerItems = useMemo(() => {
        if (!start || !end || viewType === 'day') return [];
        const result = [];

        if (viewType === 'week') {
            const totalDays = Math.ceil((end - start) / msPerDay) + 1;
            const numWeeks = Math.floor(totalDays / 7);
            const cellWidth = 100 / numWeeks;
            for (let i = 0; i < numWeeks; i++) {
                const weekStart = new Date(start.getTime() + i * 7 * msPerDay);
                const weekEnd = new Date(weekStart.getTime() + 6 * msPerDay);
                result.push({
                    label: `Tuần ${i + 1} (${String(weekStart.getDate()).padStart(2, '0')}/${String(weekStart.getMonth() + 1).padStart(2, '0')} - ${String(weekEnd.getDate()).padStart(2, '0')}/${String(weekEnd.getMonth() + 1).padStart(2, '0')})`,
                    left: `${i * cellWidth}%`,
                    width: `${cellWidth}%`,
                });
            }
            return result;
        }

        // viewType === 'month' - Hiển thị theo tháng lịch
        let currentDate = new Date(start.getFullYear(), start.getMonth(), 1);
        let monthIdx = 0;
        const numMonths = (end.getFullYear() - start.getFullYear()) * 12 + (end.getMonth() - start.getMonth()) + 1;
        const cellWidth = 100 / numMonths;
        while (currentDate <= end) {
            result.push({
                label: `Tháng ${String(currentDate.getMonth() + 1).padStart(2, '0')}, ${currentDate.getFullYear()}`,
                left: `${monthIdx * cellWidth}%`,
                width: `${cellWidth}%`,
            });
            currentDate = new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 1);
            monthIdx++;
        }
        return result;
    }, [start, end, viewType]);

    // Level 0: Category (đậm hơn), Level 1+: Month item, Request, Children
    // HoverPopup component - dùng Portal để render ra ngoài container bị overflow
    const HoverPopup = ({ isOpen, taskData, children }) => {
        if (!isOpen || !taskData) return null;
        return createPortal(
            <Box
                ref={hoverPopupRef}
                style={{
                    position: 'fixed',
                    top: hoverPosition.top,
                    left: hoverPosition.left,
                    zIndex: 9999,
                    backgroundColor: '#fff',
                    borderRadius: '16px',
                    boxShadow: '0px 12px 40px 0px #0000001A',
                    padding: '16px',
                    minWidth: '280px',
                    pointerEvents: 'auto',
                }}
                onMouseEnter={() => {
                    if (hoverTimeoutRef.current) {
                        clearTimeout(hoverTimeoutRef.current);
                    }
                }}
                onMouseLeave={() => {
                    setHoveredTaskId(null);
                    setHoveredTask(null);
                }}
            >
                {children}
            </Box>,
            document.body
        );
    };

    // Render nội dung hover popup
    const renderHoverContent = (taskData) => {
        if (!taskData) return null;
        return (
            <>
                {/* Title & Progress */}
                <Box
                    style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'flex-start',
                        marginBottom: '8px',
                    }}
                >
                    <Box style={{ flex: 1, marginRight: '12px' }}>
                        <Box
                            style={{
                                fontSize: '14px',
                                fontWeight: '500',
                                color: '#000000',
                                marginBottom: '6px',
                                wordBreak: 'break-word',
                            }}
                        >
                            {taskData?.title}
                        </Box>
                    </Box>
                    <Box
                        style={{
                            width: '40px',
                            height: '40px',
                            borderRadius: '50%',
                            border: '1px solid #EAEBEE',
                            position: 'relative',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            flexShrink: 0,
                        }}
                    >
                        <svg
                            width="50"
                            height="51"
                            viewBox="0 0 50 51"
                            style={{ transform: 'rotate(-90deg)', position: 'absolute' }}
                        >
                            <circle
                                cx="24.5911"
                                cy="24.9968"
                                r="18"
                                fill="none"
                                stroke="#065FAA"
                                strokeWidth="2"
                                strokeDasharray={`${
                                    2 * Math.PI * 18 * ((taskData?.requestProgress || 0) / 100)
                                } ${2 * Math.PI * 18}`}
                            />
                        </svg>
                        <Box
                            style={{
                                color: '#065FAA',
                                fontSize: '10px',
                                fontWeight: '500',
                                zIndex: 1,
                            }}
                        >
                            {taskData?.requestProgress || 0}%
                        </Box>
                    </Box>
                </Box>

                {/* Status badge + Date range */}
                <Box
                    style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '12px',
                        marginBottom: '12px',
                    }}
                >
                    {taskData?.stateName && (
                        <Box
                            style={{
                                padding: '4px 10px',
                                background: taskData?.stateBgColor || '#F5F5F5',
                                borderRadius: '6px',
                                display: 'inline-flex',
                            }}
                        >
                            <Box
                                style={{
                                    color: taskData?.stateLabelColor || '#151515',
                                    fontSize: '12px',
                                    fontWeight: '400',
                                }}
                            >
                                {taskData?.stateName}
                            </Box>
                        </Box>
                    )}
                    <Box
                        style={{
                            fontSize: '13px',
                            fontWeight: '400',
                            color: '#151515',
                        }}
                    >
                        {taskData?.dateRangeForPopup || '--'}
                    </Box>
                </Box>

                {/* Nhân sự với avatar */}
                {taskData?.assignee && (
                    <Box
                        style={{
                            display: 'flex',
                            alignItems: 'center',
                            gap: '8px',
                        }}
                    >
                        {(() => {
                            const user = taskData?.user_id || taskData?.requestData?.user;
                            const userAvatar = user?.avatar || user?.avatar_url || '';
                            const userName = taskData?.assignee || '';

                            if (userAvatar) {
                                return (
                                    <img
                                        src={userAvatar}
                                        alt={userName}
                                        style={{
                                            width: '24px',
                                            height: '24px',
                                            borderRadius: '50%',
                                            objectFit: 'cover',
                                            flexShrink: 0,
                                        }}
                                    />
                                );
                            } else if (userName) {
                                return (
                                    <Box
                                        style={{
                                            width: '24px',
                                            height: '24px',
                                            borderRadius: '50%',
                                            background: '#005FAF',
                                            display: 'flex',
                                            alignItems: 'center',
                                            justifyContent: 'center',
                                            color: '#FFFFFF',
                                            fontSize: '12px',
                                            fontWeight: 500,
                                            flexShrink: 0,
                                        }}
                                    >
                                        {userName.charAt(0).toUpperCase()}
                                    </Box>
                                );
                            }
                            return null;
                        })()}
                        <Box
                            style={{
                                fontSize: '13px',
                                fontWeight: '500',
                                color: '#151515',
                            }}
                        >
                            {taskData?.assignee}
                        </Box>
                    </Box>
                )}
            </>
        );
    };

    // Handle hover với delay để tránh flicker
    const handleTaskMouseEnter = (event, task, canClick, nodeLevel) => {
        // Không hiện popup cho mục tiêu (level 0)
        if (nodeLevel === 0 || !task?.id) return;
        
        if (hoverTimeoutRef.current) {
            clearTimeout(hoverTimeoutRef.current);
        }
        
        const rect = event.currentTarget.getBoundingClientRect();
        const popupWidth = 300;
        
        // Lấy scale factor từ body (Chrome dùng zoom, Firefox dùng transform scale)
        const bodyZoom = parseFloat(document.body.style.zoom || '1');
        const bodyTransform = document.body.style.transform;
        let scaleFactor = 1;
        
        if (bodyZoom !== 1) {
            scaleFactor = bodyZoom;
        } else if (bodyTransform && bodyTransform.includes('scale')) {
            const match = bodyTransform.match(/scale\(([\d.]+)\)/);
            if (match) {
                scaleFactor = parseFloat(match[1]);
            }
        }
        
        // getBoundingClientRect() trả về tọa độ đã scale, nhưng position: fixed dùng tọa độ gốc
        // Cần chia cho scaleFactor để compensate
        let left = rect.left / scaleFactor;
        let top = (rect.bottom + 8) / scaleFactor; // 8px gap
        // Lấy bounds của gantt body container
        const ganttBodyEl = bodyRef.current;
        if (ganttBodyEl) {
            const ganttBodyRect = ganttBodyEl.getBoundingClientRect();
            const ganttBodyRight = ganttBodyRect.right / scaleFactor;
            const ganttBodyLeft = ganttBodyRect.left / scaleFactor;

            // Kiểm tra nếu popup vượt quá cạnh phải của gantt container
            if (left + popupWidth > ganttBodyRight) {
                // Đặt popup bên trái của task bar
                left = (rect.right / scaleFactor) - popupWidth;
                // Nếu vẫn bị tràn qua trái container, căn chỉnh theo cạnh phải
                if (left < ganttBodyLeft) {
                    left = ganttBodyRight - popupWidth - 16;
                }
            }
            // Đảm bảo popup không vượt quá cạnh trái của container
            left = Math.max(ganttBodyLeft + 16, left);

            // Đảm bảo popup không vượt quá cạnh phải của container
            if (left + popupWidth > ganttBodyRight) {
                left = ganttBodyRight - popupWidth - 16;
            }
        } else {
            // Fallback: kiểm tra tràn viewport (logic cũ)
            const viewportWidth = window.innerWidth / scaleFactor;
            if (left + popupWidth > viewportWidth) {
                left = viewportWidth - popupWidth - 16;
            }

            // Đảm bảo không âm
            left = Math.max(16, left);
        }
        setHoverPosition({ top, left });
        setHoveredTaskId(task?.id);
        
        // Tính dateRangeForPopup: startDate - endDate, nếu không có endDate thì dùng deadlineDate
        // Parse thủ công để tránh lỗi timezone khi dùng new Date()
        const formatDateForPopup = (dateStr) => {
            if (!dateStr) return '';
            // Nếu là format YYYY-MM-DD, parse thủ công
            if (typeof dateStr === 'string' && dateStr.includes('-')) {
                const [year, month, day] = dateStr.split('-').map(Number);
                if (year && month && day) {
                    return `${String(day).padStart(2, '0')}/${String(month).padStart(2, '0')}/${year}`;
                }
            }
            // Fallback nếu không phải format YYYY-MM-DD
            const d = new Date(dateStr);
            if (isNaN(d.getTime())) return '';
            return `${String(d.getDate()).padStart(2, '0')}/${String(d.getMonth() + 1).padStart(2, '0')}/${d.getFullYear()}`;
        };
        
        const startDateForPopup = formatDateForPopup(task?.startDate);
        const endDateForPopup = formatDateForPopup(task?.endDate);
        const deadlineDateForPopup = task?.deadlineDate || '';
        
        // Nếu không có endDate, dùng deadlineDate
        const endDisplay = endDateForPopup || deadlineDateForPopup || '--';
        const dateRangeForPopup = startDateForPopup ? `${startDateForPopup} - ${endDisplay}` : '--';
        
        setHoveredTask({ ...task, dateRangeForPopup });
    };

    const handleTaskMouseLeave = () => {
        hoverTimeoutRef.current = setTimeout(() => {
            setHoveredTaskId(null);
            setHoveredTask(null);
        }, 150); // Delay nhỏ để user có thể di chuyển vào popup
    };

    const levelStyles = [
        { background: '#66A9F5', color: '#FFFFFF' }, // Level 0
        { background: '#A5C6E2', color: '#FFFFFF' }, // Level 1
        { background: '#7EBDF3', color: '#FFFFFF' }, // Level 2
        { background: '#CFE1F0', color: '#FFFFFF' }, // Level 3+
    ];

    const getBackgroundColor = (node) => {
        // Kiểm tra nếu startDate > deadlineDate thì hiển thị màu đỏ
        const startDateObj = node.task?.startDate ? new Date(node.task.startDate) : null;
        const deadlineDateObj = node.task?.deadlineDate 
            ? new Date(node.task.deadlineDate.split('/').reverse().join('-'))
            : (node.task?.endDate ? new Date(node.task.endDate) : null);
        
        const isInvalidDateRange = startDateObj && deadlineDateObj && startDateObj > deadlineDateObj;
        
        if (isInvalidDateRange) {
            return '#EE0000';
        }
        
        // Level 0: #005FAF
        if (node.level === 0) {
            return levelStyles[0].background;
        }
        
        // Kiểm tra nếu không có người thực hiện
        const userId = node.task?.user_id?.id || node.task?.assigneeId;
        const hasAssignee = userId && userId !== 0;
        
        if (!hasAssignee) {
            return '#f3f3f3';
        }
        
        // Level 1, 2, 3+: #80AFD7
        const levelIndex = node.level >= 3 ? 3 : (node.level || 1);
        return levelStyles[levelIndex]?.background || '#80AFD7';
    };
    
    const getTextColor = (node) => {
        // Kiểm tra nếu startDate > deadlineDate thì hiển thị màu trắng
        const startDateObj = node.task?.startDate ? new Date(node.task.startDate) : null;
        const deadlineDateObj = node.task?.deadlineDate 
            ? new Date(node.task.deadlineDate.split('/').reverse().join('-'))
            : (node.task?.endDate ? new Date(node.task.endDate) : null);
        
        const isInvalidDateRange = startDateObj && deadlineDateObj && startDateObj > deadlineDateObj;
        
        if (isInvalidDateRange) {
            return '#FFFFFF';
        }
        
        // Tất cả các level đều dùng màu trắng
        const levelIndex = node.level >= 3 ? 3 : (node.level || 0);
        return levelStyles[levelIndex]?.color || '#FFFFFF';
    };

    return (
        <div
            className="gantt-main"
            style={{
                borderRadius: showDetailView ? '16px 0 0 16px' : '16px 16px 0 0',
            }}
        >
            {/* --- Header cố định --- */}
            {showDetailView && (
                <div
                    style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        padding: `0 ${generateClamp(5)} ${generateClamp(16)}`,
                        background: 'white',
                        gap: generateClamp(12),
                    }}
                >
                        <div style={{ flex: 1, minWidth: generateClamp(40), overflow: 'hidden' }}>
                            <Box
                                style={{
                                    fontSize: generateClamp(16),
                                    fontWeight: '600',
                                    color: '#151515',
                                    whiteSpace: 'nowrap',
                                    overflow: 'hidden',
                                    textOverflow: 'ellipsis',
                                    cursor: 'pointer',
                                    width: '100%',
                                }}
                                title={staffValue?.value ?
                                    reqAssignData?.departmentInfo?.monthly_period_description : ''}
                            >
                                {reqAssignData?.departmentInfo?.monthly_period_description || '--'}
                            </Box>
                        </div>
                        <div
                            style={{
                                display: 'flex',
                                alignItems: 'center',
                                gap: generateClamp(12),
                                flex: '0 1 auto',
                                minWidth: 0,
                            }}
                        >
                            <Box
                                style={{
                                    fontSize: generateClamp(14),
                                    color: '#151515',
                                    whiteSpace: 'nowrap',
                                    overflow: 'hidden',
                                    textOverflow: 'ellipsis',
                                    flex: '0 1 auto',
                                    cursor: 'default'
                                }}
                                title={staffValue?.value ? 'Theo nhân sự' : ''}
                            >
                                Theo nhân sự
                            </Box>
                            <div
                                style={{
                                    flex: '0 0 auto',
                                    width: generateClamp(220),
                                    zIndex: 10,
                                }}
                            >
                                <SelectWithPagination
                                    name="staff-select"
                                    control={control}
                                    value={staffValue}
                                    setValue={(val) => {
                                        console.log(val);
                                        const countTasksByAssigneeId = (nodes, assigneeId) => {
                                            let count = 0;
                                            nodes.forEach(node => {
                                                if (node?.task?.assigneeId === assigneeId) {
                                                    count++;
                                                }
                                                if (node.children) {
                                                    count += countTasksByAssigneeId(node.children, assigneeId);
                                                }
                                            });
                                            return count;
                                        };
                                        const updatedVal = val?.value ? {
                                            ...val,
                                            totalWork: countTasksByAssigneeId(tasks, parseInt(val.value)),
                                        } : val;
                                        setStaffValue(updatedVal);
                                        onStaffChange(updatedVal);
                                        
                                        // Gọi API khi select nhân sự
                                        if (val?.value) {
                                            const params = {
                                                login: userInfo?.login || '',
                                                id: parseInt(id),
                                                params: {
                                                    employee_id: parseInt(val.employee_id)
                                                }
                                            };
                                            dispatch(getEmployeeWorkDetail(params, (data) => {
                                                if (data?.employee) {
                                                    const employeeData = data.employee;
                                                    const enrichedVal = {
                                                        ...updatedVal,
                                                        label: employeeData.name || updatedVal.label,
                                                        avatar: employeeData.avatar,
                                                        position: employeeData.position?.name || updatedVal.position,
                                                        totalWork: employeeData.total_request || updatedVal.totalWork,
                                                        proWorkStandard: employeeData.professional_work_standard,
                                                        jobStandard: employeeData.total_job_standard,
                                                        actualStandard: employeeData.total_actual_standard,
                                                        requiredStandard: employeeData.required_standard,
                                                        standardPercent: employeeData.standard_percent
                                                    };
                                                    setStaffValue(enrichedVal);
                                                    onStaffChange(enrichedVal);
                                                }
                                            }));
                                        }
                                    }}
                                    placeholder="Tất cả"
                                    isNoLabel={true}
                                    isClearable={false}
                                    isDisable={false}
                                    isMulti={false}
                                    menuPosition="absolute"
                                    apiConfig={{
                                        transformData: (response) => {
                                            const records = response?.data?.result?.DATA?.records || [];

                                            const employeeList = records.map((item) => {
                                                return {
                                                    value: item.employee_user_id.toString(),
                                                    label: item.name,
                                                    description: item?.email,
                                                    position: item?.position?.name,
                                                    proWorkStandard:
                                                    item?.professional_work_standard,
                                                    jobStandard: item?.job_standard,
                                                    actualStandard: item?.actual_standard,
                                                    standardPercent:
                                                    item?.standard_ratio_percent,
                                                    totalWork: 0,
                                                    employee_id: item.id.toString()
                                                };
                                            });
                                            employeeList.unshift({ value: '', label: 'Tất cả' });
                                            return employeeList;
                                        },
                                        buildParams: () => ({
                                            params: {
                                                filter_conditions: {
                                                    department_id: reqAssignData?.departmentInfo.department_id
                                                },
                                            },
                                        }),
                                        customApi: getEmployeeListApi,
                                        errorMessage: 'Đã có lỗi khi lấy danh sách nhân viên',
                                    }}
                                    hideDescription={true}
                                />
                            </div>
                        </div>
                    </div>
            )}

            {/* --- Timeline header (scroll ngang) --- */}
            <div className="gantt-header" ref={headerRef}>
                {!showDetailView && viewType === 'month' && (
                    <div className="month-header">
                        {headerItems.map((item, idx) => (
                            <div
                                key={idx}
                                className="month-cell"
                                style={{ left: item.left, width: item.width }}
                            >
                                {item.label}
                            </div>
                        ))}
                    </div>
                )}

                <div className="timeline-header" style={{
                    display: 'flex',
                    width: viewType === 'day' ? 'max-content' : viewType === 'week' ? `${days.length * 150}px` : '100%'
                }}>
                    {viewType === 'day' ? (
                        days.map((day) => (
                            <div
                                key={day.date.toISOString()}
                                className={`day-cell ${day.isWeekend ? 'weekend' : ''}`}
                            >
                                {String(day.day).padStart(2, '0')}
                            </div>
                        ))
                    ) : (
                        days.map((item, idx) => {
                            let displayText = item.month;
                            if (item.type === 'week') {
                                displayText = item.displayWeek;
                            } else if (item.type === 'month') {
                                const startDay = String(item.monthStart.getDate()).padStart(2, '0');
                                const startMonth = String(item.monthStart.getMonth() + 1).padStart(2, '0');
                                const endDay = String(item.monthEnd.getDate()).padStart(2, '0');
                                const endMonth = String(item.monthEnd.getMonth() + 1).padStart(2, '0');
                                displayText = `${startDay}/${startMonth} - ${endDay}/${endMonth}`;
                            }
                            const monthWidths = Array.isArray(cellWidthPercent) ? cellWidthPercent : [cellWidthPercent];
                            const width = monthWidths[idx] || cellWidthPercent;
                            return (
                                <div
                                    key={idx}
                                    className="day-cell"
                                    style={{ 
                                        width: viewType === 'month' ? `${width}%` : viewType === 'week' ? '150px' : 'auto',
                                        flex: viewType === 'month' ? 'none' : viewType === 'week' ? 'none' : '1 1 0',
                                        minWidth: viewType === 'month' ? '100px' : '0',
                                        textAlign: 'center'
                                    }}
                                >
                                    {displayText}
                                </div>
                            );
                        })
                    )}
                </div>
            </div>

            {/* --- Body --- */}
            <div className="gantt-body" ref={bodyRef} style={{ maxHeight: `${ganttBodyMaxHeight}px` }}>
                {/* Background day cells spanning full height */}
                <div
                    style={{
                        position: 'absolute',
                        top: 0,
                        left: 0,
                        right: 0,
                        minHeight: '100%',
                        height: `${flatNodes.length * (rowHeight + 8)}px`, // Tính chiều cao dựa trên số rows
                        display: 'flex',
                        width: viewType === 'day' ? 'max-content' : viewType === 'week' ? `${days.length * 150}px` : '100%',
                        zIndex: 0,
                    }}
                >
                    {viewType === 'day' ? (
                        days.map((day) => (
                            <div
                                key={`bg-${day.date.toISOString()}`}
                                style={{
                                    minWidth: '40px',
                                    width: '40px',
                                    height: '100%',
                                    borderRight: '1px solid #e5e7eb',
                                    backgroundColor: day.isWeekend
                                        ? 'rgba(217, 217, 217, 0.3)'
                                        : 'transparent',
                                }}
                            />
                        ))
                    ) : (
                        days.map((item, idx) => {
                            const monthWidths = Array.isArray(cellWidthPercent) ? cellWidthPercent : [cellWidthPercent];
                            const width = monthWidths[idx] || cellWidthPercent;
                            return (
                                <div
                                    key={idx}
                                    style={{
                                        width: viewType === 'month' ? `${width}%` : viewType === 'week' ? '150px' : 'auto',
                                        flex: viewType === 'month' ? 'none' : viewType === 'week' ? 'none' : '1 1 0',
                                        minWidth: viewType === 'month' ? '100px' : '0',
                                        height: '100%',
                                        borderRight: '1px solid #e5e7eb',
                                        backgroundColor: 'transparent',
                                    }}
                                />
                            );
                        })
                    )}
                </div>
                {/* Rows with tasks */}
                <div style={{ position: 'relative', zIndex: 1, paddingTop: '6px' }}>
                    {flatNodes.map((node, nodeIndex) => {
                        const chunks = getTaskChunks(node, nodeIndex, flatNodes);
                        const hasFullInfo = node?.task?.assignee;
                        // Mục tiêu (level 0) không click/hover; các task khác click mở dialog khi có id
                        const canClick = node.level !== 0 && !staffValue.value && (node?.task?.canCheckDetail || hasFullInfo || !!node?.task?.id);
                        
                        return (
                            <div
                                key={`${node.id}-${nodeIndex}`}
                                className="gantt-row"
                                style={{ height: `${rowHeight}px`, position: 'relative' }}
                            >
                                {chunks && chunks.length > 0 ? chunks.map((chunk, i) => {
                                    // Format dates để hiển thị (DD/MM)
                                    const formatDate = (dateStr) => {
                                        if (!dateStr) return '';
                                        const d = new Date(dateStr);
                                        return `${String(d.getDate()).padStart(2, '0')}/${String(
                                            d.getMonth() + 1,
                                        ).padStart(2, '0')}`;
                                    };
                                    
                                    const startDateText = formatDate(node.task.startDate);
                                    const endDateText = formatDate(node.task.endDate);
                                    const dateRangeText = `${startDateText} - ${endDateText}`;
                                    const dateRangeTextWithDeadline = `${startDateText} - ${
                                        node?.task?.deadlineDate ? node?.task?.deadlineDate :'[--]'
                                    }`;
                                    const tooltipText =
                                        node.task.assignee
                                            ? `${node.task.assignee} (${dateRangeTextWithDeadline})`
                                            : dateRangeText;
                                    
                                    // Giữ nguyên cách hiển thị text như cũ
                                    const showDates = node.level >= 2 || hasFullInfo;
                                    const userId = node.task?.user_id?.id || node.task?.assigneeId;
                                    const hasAssignee = userId && userId !== 0;
                                    const displayText = hasAssignee && node.task.assignee && String(node.task.assignee) !== '0' ? node.task.assignee : '';
                                    
                                    // Lấy màu text
                                    const taskColor = getTextColor(node);
                                    const taskBackground = getBackgroundColor(node);
                                    
                                    // Padding giữ nguyên logic cũ
                                    const needsPadding = showDates;
                                    
                                    // Xử lý click cho task
                                    const handleTaskBarClick = (event) => {
                                        if (canClick) {
                                            setSelectedTask(node.task);
                                            setOpenTaskDialog(true);
                                        }
                                    };

                                    const isCompleted = node.task?.requestProgress === 100 || node.task?.stateCode === 'closed';
                                    const hasProgress = node.task?.requestProgress !== undefined && node.task?.requestProgress > 0;
                                    
                                    const showProgressBar = hasAssignee && hasProgress;
                                    const progressWidth = showProgressBar
                                        ? `${Math.min(100, Math.max(0, node.task.requestProgress))}%`
                                        : '0%';
                                    const progressColor = isCompleted ? '#00CD66' : '#4F99D7';

                                    return (
                                        <div
                                            key={i}
                                            className="task-bar"
                                            data-id={node.task?.id}
                                            data-node-id={node.id}
                                            data-chunk-index={i}
                                            onClick={handleTaskBarClick}
                                            onMouseEnter={(e) => handleTaskMouseEnter(e, node.task, canClick, node.level)}
                                            onMouseLeave={handleTaskMouseLeave}
                                            style={{
                                                left: typeof chunk.left === 'string' ? chunk.left : `${chunk.left}px`,
                                                width: typeof chunk.width === 'string' ? chunk.width : `${chunk.width}px`,
                                                background: taskBackground,
                                                opacity: 1,
                                                display: 'flex',
                                                flexDirection: 'row',
                                                justifyContent: 'flex-start',
                                                alignItems: 'center',
                                                padding: needsPadding
                                                    ? `${generateClamp(2)} ${generateClamp(8)}`
                                                    : `0 ${generateClamp(8)}`,
                                                paddingLeft: node.task.isStartedBeforePeriod
                                                    ? '0'
                                                    : needsPadding
                                                        ? generateClamp(2)
                                                        : '0',
                                                fontSize: generateClamp(12),
                                                lineHeight: '150%',
                                                fontWeight: 500,
                                                gap: generateClamp(4),
                                                cursor: canClick ? 'pointer' : 'default',
                                                position: 'relative',
                                            }}
                                            // title={tooltipText}
                                        >
                                            {/* Progress bar background */}
                                            <div
                                                style={{
                                                    position: 'absolute',
                                                    left: 0,
                                                    top: 0,
                                                    bottom: 0,
                                                    width: progressWidth,
                                                    background: progressColor,
                                                    zIndex: 0,
                                                    borderRadius: '6px',
                                                }}
                                            />
                                            
                                            {/* Icon cho task bắt đầu trước kỳ */}
                                            {node.task.isStartedBeforePeriod && (
                                                <div style={{
                                                    zIndex: 2,
                                                    display: 'flex',
                                                    alignItems: 'center',
                                                    justifyContent: 'center',
                                                }}>
                                                    <svg 
                                                    width="14" 
                                                    height="14" 
                                                    viewBox="0 0 14 14" 
                                                    fill="none"
                                                    style={{ 
                                                        flexShrink: 0
                                                    }}
                                                    title="Task đã bắt đầu từ trước kỳ kế hoạch"
                                                >
                                                    <path 
                                                        d="M2 7L12 7M12 7L8 3M12 7L8 11" 
                                                        stroke={taskColor}
                                                        strokeWidth="2" 
                                                        strokeLinecap="round" 
                                                        strokeLinejoin="round"
                                                    />
                                                </svg>
                                                </div>
                                            )}
                                            
                                            {/* Avatar icon trước công việc */}
                                            {(() => {
                                                const user = node.task?.user_id || node.task?.requestData?.user;
                                                // Kiểm tra user có tồn tại và có id hợp lệ (không phải 0)
                                                const isValidUser = user && user.id && user.id !== 0;
                                                
                                                if (isValidUser) {
                                                    const userAvatar = user.avatar || user.avatar_url || '';
                                                    const userName = user.name || '';
                                                    
                                                    if (userAvatar && userAvatar !== null) {
                                                        return (
                                                            <img 
                                                                src={userAvatar} 
                                                                alt={userName}
                                                                style={{
                                                                    width: '16px',
                                                                    height: '16px',
                                                                    borderRadius: '50%',
                                                                    objectFit: 'cover',
                                                                    flexShrink: 0,
                                                                    display: 'block',
                                                                    visibility: 'visible',
                                                                    opacity: 1,
                                                                    marginLeft: '8px',
                                                                    zIndex: 2
                                                                }}
                                                            />
                                                        );
                                                    } else if (userName) {
                                                        return (
                                                            <div style={{
                                                                width: '16px',
                                                                height: '16px',
                                                                borderRadius: '50%',
                                                                background: taskBackground === '#EE0000' ? '#FFFFFF' : '#005FAF',
                                                                display: 'flex',
                                                                alignItems: 'center',
                                                                justifyContent: 'center',
                                                                color: taskBackground === '#EE0000' ? '#EE0000' : '#FFFFFF',
                                                                fontSize: '10px',
                                                                fontWeight: 500,
                                                                flexShrink: 0,
                                                                marginLeft: '8px',
                                                                zIndex: 2
                                                            }}>
                                                                {userName.charAt(0).toUpperCase()}
                                                            </div>
                                                        );
                                                    }
                                                }
                                                return null;
                                            })()}

                                            <div
                                                style={{
                                                    fontWeight: 500,
                                                    whiteSpace: 'nowrap',
                                                    overflow: 'hidden',
                                                    textOverflow: 'ellipsis',
                                                    fontSize: generateClamp(12),
                                                    lineHeight: '150%',
                                                    flex: 1,
                                                    color: taskColor,
                                                    marginLeft: generateClamp(4),
                                                    position: 'relative',
                                                    zIndex: 1,
                                                }}
                                            >
                                                {displayText}
                                            </div>
                                        </div>
                                    );
                                }) : null}
                            </div>
                        );
                    })}
                </div>
            </div>

            {/* Hover Popup - render qua Portal */}
            <HoverPopup isOpen={!!hoveredTaskId && !!hoveredTask} taskData={hoveredTask}>
                {renderHoverContent(hoveredTask)}
            </HoverPopup>

            {/* Task Dialog */}
            <TaskDialog
                open={openTaskDialog}
                onClose={() => {
                    setOpenTaskDialog(false);
                }}
                taskData={selectedTask}
                kpiEmployeeId={reqAssignData?.kpi_employee_id}
                departmentId={reqAssignData?.departmentInfo.department_id}
                monthlyPeriodId={reqAssignData?.departmentInfo.monthly_period_id}
                isDetail={mode === 'detail'}
                requestAssignId={id}
                canEdit={selectedTask?.can_edit}
                onTaskUpdate={(updatedTask) => {
                    setOpenTaskDialog(false);
                    const updateTaskInTree = (nodes) => {
                        return nodes.map(node => {
                            if (node.task?.id === updatedTask.id) {
                                return { ...node, task: updatedTask };
                            }
                            if (node.children) {
                                return { ...node, children: updateTaskInTree(node.children) };
                            }
                            return node;
                        });
                    };
                    setTasks(updateTaskInTree(tasks));

                    const findTopParent = (nodes, taskId, parent = null) => {
                        for (const node of nodes) {
                            if (node.task?.id === taskId) return parent || node;
                            if (node.children) {
                                const found = findTopParent(node.children, taskId, parent || node);
                                if (found) return found;
                            }
                        }
                        return null;
                    };
                    const topParent = findTopParent(tasks, updatedTask.id);
                    const newObj = {
                        data: {
                            request_id: updatedTask.id,
                            kpi_id: updatedTask.kpiId,
                            report_period_id: updatedTask.reportId,
                            objective_month_item_id: topParent?.id,
                            ...(mode === 'edit' && { item_id: selectedTask.taskId })
                        },
                        user_id: updatedTask.assigneeId
                    };
                    dispatch(createReviewDetailAction(newObj));
                    
                    if (onTaskUpdate) {
                        onTaskUpdate(updatedTask);
                    }
                }}
            />
        </div>
    );
};
