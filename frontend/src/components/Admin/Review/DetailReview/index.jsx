import React, { useEffect, useState, useMemo, useRef, useCallback } from 'react';
import { Box } from '@material-ui/core';
import MainLayout from '@commons/MainLayout';
import * as settingCommonAction from '@services/actions/settingCommon';
import * as requestAssignAction from '@services/actions/requestAssign';
import { useDispatch, useSelector } from 'react-redux';
import { useHistory, useLocation, useParams } from 'react-router-dom';
import { PATH_ROUTE } from '@constants/pathRoute';
import { planPeriod, totalSummaryData } from './mockData';
import AddTaskMenu from './AddTaskMenu';
import './index.scss';
import { generateClamp } from './constant';
import GanttPreview from './CustomeGanttTimeline/GanttPreview';
import { getUserInfoAruze } from '@commons/storage';
import { toastSuccess } from '@commons/utils';
import { COMPONENT_TYPE } from '../constant';
import { checkCreateRequestAssign, deleteRequestAssign, setRequestAssignState } from '@services/actions/requestAssign';

const ROW_HEIGHT = 36; // Shared row height in pixels

// Hàm tiện ích để tính toán ngày bắt đầu và kết thúc của tháng dựa trên monthly_period_id
const calculateMonthDates = (monthlyPeriodId, yearlyPeriodYear) => {
    if (!monthlyPeriodId || !yearlyPeriodYear) return null;
    
    // Giả sử monthly_period_id có format như 47 (tháng 1), 48 (tháng 2), etc.
    // Hoặc có thể là format khác, cần điều chỉnh theo logic thực tế
    const monthNumber = monthlyPeriodId % 12 || 12; // Đảm bảo trong khoảng 1-12
    
    const startDate = new Date(yearlyPeriodYear, monthNumber - 1, 1);
    const endDate = new Date(yearlyPeriodYear, monthNumber, 0); // Ngày cuối của tháng
    
    return {
        start_date: startDate.toISOString().split('T')[0],
        to_date: endDate.toISOString().split('T')[0]
    };
};

export default function DetailReview() {
    const history = useHistory();
    const dispatch = useDispatch();
    const location = useLocation();
    const [expandedItems, setExpandedItems] = useState({});
    const [searchTerm, setSearchTerm] = useState('');
    const [requestList, setRequestList] = useState([]);
    const [fullRequestList, setFullRequestList] = useState([]);
    const [selectedStaff, setSelectedStaff] = useState('');
    const [selectedStaffName, setSelectedStaffName] = useState('');
    const [addTaskMenuAnchor, setAddTaskMenuAnchor] = useState(null);
    const [selectedTaskId, setSelectedTaskId] = useState(null);
    const [leftPanelWidth, setLeftPanelWidth] = useState(null);
    const [isResizing, setIsResizing] = useState(false);
    const leftPanelRef = useRef(null);
    const ganttRef = useRef(null);
    const containerRef = useRef(null);
    const userInfo = getUserInfoAruze();
    const { id } = useParams();
    const searchParams = new URLSearchParams(location.search);
    const mode = searchParams.get('mode');
    const isUpgrade = searchParams.get('isUpgrade');
    const requestAssignDetail = useSelector((state) => state.requestAssign?.requestAssignDetail);
    const { componentType, departmentInfo, kpi_plan_id, kpi_employee_id } = location.state || {};
    const [reqAssignData, setReqAssignData] = useState(null);
    const [upgradeData, setUpgradeData] = useState(null);
    const [totalProgress, setTotalProgress] = useState(null);
    const {state} = location;

    const getRequestAssignDetail = () => {
        dispatch(
            requestAssignAction.getRequestAssignDetail({
                login: userInfo?.login,
                id: id,
            }),
        );
    };

    useEffect(() => {
        dispatch(setRequestAssignState(null));
    }, []);

    useEffect(() => {
        dispatch(requestAssignAction.resetRequestAssignDetail());

        if (componentType === COMPONENT_TYPE.CREATE) {
            if (isUpgrade) {
                const params = {
                    login: userInfo.login,
                    params: {
                        department_id: departmentInfo.department_id,
                        monthly_period_id: departmentInfo.monthly_period_id,
                    },
                };
                const callback = (result) => {
                    setUpgradeData(result.current_version_data);
                    setReqAssignData({
                        departmentInfo: {
                            department_id: result.current_version_data.department_id.id,
                            department_name: result.current_version_data.department_id.name,
                            department_code: result.current_version_data.department_id.code,
                            yearly_period_year: result.current_version_data.yearly_period_id.year,
                            yearly_period_description: result.current_version_data.yearly_period_id.description,
                            monthly_period_description: result.current_version_data.monthly_period_id.description,
                            monthly_period_id: result.current_version_data.monthly_period_id.id,
                        },
                        kpi_plan_id: result.kpi_plan_id,
                        kpi_employee_id: result.kpi_employee_id,
                    });
                };
                dispatch(checkCreateRequestAssign({ params, callback }));
            } else {
                setReqAssignData({
                    departmentInfo,
                    kpi_plan_id,
                    kpi_employee_id,
                });
            }
        }
    }, []);

    useEffect(() => {
        if (componentType === COMPONENT_TYPE.CREATE && reqAssignData) {
            getRequestList('');
        }
    }, [reqAssignData]);

    useEffect(() => {
        if (componentType === COMPONENT_TYPE.EDIT || componentType === COMPONENT_TYPE.DETAIL) {
            dispatch(requestAssignAction.resetRequestAssignDetail());
            getRequestAssignDetail();
        }
    }, []);

    useEffect(() => {
        if (requestAssignDetail) {
            setReqAssignData({
                departmentInfo: {
                    department_id: requestAssignDetail.department_id.id,
                    department_name: requestAssignDetail.department_id.name,
                    department_code: requestAssignDetail.department_id.code,
                    yearly_period_year: requestAssignDetail.yearly_period_id.year,
                    monthly_period_description: requestAssignDetail.monthly_period_id.description,
                    monthly_period_id: requestAssignDetail.monthly_period_id.id
                },
                kpi_plan_id: requestAssignDetail.kpi_plan_id,
                kpi_employee_id: requestAssignDetail.kpi_employee_id,
            });

            dispatch(
                requestAssignAction.getRequestList({
                    login: userInfo?.login,
                    params: {
                        filter_conditions: {
                            keyword: '',
                            kpi_plan_id: requestAssignDetail?.kpi_plan_id,
                            assign_department_id: requestAssignDetail?.department_id.id,
                        },
                    },
                }),
            );
        }
    }, [requestAssignDetail]);

    const groupDataByParentId = (requests) => {
        if (!requests || requests.length === 0) return [];

        const taskMap = {};
        const parentMap = {};
        const rootTasks = [];

        // First pass: build taskMap and identify parents that exist as full objects
        requests.forEach((task) => {
            taskMap[task.id] = {
                ...task, children: [], level: 1, type: task.type || 'task',
                kpiData: { id: null, name: null }, reportData: { id: null, name: null },
            };
        });

        // Second pass: build parent structure
        requests.forEach((task) => {
            if (task.parent?.id && !parentMap[task.parent.id]) {
                // Check if parent exists as a full object in requests
                const parentTask = taskMap[task.parent.id];
                if (parentTask) {
                    // Parent exists with full info
                    parentMap[task.parent.id] = {
                        ...parentTask,
                        children: [],
                        level: 0,
                        type: 'cms',
                        display_type: 'cms',
                    };
                } else {
                    // Parent doesn't exist, create placeholder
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
            }
        });

        // Third pass: assign children
        requests.forEach((task) => {
            if (task.parent?.id) {
                // Skip if this task is also a parent (already in parentMap)
                if (!parentMap[task.id]) {
                    parentMap[task.parent.id].children.push(taskMap[task.id]);
                }
            } else {
                // Root task (no parent)
                if (!parentMap[task.id]) {
                    rootTasks.push({ ...taskMap[task.id], level: 0 });
                }
            }
        });

        // Calculate dates for parents without full info
        Object.values(parentMap).forEach((parent) => {
            if (parent.children.length > 0 && !parent.date_assigned) {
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
                } else {
                    // Fallback: sử dụng thông tin từ monthly_period nếu có
                    if (requestAssignDetail?.monthly_period_id) {
                        const monthlyPeriod = requestAssignDetail.monthly_period_id;
                        if (monthlyPeriod.start_date && monthlyPeriod.to_date) {
                            parent.date_assigned = monthlyPeriod.start_date;
                            parent.deadline_date = monthlyPeriod.to_date;
                        }
                    }
                }
            }
        });

        return [...Object.values(parentMap), ...rootTasks];
    };

    const requestListData = useSelector((state) => state.requestAssign?.requestListData);

    const getRequestList = (keyword = '') => {
        const deptId = componentType === COMPONENT_TYPE.CREATE
            ? departmentInfo?.department_id
            : reqAssignData?.departmentInfo?.department_id;

        let kpiPlanId;
        if (componentType === COMPONENT_TYPE.CREATE) {
            kpiPlanId = isUpgrade ? reqAssignData?.kpi_plan_id : kpi_plan_id;
        } else {
            kpiPlanId = reqAssignData?.kpi_plan_id;
        }

        dispatch(
            requestAssignAction.getRequestList({
                login: userInfo?.login,
                params: {
                    filter_conditions: {
                        keyword,
                        kpi_plan_id: kpiPlanId,
                        assign_department_id: deptId,
                    },
                },
            }),
        );
    };

    const filterRequestsByAssignee = (requests, assigneeId) => {
        if (!assigneeId) return requests;
        return requests.reduce((acc, monthItem) => {
            const filteredRequests = monthItem.requests?.reduce((reqAcc, request) => {
                const hasMatchingTask = request.user_id?.id === assigneeId;
                const filteredChildren = request.children ?
                    request.children.filter(child => child.user_id?.id === assigneeId) : [];
                if (hasMatchingTask || filteredChildren.length > 0) {
                    reqAcc.push({ ...request, children: filteredChildren });
                }
                return reqAcc;
            }, []);
            if (filteredRequests && filteredRequests.length > 0) {
                acc.push({ ...monthItem, requests: filteredRequests });
            }
            return acc;
        }, []);
    };

    const handleTaskUpdate = (updatedTask) => {
        const updateTaskInList = (requests) => {
            return requests.map(monthItem => {
                const updatedRequests = monthItem.requests?.map(request => {
                    if (request.id === updatedTask.id) {
                        return {
                            ...request,
                            user_id: { id: updatedTask.assigneeId, name: updatedTask.assignee },
                            kpiData: { id: updatedTask.kpiId, name: updatedTask.kpiName },
                            reportData: { id: updatedTask.reportId, name: updatedTask.reportName }
                        };
                    }
                    if (request.children) {
                        return {
                            ...request,
                            children: request.children.map(child => {
                                if (child.id === updatedTask.id) {
                                    return {
                                        ...child,
                                        user_id: { id: updatedTask.assigneeId, name: updatedTask.assignee },
                                        kpiData: { id: updatedTask.kpiId, name: updatedTask.kpiName },
                                        reportData: { id: updatedTask.reportId, name: updatedTask.reportName }
                                    };
                                }
                                return child;
                            })
                        };
                    }
                    return request;
                });
                return { ...monthItem, requests: updatedRequests };
            });
        };
        setFullRequestList(updateTaskInList(fullRequestList));
    };

    useEffect(() => {
        const assigneeId = selectedStaff?.value ? parseInt(selectedStaff.value) : null;
        const filtered = filterRequestsByAssignee(fullRequestList, assigneeId);
        setRequestList(filtered);
    }, [selectedStaff, fullRequestList]);

    const mergeData = (reqAssignList, reqAssignDetail) => {
        const itemsToMerge = reqAssignDetail.items || [];
        itemsToMerge.forEach(item => {
            const objMonthItemIdToMatch = item.objective_month_item_id.id;
            const requestIdToMatch = item.request_id.id;
            const targetObjMonthItem = reqAssignList.find(
                objItem => objItem.obj_month_item_id === objMonthItemIdToMatch,
            );

            if (targetObjMonthItem) {
                const targetRequest = targetObjMonthItem.requests.find(
                    request => request.id === requestIdToMatch,
                );

                if (targetRequest) {
                    targetRequest.taskId = item.id;
                    targetRequest.user_id = item.request_id.user_id;
                    targetRequest.kpiData = {
                        id: item.kpi_id.id,
                        name: item.kpi_id.kpi_name,
                    };
                    targetRequest.reportData = {
                        id: item.report_period_id.id,
                        name: item.report_period_id.description,
                    };
                }
            }
        });

        return reqAssignList;
    };

    useEffect(() => {
        if (componentType === COMPONENT_TYPE.EDIT || componentType === COMPONENT_TYPE.DETAIL) {
            if (requestListData && Array.isArray(requestListData) && requestAssignDetail) {
                const apiData = requestListData;
                if (apiData && Array.isArray(apiData)) {
                    const mapData = apiData.map((item) => {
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

                        // Fallback dates từ monthly_period nếu không có dates từ requests
                        let fallbackStartDate = null;
                        let fallbackEndDate = null;
                        if (requestAssignDetail?.monthly_period_id) {
                            const monthlyPeriod = requestAssignDetail.monthly_period_id;
                            if (monthlyPeriod.start_date && monthlyPeriod.to_date) {
                                fallbackStartDate = monthlyPeriod.start_date;
                                fallbackEndDate = monthlyPeriod.to_date;
                            }
                        }

                        return {
                            obj_month_item_id: item.obj_month_item_id,
                            obj_month_item_name: item.obj_month_item_name,
                            requests: groupedRequests,
                            date_assigned:
                                allDates.length > 0
                                    ? new Date(Math.min(...allDates)).toISOString()
                                    : fallbackStartDate,
                            deadline_date:
                                allDates.length > 0
                                    ? new Date(Math.max(...allDates)).toISOString()
                                    : fallbackEndDate,
                        };
                    });
                    const mergedData = mergeData(mapData, requestAssignDetail);
                    const newExpandedState = {};
                    mergedData.forEach((category) => {
                        newExpandedState[category.obj_month_item_id] = true;
                        category.requests?.forEach((request) => {
                            newExpandedState[request.id] = true;
                        });
                    });
                    setExpandedItems(newExpandedState);
                    setFullRequestList(mergedData);
                }
            }
        }
    }, [requestListData, requestAssignDetail, componentType]);

    useEffect(() => {
        if (componentType === COMPONENT_TYPE.CREATE) {
            if (isUpgrade) {
                if (requestListData && Array.isArray(requestListData) && upgradeData) {
                    const apiData = requestListData;
                    if (apiData && Array.isArray(apiData)) {
                        const mapData = apiData.map((item) => {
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

                            // Fallback dates từ monthly_period nếu không có dates từ requests
                            let fallbackStartDate = null;
                            let fallbackEndDate = null;
                            if (upgradeData?.monthly_period_id) {
                                const monthlyPeriod = upgradeData.monthly_period_id;
                                if (monthlyPeriod.start_date && monthlyPeriod.to_date) {
                                    fallbackStartDate = monthlyPeriod.start_date;
                                    fallbackEndDate = monthlyPeriod.to_date;
                                }
                            }

                            return {
                                obj_month_item_id: item.obj_month_item_id,
                                obj_month_item_name: item.obj_month_item_name,
                                requests: groupedRequests,
                                date_assigned:
                                    allDates.length > 0
                                        ? new Date(Math.min(...allDates)).toISOString()
                                        : fallbackStartDate,
                                deadline_date:
                                    allDates.length > 0
                                        ? new Date(Math.max(...allDates)).toISOString()
                                        : fallbackEndDate,
                            };
                        });
                        const mergedData = mergeData(mapData, upgradeData);
                        const newExpandedState = {};
                        mergedData.forEach((category) => {
                            newExpandedState[category.obj_month_item_id] = true;
                            category.requests?.forEach((request) => {
                                newExpandedState[request.id] = true;
                            });
                        });
                        setExpandedItems(newExpandedState);
                        setFullRequestList(mergedData);
                    }
                }
            } else {
                if (requestListData && Array.isArray(requestListData)) {
                    const apiData = requestListData;
                    if (apiData && Array.isArray(apiData)) {
                        let mapData = apiData.map((item) => {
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

                            // Fallback dates từ departmentInfo nếu không có dates từ requests
                            let fallbackStartDate = null;
                            let fallbackEndDate = null;
                            if (departmentInfo?.monthly_period_id && departmentInfo?.yearly_period_year) {
                                const calculatedDates = calculateMonthDates(
                                    departmentInfo.monthly_period_id,
                                    departmentInfo.yearly_period_year
                                );
                                if (calculatedDates) {
                                    fallbackStartDate = calculatedDates.start_date;
                                    fallbackEndDate = calculatedDates.to_date;
                                }
                            }

                            return {
                                obj_month_item_id: item.obj_month_item_id,
                                obj_month_item_name: item.obj_month_item_name,
                                requests: groupedRequests,
                                date_assigned:
                                    allDates.length > 0
                                        ? new Date(Math.min(...allDates)).toISOString()
                                        : fallbackStartDate,
                                deadline_date:
                                    allDates.length > 0
                                        ? new Date(Math.max(...allDates)).toISOString()
                                        : fallbackEndDate,
                            };
                        });
                        const newExpandedState = {};
                        mapData.forEach((category) => {
                            newExpandedState[category.obj_month_item_id] = true;
                            category.requests?.forEach((request) => {
                                newExpandedState[request.id] = true;
                            });
                        });
                        setExpandedItems(newExpandedState);
                        setFullRequestList(mapData);
                    }
                }
            }
        }
    }, [requestListData, upgradeData, componentType]);

    const dynamicPlanPeriod = useMemo(() => {
        // Ưu tiên sử dụng thông tin từ monthly_period_id nếu có
        if (reqAssignData?.departmentInfo?.monthly_period_id && requestAssignDetail?.monthly_period_id) {
            const monthlyPeriod = requestAssignDetail.monthly_period_id;
            if (monthlyPeriod.start_date && monthlyPeriod.to_date) {
                return {
                    ...planPeriod,
                    start_date: monthlyPeriod.start_date,
                    to_date: monthlyPeriod.to_date,
                    description: monthlyPeriod.description || planPeriod.description
                };
            }
        }

        // Fallback: tính từ dữ liệu requests nếu có
        if (requestList && requestList.length > 0) {
            const allDates = [];
            requestList.forEach((monthItem) => {
                if (monthItem.date_assigned) allDates.push(new Date(monthItem.date_assigned));
                if (monthItem.deadline_date) allDates.push(new Date(monthItem.deadline_date));
            });

            if (allDates.length > 0) {
                const minDate = new Date(Math.min(...allDates));
                const maxDate = new Date(Math.max(...allDates));

                return {
                    ...planPeriod,
                    start_date: minDate.toISOString().split('T')[0],
                    to_date: maxDate.toISOString().split('T')[0],
                };
            }
        }

        // Fallback: tính toán dựa trên monthly_period_id nếu có
        if (reqAssignData?.departmentInfo?.monthly_period_id && reqAssignData?.departmentInfo?.yearly_period_year) {
            const calculatedDates = calculateMonthDates(
                reqAssignData.departmentInfo.monthly_period_id,
                reqAssignData.departmentInfo.yearly_period_year
            );
            if (calculatedDates) {
                return {
                    ...planPeriod,
                    start_date: calculatedDates.start_date,
                    to_date: calculatedDates.to_date,
                    description: reqAssignData.departmentInfo.monthly_period_description || planPeriod.description
                };
            }
        }

        // Fallback cuối: sử dụng planPeriod mặc định
        return planPeriod;
    }, [requestList, reqAssignData, requestAssignDetail]);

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
        const calculateTotalJobStandard = (requests) => {
            let total = 0;
            requests.forEach(monthItem => {
                monthItem.requests?.forEach(request => {
                    if (request.job_standard) {
                        total += parseFloat(request.job_standard);
                    }
                    request.children?.forEach(child => {
                        if (child.job_standard) {
                            total += parseFloat(child.job_standard);
                        }
                    });
                });
            });
            return total;
        };
        setTotalProgress(calculateTotalJobStandard(requestList));
    }, [requestList]);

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

    const handleMouseDown = useCallback((e) => {
        setIsResizing(true);
        e.preventDefault();
    }, []);

    const handleMouseMove = useCallback((e) => {
        if (!isResizing || !containerRef.current) return;

        const containerRect = containerRef.current.getBoundingClientRect();
        const containerWidth = containerRect.width - 32; // Subtract padding
        const newWidth = e.clientX - containerRect.left - 16;

        // Calculate min/max based on content requirements
        const leftMinWidth = 500; // Min for search box + columns
        const rightMinWidth = 400; // Min for Gantt chart
        const workloadPanelWidth = selectedStaff?.value ? 300 : 0;

        const availableWidth = containerWidth - workloadPanelWidth - 2; // Subtract resize handle
        const maxLeftWidth = availableWidth - rightMinWidth;

        if (newWidth >= leftMinWidth && newWidth <= maxLeftWidth) {
            setLeftPanelWidth(newWidth);
        }
    }, [isResizing, selectedStaff]);

    const handleMouseUp = useCallback(() => {
        setIsResizing(false);
    }, []);

    useEffect(() => {
        if (isResizing) {
            document.addEventListener('mousemove', handleMouseMove);
            document.addEventListener('mouseup', handleMouseUp);
            document.body.style.cursor = 'col-resize';
            document.body.style.userSelect = 'none';
        } else {
            document.removeEventListener('mousemove', handleMouseMove);
            document.removeEventListener('mouseup', handleMouseUp);
            document.body.style.cursor = '';
            document.body.style.userSelect = '';
        }

        return () => {
            document.removeEventListener('mousemove', handleMouseMove);
            document.removeEventListener('mouseup', handleMouseUp);
            document.body.style.cursor = '';
            document.body.style.userSelect = '';
        };
    }, [isResizing, handleMouseMove, handleMouseUp]);

    // Initialize 50:50 layout on first render
    useEffect(() => {
        if (containerRef.current && leftPanelWidth === null) {
            const containerRect = containerRef.current.getBoundingClientRect();
            const containerWidth = containerRect.width - 32;
            const workloadPanelWidth = selectedStaff?.value ? 300 : 0;
            const availableWidth = containerWidth - workloadPanelWidth - 2;
            setLeftPanelWidth(availableWidth * 0.5);
        }
    }, [leftPanelWidth, selectedStaff]);

    // Calculate responsive column widths based on leftPanelWidth
    const columnWidths = useMemo(() => {
        const panelWidth = leftPanelWidth || 500;
        const padding = 28; // Left panel padding
        const availableWidth = panelWidth - padding;

        return {
            task: Math.max(200, availableWidth * 0.45), // 45% for task name
            standard: Math.max(80, availableWidth * 0.15), // 15% for standard
            deadline: Math.max(80, availableWidth * 0.12), // 12% for deadline
            result: Math.max(100, availableWidth * 0.28) // 28% for result
        };
    }, [leftPanelWidth]);

    const handleClose = () => {
        history.push({
            pathname: `${PATH_ROUTE.requestAssignConfig}`,
        });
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
                            width: columnWidths.task - 36, // Subtract icon and margin space
                            color: hasChildren ? '#1C2D44' : '#005FAF',
                            fontSize: generateClamp(14),
                            fontWeight: '400',
                            marginLeft: generateClamp(16),
                            overflow: 'hidden',
                            textOverflow: 'ellipsis',
                            whiteSpace: 'nowrap',
                            cursor: !hasChildren ? 'pointer' : 'default',
                        }}
                        title={request.name_request || request.name}
                        onClick={() => !hasChildren && navigateToTaskDetail(request.id)}
                    >
                        {isOverdue && !hasChildren && (
                            <span style={{ color: '#EE0000' }}>[Quá hạn] </span>
                        )}
                        {request.name_request || request.name}
                    </Box>
                    <Box
                        style={{
                            width: columnWidths.standard,
                            color: '#151515',
                            fontSize: generateClamp(14),
                        }}
                    >
                        { (request.job_standard && !hasChildren) ? `${request.job_standard}h` : ''}
                    </Box>
                    <Box
                        style={{
                            width: columnWidths.deadline,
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
                            width: columnWidths.result,
                            color: '#677383',
                            fontSize: generateClamp(14),
                            display: 'flex',
                            justifyContent: 'space-between',
                            alignItems: 'center',
                        }}
                    >
                        <Box
                            style={{
                                overflow: 'hidden',
                                display: '-webkit-box',
                                WebkitLineClamp: 2,
                                WebkitBoxOrient: 'vertical',
                                flex: 1,
                                minWidth: 0,
                                wordBreak: 'break-word'
                            }}
                            title={!isCmsType ? request.expect_work_result : ''}
                        >
                            {!isCmsType && request.expect_work_result}
                        </Box>
                        {mode !== 'detail' && hasChildren && !selectedStaff?.value && (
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
        const isExpanded = expandedItems[monthItem.obj_month_item_id];
        const hasRequests = monthItem.requests && monthItem.requests.length > 0;

        return (
            <Box key={monthItem.obj_month_item_id}>
                <Box
                    onClick={() => hasRequests && toggleExpand(monthItem.obj_month_item_id)}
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
                            marginRight: generateClamp(16),
                            overflow: 'hidden',
                            textOverflow: 'ellipsis',
                            whiteSpace: 'nowrap',
                            flex: 1,
                        }}
                        title={monthItem.obj_month_item_name}
                    >
                        {monthItem.obj_month_item_name}
                    </Box>
                </Box>
                {hasRequests && isExpanded && (
                    <Box>{monthItem.requests.map((request) => renderRequest(request, 0))}</Box>
                )}
            </Box>
        );
    };

    const reviewDetails = useSelector(state => state.requestAssign.reviewDetails);

    const handleCreate = () => {
        const items = Object.values(reviewDetails).map(detail => detail.data);
        const reassign_data = Object.values(reviewDetails).map(detail => ({
            request_id: detail.data?.request_id,
            user_id: detail.user_id
        }));

        const lastTwoDigits = String(reqAssignData?.departmentInfo?.monthly_period_id).slice(-2).padStart(2, '0');
        const code = `GV.${reqAssignData?.departmentInfo?.yearly_period_year}.${lastTwoDigits}`;
        const name = 'Bảng giao việc chi tiết ' + reqAssignData?.departmentInfo?.department_name + ' Kỳ ' +
            reqAssignData?.departmentInfo?.monthly_period_description + ',' +
            reqAssignData?.departmentInfo?.yearly_period_description;
        let version = code;
        if (isUpgrade && upgradeData.version) {
            const currentVersion = upgradeData.version;
            const versionParts = currentVersion.split('.');
            const lastPart = versionParts[3];
            const lastPartNum = parseInt(lastPart, 10) || 0;
            const newLastPart = String(lastPartNum + 1).padStart(2, '0');
            versionParts[3] = newLastPart;
            version = versionParts.join('.');
        } else {
            version = `${code}.01`;
        }
        dispatch(
            requestAssignAction.createRequestAssign(
                {
                    login: userInfo?.login,
                    params: {
                        ...(isUpgrade ? { upgrade: true } : {}),
                        data: {
                            code,
                            name: name,
                            version: version,
                            monthly_period_id: reqAssignData?.departmentInfo.monthly_period_id,
                            kpi_employee_id: reqAssignData?.kpi_employee_id,
                            kpi_plan_id: reqAssignData?.kpi_plan_id,
                            department_id: reqAssignData?.departmentInfo.department_id,
                            items,
                            reassign_data: reassign_data,
                        },
                    },
                },
                (result) => {
                    if (result?.RESULT === 'SUCCESS') {
                        toastSuccess('Lưu giao việc chi tiết thành công');
                        history.push({
                            pathname: `${PATH_ROUTE.createRequestAssign}/${result?.DATA?.record.id}`,
                            search: '?mode=edit',
                            state: {
                                componentType: COMPONENT_TYPE.EDIT,
                                departmentInfo: {
                                    department_id: result?.DATA?.record.department_id.id,
                                    department_name: result?.DATA?.record.department_id.name,
                                    department_code: result?.DATA?.record.department_id.code,
                                    yearly_period_year: result?.DATA?.record.yearly_period_id.year,
                                },
                                kpi_plan_id: result?.DATA?.record.kpi_plan_id,
                                kpi_employee_id: result?.DATA?.record.kpi_employee_id,
                            },
                        });
                    }
                },
            ),
        );
    };

    const handleEdit = () => {
        const items = requestAssignDetail.items.map((item) => {
            return {
                item_id: item.id,
                request_id: item.request_id.id,
                kpi_id: item.kpi_id.id,
                report_period_id: item.report_period_id.id,
                objective_month_item_id: item.objective_month_item_id.id
            };
        });

        const users = requestAssignDetail.items.map((item) => {
            return {
                request_id: item.request_id.id,
                user_id: item.request_id.user_id.id
            };
        });

        const updatedItems = Object.values(reviewDetails).map(detail => detail.data);
        const updatedUsers = Object.values(reviewDetails).map(detail => ({
            request_id: detail.data?.request_id,
            user_id: detail.user_id
        }));

        if (updatedItems.length > 0) {
            updatedItems.forEach(updated => {
                const index = items.findIndex(item => item.request_id === updated.request_id);
                if (index !== -1) {
                    items[index] = { ...items[index], ...updated };
                }
            });
        }

        if (updatedUsers.length > 0) {
            updatedUsers.forEach(updated => {
                const index = users.findIndex(user => user.request_id === updated.request_id);
                if (index !== -1) {
                    users[index] = updated;
                }
            });
        }

        dispatch(
            requestAssignAction.updateRequestAssign(
                {
                    login: userInfo?.login,
                    id: id,
                    params: {
                        data: {
                            items,
                            reassign_data: users,
                        },
                    },
                },
                (result) => {
                    if (result?.RESULT === 'SUCCESS') {
                        toastSuccess('Cập nhật giao việc chi tiết thành công');
                        history.push(PATH_ROUTE.requestAssignConfig);
                    }
                },
            ),
        );
    };

    const handleSave = () => {
        if (!reqAssignData) return;
        if (mode === 'create') {
            handleCreate();
        } else if (mode === 'edit') {
            handleEdit();
        }
    };

    const handelConfirm = () => {
        if (id && mode === 'detail') {
            const confirmCallback = () => {
                if (history) {
                    history.push(PATH_ROUTE.requestAssignConfig);
                }
            };

            dispatch(
                requestAssignAction.confirmRequestAssign(
                    {
                        login: userInfo?.login,
                        id: id
                    },
                    confirmCallback
                ),
            );
        }

        if (!id) {
            const items = Object.values(reviewDetails).map(detail => detail.data);
            const reassign_data = Object.values(reviewDetails).map(detail => ({
                request_id: detail.data?.request_id,
                user_id: detail.user_id
            }));

            const lastTwoDigits = String(reqAssignData?.departmentInfo?.monthly_period_id).slice(-2).padStart(2, '0');
            const code = `GV.${reqAssignData?.departmentInfo?.yearly_period_year}.${lastTwoDigits}`;
            const name = 'Bảng giao việc chi tiết ' + reqAssignData?.departmentInfo?.department_name + ' Kỳ ' +
                reqAssignData?.departmentInfo?.monthly_period_description + ',' +
                reqAssignData?.departmentInfo?.yearly_period_description;
            let version = code;
            if (isUpgrade && upgradeData?.current_version_data?.version) {
                const currentVersion = upgradeData.current_version_data.version;
                const versionParts = currentVersion.split('.');
                const lastPart = versionParts[3];
                const lastPartNum = parseInt(lastPart, 10) || 0;
                const newLastPart = String(lastPartNum + 1).padStart(2, '0');
                versionParts[3] = newLastPart;
                version = versionParts.join('.');
            } else {
                version = `${code}.01`;
            }
            const createCallback = (result) => {
                if (result) {
                    const confirmCallback = () => {
                        if (history) {
                            history.push(PATH_ROUTE.requestAssignConfig);
                        }
                    };

                    dispatch(
                        requestAssignAction.confirmRequestAssign(
                            {
                                login: userInfo?.login,
                                id: result?.DATA?.record.id
                            },
                            confirmCallback
                        ),
                    );
                }
            };

            dispatch(
                requestAssignAction.createRequestAssign(
                    {
                        login: userInfo?.login,
                        params: {
                            ...(isUpgrade ? { upgrade: true } : {}),
                            data: {
                                code,
                                name: name,
                                version: version,
                                monthly_period_id: reqAssignData?.departmentInfo.monthly_period_id,
                                kpi_employee_id: reqAssignData?.kpi_employee_id,
                                kpi_plan_id: reqAssignData?.kpi_plan_id,
                                department_id: reqAssignData?.departmentInfo.department_id,
                                items,
                                reassign_data: reassign_data,
                            },
                        },
                    },
                    createCallback
                ),
            );
        }

        if (id && mode === 'edit') {
            const items = Object.values(reviewDetails).map(detail => detail.data);
            const reassign_data = Object.values(reviewDetails).map(detail => ({
                request_id: detail.data?.request_id,
                user_id: detail.user_id
            }));

            const updateCallback = (result) => {
                if (result) {
                    const confirmCallback = () => {
                        if (history) {
                            history.push(PATH_ROUTE.requestAssignConfig);
                        }
                    };

                    dispatch(
                        requestAssignAction.confirmRequestAssign(
                            {
                                login: userInfo?.login,
                                id: result?.DATA?.record.id
                            },
                            confirmCallback
                        ),
                    );
                }
            };

            dispatch(
                requestAssignAction.updateRequestAssign(
                    {
                        login: userInfo?.login,
                        id: id,
                        params: {
                            data: {
                                items,
                                reassign_data,
                            },
                        },
                    }, updateCallback
                ),
            );
        }
    };

    const handleDelete = () => {
        if (id && mode === 'edit') {
            const params = {
                login: userInfo.login,
                params: {
                    record_id: Number(id),
                },
            };

            const callback = () => {
                history.push(PATH_ROUTE.requestAssignConfig);
            };
            dispatch(deleteRequestAssign(params, callback));
        }
    };

    const navigateToEdit = () => {
        if (id && mode === 'detail') {
            history.push({
                pathname: `${PATH_ROUTE.createRequestAssign}/${id}`,
                search: '?mode=edit',
                state: {
                    componentType: COMPONENT_TYPE.EDIT,
                    departmentInfo: {
                        department_id: reqAssignData?.departmentInfo?.department_id,
                        department_name: reqAssignData?.departmentInfo?.department_name,
                        department_code: reqAssignData?.departmentInfo?.department_code,
                        yearly_period_year: reqAssignData?.departmentInfo?.yearly_period_year,
                    },
                    kpi_plan_id: reqAssignData?.kpi_plan_id,
                    kpi_employee_id: reqAssignData?.kpi_employee_id,
                },
            });
        }
    };

    const navigateToTaskDetail = (taskId) => {
        history.push({
            pathname: `${PATH_ROUTE.detailRequestNew}/${taskId}`
        });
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
                        {mode === 'detail' && requestAssignDetail?.state && (() => {
                            const stateConfig = {
                                draft: { bg: '#F6F6F6', color: '#758598', label: 'Đang soạn thảo' },
                                active: { bg: '#C5FFE2', color: '#00882D', label: 'Hiệu lực' },
                                inactive: { bg: '#FFEDED', color: '#EE0000', label: 'Hết hiệu lực' },
                            }[requestAssignDetail.state];

                            return stateConfig && (
                                <Box
                                    style={{
                                        padding: `${generateClamp(6)} ${generateClamp(12)}`,
                                        background: stateConfig.bg,
                                        borderRadius: '8px',
                                        display: 'inline-flex',
                                        alignSelf: 'flex-start',
                                    }}
                                >
                                    <Box style={{ color: stateConfig.color, fontSize: generateClamp(14) }}>
                                        {stateConfig.label}
                                    </Box>
                                </Box>
                            );
                        })()}
                    </Box>
                </Box>

                {/* Main Content */}
                <Box
                    ref={containerRef}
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
                        position: 'relative',
                    }}
                >
                    {/* Left Panel */}
                    <Box
                        style={{
                            width: leftPanelWidth || '50%',
                            minWidth: 500,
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
                                    width: Math.min(generateClamp(291), (leftPanelWidth || 500) * 0.4),
                                    minWidth: 200,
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
                                    width: columnWidths.task,
                                    color: '#151515',
                                    fontSize: generateClamp(14),
                                    fontWeight: '500',
                                }}
                            >
                                Công việc/Mục tiêu
                            </Box>
                            <Box
                                style={{
                                    width: columnWidths.standard,
                                    color: '#151515',
                                    fontSize: generateClamp(14),
                                    fontWeight: '500',
                                }}
                            >
                                Định mức
                            </Box>
                            <Box
                                style={{
                                    width: columnWidths.deadline,
                                    color: '#151515',
                                    fontSize: generateClamp(14),
                                    fontWeight: '500',
                                }}
                            >
                                Deadline
                            </Box>
                            <Box
                                style={{
                                    width: columnWidths.result,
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
                            <Box>
                                {requestList.map((monthItem) =>
                                    renderMonthItem(monthItem),
                                )}
                            </Box>
                        </Box>


                    </Box>

                    {/* Resize Handle */}
                    <Box
                        onMouseDown={handleMouseDown}
                        style={{
                            width: '2px',
                            cursor: 'col-resize',
                            backgroundColor: isResizing ? '#005FAF' : '#F6F6F6',
                            transition: 'background-color 0.2s',
                            zIndex: 10,
                            position: 'relative',
                        }}
                        onMouseEnter={(e) => {
                            if (!isResizing) {
                                e.target.style.backgroundColor = '#005FAF';
                            }
                        }}
                        onMouseLeave={(e) => {
                            if (!isResizing) {
                                e.target.style.backgroundColor = '#F6F6F6';
                            }
                        }}
                    />

                    {/* Right Panel - Gantt Chart */}
                    <Box
                        style={{
                            flex: 1,
                            display: 'flex',
                            flexDirection: 'column',
                            background: 'white',
                            borderRadius: '12px',
                            overflow: 'hidden',
                        }}
                    >
                        <Box className="gantt-chart-only">
                            {reqAssignData && (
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
                                    reqAssignData={reqAssignData}
                                    onTaskUpdate={handleTaskUpdate}
                                />
                            )}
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
                                        Chỉ tiêu định mức công việc chuyên môn (%)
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
                                        Tỷ lệ % giao định mức
                                    </Box>
                                    <Box
                                        style={{
                                            display: 'flex',
                                            flexDirection: 'column',
                                            alignItems: 'flex-end',
                                            textAlign: 'right',
                                        }}
                                    >
                                        <Box
                                            style={{
                                                fontSize: generateClamp(16),
                                                fontWeight: '600',
                                                color:
                                                    selectedStaff?.standardPercent > 100
                                                        ? '#EE0000'
                                                        : selectedStaff?.standardPercent === 100
                                                        ? '#000000'
                                                        : '#EE6300',
                                            }}
                                        >
                                            {selectedStaff?.standardPercent}%
                                        </Box>
                                        {selectedStaff?.standardPercent > 100 && (
                                            <Box
                                                style={{
                                                    fontSize: generateClamp(14),
                                                    color: '#EE0000',
                                                }}
                                            >
                                                Quá tải
                                            </Box>
                                        )}
                                        {selectedStaff?.standardPercent < 100 && (
                                            <Box
                                                style={{
                                                    fontSize: generateClamp(14),
                                                    color: '#EE6300',
                                                }}
                                            >
                                                Chưa đủ định mức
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
                            <Box style={{ fontSize: generateClamp(16), width: generateClamp(160) }}>
                                Tổng định mức giao
                            </Box>
                            <Box
                                style={{
                                    color: '#005FAF',
                                    fontSize: generateClamp(18),
                                    fontWeight: '600',
                                }}
                            >
                                {`${totalProgress}h`}
                            </Box>
                        </Box>
                        <Box
                            style={{
                                display: 'flex',
                                alignItems: 'center',
                                gap: generateClamp(24),
                            }}
                        >
                            <Box style={{ fontSize: generateClamp(16) }}>Tỷ lệ % giao định mức</Box>
                            <Box style={{ fontSize: generateClamp(18), fontWeight: '500' }}>
                                {totalSummaryData.totalPercentage.toFixed(2)}%
                            </Box>
                        </Box>
                    </Box>
                    <Box style={{ display: 'flex', gap: generateClamp(18) }}>
                        <Box
                            onClick={() => handleClose()}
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
                        {(mode === 'create') ? (
                            <>
                                <Box
                                    onClick={() => {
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
                                    onClick={() => handelConfirm()}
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
                            </>
                        ) : (mode === 'edit' && requestAssignDetail?.state === 'draft') ? (
                            <>
                                <Box
                                    onClick={() => {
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
                                    {mode === 'create' ? 'Lưu nháp' : 'Chỉnh sửa'}
                                </Box>
                                <Box
                                    onClick={() => handelConfirm()}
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

                                <Box
                                    onClick={() => {
                                        handleDelete();
                                    }}
                                    style={{
                                        padding: `${generateClamp(8)} ${generateClamp(16)}`,
                                        borderRadius: '50px',
                                        border: '1px solid #EE0000',
                                        cursor: 'pointer',
                                        fontSize: generateClamp(16),
                                        fontWeight: '600',
                                        color: '#EE0000',
                                    }}
                                >
                                    Xóa
                                </Box>
                            </>
                        ) : (
                            requestAssignDetail?.state === 'draft' && (
                                <Box
                                    onClick={() => {
                                        navigateToEdit();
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
                                    Chỉnh sửa
                                </Box>
                            )
                        )}
                    </Box>
                </Box>

                <AddTaskMenu
                    anchorEl={addTaskMenuAnchor}
                    taskId={selectedTaskId}
                    onClose={() => setAddTaskMenuAnchor(null)}
                    onSelect={handleMenuSelect}
                    state={state}
                    mode={mode}
                    id={id}
                />
            </Box>
        </MainLayout>
    );
}
