import React, { useEffect, useState, useMemo, useRef, useCallback } from 'react';
import { Box } from '@material-ui/core';
import MainLayout from '@commons/MainLayout';
import * as settingCommonAction from '@services/actions/settingCommon';
import * as requestAssignAction from '@services/actions/requestAssign';
import { useDispatch, useSelector } from 'react-redux';
import { useHistory, useLocation, useParams } from 'react-router-dom';
import { PATH_ROUTE } from '@constants/pathRoute';
import { planPeriod, totalSummaryData } from './mockData';
import './index.scss';
import { generateClamp } from './constant';
import GanttPreview from './CustomeGanttTimeline/GanttPreview';
import { getUserInfoAruze } from '@commons/storage';
import { COMPONENT_TYPE, PAGE_ROOT } from '../constant';
import {
    deleteRequestAssign,
    setRequestAssignState,
    getWorkDetail,
} from '@services/actions/requestAssign';
import { LoadingHelper } from '@helpers/index';
import Header from './Header';
import useToggle from '@newCommon/useToggle';
import PopupConfirmInactive from '@components/Admin/Review/RequestAssignList/PopupConfirmInactive';
import CommonDialog from '@newCommon/Dialog';
import { icons } from '@assets/index';
import { Typography } from '@material-ui/core';
import { MdUnfoldMore, MdUnfoldLess } from 'react-icons/md';
import TypographySystem from '@newCommon/Typography';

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
    const [isAllExpanded, setIsAllExpanded] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [requestList, setRequestList] = useState([]);
    const [fullRequestList, setFullRequestList] = useState([]);
    const [selectedStaff, setSelectedStaff] = useState('');
    const [selectedStaffName, setSelectedStaffName] = useState('');
    const [leftPanelWidth, setLeftPanelWidth] = useState(null);
    const [isResizing, setIsResizing] = useState(false);
    const [treeListMaxHeight, setTreeListMaxHeight] = useState(520);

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
            const calculatedMaxHeight = viewportHeightPx - totalOffset - 220 - 5;
            setTreeListMaxHeight(calculatedMaxHeight < 295 ? 380 : calculatedMaxHeight);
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
    const leftPanelRef = useRef(null);
    const ganttRef = useRef(null);
    const containerRef = useRef(null);
    const userInfo = getUserInfoAruze();
    const { id } = useParams();
    const searchParams = new URLSearchParams(location.search);
    const mode = searchParams.get('mode');
    const isUpgrade = searchParams.get('isUpgrade');
    const requestAssignDetail = useSelector((state) => state.requestAssign?.requestAssignDetail);
    const { componentType, departmentInfo, kpi_plan_id, kpi_employee_id, upgradeItemsData } = location.state || {};
    const [reqAssignData, setReqAssignData] = useState(null);
    const [totalProgress, setTotalProgress] = useState(null);
    const {state} = location;
    const loading = useSelector((state) => state?.requestAssign?.status?.isLoading);
    const workDetail = useSelector((state) => state?.requestAssign?.workDetail);
    const [totalJobStandard, setTotalJobStandard] = useState(0);
    const [standardPercent, setStandardPercent] = useState(0);
    const [openConfirmModalInactive, setOpenConfirmModalInactive] = useToggle(false);
    const [openDeleteModal, setOpenDeleteModal] = useToggle();
    const [open, setOpen] = useToggle(false);
    const [messageTxt, setMessageTxt] = useState('');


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
        if (componentType === COMPONENT_TYPE.EDIT || componentType === COMPONENT_TYPE.DETAIL) {
            dispatch(requestAssignAction.resetRequestAssignDetail());
            getRequestAssignDetail();
        }
    }, [componentType]);

    // Reload data khi quay lại từ CreateSubRequest
    useEffect(() => {
        if (!componentType && id) {
            // Set componentType để trigger các useEffect khác xử lý data
            history.replace({
                pathname: location.pathname,
                search: location.search,
                state: {
                    ...state,
                    componentType: COMPONENT_TYPE.DETAIL
                }
            });
            dispatch(requestAssignAction.resetRequestAssignDetail());
            getRequestAssignDetail();
        }
    }, [id, componentType]);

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
            
            // Gọi API để lấy total_job_standard và standard_percent khi vào màn hình
            dispatch(getWorkDetail({
                login: userInfo?.login,
                id: Number(id)
            }, (data) => {
                if (data) {
                    setTotalJobStandard(data.total_job_standard || 0);
                    setStandardPercent(data.standard_percent || 0);
                }
            }));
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
                ...task, children: [], level: 1, type: task.type,
                kpiData: { id: null, name: null }, reportData: { id: null, name: null },
            };
        });

        // Second pass: build parent structure
        requests.forEach((task) => {
            if (task.parent?.id && !parentMap[task.parent.id]) {
                // Check if parent exists as a full object in requests
                const parentTask = taskMap[task.parent.id];
                if (parentTask) {
                    // Parent exists with full info - giữ type/display_type của parent, không dùng child
                    parentMap[task.parent.id] = {
                        ...parentTask,
                        children: [],
                        level: 0,
                        type: parentTask.type,
                        display_type: parentTask.display_type ?? parentTask.type,
                    };
                } else {
                    // Parent doesn't exist, create placeholder
                    parentMap[task.parent.id] = {
                        id: task.parent.id,
                        name: task.parent.name,
                        name_request: task.parent.name_request,
                        type: task.type,
                        display_type: task.type,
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
                const parentBelongsToUser = request.user_id?.id === assigneeId;
                const filteredChildren = request.children ?
                    request.children.filter(child => child.user_id?.id === assigneeId) : [];
                
                if (parentBelongsToUser) {
                    // Parent thuộc user, hiển thị parent và children của user đó
                    reqAcc.push({ ...request, children: filteredChildren });
                } else if (filteredChildren.length > 0) {
                    // Parent không thuộc user nhưng có children thuộc user, chỉ hiển thị children
                    filteredChildren.forEach(child => {
                        reqAcc.push({ ...child, children: [], level: 0 });
                    });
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
        const matchedItem = requestAssignDetail?.items?.find(
            item => item.request_id.id === updatedTask.id
        );
        
        const updateTaskInList = (requests) => {
            return requests.map(monthItem => {
                const updatedRequests = monthItem.requests?.map(request => {
                    if (request.id === updatedTask.id) {
                        return {
                            ...request,
                            user_id: { id: updatedTask.assigneeId, name: updatedTask.assignee },
                            kpiData: { id: updatedTask.kpiId, name: updatedTask.kpiName },
                            reportData: matchedItem ? {
                                id: matchedItem.report_period_id.id,
                                name: matchedItem.report_period_id.description
                            } : { id: updatedTask.reportId, name: updatedTask.reportName }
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
                                        reportData: matchedItem ? {
                                            id: matchedItem.report_period_id.id,
                                            name: matchedItem.report_period_id.description
                                        } : { id: updatedTask.reportId, name: updatedTask.reportName }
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
        
        // Call API để lấy thông tin mới về total_job_standard và standard_percent
        dispatch(getWorkDetail({
            login: userInfo?.login,
            id: Number(id)
        }, (data) => {
            if (data) {
                setTotalJobStandard(data.total_job_standard || 0);
                setStandardPercent(data.standard_percent || 0);
            }
        }));

        // Reload lại chi tiết giao việc để đồng bộ các thông tin như tiến độ, trạng thái...
        // Việc gọi lại API này không làm thay đổi state của bản ghi, chỉ cập nhật lại dữ liệu hiển thị
        if (componentType === COMPONENT_TYPE.EDIT || componentType === COMPONENT_TYPE.DETAIL) {
            getRequestAssignDetail();
        }
    };

    useEffect(() => {
        const assigneeId = selectedStaff?.value ? parseInt(selectedStaff.value) : null;
        const filtered = filterRequestsByAssignee(fullRequestList, assigneeId);
        setRequestList(filtered);
    }, [selectedStaff, fullRequestList]);

    const mergeData = (reqAssignList, reqAssignDetail, upgradeItems = null) => {
        // Chỉ dùng upgradeItems khi có isUpgrade=true trong URL và upgradeItems không null
        const shouldUseUpgradeItems = isUpgrade === 'true' && upgradeItems;
        const itemsToMerge = shouldUseUpgradeItems ? upgradeItems : (reqAssignDetail.items || []);
        itemsToMerge.forEach(item => {
            const objMonthItemIdToMatch = item.objective_month_item_id.id;
            const requestIdToMatch = item.request_id.id;
            const targetObjMonthItem = reqAssignList.find(
                objItem => objItem.obj_month_item_id === objMonthItemIdToMatch,
            );

            if (targetObjMonthItem) {
                let targetRequest = targetObjMonthItem.requests.find(
                    request => request.id === requestIdToMatch,
                );

                if (!targetRequest) {
                    for (const parentRequest of targetObjMonthItem.requests) {
                        if (parentRequest.children && Array.isArray(parentRequest.children)) {
                            targetRequest = parentRequest.children.find(
                                child => child.id === requestIdToMatch,
                            );
                            if (targetRequest) break;
                        }
                    }
                }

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
                    const mergedData = mergeData(mapData, requestAssignDetail, (isUpgrade === 'true' ? upgradeItemsData : null));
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
            if (!searchTerm.trim()) {
                setRequestList(fullRequestList);
                return;
            }
            const keyword = searchTerm.toLowerCase();
            const filtered = fullRequestList.map(item => {
                const matchObjName = item.obj_month_item_name?.toLowerCase().includes(keyword);
                if (matchObjName) return item;
                
                const filteredRequests = item.requests?.map(req => {
                    const matchReqName = req.name_request?.toLowerCase().includes(keyword);
                    if (matchReqName) return req;
                    
                    if (req.children?.length > 0) {
                        const matchedChildren = req.children.filter(child => 
                            child.name_request?.toLowerCase().includes(keyword)
                        );
                        if (matchedChildren.length > 0) {
                            return { ...req, children: matchedChildren };
                        }
                    }
                    return null;
                }).filter(Boolean);
                
                return { ...item, requests: filteredRequests };
            }).filter(item => item.requests?.length > 0);
            setRequestList(filtered);
        }
    };

    useEffect(() => {
        dispatch(
            settingCommonAction.setBreadcrumb([
                { label: 'EWG', path: '/home-page' },
                { label: 'Giao việc chi tiết', path: PATH_ROUTE.requestAssignConfig },
                { label: mode === 'detail' ? 'Xem chi tiết' : 'Khai báo' },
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

    const toggleExpandAll = () => {
        if (isAllExpanded) {
            // Collapse all
            setExpandedItems({});
            setIsAllExpanded(false);
        } else {
            // Expand all month items and requests with children
            const newExpandedItems = {};

            // Expand all month items that have requests
            requestList.forEach(monthItem => {
                if (monthItem.requests && monthItem.requests.length > 0) {
                    newExpandedItems[monthItem.obj_month_item_id] = true;
                }
            });

            // Expand all requests that have children
            const expandRequestsWithChildren = (requests) => {
                requests?.forEach(request => {
                    if (request.children && request.children.length > 0) {
                        newExpandedItems[request.id] = true;
                        // Recursively expand children
                        expandRequestsWithChildren(request.children);
                    }
                });
            };

            requestList.forEach(monthItem => {
                expandRequestsWithChildren(monthItem.requests);
            });

            setExpandedItems(newExpandedItems);
            setIsAllExpanded(true);
        }
    };

    const handleAddTask = (e, request) => {
        e.stopPropagation();
        
        const requestAssignState = {
            ...state, 
            mode, 
            id,
            pageRoot: PAGE_ROOT.REQUEST_ASSIGN,
            taskId: id,
            backUrl: window.location.pathname + window.location.search,
            fromDetailReview: true,
        };
        
        const yearlyPeriodId = requestAssignDetail?.yearly_period_id?.id;
        const yearlyPeriodName = encodeURIComponent(requestAssignDetail?.yearly_period_id?.description || '');
        const monthlyPeriodId = requestAssignDetail?.monthly_period_id?.id;
        const monthlyPeriodName = encodeURIComponent(requestAssignDetail?.monthly_period_id?.description || '');
        
        dispatch(setRequestAssignState(requestAssignState));
        history.push({
            pathname: `${PATH_ROUTE.createSubrequest}/${request.id}`,
            search: `?yearlyPeriodId=${yearlyPeriodId}&yearlyPeriodName=${yearlyPeriodName}&monthlyPeriodId=${monthlyPeriodId}&monthlyPeriodName=${monthlyPeriodName}`,
            state: requestAssignState,
        });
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
        const hasNoParent = !request?.parent?.id;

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
                            cursor: 'pointer',
                        }}
                        title={request.name_request || request.name}
                        onClick={(e) => {
                            e.stopPropagation();
                            navigateToTaskDetail(request.id);
                        }}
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
                            cursor: (request.job_standard && !hasChildren) ? 'pointer' : 'default',
                        }}
                        title={(request.job_standard && !hasChildren) ? formatJobStandard(request.job_standard) : ''}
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
                            title={!hasChildren ? request.expect_work_result : ''}
                        >
                            {!hasChildren && request.expect_work_result}
                        </Box>
                        {mode !== 'detail' && (hasChildren || hasNoParent) && !selectedStaff?.value &&
                            request?.state?.code &&
                            request.state?.code !== 'closed' &&
                            request.state?.code !== 'approved_request_request' &&
                            request.state?.code !== 'refuse_request_request' &&
                            request.state?.code !== 'save_request_request' &&
                            request.state?.code !== 'refuse_after_approved_request_request' && (
                            <Box
                                onClick={(e) => handleAddTask(e, request)}
                                style={{
                                    cursor: 'pointer',
                                    color: '#005FAF',
                                    marginRight: generateClamp(11),
                                }}
                                title="Thêm công việc"
                                className='btn-add-work'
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

    const handleCloseModalInactive = () => {
        setOpenConfirmModalInactive(false);
    };

    const handleConfirmModalInactive = () => {
        setOpenConfirmModalInactive(false);
        const forceUpdateCallback = () => {
            if (history && id) {
                // Sau khi xác nhận thành công, redirect về màn xem chi tiết
                history.push({
                    pathname: `${PATH_ROUTE.createRequestAssign}/${id}`,
                    search: '?mode=detail',
                    state: {
                        componentType: COMPONENT_TYPE.DETAIL,
                        departmentInfo: reqAssignData?.departmentInfo,
                        kpi_plan_id: reqAssignData?.kpi_plan_id,
                        kpi_employee_id: reqAssignData?.kpi_employee_id,
                    },
                });
            }
        };

        dispatch(
            requestAssignAction.forceUpdateLatestKpiEmployee(
                {
                    login: userInfo?.login,
                    id: Number(id),
                },
                forceUpdateCallback,
            ),
        );
    };

    const handelConfirm = () => {
        if (id) {
            setOpen(false);
            const confirmCallback = () => {
                if (history && id) {
                    // Sau khi xác nhận thành công, redirect về màn xem chi tiết
                    history.push({
                        pathname: `${PATH_ROUTE.createRequestAssign}/${id}`,
                        search: '?mode=detail',
                        state: {
                            componentType: COMPONENT_TYPE.DETAIL,
                            departmentInfo: reqAssignData?.departmentInfo,
                            kpi_plan_id: reqAssignData?.kpi_plan_id,
                            kpi_employee_id: reqAssignData?.kpi_employee_id,
                        }
                    });
                }
            };

            if (requestAssignDetail?.kpi_employee_data?.state === 'inactive') {
                setOpenConfirmModalInactive(true);
            } else {
                dispatch(
                    requestAssignAction.confirmRequestAssign(
                        {
                            login: userInfo?.login,
                            id: Number(id),
                        },
                        confirmCallback,
                    ),
                );
            }
        }
    };

    const onConfirm = () => {
        handelConfirm();
    };

    const handleClickDelete = () => {
        setOpenDeleteModal();
    };

    const handleUnassignedTasks = async () => {
        // Duyệt qua requestList để kiểm tra user_id.id === 0
        let hasUnassignedJob = false;
        
        requestList.forEach((monthItem) => {
            if (hasUnassignedJob) return; // Đã tìm thấy, không cần duyệt tiếp
            
            monthItem.requests?.forEach((request) => {
                if (hasUnassignedJob) return;
                
                // Kiểm tra request chính
                if (request.user_id?.id === 0) {
                    hasUnassignedJob = true;
                    return;
                }
                
                // Kiểm tra children nếu có
                if (request.children && Array.isArray(request.children)) {
                    request.children.forEach((child) => {
                        if (child.user_id?.id === 0) {
                            hasUnassignedJob = true;
                        }
                    });
                }
            });
        });
        
        if (hasUnassignedJob) {
            setMessageTxt('Còn một vài công việc chưa được phân công, bạn có muốn xác nhận bảng giao việc này không?');
            setOpen(true);
        } else {
            // Không có công việc chưa phân công, gọi handelConfirm trực tiếp
            handelConfirm();
            setOpen(false);
        }
    };

    const handleCloseDialog = () => {
        setOpen(false);
    };

    const handleConfirmDelete = () => {
        if (id) {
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
        setOpenDeleteModal();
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
        window.open(`${process.env.REDIRECT_URL}${PATH_ROUTE.detailRequestNew.slice(1)}/${taskId}`, '_blank');
    };

    const formatJobStandard = (hours) => {
        if (!hours) return '';
        const totalMinutes = Math.round(hours * 60);
        const h = Math.floor(hours);
        const m = Math.round((hours - h) * 60);
        return `${h} giờ ${m} phút (${totalMinutes} phút)`;
    };

    return (
        <MainLayout>
            <LoadingHelper
                openDialog={loading}
            />
            <Box className="detail-review-wrapper">
                {/* Header */}
                <Header requestAssignDetail={requestAssignDetail} />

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
                        // minHeight: generateClamp(600),
                        // height: '100%',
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
                            <Box display='flex' alignItems='center' gap={generateClamp(12)}>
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
                        </Box>

                        <Box className='sidebar-content'>
                            {/* Column Headers */}
                            <Box
                                style={{
                                    display: 'flex',
                                    marginBottom: '20px',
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
                                style={{ flex: 1, overflowY: 'auto', overflowX: 'scroll', maxHeight: `${treeListMaxHeight}px` }}
                                onScroll={(e) => {
                                    if (ganttRef.current) {
                                        ganttRef.current.scrollTop = e.target.scrollTop;
                                    }
                                }}
                            >
                                <Box>
                                    {requestList.map((monthItem) => renderMonthItem(monthItem))}
                                </Box>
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
                                    src={selectedStaff?.avatar || 'https://flagcdn.com/w320/vn.png'}
                                    onError={(e) => { e.target.src = 'https://flagcdn.com/w320/vn.png'; }}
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
                                        Số ngày nghỉ dự kiến
                                    </Box>
                                    <Box
                                        style={{
                                            fontSize: generateClamp(18),
                                            fontWeight: '600',
                                            color: '#151515',
                                        }}
                                    >
                                        {/* TODO: hardcode tạm thời, đợi BE cung cấp dữ liệu */}
                                        0
                                    </Box>
                                </Box>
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
                                        {selectedStaff?.totalWork || 0}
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
                                        {selectedStaff?.proWorkStandard || 0}%
                                    </Box>
                                </Box>
                                <Box style={{ display: 'flex', justifyContent: 'space-between' }}>
                                    <Box style={{ fontSize: generateClamp(14), color: '#151515' }}>
                                        Tổng định mức giao
                                    </Box>
                                    <Box
                                        style={{
                                            fontSize: generateClamp(16),
                                            fontWeight: '600',
                                            color: '#151515',
                                        }}
                                    >
                                        {selectedStaff?.jobStandard || 0}h
                                    </Box>
                                </Box>
                                <Box style={{ display: 'flex', justifyContent: 'space-between' }}>
                                    <Box style={{ fontSize: generateClamp(14), color: '#151515' }}>
                                        Tổng định mức thực tế
                                    </Box>
                                    <Box
                                        style={{
                                            fontSize: generateClamp(16),
                                            fontWeight: '600',
                                            color: '#005FAF',
                                        }}
                                    >
                                        {selectedStaff?.actualStandard || 0}h
                                    </Box>
                                </Box>
                                <Box style={{ display: 'flex', justifyContent: 'space-between' }}>
                                    <Box style={{ fontSize: generateClamp(14), color: '#151515' }}>
                                        Tổng định mức yêu cầu
                                    </Box>
                                    <Box
                                        style={{
                                            fontSize: generateClamp(16),
                                            fontWeight: '600',
                                            color: '#005FAF',
                                        }}
                                    >
                                        {selectedStaff?.requiredStandard || 0}h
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
                                                    (selectedStaff?.standardPercent || 0) > 100
                                                        ? '#EE0000'
                                                        : (selectedStaff?.standardPercent || 0) === 100
                                                        ? '#000000'
                                                        : '#EE6300',
                                            }}
                                        >
                                            {selectedStaff?.standardPercent || 0}%
                                        </Box>
                                        {(selectedStaff?.standardPercent || 0) > 100 && (
                                            <Box
                                                style={{
                                                    fontSize: generateClamp(14),
                                                    color: '#EE0000',
                                                }}
                                            >
                                                Quá tải
                                            </Box>
                                        )}
                                        {(selectedStaff?.standardPercent || 0) < 100 && (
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
                    className='detail-review-footer'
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
                                {selectedStaff?.value ? `${selectedStaff?.jobStandard}h` :`${totalJobStandard}h`}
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
                                {selectedStaff?.value ? `${selectedStaff?.standardPercent}`: standardPercent}%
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
                        {(mode === 'edit' && requestAssignDetail?.state === 'draft') ? (
                            <>
                                <Box
                                    onClick={() => handleUnassignedTasks()}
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
                                        handleClickDelete();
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
                                <>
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
                                    <Box
                                        onClick={() => handleUnassignedTasks()}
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
                                            handleClickDelete();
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
                            )
                        )}
                    </Box>
                </Box>
            </Box>

            <PopupConfirmInactive
                open={openConfirmModalInactive}
                onClose={handleCloseModalInactive}
                onOpenConfirm={handleConfirmModalInactive}
            />

            <CommonDialog
                open={openDeleteModal}
                onClose={setOpenDeleteModal}
                nameDialog=""
                title="Thông báo"
                icon={icons?.bigNoti}
                maxWidth="xs"
                paddingTitle="16px 16px 0 16px"
                contentPadding="0"
                actionsPadding="0 24px 20px 24px"
                titleStyle={{
                    margin: '20px 0 10px 0',
                }}
                primaryButton={{
                    text: 'Xoá',
                    variant: 'contained',
                    onClick: handleConfirmDelete,
                    width: '128px',
                }}
                secondaryButton={{
                    text: 'Không',
                    variant: 'outlined',
                    onClick: setOpenDeleteModal,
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
                        Bạn có chắc chắn muốn xóa bảng giao việc này không?
                    </Typography>
                </Box>
            </CommonDialog>

            {/* Dialog xác nhận */}

            <CommonDialog
                open={open}
                onClose={handleCloseDialog}
                nameDialog=''
                title="Thông báo"
                icon={icons?.bigNoti}
                maxWidth='sm'
                paddingTitle='18px 20px 0px 20px'
                contentPadding='0px 20px 20px 20px'
                actionsPadding="0 24px 20px 24px"
                secondaryButton={{
                    text: 'Không',
                    variant: 'outlined',
                    onClick: handleCloseDialog,
                    width: '160px',
                }}
                primaryButton={{
                    text: 'Đồng ý',
                    variant: 'contained',
                    onClick: onConfirm,
                    width: '160px',
                }}
            >
                <TypographySystem variant='h3' tag='p' style={{fontWeight: 400, textAlign: 'center'}}>
                    {messageTxt}
                </TypographySystem>   
            </CommonDialog>
        </MainLayout>
    );
}
