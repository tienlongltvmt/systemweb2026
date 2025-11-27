import React, { useEffect, useState, useMemo, useRef } from 'react';
import { Box } from '@material-ui/core';
import MainLayout from '@commons/MainLayout';
import * as settingCommonAction from '@services/actions/settingCommon';
import { useDispatch } from 'react-redux';
import { useLocation } from 'react-router-dom';
import { PATH_ROUTE } from '@constants/pathRoute';
import { planPeriod, workloadData, totalSummaryData } from './mockData';
import AddTaskMenu from './AddTaskMenu';
import './index.scss';
import { generateClamp } from './constant';
import GanttPreview from './CustomeGanttTimeline/GanttPreview';
import { getUserInfoAruze } from '@commons/storage';
import { toastFail } from '@commons/utils';
import { createRequestAssignApi, getRequestListApi } from '@services/apis/kpiListApi';

const ROW_HEIGHT = 36; // Shared row height in pixels

export default function DetailReview() {
    const dispatch = useDispatch();
    const location = useLocation();
    const [expandedItems, setExpandedItems] = useState({});
    const [searchTerm, setSearchTerm] = useState('');
    const [requestList, setRequestList] = useState([]);
    const [selectedStaff, setSelectedStaff] = useState('');
    const [selectedStaffName, setSelectedStaffName] = useState('');
    const [showDraftStatus, setShowDraftStatus] = useState(false);
    const [addTaskMenuAnchor, setAddTaskMenuAnchor] = useState(null);
    const [selectedTaskId, setSelectedTaskId] = useState(null);
    const leftPanelRef = useRef(null);
    const ganttRef = useRef(null);
    const userInfo = getUserInfoAruze();

    const urlParams = new URLSearchParams(window.location.search);

    // Lấy state từ navigation
    const { componentType, departmentInfo, kpi_plan_id, kpi_employee_id } = location.state || {};

    useEffect(() => {
        const urlParams = new URLSearchParams(window.location.search);
    }, []);

    const groupDataByParentId = (requests) => {
        if (!requests || requests.length === 0) return [];

        const taskMap = {};
        const parentMap = {};
        const rootTasks = [];

        requests.forEach((task) => {
            taskMap[task.id] = { ...task, children: [], level: 1 };
            if (task.parent?.id && !parentMap[task.parent.id]) {
                parentMap[task.parent.id] = {
                    id: task.parent.id,
                    name: task.parent.name,
                    name_request: task.parent.name_request,
                    type: 'cms',
                    display_type: 'cms',
                    children: [],
                    level: 0,
                };
            }
        });

        requests.forEach((task) => {
            if (task.parent?.id) {
                parentMap[task.parent.id].children.push(taskMap[task.id]);
            } else {
                rootTasks.push({ ...taskMap[task.id], level: 0 });
            }
        });

        Object.values(parentMap).forEach((parent) => {
            if (parent.children.length > 0) {
                const dates = parent.children
                    .filter((child) => child.date_assigned && child.deadline_date)
                    .map((child) => ({
                        start: new Date(child.date_assigned),
                        end: new Date(child.deadline_date),
                    }));

                if (dates.length > 0) {
                    parent.date_assigned = new Date(
                        Math.min(...dates.map((d) => d.start)),
                    ).toISOString();
                    parent.deadline_date = new Date(
                        Math.max(...dates.map((d) => d.end)),
                    ).toISOString();
                }
            }
        });

        return [...Object.values(parentMap), ...rootTasks];
    };

    const getRequestList = async (keyword = '') => {
        try {
            const response = await getRequestListApi({
                login: userInfo?.login,
                params: {
                    filter_conditions: {
                        keyword,
                        kpi_plan_id: kpi_plan_id,
                        assign_department_id: departmentInfo?.department_id,
                    },
                },
            });

            const apiData = response?.data?.result?.DATA;
            if (apiData && Array.isArray(apiData)) {
                const mapData = [
                    {
                        id: 'category-1',
                        month_items: apiData.map((item) => {
                            const groupedRequests = groupDataByParentId(item.requests_data);

                            // Calculate month item dates from all requests
                            const allDates = [];
                            groupedRequests.forEach((req) => {
                                if (req.date_assigned && req.deadline_date) {
                                    allDates.push(
                                        new Date(req.date_assigned),
                                        new Date(req.deadline_date),
                                    );
                                }
                                req.children?.forEach((child) => {
                                    if (child.date_assigned && child.deadline_date) {
                                        allDates.push(
                                            new Date(child.date_assigned),
                                            new Date(child.deadline_date),
                                        );
                                    }
                                });
                            });

                            return {
                                id: item.obj_month_item_id,
                                name: item.obj_month_item_name,
                                requests: groupedRequests,
                                date_assigned:
                                    allDates.length > 0
                                        ? new Date(Math.min(...allDates)).toISOString()
                                        : null,
                                deadline_date:
                                    allDates.length > 0
                                        ? new Date(Math.max(...allDates)).toISOString()
                                        : null,
                            };
                        }),
                    },
                ];
                // Auto-expand all items
                const newExpandedState = {};
                mapData.forEach((category) => {
                    newExpandedState[category.id] = true;
                    category.month_items?.forEach((monthItem) => {
                        newExpandedState[monthItem.id] = true;
                        monthItem.requests?.forEach((request) => {
                            newExpandedState[request.id] = true;
                        });
                    });
                });
                setExpandedItems(newExpandedState);
                setRequestList(mapData);
            }
        } catch (error) {
            toastFail('Đã có lỗi khi lấy danh sách công việc');
        }
    };

    const dynamicPlanPeriod = useMemo(() => {
        if (!requestList || requestList.length === 0) return planPeriod;

        const allDates = [];
        requestList.forEach((category) => {
            category.month_items?.forEach((monthItem) => {
                if (monthItem.date_assigned) allDates.push(new Date(monthItem.date_assigned));
                if (monthItem.deadline_date) allDates.push(new Date(monthItem.deadline_date));
            });
        });

        if (allDates.length === 0) return planPeriod;

        const minDate = new Date(Math.min(...allDates));
        const maxDate = new Date(Math.max(...allDates));

        return {
            ...planPeriod,
            start_date: minDate.toISOString().split('T')[0],
            to_date: maxDate.toISOString().split('T')[0],
        };
    }, [requestList]);

    const handleSearchKeyDown = (e) => {
        if (e.key === 'Enter') {
            getRequestList(searchTerm);
        }
    };

    useEffect(() => {
        dispatch(
            settingCommonAction.setBreadcrumb([
                { label: 'EWH', path: '/home-page' },
                { label: 'Bảng giao chỉ tiêu', path: PATH_ROUTE.requestAssignConfig },
                { label: 'Giao việc chi tiết' },
            ]),
        );
        return () => {
            dispatch(settingCommonAction.clearBreadcrumb());
        };
    }, [dispatch]);

    useEffect(() => {
        if (userInfo?.login) {
            getRequestList('');
        }
    }, [userInfo?.login]);

    const toggleExpand = (id) => {
        setExpandedItems((prev) => ({ ...prev, [id]: !prev[id] }));
    };

    const handleAddTask = (e, request) => {
        e.stopPropagation();
        setAddTaskMenuAnchor(e.currentTarget);
        setSelectedTaskId(request.id);
    };

    const handleMenuSelect = (menuId) => {
        console.log('Menu selected:', menuId);
    };

    const renderRequest = (request, level = 0) => {
        const isExpanded = expandedItems[request.id];
        const hasChildren = request.children && request.children.length > 0;
        const isCmsType = request.type === 'cms';

        const today = new Date();
        today.setHours(0, 0, 0, 0);
        const deadlineDate = request.deadline_date ? new Date(request.deadline_date) : null;
        if (deadlineDate) deadlineDate.setHours(0, 0, 0, 0);

        const isOverdue = deadlineDate && deadlineDate < today;
        const isToday = deadlineDate && deadlineDate.getTime() === today.getTime();

        return (
            <React.Fragment key={request.id}>
                <Box
                    onClick={() => hasChildren && toggleExpand(request.id)}
                    style={{
                        display: 'flex',
                        alignItems: 'center',
                        padding: 0,
                        height: `${ROW_HEIGHT}px`,
                        boxSizing: 'border-box',
                        marginBottom: '8px',
                        cursor: hasChildren ? 'pointer' : 'default',
                    }}
                >
                    <Box
                        style={{
                            width: generateClamp(20),
                            display: 'flex',
                            alignItems: 'center',
                            marginLeft: generateClamp(16),
                        }}
                    >
                        {hasChildren && (
                            <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
                                <path
                                    d={
                                        isExpanded
                                            ? 'M5.33 8L10 12.67L14.67 8'
                                            : 'M8 5.33L12.67 10L8 14.67'
                                    }
                                    stroke="#151515"
                                    strokeWidth="1.5"
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                />
                            </svg>
                        )}
                    </Box>
                    <Box
                        style={{
                            width: generateClamp(304),
                            color: request.level !== 0 ? '#005FAF' : '#1C2D44',
                            fontSize: generateClamp(14),
                            fontWeight: '400',
                            marginLeft: generateClamp(16),
                        }}
                    >
                        {isOverdue && request.level !== 0 && (
                            <span style={{ color: '#EE0000' }}>[Quá hạn] </span>
                        )}
                        {request.name_request || request.name}
                    </Box>
                    <Box
                        style={{
                            width: generateClamp(121),
                            color: '#151515',
                            fontSize: generateClamp(14),
                        }}
                    >
                        {request?.job_standard ? `${request.job_standard}h` : ''}
                    </Box>
                    <Box
                        style={{
                            width: generateClamp(90),
                            color: isOverdue ? '#EE0000' : isToday ? '#EE6300' : '#151515',
                            fontSize: generateClamp(14),
                        }}
                    >
                        {request.deadline_date
                            ? new Date(request.deadline_date).toLocaleDateString('vi-VN')
                            : ''}
                    </Box>
                    <Box
                        style={{
                            flex: 1,
                            color: '#677383',
                            fontSize: generateClamp(14),
                            display: 'flex',
                            justifyContent: 'space-between',
                            alignItems: 'center',
                        }}
                    >
                        <Box>{!isCmsType && request.expect_work_result}</Box>
                        {isCmsType && !selectedStaff?.value && (
                            <Box
                                onClick={(e) => handleAddTask(e, request)}
                                style={{
                                    cursor: 'pointer',
                                    color: '#005FAF',
                                    marginRight: generateClamp(11),
                                }}
                            >
                                <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
                                    <path
                                        d="M12 5V19"
                                        stroke="#005FAF"
                                        strokeWidth="2"
                                        strokeLinecap="round"
                                    />
                                    <path
                                        d="M5 12H19"
                                        stroke="#005FAF"
                                        strokeWidth="2"
                                        strokeLinecap="round"
                                    />
                                </svg>
                            </Box>
                        )}
                    </Box>
                </Box>
                {hasChildren &&
                    isExpanded &&
                    request.children.map((child) => renderRequest(child, level + 1))}
            </React.Fragment>
        );
    };

    const renderMonthItem = (monthItem) => {
        const isExpanded = expandedItems[monthItem.id];
        const hasRequests = monthItem.requests && monthItem.requests.length > 0;

        return (
            <Box key={monthItem.id}>
                <Box
                    onClick={() => hasRequests && toggleExpand(monthItem.id)}
                    style={{
                        display: 'flex',
                        alignItems: 'center',
                        padding: 0,
                        background: '#F2F6FA',
                        borderRadius: '12px',
                        height: `${ROW_HEIGHT}px`,
                        boxSizing: 'border-box',
                        marginBottom: '8px',
                        cursor: hasRequests ? 'pointer' : 'default',
                    }}
                >
                    <Box
                        style={{
                            width: generateClamp(20),
                            display: 'flex',
                            alignItems: 'center',
                            marginLeft: generateClamp(12),
                        }}
                    >
                        {hasRequests && (
                            <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
                                <path
                                    d={
                                        isExpanded
                                            ? 'M5.33 8L10 12.67L14.67 8'
                                            : 'M8 5.33L12.67 10L8 14.67'
                                    }
                                    stroke="#151515"
                                    strokeWidth="1.5"
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                />
                            </svg>
                        )}
                    </Box>
                    <Box
                        style={{
                            color: '#151515',
                            fontSize: generateClamp(14),
                            fontWeight: '500',
                            marginLeft: generateClamp(16),
                        }}
                    >
                        {monthItem.name}
                    </Box>
                </Box>
                {hasRequests && isExpanded && (
                    <Box>{monthItem.requests.map((request) => renderRequest(request, 0))}</Box>
                )}
            </Box>
        );
    };

    const handleSave = async () => {
        try {
            const code = 'GV' + departmentInfo.yearly_period_id + departmentInfo.monthly_period_id.slice(-2);
            const response = await createRequestAssignApi({
                login: userInfo?.login,
                params: {
                    data: {
                        code: code,
                        name: code,
                        version: code,
                        monthly_period_id: departmentInfo.monthly_period_id,
                        kpi_employee_id: kpi_employee_id,
                        kpi_plan_id: kpi_plan_id,
                        department_id: departmentInfo.department_id,
                        items: [
                            {
                                kpi_id: 2,
                                report_period_id: 1,
                                objective_month_item_id: 129,
                                request_id: 684292,
                            },
                            {
                                kpi_id: 2,
                                report_period_id: 2,
                                objective_month_item_id: 129,
                                request_id: 684345,
                            },
                        ],
                        reassign_data: [
                            {
                                request_id: 1,
                                user_id: 2,
                            },
                            {
                                request_id: 3,
                                user_id: 4,
                            },
                        ],
                    },
                },
            });

            const apiData = response?.data?.result?.DATA;
            if (apiData && Array.isArray(apiData)) {
                const mapData = [
                    {
                        id: 'category-1',
                        month_items: apiData.map((item) => {
                            const groupedRequests = groupDataByParentId(item.requests_data);

                            // Calculate month item dates from all requests
                            const allDates = [];
                            groupedRequests.forEach((req) => {
                                if (req.date_assigned && req.deadline_date) {
                                    allDates.push(
                                        new Date(req.date_assigned),
                                        new Date(req.deadline_date),
                                    );
                                }
                                req.children?.forEach((child) => {
                                    if (child.date_assigned && child.deadline_date) {
                                        allDates.push(
                                            new Date(child.date_assigned),
                                            new Date(child.deadline_date),
                                        );
                                    }
                                });
                            });

                            return {
                                id: item.obj_month_item_id,
                                name: item.obj_month_item_name,
                                requests: groupedRequests,
                                date_assigned:
                                    allDates.length > 0
                                        ? new Date(Math.min(...allDates)).toISOString()
                                        : null,
                                deadline_date:
                                    allDates.length > 0
                                        ? new Date(Math.max(...allDates)).toISOString()
                                        : null,
                            };
                        }),
                    },
                ];
                // Auto-expand all items
                const newExpandedState = {};
                mapData.forEach((category) => {
                    newExpandedState[category.id] = true;
                    category.month_items?.forEach((monthItem) => {
                        newExpandedState[monthItem.id] = true;
                        monthItem.requests?.forEach((request) => {
                            newExpandedState[request.id] = true;
                        });
                    });
                });
                setExpandedItems(newExpandedState);
                setRequestList(mapData);
            }
        } catch (error) {
            toastFail('Đã có lỗi khi lưu giao việc chi tiết');
        }
    };

    return (
        <MainLayout>
            <Box className="detail-review-wrapper">
                {/* Header */}
                <Box style={{ marginBottom: generateClamp(24) }}>
                    <Box
                        style={{ display: 'flex', flexDirection: 'column', gap: generateClamp(8) }}
                    >
                        <Box
                            style={{
                                color: '#151515',
                                fontSize: generateClamp(24),
                                fontWeight: '600',
                            }}
                        >
                            Giao việc chi tiết
                        </Box>
                        {showDraftStatus && (
                            <Box
                                style={{
                                    padding: `${generateClamp(6)} ${generateClamp(12)}`,
                                    background: '#F6F6F6',
                                    borderRadius: '8px',
                                    display: 'inline-flex',
                                    alignSelf: 'flex-start',
                                }}
                            >
                                <Box style={{ color: '#758598', fontSize: generateClamp(14) }}>
                                    Đang soạn thảo
                                </Box>
                            </Box>
                        )}
                    </Box>
                </Box>

                {/* Main Content */}
                <Box
                    className="detail-review-container"
                    style={{
                        display: 'flex',
                        gap: '2px',
                        background: '#F6F6F6',
                        borderRadius: '16px',
                        padding: `${generateClamp(16)} 0 ${generateClamp(16)} ${generateClamp(16)}`,
                        minHeight: generateClamp(600),
                        height: '100%',
                        borderBottom: '1px solid #E3E3E3',
                    }}
                >
                    {/* Left Panel */}
                    <Box
                        style={{
                            minWidth: generateClamp(753),
                            background: 'white',
                            borderRadius: '12px',
                            padding: `${generateClamp(15)} ${generateClamp(14)} 0 ${generateClamp(
                                14,
                            )}`,
                            display: 'flex',
                            flexDirection: 'column',
                        }}
                    >
                        {/* Search and Headers */}
                        <Box
                            style={{
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'space-between',
                                marginBottom: generateClamp(18),
                            }}
                        >
                            <Box
                                style={{
                                    color: '#677383',
                                    fontSize: generateClamp(12),
                                    fontWeight: '500',
                                    paddingLeft: generateClamp(4),
                                }}
                            >
                                Mục tiêu/Công việc
                            </Box>
                            <Box
                                style={{
                                    padding: `${generateClamp(8)} ${generateClamp(12)}`,
                                    background: 'white',
                                    border: '1px solid #E3E3E3',
                                    borderRadius: '8px',
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: generateClamp(12),
                                    width: generateClamp(291),
                                }}
                            >
                                <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
                                    <circle
                                        cx="11"
                                        cy="11"
                                        r="7"
                                        stroke="#7C8694"
                                        strokeWidth="1.5"
                                    />
                                    <path
                                        d="M20 20L17 17"
                                        stroke="#7C8694"
                                        strokeWidth="1.5"
                                        strokeLinecap="round"
                                    />
                                </svg>
                                <input
                                    type="text"
                                    placeholder="Từ khoá tìm kiếm"
                                    value={searchTerm}
                                    onChange={(e) => setSearchTerm(e.target.value)}
                                    onKeyDown={handleSearchKeyDown}
                                    style={{
                                        flex: 1,
                                        border: 'none',
                                        outline: 'none',
                                        fontSize: generateClamp(14),
                                        color: '#151515',
                                    }}
                                />
                            </Box>
                        </Box>

                        {/* Column Headers */}
                        <Box
                            style={{
                                display: 'flex',
                                marginBottom: '15px',
                                paddingLeft: generateClamp(4),
                            }}
                        >
                            <Box
                                style={{
                                    width: generateClamp(354),
                                    color: '#151515',
                                    fontSize: generateClamp(14),
                                    fontWeight: '500',
                                }}
                            >
                                Công việc/Mục tiêu
                            </Box>
                            <Box
                                style={{
                                    width: generateClamp(121),
                                    color: '#151515',
                                    fontSize: generateClamp(14),
                                    fontWeight: '500',
                                }}
                            >
                                Định mức
                            </Box>
                            <Box
                                style={{
                                    width: generateClamp(90),
                                    color: '#151515',
                                    fontSize: generateClamp(14),
                                    fontWeight: '500',
                                }}
                            >
                                Deadline
                            </Box>
                            <Box
                                style={{
                                    flex: 1,
                                    color: '#151515',
                                    fontSize: generateClamp(14),
                                    fontWeight: '500',
                                }}
                            >
                                Kết quả cần đạt
                            </Box>
                        </Box>

                        {/* Tree List */}
                        <Box
                            ref={leftPanelRef}
                            style={{ flex: 1, overflowY: 'auto' }}
                            onScroll={(e) => {
                                if (ganttRef.current) {
                                    ganttRef.current.scrollTop = e.target.scrollTop;
                                }
                            }}
                        >
                            {requestList.map((category) => (
                                <Box key={category.id}>
                                    {category.month_items?.map((monthItem) =>
                                        renderMonthItem(monthItem),
                                    )}
                                </Box>
                            ))}
                        </Box>
                    </Box>

                    {/* Right Panel - Gantt Chart */}
                    <Box
                        style={{
                            width: selectedStaff?.value
                                ? generateClamp(677)
                                : `calc(100% - ${generateClamp(753)})`,
                            display: 'flex',
                            flexDirection: 'column',
                            background: 'white',
                            borderRadius: '12px',
                            overflow: 'hidden',
                        }}
                    >
                        <Box className="gantt-chart-only">
                            <GanttPreview
                                treeData={requestList}
                                planPeriod={dynamicPlanPeriod}
                                showDetailView={true}
                                selectedStaff={selectedStaff}
                                onStaffChange={(value, label) => {
                                    setSelectedStaff(value);
                                    setSelectedStaffName(value.label);
                                }}
                                expandedState={expandedItems}
                                onExpandChange={setExpandedItems}
                                rowHeight={ROW_HEIGHT}
                                ganttBodyRef={ganttRef}
                                onGanttScroll={(scrollTop) => {
                                    if (leftPanelRef.current) {
                                        leftPanelRef.current.scrollTop = scrollTop;
                                    }
                                }}
                            />
                        </Box>
                    </Box>

                    {/* Workload Control Panel */}
                    {selectedStaff?.value && (
                        <Box
                            style={{
                                width: generateClamp(288),
                                background: 'white',
                                borderTopLeftRadius: 12,
                                borderTopRightRadius: 0,
                                borderBottomRightRadius: 0,
                                borderBottomLeftRadius: 12,
                                padding: `${generateClamp(22)} ${generateClamp(17)}`,
                                display: 'flex',
                                flexDirection: 'column',
                                gap: generateClamp(24),
                                marginLeft: generateClamp(12),
                            }}
                        >
                            <Box
                                style={{
                                    fontSize: generateClamp(16),
                                    fontWeight: '600',
                                    color: '#151515',
                                }}
                            >
                                Kiểm soát khối lượng công việc
                            </Box>

                            <Box
                                style={{
                                    display: 'flex',
                                    gap: generateClamp(6),
                                    alignItems: 'center',
                                }}
                            >
                                <img
                                    style={{
                                        width: generateClamp(38),
                                        height: generateClamp(38),
                                        borderRadius: '50%',
                                    }}
                                    src="https://flagcdn.com/w320/vn.png"
                                    alt="avatar"
                                />
                                <Box
                                    style={{
                                        display: 'flex',
                                        flexDirection: 'column',
                                        gap: generateClamp(4),
                                    }}
                                >
                                    <Box
                                        style={{
                                            fontSize: generateClamp(14),
                                            fontWeight: '500',
                                            color: '#151515',
                                        }}
                                    >
                                        {selectedStaffName}
                                    </Box>
                                    <Box style={{ fontSize: generateClamp(12), color: '#1C2D44' }}>
                                        {selectedStaff?.position}
                                    </Box>
                                </Box>
                            </Box>

                            <Box
                                style={{
                                    display: 'flex',
                                    flexDirection: 'column',
                                    gap: generateClamp(16),
                                }}
                            >
                                <Box style={{ display: 'flex', justifyContent: 'space-between' }}>
                                    <Box style={{ fontSize: generateClamp(14), color: '#151515' }}>
                                        Tổng số công việc
                                    </Box>
                                    <Box
                                        style={{
                                            fontSize: generateClamp(18),
                                            fontWeight: '600',
                                            color: '#151515',
                                        }}
                                    >
                                        {selectedStaff?.totalWork}
                                    </Box>
                                </Box>
                                <Box style={{ display: 'flex', justifyContent: 'space-between' }}>
                                    <Box
                                        style={{
                                            fontSize: generateClamp(14),
                                            color: '#151515',
                                            width: generateClamp(159),
                                        }}
                                    >
                                        Định mức công việc chuyên môn
                                    </Box>
                                    <Box
                                        style={{
                                            fontSize: generateClamp(16),
                                            fontWeight: '600',
                                            color: '#151515',
                                        }}
                                    >
                                        {selectedStaff?.proWorkStandard}%
                                    </Box>
                                </Box>
                                <Box style={{ display: 'flex', justifyContent: 'space-between' }}>
                                    <Box style={{ fontSize: generateClamp(14), color: '#151515' }}>
                                        Định mức công việc
                                    </Box>
                                    <Box
                                        style={{
                                            fontSize: generateClamp(16),
                                            fontWeight: '600',
                                            color: '#151515',
                                        }}
                                    >
                                        {/* {`${Math.floor(workloadData.plannedWorkload / 60)}h${String(
                                            workloadData.plannedWorkload % 60
                                        ).padStart(2, '0')}p`} */}
                                        {selectedStaff?.jobStandard}
                                    </Box>
                                </Box>
                                <Box style={{ display: 'flex', justifyContent: 'space-between' }}>
                                    <Box style={{ fontSize: generateClamp(14), color: '#151515' }}>
                                        Định mức thực tế
                                    </Box>
                                    <Box
                                        style={{
                                            fontSize: generateClamp(16),
                                            fontWeight: '600',
                                            color: '#005FAF',
                                        }}
                                    >
                                        {/* {`${Math.floor(workloadData.actualWorkload / 60)}h${String(
                                            workloadData.actualWorkload % 60
                                        ).padStart(2, '0')}p`} */}
                                        {selectedStaff?.actualStandard}
                                    </Box>
                                </Box>
                                <Box
                                    style={{
                                        display: 'flex',
                                        justifyContent: 'space-between',
                                    }}
                                >
                                    <Box style={{ fontSize: generateClamp(14), color: '#151515' }}>
                                        Tỷ lệ % định mức
                                    </Box>
                                    <Box
                                        style={{
                                            display: 'flex',
                                            flexDirection: 'column',
                                            alignItems: 'flex-end',
                                        }}
                                    >
                                        <Box
                                            style={{
                                                fontSize: generateClamp(16),
                                                fontWeight: '600',
                                                color:
                                                    workloadData.actualWorkload >
                                                    workloadData.plannedWorkload
                                                        ? '#EE0000'
                                                        : '#005FAF',
                                            }}
                                        >
                                            {/* {Math.round(
                                                (workloadData.actualWorkload /
                                                    workloadData.plannedWorkload) *
                                                    100
                                            )} */}
                                            {selectedStaff?.standardPercent}%
                                        </Box>
                                        {workloadData.actualWorkload >
                                            workloadData.plannedWorkload && (
                                                <Box
                                                    style={{
                                                        fontSize: generateClamp(14),
                                                        color: '#EE0000',
                                                    }}
                                                >
                                                    Quá tải
                                                </Box>
                                            )}
                                    </Box>
                                </Box>
                            </Box>
                        </Box>
                    )}
                </Box>

                {/* Footer */}
                <Box
                    style={{
                        marginTop: generateClamp(28),
                        paddingBottom: generateClamp(28),
                        paddingLeft: generateClamp(26),
                        paddingRight: generateClamp(20),
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                    }}
                >
                    <Box
                        style={{ display: 'flex', flexDirection: 'column', gap: generateClamp(4) }}
                    >
                        <Box
                            style={{
                                display: 'flex',
                                alignItems: 'center',
                                gap: generateClamp(24),
                            }}
                        >
                            <Box style={{ fontSize: generateClamp(16), width: generateClamp(130) }}>
                                Tổng định mức
                            </Box>
                            <Box
                                style={{
                                    color: '#005FAF',
                                    fontSize: generateClamp(18),
                                    fontWeight: '600',
                                }}
                            >
                                {`${Math.floor(
                                    totalSummaryData.totalPlannedWorkload / 60,
                                )}h${String(totalSummaryData.totalPlannedWorkload % 60).padStart(
                                    2,
                                    '0',
                                )}p`}
                            </Box>
                        </Box>
                        <Box
                            style={{
                                display: 'flex',
                                alignItems: 'center',
                                gap: generateClamp(24),
                            }}
                        >
                            <Box style={{ fontSize: generateClamp(16) }}>Tỷ lệ % định mức</Box>
                            <Box style={{ fontSize: generateClamp(18), fontWeight: '500' }}>
                                {totalSummaryData.totalPercentage.toFixed(2)}%
                            </Box>
                        </Box>
                    </Box>
                    <Box style={{ display: 'flex', gap: generateClamp(18) }}>
                        <Box
                            onClick={() => {
                                console.log('Đóng clicked');
                            }}
                            style={{
                                padding: `${generateClamp(8)} ${generateClamp(28)}`,
                                borderRadius: '50px',
                                cursor: 'pointer',
                                fontSize: generateClamp(16),
                                fontWeight: '600',
                                color: '#005FAF',
                            }}
                        >
                            Đóng
                        </Box>
                        <Box
                            onClick={() => {
                                setShowDraftStatus(true);
                                handleSave();
                            }}
                            style={{
                                padding: `${generateClamp(8)} ${generateClamp(28)}`,
                                borderRadius: '50px',
                                border: '1px solid #005FAF',
                                cursor: 'pointer',
                                fontSize: generateClamp(16),
                                fontWeight: '600',
                                color: '#005FAF',
                            }}
                        >
                            Lưu nháp
                        </Box>
                        <Box
                            onClick={() => {
                                console.log('Xác nhận clicked');
                            }}
                            style={{
                                padding: `${generateClamp(8)} ${generateClamp(16)}`,
                                borderRadius: '50px',
                                background: '#005FAF',
                                cursor: 'pointer',
                                fontSize: generateClamp(16),
                                fontWeight: '600',
                                color: 'white',
                            }}
                        >
                            Xác nhận
                        </Box>
                    </Box>
                </Box>

                <AddTaskMenu
                    anchorEl={addTaskMenuAnchor}
                    taskId={selectedTaskId}
                    onClose={() => setAddTaskMenuAnchor(null)}
                    onSelect={handleMenuSelect}
                />
            </Box>
        </MainLayout>
    );
}
