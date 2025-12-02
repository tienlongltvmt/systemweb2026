import React, { useMemo, useRef, useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { useParams, useLocation } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { Tooltip } from '@material-ui/core';
import { createReviewDetailAction } from '@services/actions/requestAssign';
import SelectWithPagination from '@commons/Pagination/components/SelectWithPagination';
import TaskDialog from '@components/Admin/Review/DetailReview/TaskDialog';
import './index.scss';
import { generateClamp } from '@components/Admin/Review/DetailReview/constant';
import { staffOptions } from '@components/Admin/Review/DetailReview/mockData';
import { getEmployeeListApi } from '@services/apis/requestAssignApi';
import { getUserInfoAruze } from '@commons/storage';
import * as requestAssignAction from '@services/actions/requestAssign';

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
    const { control } = useForm();
    const { id } = useParams();
    const location = useLocation();
    const searchParams = new URLSearchParams(location.search);
    const mode = searchParams.get('mode');
    const dispatch = useDispatch();
    const [staffValue, setStaffValue] = useState(staffOptions[0]);
    const [openTaskDialog, setOpenTaskDialog] = useState(false);
    const [selectedTask, setSelectedTask] = useState(null);
    const [newTaskList, setNewTaskList] = useState([]);
    const [tasks, setTasks] = useState(tree);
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

    const days = useMemo(() => {
        if (!start || !end) return [];
        const totalDays = Math.ceil((end - start) / msPerDay) + 1;
        return Array.from({ length: totalDays }, (_, i) => {
            const date = new Date(start.getTime() + i * msPerDay);
            return {
                date,
                day: date.getDate(),
                month: date.getMonth() + 1,
                year: date.getFullYear(),
                isWeekend: date.getDay() === 0 || date.getDay() === 6,
            };
        });
    }, [start, end]);

    const headerRef = useRef(null);
    const bodyRef = ganttBodyRef || useRef(null);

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
    const flattenTree = (nodes, level = 0) =>
        nodes.reduce((acc, node) => {
            acc.push({ ...node, level }); // giữ lại cấp hiện tại
            if (node.children && node.isExpanded === true) {
                acc.push(...flattenTree(node.children, level + 1)); // đệ quy tăng level
            }
            return acc;
        }, []);

    const filteredTasks = useMemo(() => {
        const assigneeId = staffValue?.value ? parseInt(staffValue.value) : null;
        return filterTasksByAssignee(tasks, assigneeId);
    }, [tasks, staffValue]);

    const flatNodes = useMemo(() => flattenTree(filteredTasks), [filteredTasks]);

    // --- Hàm chia task thành các chunk ---
    const getTaskChunks = (node) => {
        const { task, level, type } = node;
        if (!task || !task.startDate || !task.endDate) return [];
        const taskStart = new Date(task.startDate);
        const taskEnd = new Date(task.endDate);

        const timelineStart = new Date(startDate);
        const timelineEnd = new Date(endDate);
        const msPerDay = 1000 * 60 * 60 * 24;

        // Nếu task hoàn toàn nằm ngoài timeline => không vẽ
        if (taskEnd < timelineStart || taskStart > timelineEnd) return [];

        // --- 1) Tính tổng số ngày của task (toàn bài) để quyết định chia chunk ---
        // +1 để tính inclusive (vd: start 1 -> end 1 => 1 ngày)
        const taskTotalDays = Math.ceil((taskEnd - taskStart) / msPerDay) + 1;

        // Group items (parent/month) always show as single continuous bar
        if (type === 'group' || taskTotalDays <= 31) {
            // nhưng vẽ phần trong timeline (cắt theo timeline)
            const effectiveStart = taskStart < timelineStart ? timelineStart : taskStart;
            const effectiveEnd = taskEnd > timelineEnd ? timelineEnd : taskEnd;
            const left = Math.floor((effectiveStart - timelineStart) / msPerDay) * 40;
            const width = (Math.ceil((effectiveEnd - effectiveStart) / msPerDay) + 1) * 40;
            return [{ left, width, label: 'Toàn bộ' }];
        }

        // --- 2) Nếu >31, quyết định chunkSize theo rule của bạn ---
        const chunkSize = taskTotalDays % 7 <= 1 ? 7 : 30;

        // Chia từ taskStart -> taskEnd theo chunkSize, nhưng khi push chunk dùng phần nằm trong timeline
        const chunks = [];
        let chunkStart = new Date(taskStart);

        while (chunkStart <= taskEnd) {
            // chunkEnd (theo chunk size, inclusive)
            const chunkEndCandidate = new Date(chunkStart.getTime() + (chunkSize - 1) * msPerDay);
            const chunkEnd = chunkEndCandidate > taskEnd ? new Date(taskEnd) : chunkEndCandidate;

            // cắt theo timeline để vẽ
            const renderStart = chunkStart < timelineStart ? timelineStart : chunkStart;
            const renderEnd = chunkEnd > timelineEnd ? timelineEnd : chunkEnd;

            if (renderEnd >= renderStart) {
                const left = Math.floor((renderStart - timelineStart) / msPerDay) * 40;
                const width = (Math.ceil((renderEnd - renderStart) / msPerDay) + 1) * 40;
                const label =
                    chunkSize === 7
                        ? `Tuần ${Math.floor((chunkStart - taskStart) / (7 * msPerDay)) + 1}`
                        : `Tháng ${chunkStart.getMonth() + 1}`;
                chunks.push({
                    left,
                    width,
                    label,
                    origStart: chunkStart,
                    origEnd: chunkEnd,
                    level,
                });
            }

            // next chunkStart = chunkStart + chunkSize days
            chunkStart = new Date(chunkStart.getTime() + chunkSize * msPerDay);
        }

        return chunks;
    };

    // --- Tạo header tháng ---
    const months = useMemo(() => {
        if (!start || !end) return [];
        const result = [];
        const msPerDay = 1000 * 60 * 60 * 24;

        // tháng đầu tiên: bắt đầu từ startDate, kết thúc cuối tháng đó hoặc endDate (nếu endDate sớm hơn)
        let currentStart = new Date(start);
        const firstMonthEnd = new Date(start.getFullYear(), start.getMonth() + 1, 0); // ngày cuối cùng tháng startDate
        let currentEnd = firstMonthEnd < end ? firstMonthEnd : end;

        // push tháng đầu tiên
        result.push({
            label: `Tháng ${String(currentStart.getMonth() + 1).padStart(
                2,
                '0',
            )}, ${currentStart.getFullYear()}`,
            left: 0, // tháng đầu tiên bắt đầu ngay vị trí startDate
            width: ((currentEnd - currentStart) / msPerDay + 1) * 40,
        });

        // tháng tiếp theo
        currentStart = new Date(currentEnd.getFullYear(), currentEnd.getMonth() + 1, 1);

        while (currentStart <= end) {
            const nextMonthEnd = new Date(
                currentStart.getFullYear(),
                currentStart.getMonth() + 1,
                0,
            );
            currentEnd = nextMonthEnd < end ? nextMonthEnd : end;

            const left = ((currentStart - start) / msPerDay) * 40;
            const width = ((currentEnd - currentStart) / msPerDay + 1) * 40;

            result.push({
                label: `Tháng ${String(currentStart.getMonth() + 1).padStart(
                    2,
                    '0',
                )}, ${currentStart.getFullYear()}`,
                left,
                width,
            });

            currentStart = new Date(currentStart.getFullYear(), currentStart.getMonth() + 1, 1);
        }

        return result;
    }, [start, end]);

    // Level 0: Category (đậm hơn), Level 1: Month item, Level 2: Request, Level 3+: Children
    const levelColors = [
        'rgba(0, 111, 238, 0.6)',
        'rgba(77, 143, 199, 0.5)',
        'rgba(0, 95, 175, 0.1)',
        '#B3CFE7',
    ];

    const getBackgroundColor = (node) => {
        if (node?.level > 1 || !node?.children) {
            if (node?.task?.stateCode === 'started') {
                return 'rgba(21, 21, 21, 0.05)';
            }
            if (node?.task?.stateCode === 'closed') {
                return 'rgba(0, 205, 102, 0.34)';
            }
            return 'rgba(0, 95, 175, 0.1)';
        } else {
            return levelColors[node?.level];
        }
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
                            <Tooltip
                                title={staffValue?.value ?
                                    reqAssignData?.departmentInfo?.monthly_period_description : ''}
                                arrow
                            >
                                <div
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
                                >
                                    {reqAssignData?.departmentInfo?.monthly_period_description || '--'}
                                </div>
                            </Tooltip>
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
                            <Tooltip title={staffValue?.value ? 'Theo nhân sự' : ''} arrow>
                                <div
                                    style={{
                                        fontSize: generateClamp(14),
                                        color: '#151515',
                                        whiteSpace: 'nowrap',
                                        overflow: 'hidden',
                                        textOverflow: 'ellipsis',
                                        flex: '0 1 auto',
                                    }}
                                >
                                    Theo nhân sự
                                </div>
                            </Tooltip>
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
                                                    position: item?.position?.name,
                                                    proWorkStandard:
                                                    item?.professional_work_standard,
                                                    jobStandard: item?.job_standard,
                                                    actualStandard: item?.actual_standard,
                                                    standardPercent:
                                                    item?.standard_ratio_percent,
                                                    totalWork: 0,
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
                                />
                            </div>
                        </div>
                    </div>
            )}

            {/* --- Timeline header (scroll ngang) --- */}
            <div className="gantt-header" ref={headerRef}>
                {!showDetailView && (
                    <div className="month-header">
                        {months.map((m, idx) => (
                            <div
                                key={idx}
                                className="month-cell"
                                style={{ left: `${m.left}px`, width: `${m.width}px` }}
                            >
                                {m.label}
                            </div>
                        ))}
                    </div>
                )}

                <div className="timeline-header">
                    {days.map((day) => (
                        <div
                            key={day.date.toISOString()}
                            className={`day-cell ${day.isWeekend ? 'weekend' : ''}`}
                        >
                            {String(day.day).padStart(2, '0')}
                        </div>
                    ))}
                </div>
            </div>

            {/* --- Body --- */}
            <div className="gantt-body" ref={bodyRef}>
                {/* Background day cells spanning full height */}
                <div
                    style={{
                        position: 'absolute',
                        top: 0,
                        bottom: 0,
                        left: 0,
                        right: 0,
                        display: 'flex',
                        width: 'max-content',
                        zIndex: 0,
                    }}
                >
                    {days.map((day) => (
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
                    ))}
                </div>
                {/* Rows with tasks */}
                <div style={{ position: 'relative', zIndex: 1, paddingTop: '6px' }}>
                    {flatNodes.map((node) => {
                        const chunks = getTaskChunks(node);
                        const canClick = !staffValue.value && node?.task?.canCheckDetail;
                        return (
                            <div
                                key={node.id}
                                className="gantt-row"
                                style={{ height: `${rowHeight}px`, position: 'relative' }}
                            >
                                {chunks.map((chunk, i) => {
                                    // Format dates để hiển thị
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

                                    // Level 0 và 1: Chỉ hiển thị tên
                                    // Level 2+: Hiển thị tên + ngày tháng
                                    const showDates = node.level >= 2;

                                    const showProgressBar = node?.level > 1 &&
                                        node?.task?.stateCode !== 'started' &&
                                        node?.task?.stateCode !== 'closed' &&
                                        node?.task?.requestProgress !== undefined;
                                    const progressWidth = showProgressBar
                                        ? `${Math.min(100, Math.max(0, node.task.requestProgress))}%`
                                        : '0%';

                                    return (
                                        <div
                                            key={i}
                                            className="task-bar"
                                            onClick={() => {
                                                if (canClick) {
                                                    setSelectedTask(node.task);
                                                    setOpenTaskDialog(true);
                                                }
                                            }}
                                            style={{
                                                left: `${chunk.left}px`,
                                                width: `${chunk.width}px`,
                                                background: getBackgroundColor(node),
                                                opacity: 1,
                                                display: 'flex',
                                                flexDirection: 'row',
                                                justifyContent: 'flex-start',
                                                alignItems: 'center',
                                                padding: showDates
                                                    ? `${generateClamp(2)} ${generateClamp(8)}`
                                                    : `0 ${generateClamp(8)}`,
                                                paddingLeft: node.task.isStartedBeforePeriod
                                                    ? '0'
                                                    : showDates
                                                        ? generateClamp(2)
                                                        : '0',
                                                fontSize: generateClamp(11),
                                                lineHeight: showDates ? '1.3' : 'normal',
                                                gap: generateClamp(4),
                                                cursor: canClick ? 'pointer' : 'default',
                                                position: 'relative',
                                                overflow: 'hidden',
                                            }}
                                            title={
                                                showDates
                                                    ? `${node.task.assignee} (${dateRangeText})`
                                                    : node.task.assignee
                                            }
                                        >
                                            {/* Progress bar background */}
                                            {showProgressBar && (
                                                <div
                                                    style={{
                                                        position: 'absolute',
                                                        left: 0,
                                                        top: 0,
                                                        bottom: 0,
                                                        width: progressWidth,
                                                        background: 'rgba(0, 95, 175, 0.1)',
                                                        zIndex: 0,
                                                        borderRadius: '6px',
                                                    }}
                                                />
                                            )}

                                            <div
                                                style={{
                                                    fontWeight: 400,
                                                    whiteSpace: 'nowrap',
                                                    overflow: 'hidden',
                                                    textOverflow: 'ellipsis',
                                                    fontSize: generateClamp(10),
                                                    flex: 1,
                                                    color: '#515E71',
                                                    marginLeft: generateClamp(13),
                                                    position: 'relative',
                                                    zIndex: 1,
                                                }}
                                            >
                                                {node.task.assignee}
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        );
                    })}
                </div>
            </div>

            {/* Task Dialog */}
            <TaskDialog
                open={openTaskDialog}
                onClose={() => {
                    setOpenTaskDialog(false);
                }}
                taskData={selectedTask}
                kpiEmployeeId={reqAssignData?.kpi_employee_id}
                departmentId={reqAssignData?.departmentInfo.department_id}
                isDetail={mode === 'detail'}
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
