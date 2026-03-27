import React, { useEffect, useState } from 'react';
import { Box, Typography } from '@material-ui/core';
import { useLocation, useHistory } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import moment from 'moment';
import MainLayout from '@commons/MainLayout';
import CommonDialog from '@newCommon/Dialog';
import { icons } from '@assets/index';
import * as settingCommonAction from '@services/actions/settingCommon';
import { useDispatch } from 'react-redux';
import { PATH_ROUTE } from '@constants/pathRoute';
import { getUserInfoAruze } from '@commons/storage';
import { createReportApi, updateReportApi, getReportDetailApi, deleteReportApi, submitReportApi, getLastestKpiAssignTargetApi, updateLatestEmployeeReportApi, downloadReportApi } from '@services/apis/workReport';
import { approveReportApi, denyReportApi, cancelReportApi } from '@services/apis/workReport';
import { toastFail, toastSuccess } from '@commons/utils';
import { LoadingHelper } from '@helpers/index';
import './index.scss';
import TableContainer from '../components/TableContainer';
import TreeTable from '../components/TreeTable';
import SelectWithPagination from '@commons/Pagination/components/SelectWithPagination';
import DepartmentPerformanceReport from '../DepartmentPerformanceReport';
import Header from '../Header';
import { parseTimeToMinutes, formatMinutesToTimeString } from '../utils/timeUtils';
import { addHoursToDateTime } from '@constants/shared';

const TABLE_HEADERS = [
    {
        key: 'work',
        label: 'Công việc',
        width: '375px',
        align: 'left',
        dataKey: 'name',
        hasInput: false,
        // marginLeft: '36px'
    },
    {
        key: 'assignee',
        label: 'Người nhận việc',
        width: '178px',
        align: 'left',
        dataKey: 'assignee',
        hasInput: false,
        noMarginLeft: true,
    },
    {
        key: 'deadline',
        label: 'Deadline',
        width: '170px',
        align: 'left',
        dataKey: 'deadline',
        hasInput: false,
        useClamp: false
    },
    {
        key: 'complete_date',
        label: 'Ngày hoàn thành thực tế',
        width: '183px',
        align: 'left',
        dataKey: 'complete_date',
        hasInput: false,
        useClamp: false
    },
    {
        key: 'result',
        label: 'Kết quả cần đạt được',
        width: '178px',
        align: 'left',
        dataKey: 'result',
        hasInput: false,
        useClamp: false
    },
    {
        key: 'progress',
        label: 'Tiến độ',
        width: '100px',
        align: 'left',
        dataKey: 'progress',
        hasInput: false,
    },
    {
        key: 'estimate',
        label: 'Định mức giao',
        width: '126px',
        align: 'left',
        dataKey: 'estimatedTime',
        hasInput: false,
        marginLeft: '-15px',
        useClamp: false
    },
    {
        key: 'actual',
        label: 'Định mức thực tế',
        width: '147px',
        align: 'left',
        dataKey: 'actualTime',
        hasInput: false,
        useClamp: false
    },
    {
        key: 'note',
        label: 'Ghi chú/tham chiếu',
        width: '330px',
        align: 'center',
        dataKey: 'note',
        hasInput: true,
        inputPlaceholder: 'Nhập lý do giải trình chậm',
        inputCenterText: true,
    },
];

export default function DepartmentReport() {
    const dispatch = useDispatch();
    const location = useLocation();
    const history = useHistory();
    const { control } = useForm(); // Chỉ dùng cho SelectWithPagination
    const [activeTab, setActiveTab] = useState('work');

    // Data states
    const [reportData, setReportData] = useState(null);
    const [reportWorkData, setReportWorkData] = useState({
        backlogTasks: [],
        currentTasks: [],
        futureTasks: []
    });
    const [originalReportWorkData, setOriginalReportWorkData] = useState({
        backlogTasks: [],
        currentTasks: [],
        futureTasks: []
    });
    const [kpiData, setKpiData] = useState({
        professional: [],
        personal: [],
        management: []
    });
    const [kpiFormData, setKpiFormData] = useState([]);
    const [selectedPerson, setSelectedPerson] = useState(null);
    const [personalOptions, setPersonalOptions] = useState([]);
    const [canApprove, setCanApprove] = useState(false);
    const [canCancel, setCanCancel] = useState(false);
    const [reportState, setReportState] = useState(null);
    const [loading, setLoading] = useState(false);

    // State cho modal xác nhận
    const [confirmModal, setConfirmModal] = useState({
        open: false,
        type: '', // 'submit', 'deny', 'approve'
        message: ''
    });

    // State cho popup cập nhật dữ liệu
    const [openUpdateDataModal, setOpenUpdateDataModal] = useState(false);
    const [updateDataInfo, setUpdateDataInfo] = useState(null);

    // Hàm khởi tạo kpiFormData từ kpiData
    const initializeKpiFormData = (kpiData, isFromEdit = false, isNewVersion = false) => {
        const initialData = [];

        // Helper để merge các trường KPI
        const mergeKpiFields = (item, groupId) => ({
            id: item.id,
            kpi_id: item.id,
            actualValue: (isFromEdit && !isNewVersion) ? (item.actual_amount || 0) : 0,
            explanation: (isFromEdit && !isNewVersion) ? (item.note || '') : '',
            groupId,
            item_id: item.item_id || null,
            completion_rate: item.completion_rate,
            assign_ratio: item.assign_ratio,
            target_amount: item.target_amount,
            assign_amount: item.assign_amount,
            system_amount: item.system_amount,
            progress: item.progress,
            actual_amount: item.actual_amount || 0,
            note: item.note || ''
        });

        // Professional KPI
        if (kpiData.professional && kpiData.professional.length > 0) {
            kpiData.professional.forEach(item => {
                initialData.push(mergeKpiFields(item, 'professional'));
            });
        }

        // Personal KPI
        if (kpiData.personal && kpiData.personal.length > 0) {
            kpiData.personal.forEach(item => {
                initialData.push(mergeKpiFields(item, 'personal'));
            });
        }

        // Management KPI
        if (kpiData.management && kpiData.management.length > 0) {
            kpiData.management.forEach(item => {
                initialData.push(mergeKpiFields(item, 'management'));
            });
        }

        return initialData;
    };

    // Hàm format date từ YYYY-MM-DD HH:mm:ss sang DD/MM/YYYY hh:mm và cộng 7 giờ
    const formatDeadline = (dateString) => {
        if (!dateString) return '';
        const date = new Date(dateString);
        const day = String(date.getDate()).padStart(2, '0');
        const month = String(date.getMonth() + 1).padStart(2, '0');
        const year = date.getFullYear();
        const hours = String(date.getHours()).padStart(2, '0');
        const minutes = String(date.getMinutes()).padStart(2, '0');
        const formatted = `${day}/${month}/${year} ${hours}:${minutes}`;
        return addHoursToDateTime(formatted, 7);
    };

    // Hàm chuyển đổi dữ liệu API thành format cho component
    const transformApiDataToComponentFormat = (apiData, isNewVersion = false) => {
        const transformRequestsToTasks = (requests) => {
            if (!requests || !Array.isArray(requests)) return [];

            return requests.map((item) => {
                const request = item.request_id;
                const objective = item.objective_month_item_id;

                return {
                    id: request?.id,
                    name: request?.name_request,
                    code: request?.name,
                    assignee: request?.user_id?.name || '',
                    assigneeId: request?.user_id?.id,
                    deadline: formatDeadline(request?.deadline_date),
                    complete_date: formatDeadline(request?.employee_actual_complete_date),
                    result: request?.expect_work_result || '',
                    progress: `${request?.request_progress || 0}%`,
                    estimatedTime: request?.job_standard || '0',
                    actualTime: request?.actual_standard || '0',
                    note: isNewVersion ? '' : (item.note || ''),
                    type: request?.type || 'task',
                    state: request?.state || {},
                    unplanned: request?.unplanned || false,
                    objectiveId: objective?.id || null,
                    objectiveCode: objective?.code || '',
                    objectiveName: objective?.name || '',
                    requestId: request?.id,
                    kpi_id: request?.kpi_id?.id !== undefined ? request.kpi_id.id : null,
                    parent_id: request?.parent_id || { id: 0 }
                };
            });
        };

        const createMilestoneFromTasks = (tasks, sectionTitle) => {
            if (!tasks || tasks.length === 0) return [];

            const parseProgress = (task) => {
                const p = task.progress;
                if (p == null || p === '') return 0;
                const s = typeof p === 'string' ? p.replace(/%/g, '').trim() : String(p);
                const n = Number(s);
                return Number.isFinite(n) ? n : 0;
            };

            const groupedByObjective = {};
            tasks.forEach((task, index) => {
                const objectiveId = task.objectiveId || 'default';
                if (!groupedByObjective[objectiveId]) {
                    groupedByObjective[objectiveId] = {
                        id: objectiveId,
                        name: task.objectiveName || '',
                        code: task.objectiveCode || '',
                        expanded: true,
                        tasks: [],
                        firstIndex: index
                    };
                }
                groupedByObjective[objectiveId].tasks.push(task);
            });

            const groups = Object.values(groupedByObjective)
                .sort((a, b) => a.firstIndex - b.firstIndex);
            groups.forEach((g) => {
                g.tasks.sort((x, y) => parseProgress(y) - parseProgress(x));
                delete g.firstIndex;
            });
            return groups;
        };

        const workData = apiData?.workData || {};

        return {
            backlogTasks: createMilestoneFromTasks(
                transformRequestsToTasks(workData.prev_period),
                'Công việc tồn đọng kỳ trước'
            ),
            currentTasks: createMilestoneFromTasks(
                transformRequestsToTasks(workData.current_period),
                'Công việc kỳ này'
            ),
            futureTasks: createMilestoneFromTasks(
                transformRequestsToTasks(workData.next_period),
                'Công việc kỳ sau'
            )
        };
    };

    // Hàm transform dữ liệu edit từ API get_detail
    const transformEditDataToComponentFormat = (editData, isNewVersion = false) => {
        const transformRequestsToTasks = (requests) => {
            if (!requests || !Array.isArray(requests)) return [];

            return requests.map((item) => {
                const request = item.request_id || item;
                const objective = item.objective_month_item_id || {};

                return {
                    id: request?.id || request,
                    name: request?.name_request || request?.name || 'N/A',
                    code: request?.name || request?.name_request || '',
                    assignee: request?.user_id?.name || '',
                    assigneeId: request?.user_id?.id,
                    deadline: formatDeadline(request?.deadline_date),
                    complete_date: formatDeadline(request?.employee_actual_complete_date),
                    result: request?.expect_work_result || '',
                    progress: `${request?.request_progress || 0}%`,
                    estimatedTime: request?.job_standard || '0',
                    actualTime: request?.actual_standard || '0',
                    note: isNewVersion ? '' : (item.note || ''),
                    type: request?.type || 'task',
                    state: request?.state || {},
                    unplanned: request?.unplanned || false,
                    objectiveId: objective?.id || null,
                    objectiveCode: objective?.code || '',
                    objectiveName: objective?.name || '',
                    item_id: item.item_id || null,
                    requestId: request?.id || request,
                    kpi_id: request?.kpi_id?.id !== undefined ? request.kpi_id.id : null,
                    parent_id: request?.parent_id || { id: 0 }
                };
            });
        };

        const createMilestoneFromTasks = (tasks, sectionTitle) => {
            if (!tasks || tasks.length === 0) return [];

            const parseProgress = (task) => {
                const p = task.progress;
                if (p == null || p === '') return 0;
                const s = typeof p === 'string' ? p.replace(/%/g, '').trim() : String(p);
                const n = Number(s);
                return Number.isFinite(n) ? n : 0;
            };

            const groupedByObjective = {};
            tasks.forEach((task, index) => {
                const objectiveId = task.objectiveId || 'default';
                if (!groupedByObjective[objectiveId]) {
                    groupedByObjective[objectiveId] = {
                        id: objectiveId,
                        name: task.objectiveName || '',
                        code: task.objectiveCode || '',
                        expanded: true,
                        tasks: [],
                        firstIndex: index
                    };
                }
                groupedByObjective[objectiveId].tasks.push(task);
            });

            const groups = Object.values(groupedByObjective)
                .sort((a, b) => a.firstIndex - b.firstIndex);
            groups.forEach((g) => {
                g.tasks.sort((x, y) => parseProgress(y) - parseProgress(x));
                delete g.firstIndex;
            });
            return groups;
        };

        const workData = editData?.workData || {};

        return {
            backlogTasks: createMilestoneFromTasks(
                transformRequestsToTasks(workData.prev_period),
                'Công việc tồn đọng kỳ trước'
            ),
            currentTasks: createMilestoneFromTasks(
                transformRequestsToTasks(workData.current_period),
                'Công việc kỳ này'
            ),
            futureTasks: createMilestoneFromTasks(
                transformRequestsToTasks(workData.next_period),
                'Công việc kỳ sau'
            )
        };
    };

    useEffect(() => {
        const fetchReportDetail = async (reportId) => {
            try {
                setLoading(true);
                const userInfo = getUserInfoAruze();
                const params = {
                    login: userInfo.login,
                    id: Number(reportId)
                };

                const response = await getReportDetailApi(params);
                const result = response?.data?.result?.RESULT;

                if (result === 'ERROR') {
                    const errorMessage = response?.data?.result?.MESSAGE || 'Đã có lỗi xảy ra khi lấy thông tin báo cáo';
                    toastFail(errorMessage);
                    history.replace('/request/work-report-list');
                    return null;
                }

                if (result === 'SUCCESS') {
                    const reportDetailData = response?.data?.result?.DATA;
                    const reportType = reportDetailData?.report_type;

                    // Chuẩn bị dữ liệu để truyền vào component
                    const reportData = {
                        detailData: reportDetailData,
                        workData: {
                            prev_period: reportDetailData?.requests_data?.prev_period || [],
                            current_period: reportDetailData?.requests_data?.current_period || [],
                            next_period: reportDetailData?.requests_data?.next_period || []
                        },
                        kpiData: reportDetailData?.kpi_data || {},
                        kpi_assign_target_id: reportDetailData?.kpi_assign_target_id,
                        kpi_assign_employee_id: reportDetailData?.kpi_assign_employee_id,
                        checkResponseData: {
                            kpi_data: reportDetailData?.kpi_data || {},
                            kpi_assign_target_id: reportDetailData?.kpi_assign_target_id,
                            kpi_assign_employee_id: reportDetailData?.kpi_assign_employee_id,
                            kpi_professional_percent: reportDetailData?.kpi_professional_percent || 0,
                            kpi_personal_percent: reportDetailData?.kpi_personal_percent || 0,
                            kpi_management_percent: reportDetailData?.kpi_management_percent || 0,
                            employee_reports_summary: reportDetailData?.employee_reports_summary || [],
                            child_department_report_summary: reportDetailData?.child_department_report_summary || []
                        },
                        formData: {
                            report_id: reportDetailData?.id,
                            report_type: reportType === 'employee' ? 'personal' : 'department',
                            report_period_id: reportDetailData?.report_period_id?.id,
                            employee_id: reportDetailData?.employee_id?.id,
                            department_id: reportDetailData?.department_id?.id || null,
                            employee_name: reportDetailData?.employee_id?.name,
                            employee_code: reportDetailData?.employee_id?.code,
                            department_name: reportDetailData?.department_id?.name,
                            state: reportDetailData?.state
                        }
                    };

                    return reportData;
                }
            } catch (error) {
                toastFail('Đã có lỗi xảy ra khi lấy thông tin báo cáo');
                history.replace('/request/work-report-list');
                return null;
            } finally {
                setLoading(false);
            }
        };

        // Nhận dữ liệu từ state nếu có
        let stateData = location.state?.reportData;
        let isFromEdit = location.state?.isFromEdit;
        let isFromCreate = location.state?.isFromCreate;
        let isFromDetail = location.state?.isFromDetail;
        let isNewVersion = location.state?.isNewVersion;
        let reportId = location.state?.reportId;

        // Kiểm tra URL query params để lấy reportId khi refresh (F5) hoặc sau history.replace
        const urlParams = new URLSearchParams(window.location.search);
        const reportIdFromUrl = urlParams.get('reportId');
        
        // Nếu có reportId trong URL, ưu tiên dùng nó và set isFromDetail = true
        if (reportIdFromUrl) {
            reportId = reportIdFromUrl;
            isFromDetail = true;
        }

        // Nếu có reportId (từ edit, detail hoặc từ màn hình khác), call API để lấy dữ liệu
        if (reportId && (isFromEdit || isFromDetail)) {
            fetchReportDetail(reportId).then((reportData) => {
                if (reportData) {
                    processReportData(reportData, isFromEdit, isFromDetail, isNewVersion);
                }
            });
        } else if (stateData && (isFromCreate || isFromEdit || isFromDetail)) {
            // Xử lý dữ liệu từ create (đã có sẵn từ check_create API)
            processReportData(stateData, isFromEdit, isFromDetail, isNewVersion);
        } else {
            // Không có dữ liệu reportData -> redirect về danh sách báo cáo
            history.replace('/request/work-report-list');
            return;
        }

        // Xác định label breadcrumb dựa trên chế độ
        const isViewOnly = isFromDetail && !isFromEdit;
        const breadcrumbLabel = isViewOnly ? 'Xem chi tiết' : 'Khai báo';
        
        dispatch(
            settingCommonAction.setBreadcrumb([
                { label: 'EWG', path: '/home-page' },
                { label: 'Báo cáo công việc', path: PATH_ROUTE.workReportList },
                { label: breadcrumbLabel },
            ])
        );

        return () => {
            dispatch(settingCommonAction.clearBreadcrumb());
        };
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [location.search]);

    const processReportData = (stateData, isFromEdit, isFromDetail, isNewVersion) => {
        // Giữ lại sourceRowData nếu có từ location.state
        const fullReportData = {
            ...stateData,
            sourceRowData: stateData?.sourceRowData || location.state?.reportData?.sourceRowData
        };
        setReportData(fullReportData);

        let transformedData;
        let processedKpiData;

        if (isFromEdit || isFromDetail) {
            // Xử lý dữ liệu từ edit/detail (API get_detail)
            transformedData = transformEditDataToComponentFormat(stateData, isNewVersion);

            // Xử lý dữ liệu KPI từ detail
            processedKpiData = {
                professional: stateData?.kpiData?.professional || [],
                personal: stateData?.kpiData?.personal || [],
                management: stateData?.kpiData?.management || []
            };
        } else {
            // Xử lý dữ liệu từ create (API check_create)
            transformedData = transformApiDataToComponentFormat(stateData, isNewVersion);

            // Xử lý dữ liệu KPI từ check_create
            const kpiResponseData = stateData?.checkResponseData?.kpi_data || stateData?.kpiData || {};
            processedKpiData = {
                professional: kpiResponseData.professional || [],
                personal: kpiResponseData.personal || [],
                management: kpiResponseData.management || []
            };
        }

        setReportWorkData(transformedData);
        setOriginalReportWorkData(transformedData);
        setKpiData(processedKpiData);

        // Khởi tạo kpiFormData với flag để biết là edit hay create
        const initialFormData = initializeKpiFormData(processedKpiData, isFromEdit || isFromDetail, isNewVersion);
        setKpiFormData(initialFormData);

        const employeeSummary = stateData?.detailData?.employee_reports_summary;
        const options = Array.isArray(employeeSummary) 
            ? employeeSummary.map((ers) => {
                return {
                    value: ers.report_id,
                    label: ers.employee_name,
                    data: ers,
                };
            })
            : [];
        setPersonalOptions(options);

        // Lưu reportState để sử dụng cho logic hiển thị button
        const currentReportState = stateData?.detailData?.state || stateData?.formData?.state;
        setReportState(currentReportState);

        // Kiểm tra quyền approve/deny cho detail mode
        if (isFromDetail) {
            const userInfo = getUserInfoAruze();
            const approverIds = stateData?.detailData?.approver_ids || [];
            const employeeId = stateData?.detailData?.create_uid?.id || '';
            // Kiểm tra nếu state = "sent" và user có trong approver_ids
            // mock luôn hiển thị button Duyệt và từ chối sau này sẽ udpate sau chờ BE
            const userCanApprove = currentReportState === 'sent' && approverIds.includes(userInfo?.uid);
            const userCanCancel = currentReportState === 'sent' && [...approverIds, employeeId].includes(userInfo?.uid);
            // const userCanApprove = currentReportState === 'sent';
            setCanApprove(userCanApprove);
            setCanCancel(userCanCancel);
        } else {
            setCanApprove(false);
        }
    };

    const toggleMilestone = (section, milestoneId) => {
        setReportWorkData(prev => ({
            ...prev,
            [section]: prev[section].map(milestone =>
                milestone.id === milestoneId
                    ? { ...milestone, expanded: !milestone.expanded }
                    : milestone
            )
        }));
    };

    const handleInputChange = (section, milestoneId, taskId, dataKey, value) => {
        setReportWorkData(prev => ({
            ...prev,
            [section]: prev[section].map(milestone =>
                milestone.id === milestoneId
                    ? {
                        ...milestone,
                        tasks: milestone.tasks.map(task =>
                            task.id === taskId
                                ? { ...task, [dataKey]: value }
                                : task
                        )
                    }
                    : milestone
            )
        }));
    };

    // Hàm tính tổng thời gian cho tất cả tasks
    const calculateTotalTime = (timeType) => {
        let totalHours = 0;
        
        try {
            // Duyệt qua tất cả sections
            Object.values(reportWorkData).forEach(section => {
                if (Array.isArray(section)) {
                    section.forEach(milestone => {
                        if (milestone.tasks && Array.isArray(milestone.tasks)) {
                            milestone.tasks.forEach(task => {
                                const timeValue = task[timeType];

                                // Kiểm tra và validate timeValue trước khi parse
                                if (timeValue !== null && timeValue !== undefined && timeValue !== '' && timeValue !== '0' && timeValue !== 0) {
                                    const hours = Number(timeValue);
                                    if (!isNaN(hours)) {
                                        totalHours += hours;
                                    }
                                }
                            });
                        }
                    });
                }
            });
        } catch (error) {
            return '0'; // Return default value on error
        }

        return parseFloat(totalHours.toFixed(2)).toString();
    };

    const tableSections = [
        { id: 'backlogTasks', title: 'Công việc tồn đọng kỳ trước', data: reportWorkData.backlogTasks },
        { id: 'currentTasks', title: 'Công việc kỳ này', data: reportWorkData.currentTasks },
        { id: 'futureTasks', title: 'Công việc kỳ sau', data: reportWorkData.futureTasks }
    ].filter(section => section.data && section.data.length > 0); // Chỉ hiển thị sections có dữ liệu

    // Hàm xử lý các button actions
    const handleCancel = () => {
        history.push('/request/work-report-list');
    };

    const handleContinue = () => {
        setActiveTab('target');
    };

    const handleApprove = async () => {
        try {
            setLoading(true);
            const userInfo = getUserInfoAruze();
            const reportId = reportData?.formData?.report_id || reportData?.detailData?.id;

            // Tạo requests_progress từ tab Công việc
            const requests_progress = [];
            Object.values(reportWorkData).forEach(section => {
                if (Array.isArray(section)) {
                    section.forEach(milestone => {
                        if (milestone.tasks && Array.isArray(milestone.tasks)) {
                            milestone.tasks.forEach(task => {
                                if (task.id && task.progress !== undefined) {
                                    // Lấy số tiến độ, loại bỏ ký tự % nếu có
                                    let progressValue = task.progress;
                                    if (typeof progressValue === 'string' && progressValue.endsWith('%')) {
                                        progressValue = progressValue.replace('%', '');
                                    }
                                    progressValue = Number(progressValue);
                                    requests_progress.push({
                                        request_id: task.id,
                                        progress: isNaN(progressValue) ? 0 : progressValue
                                    });
                                }
                            });
                        }
                    });
                }
            });

            // Tạo kpi_requests_progress từ tab Chỉ tiêu
            const kpi_requests_progress = [];
            if (Array.isArray(kpiFormData)) {
                kpiFormData.forEach(item => {
                    if ((item.kpi_id || item.id) && item.progress !== undefined) {
                        let progressValue = item.progress;
                        if (typeof progressValue === 'string' && progressValue.endsWith('%')) {
                            progressValue = progressValue.replace('%', '');
                        }
                        progressValue = Number(progressValue);
                        kpi_requests_progress.push({
                            kpi_id: item.kpi_id || item.id,
                            progress: isNaN(progressValue) ? 0 : progressValue
                        });
                    }
                });
            }

            const params = {
                login: userInfo.login,
                id: Number(reportId),
                params: {
                    progress_data: {
                        requests_progress,
                        kpi_requests_progress
                    }
                }
            };

            const response = await approveReportApi(params);

            if (response?.data?.result?.RESULT === 'SUCCESS') {
                toastSuccess('Duyệt báo cáo thành công');
                history.push('/request/work-report-list');
            } else {
                const errorMessage = response?.data?.result?.MESSAGE || 'Đã có lỗi khi duyệt báo cáo';
                toastFail(errorMessage);
            }
        } catch (error) {
            toastFail('Đã có lỗi khi duyệt báo cáo');
        } finally {
            setLoading(false);
        }
    };

    const handleDeny = async () => {
        try {
            setLoading(true);
            const userInfo = getUserInfoAruze();
            const reportId = reportData?.formData?.report_id || reportData?.detailData?.id;

            const params = {
                login: userInfo.login,
                id: Number(reportId)
            };

            const response = await denyReportApi(params);

            if (response?.data?.result?.RESULT === 'SUCCESS') {
                toastSuccess('Từ chối báo cáo thành công');
                history.push('/request/work-report-list');
            } else {
                const errorMessage = response?.data?.result?.MESSAGE || 'Đã có lỗi khi từ chối báo cáo';
                toastFail(errorMessage);
            }
        } catch (error) {
            toastFail('Đã có lỗi khi từ chối báo cáo');
        } finally {
            setLoading(false);
        }
    };

    const handleCancelReport = async () => {
        try {
            setLoading(true);
            const userInfo = getUserInfoAruze();
            const reportId = reportData?.formData?.report_id || reportData?.detailData?.id;

            const params = {
                login: userInfo.login,
                id: Number(reportId)
            };

            const response = await cancelReportApi(params);

            if (response?.data?.result?.RESULT === 'SUCCESS') {
                toastSuccess('Hủy báo cáo thành công');
                history.push('/request/work-report-list');
            } else {
                const errorMessage = response?.data?.result?.MESSAGE || 'Đã có lỗi khi hủy báo cáo';
                toastFail(errorMessage);
            }
        } catch (error) {
            toastFail('Đã có lỗi khi hủy báo cáo');
        } finally {
            setLoading(false);
        }
    };

    // Callback để nhận dữ liệu KPI từ DepartmentPerformanceReport
    const handleKpiDataChange = (newKpiFormData) => {
        // Merge dữ liệu mới với dữ liệu hiện tại để preserve input values
        setKpiFormData(prevData => {
            const mergedData = [...prevData];

            newKpiFormData.forEach(newItem => {
                const existingIndex = mergedData.findIndex(item => item.id === newItem.id);
                if (existingIndex >= 0) {
                    // Cập nhật item hiện có, giữ lại actualValue và explanation nếu có
                    mergedData[existingIndex] = {
                        ...newItem,
                        actualValue: newItem.actualValue !== undefined ? newItem.actualValue : mergedData[existingIndex].actualValue,
                        explanation: newItem.explanation !== undefined ? newItem.explanation : mergedData[existingIndex].explanation
                    };
                } else {
                    // Thêm item mới
                    mergedData.push(newItem);
                }
            });

            return mergedData;
        });
    };

    const buildCreateReportParams = (isSubmit = false) => {
        const userInfo = getUserInfoAruze();

        // Lấy thông tin kỳ báo cáo từ response
        const reportPeriod = reportData?.checkResponseData?.report_period_id || reportData?.formData?.report_period_id;
        // Ưu tiên lấy từ detailData (edit/detail), sau đó từ checkResponseData (create), cuối cùng là object rỗng
        const reportPeriodInfo = reportData?.checkResponseData?.report_period_id 
            || reportData?.formData?.report_period_sequence
            || reportData?.checkResponseData?.current_version_data?.report_period_id
            || {};
        const yearlyPeriod = reportData?.checkResponseData?.yearly_period_id 
            || reportData?.formData?.yearly_period_id 
            || {};
        const monthlyPeriod = reportData?.checkResponseData?.monthly_period_id 
            || reportData?.formData?.monthly_period_code
            || reportData?.checkResponseData?.current_version_data?.monthly_period_id
            || {};

        // Lấy thông tin đơn vị
        let departmentName = '';
        if (location.state?.isFromCreateNewPeriod) {
            const sourceData = location.state?.sourceRowData || location.state?.reportData?.sourceRowData;
            const reportPeriodDesc = sourceData?.report_period_id?.description || sourceData?.report_period_description ||
                sourceData?.report_period ||'';
            const monthlyPeriodDesc = sourceData?.monthly_period_id?.description || sourceData?.monthly_period_description ||
                sourceData?.monthly_period ||'';
            const yearlyPeriodDesc = sourceData?.yearly_period_id?.description || sourceData?.yearly_period_description ||
                sourceData?.yearly_period ||'';
            departmentName = `${sourceData?.department_name || ''} ${reportPeriodDesc}-${monthlyPeriodDesc}/${yearlyPeriodDesc}`;
        } else {
            const form = reportData?.formData;
            // const detail = reportData?.detailData;
            // const case1 = `${form.department_name} ${form?.monthly_period_name}/${form?.yearly_period_year}`;
            // [Báo cáo]  [Tên đơn vị]  [Diễn giải kỳ báo cáo]-[Diễn giải kỳ kế hoạch tương ứng]/[Diễn giải kỳ năm tương ứng]
            const case2 = `${form?.department_name} ${form?.report_period_description}-${form?.monthly_period_name}/${form?.yearly_period_description}`;
            departmentName =  case2;
        }

        // Lấy caseValue từ reportData
        const caseValue = reportData?.checkResponseData?.case;

        // Tạo tên báo cáo theo quy tắc mới: Báo cáo + tên đơn vị + từ + ngày bắt đầu - ngày kết thúc
        let reportName = `Báo cáo ${departmentName}`;
        // Ưu tiên lấy từ reportPeriodInfo (detail/edit), sau đó từ formData (create từ popup)
        // const startDateStr = reportPeriodInfo.start_date 
        //     || reportData?.formData?.report_period_start_date 
        //     || null;
        // const endDateStr = reportPeriodInfo.to_date 
        //     || reportData?.formData?.report_period_to_date 
        //     || null;
        // const startDate = startDateStr ? new Date(startDateStr) : null;
        // const endDate = endDateStr ? new Date(endDateStr) : null;
        
        // if (startDate && endDate) {
        //     const formattedStartDate = `${String(startDate.getDate()).padStart(2, '0')}/${String(startDate.getMonth() + 1).padStart(2, '0')}/${startDate.getFullYear()}`;
        //     const formattedEndDate = `${String(endDate.getDate()).padStart(2, '0')}/${String(endDate.getMonth() + 1).padStart(2, '0')}/${endDate.getFullYear()}`;
        //     reportName += `, từ ${formattedStartDate} - ${formattedEndDate}`;
        // }

        // Ưu tiên lấy năm từ yearly_period_year (từ popup) khi tạo mới, sau đó từ yearlyPeriod.code, cuối cùng là năm hiện tại
        const yearCode = reportData?.formData?.yearly_period_year 
        || reportData?.checkResponseData?.yearly_period_year 
        || yearlyPeriod.code 
        | new Date().getFullYear().toString();

        // Tạo mã báo cáo theo quy tắc mới: BCDV.{năm}.{2 ký tự kỳ kế hoạch}.{sequence kỳ báo cáo}
        // Lấy monthlyPeriod code: ưu tiên từ formData (popup), sau đó từ sourceRowData, cuối cùng từ monthlyPeriod object
        let monthlyPeriodCode = '';
        // Ưu tiên 1: Từ monthly_period_code.code (từ popup)
        if (reportData?.formData?.monthly_period_code?.code) {
            monthlyPeriodCode = reportData.formData.monthly_period_code.code;
        }
        // Ưu tiên 2: Từ sourceRowData khi là flow "Tạo mới kỳ sau"
        if (!monthlyPeriodCode && location.state?.isFromCreateNewPeriod) {
            const sourceData = location.state?.sourceRowData || location.state?.reportData?.sourceRowData;
            if (sourceData?.monthly_period_id?.code) {
                monthlyPeriodCode = sourceData.monthly_period_id.code;
            } else if (sourceData?.monthly_period) {
                // Parse từ description: "[t1] - Tháng 1" -> "t1"
                const match = sourceData.monthly_period.match(/\[([^\]]+)\]/);
                monthlyPeriodCode = match ? match[1] : sourceData.monthly_period;
            }
        }
        // Ưu tiên 3: Từ monthlyPeriod object
        if (!monthlyPeriodCode && monthlyPeriod?.code) {
            monthlyPeriodCode = monthlyPeriod.code;
        }
        const lastTwoDigitMonthlyCode = monthlyPeriodCode ? monthlyPeriodCode.slice(-2).padStart(2, '0') : '00';
        
        // Lấy reportPeriod code tương tự
        let reportPeriodCode = '';
        // Ưu tiên 1: Từ report_period_sequence.sequence (từ popup)
        if (reportData?.formData?.report_period_sequence?.sequence) {
            reportPeriodCode = reportData.formData.report_period_sequence.sequence;
        }
        // Ưu tiên 2: Từ sourceRowData khi là flow "Tạo mới kỳ sau"
        if (!reportPeriodCode && location.state?.isFromCreateNewPeriod) {
            const sourceData = location.state?.sourceRowData || location.state?.reportData?.sourceRowData;
            if (sourceData?.report_period_id?.code) {
                reportPeriodCode = sourceData.report_period_id.code;
            } else if (sourceData?.report_period) {
                const match = sourceData.report_period.match(/\[([^\]]+)\]/);
                reportPeriodCode = match ? match[1] : sourceData.report_period;
            }
        }
        // Ưu tiên 3: Từ reportPeriodInfo object
        if (!reportPeriodCode && reportPeriodInfo?.sequence !== null) {
            reportPeriodCode = reportPeriodInfo?.sequence;
        }
        const lastTwoDigitReportCode = location.state?.isFromCreateNewPeriod
            ? (reportPeriodCode ? reportPeriodCode.slice(-2).padStart(2, '0') : '00')
            : reportPeriodCode;
        
        const reportCode = `BCDV.${yearCode}.${lastTwoDigitMonthlyCode}.${lastTwoDigitReportCode}`;

        // Tính version: mặc định .01, nếu nâng version (caseValue === 2) thì tăng số cuối cùng
        const computeVersion = () => {
            const existingVersion =
                reportData?.detailData?.version ||
                reportData?.formData?.version ||
                reportData?.checkResponseData?.version ||
                '';

            if (caseValue === 2 && existingVersion) {
                const parts = existingVersion.split('.');
                const last = parts.pop();
                const next = String((Number(last) || 0) + 1).padStart(2, '0');
                return `${parts.join('.')}.${next}`;
            }

            // Tạo mới hoàn toàn → code + .01
            return `${reportCode}.01`;
        };

        const version = computeVersion();

        // Chuẩn bị dữ liệu cho API create_report
        const params = {
            login: userInfo.login,
            params: {
                submit: isSubmit,
                upgrade: caseValue === 2 ? true : false,
                data: {
                    employee_id: false,
                    department_id: reportData?.formData?.department_id,
                    report_type: 'department',
                    report_period_id: reportPeriod,
                    name: reportName,
                    code: reportCode,
                    version,
                    kpi_assign_target_id: reportData?.checkResponseData?.kpi_assign_target_id || false,
                    kpi_assign_employee_id: reportData?.checkResponseData?.kpi_assign_employee_id || false,
                }
            }
        };

        // Chuẩn bị requests_data từ reportWorkData
        const requests_data = [];
        
        // Map section name to report_period_type
        const sectionToPeriodType = {
            'backlogTasks': 'pre',
            'currentTasks': 'current',
            'futureTasks': 'next'
        };

        // Duyệt qua từng section với key để xác định period type
        Object.entries(reportWorkData).forEach(([sectionKey, section]) => {
            if (Array.isArray(section)) {
                const periodType = sectionToPeriodType[sectionKey] || 'current';
                
                section.forEach(milestone => {
                    if (milestone.tasks && Array.isArray(milestone.tasks)) {
                        milestone.tasks.forEach(task => {
                            requests_data.push({
                                request_id: task.id,
                                objective_month_item_id: task.objectiveId,
                                report_period_type: periodType,
                                report_period_id: reportPeriod,
                                note: task.note || '',
                                unplanned: task.unplanned || false
                            });
                        });
                    }
                });
            }
        });
        params.params.data.requests_data = requests_data;

        // Chuẩn bị kpi_data từ DepartmentPerformanceReport component
        params.params.data.kpi_data = kpiFormData.map(item => ({
            kpi_id: item.kpi_id || item.id,
            actual_amount: item.actualValue || item.actual_amount || 0,
            note: item.explanation || item.note || '',
            completion_rate: item.completion_rate,
            assign_ratio: item.assign_ratio,
            target_amount: item.target_amount,
            assign_amount: item.assign_amount,
            system_amount: item.system_amount,
            is_kpi_assigned: item.is_kpi_assigned ?? false
        }));

        return params;
    };

    const buildUpdateReportParams = (isSubmit = false) => {
        const userInfo = getUserInfoAruze();
        const reportId = reportData?.formData?.report_id || reportData?.detailData?.id;

        // Chuẩn bị requests_data chỉ với item_id, report_period_type và note cho update
        const requests_data = [];
        
        // Map section name to report_period_type
        const sectionToPeriodType = {
            'backlogTasks': 'pre',
            'currentTasks': 'current',
            'futureTasks': 'next'
        };

        // Duyệt qua từng section với key để xác định period type
        Object.entries(reportWorkData).forEach(([sectionKey, section]) => {
            if (Array.isArray(section)) {
                const periodType = sectionToPeriodType[sectionKey] || 'current';
                
                section.forEach(milestone => {
                    if (milestone.tasks && Array.isArray(milestone.tasks)) {
                        milestone.tasks.forEach(task => {
                            if (task.item_id) { // Chỉ include task có item_id (từ edit)
                                requests_data.push({
                                    item_id: task.item_id,
                                    report_period_type: periodType,
                                    note: task.note || ''
                                });
                            }
                        });
                    }
                });
            }
        });

        // Chuẩn bị kpi_data chỉ với item_id, actual_amount và note cho update
        const kpi_data = kpiFormData
            .filter(item => item.item_id !== null && item.item_id !== undefined) // Include item có item_id
            .map(item => ({
                item_id: item.item_id,
                actual_amount: Number(item.actualValue) || 0,
                note: item.explanation || '',
                is_kpi_assigned: item.is_kpi_assigned ?? false
            }));

        return {
            login: userInfo.login,
            id: Number(reportId),
            params: {
                submit: isSubmit,
                data: {
                    version: reportData?.detailData?.version || reportData?.formData?.version || '',
                    requests_data,
                    kpi_data
                }
            }
        };
    };

    const handleSaveDraft = async () => {
        try {
            setLoading(true);
            const isFromEdit = location.state?.isFromEdit;
            const userInfo = getUserInfoAruze();

            if (isFromEdit) {
                // Edit mode - gọi API update
                const params = buildUpdateReportParams(false);
                const response = await updateReportApi(params);

                if (response?.data?.result?.RESULT === 'SUCCESS') {
                    toastSuccess('Lưu nháp thành công');
                    const reportId = reportData?.formData?.report_id || reportData?.detailData?.id;
                    history.push({
                        pathname: '/request/department-report',
                        state: {
                            reportId,
                            isFromDetail: true
                        }
                    });
                } else {
                    const errorMessage = response?.data?.result?.MESSAGE || 'Đã có lỗi khi lưu nháp';
                    toastFail(errorMessage);
                }
            } else {
                // Create mode - gọi API create
                const params = buildCreateReportParams(false);
                const response = await createReportApi(params);

                if (response?.data?.result?.RESULT === 'SUCCESS') {
                    const reportId = response?.data?.result?.DATA?.record?.id;
                    if (reportId) {
                        toastSuccess('Lưu nháp thành công');
                        // Gọi getReportDetailApi để lấy dữ liệu mới nhất
                        const detailParams = {
                            login: userInfo.login,
                            id: Number(reportId)
                        };
                        const detailResponse = await getReportDetailApi(detailParams);
                        if (detailResponse?.data?.result?.RESULT === 'SUCCESS') {
                            const reportDetailData = detailResponse?.data?.result?.DATA;
                            const newReportData = {
                                detailData: reportDetailData,
                                workData: {
                                    prev_period: reportDetailData?.requests_data?.prev_period || [],
                                    current_period: reportDetailData?.requests_data?.current_period || [],
                                    next_period: reportDetailData?.requests_data?.next_period || []
                                },
                                kpiData: reportDetailData?.kpi_data || {},
                                kpi_assign_target_id: reportDetailData?.kpi_assign_target_id,
                                kpi_assign_employee_id: reportDetailData?.kpi_assign_employee_id,
                                checkResponseData: {
                                    kpi_data: reportDetailData?.kpi_data || {},
                                    kpi_assign_target_id: reportDetailData?.kpi_assign_target_id,
                                    kpi_assign_employee_id: reportDetailData?.kpi_assign_employee_id,
                                    kpi_professional_percent: reportDetailData?.kpi_professional_percent || 0,
                                    kpi_personal_percent: reportDetailData?.kpi_personal_percent || 0,
                                    kpi_management_percent: reportDetailData?.kpi_management_percent || 0,
                                    employee_reports_summary: reportDetailData?.employee_reports_summary || [],
                                    child_department_report_summary: reportDetailData?.child_department_report_summary || []
                                },
                                formData: {
                                    report_id: reportDetailData?.id,
                                    report_type: reportDetailData?.report_type === 'employee' ? 'personal' : 'department',
                                    report_period_id: reportDetailData?.report_period_id?.id,
                                    employee_id: reportDetailData?.employee_id?.id,
                                    department_id: reportDetailData?.department_id?.id || null,
                                    employee_name: reportDetailData?.employee_id?.name,
                                    employee_code: reportDetailData?.employee_id?.code,
                                    department_name: reportDetailData?.department_id?.name,
                                    state: reportDetailData?.state
                                }
                            };
                            processReportData(newReportData, false, true, false);
                            history.replace({
                                pathname: '/request/department-report',
                                search: `?reportId=${reportId}`,
                                state: {
                                    reportId,
                                    isFromDetail: true
                                }
                            });
                        }
                    }
                } else {
                    const errorMessage = response?.data?.result?.MESSAGE || 'Đã có lỗi khi lưu nháp';
                    toastFail(errorMessage);
                }
            }
        } catch (error) {
            toastFail('Đã có lỗi khi lưu nháp');
        } finally {
            setLoading(false);
        }
    };

    const handleSubmit = async () => {
        try {
            setLoading(true);
            const isFromEdit = location.state?.isFromEdit;
            const reportId = reportData?.formData?.report_id || reportData?.detailData?.id;
            const userInfo = getUserInfoAruze();

            if (isFromEdit) {
                // Edit mode - gọi API update với submit = true
                const params = buildUpdateReportParams(true);
                const response = await updateReportApi(params);

                if (response?.data?.result?.RESULT === 'SUCCESS') {
                    toastSuccess('Gửi duyệt thành công');
                    history.push('/request/work-report-list');
                } else {
                    const errorMessage = response?.data?.result?.MESSAGE || 'Đã có lỗi khi gửi duyệt';
                    toastFail(errorMessage);
                }
            } else {
                if (reportId) {
                    // Đã có reportId -> gọi submitReportApi
                    const params = {
                        login: userInfo.login,
                        id: Number(reportId)
                    };

                    const response = await submitReportApi(params);

                    if (response?.data?.result?.RESULT === 'SUCCESS') {
                        toastSuccess('Gửi duyệt thành công');
                        history.push('/request/work-report-list');
                    } else {
                        const errorMessage = response?.data?.result?.MESSAGE || 'Đã có lỗi khi gửi duyệt';
                        toastFail(errorMessage);
                    }
                } else {
                    // Create mode - gọi API create với submit = true
                    const params = buildCreateReportParams(true);
                    const response = await createReportApi(params);

                    if (response?.data?.result?.RESULT === 'SUCCESS') {
                        toastSuccess('Gửi duyệt thành công');
                        history.push('/request/work-report-list');
                    } else {
                        const errorMessage = response?.data?.result?.MESSAGE || 'Đã có lỗi khi gửi duyệt';
                        toastFail(errorMessage);
                    }
                }
            }
        } catch (error) {
            toastFail('Đã có lỗi khi gửi duyệt');
        } finally {
            setLoading(false);
        }
    };

    const handleConfirmUpdateData = async () => {
        setOpenUpdateDataModal(false);
        if (!updateDataInfo) return;

        try {
            setLoading(true);
            const userInfo = getUserInfoAruze();
            const { reportId } = updateDataInfo;

            // Bước 1: Gọi API get_lastest_kpi_assign_target để lấy id mới nhất
            const getLatestParams = {
                login: userInfo.login,
                id: reportId
            };

            const getLatestResponse = await getLastestKpiAssignTargetApi(getLatestParams);

            if (getLatestResponse?.data?.result?.RESULT !== 'SUCCESS') {
                toastFail(getLatestResponse?.data?.result?.MESSAGE || 'Lấy thông tin bảng giao việc mới nhất thất bại');
                setUpdateDataInfo(null);
                setLoading(false);
                return;
            }

            const latestKpiAssignTargetId = getLatestResponse?.data?.result?.DATA?.id;

            if (!latestKpiAssignTargetId) {
                toastFail('Không tìm thấy bảng giao việc mới nhất');
                setUpdateDataInfo(null);
                setLoading(false);
                return;
            }

            // Bước 2: Gọi API update_lastest_kpi_assign_target để cập nhật
            const updateParams = {
                login: userInfo.login,
                id: reportId,
                params: {
                    lastest_kpi_assign_target_id: latestKpiAssignTargetId
                }
            };

            const updateRes = await updateLatestEmployeeReportApi(updateParams);

            if (updateRes?.data?.result?.RESULT !== 'SUCCESS') {
                toastFail(updateRes?.data?.result?.MESSAGE || 'Cập nhật dữ liệu thất bại');
                setUpdateDataInfo(null);
                setLoading(false);
                return;
            }

            // Hiển thị toast thành công
            toastSuccess('Cập nhập dữ liệu thành công');

            // Reset state và tắt loading
            setUpdateDataInfo(null);
            setLoading(false);
        } catch (error) {
            toastFail('Đã có lỗi xảy ra');
            setUpdateDataInfo(null);
            setLoading(false);
        }
    };

    const handleCancelUpdateData = () => {
        setOpenUpdateDataModal(false);
        setUpdateDataInfo(null);
        // Chỉ đóng popup, không submit
    };

    // Lấy thông tin để hiển thị trong tiêu đề
    const getReportTitle = () => {
        let departmentName = '';
        let reportPeriodDesc = '';
        let monthlyPeriodDesc = '';
        let yearlyPeriodDesc = '';

        if (location.state?.isFromCreateNewPeriod) {
            const sourceData = location.state?.sourceRowData || location.state?.reportData?.sourceRowData;
            departmentName = sourceData?.department_name || '';
            reportPeriodDesc = sourceData?.report_period_id?.description || sourceData?.report_period_description ||
                sourceData?.report_period ||'';
            monthlyPeriodDesc = sourceData?.monthly_period_id?.description || sourceData?.monthly_period_description ||
                sourceData?.monthly_period ||'';
            yearlyPeriodDesc = sourceData?.yearly_period_id?.description || sourceData?.yearly_period_description ||
                sourceData?.yearly_period ||'';
        } else {
            const detail = reportData?.detailData;
            const form = reportData?.formData;
            const checkData = reportData?.checkResponseData;

            if (detail) {
                departmentName = detail?.department_id?.name || '';
                reportPeriodDesc = detail?.report_period_id?.description || '';
                monthlyPeriodDesc = detail?.monthly_period_id?.description || '';
                yearlyPeriodDesc = detail?.yearly_period_id?.description || '';
            } else if (form) {
                departmentName = form?.department_name || '';
                reportPeriodDesc = checkData?.report_period_id?.description || checkData?.report_period_id?.name || form?.report_period_description || '';
                monthlyPeriodDesc = checkData?.monthly_period_id?.description || checkData?.monthly_period_id?.name || form?.monthly_period_name || '';
                yearlyPeriodDesc = checkData?.yearly_period_id?.description || checkData?.yearly_period_id?.year || form?.yearly_period_description || '';
            }
        }
        // Format: Báo cáo [Tên đơn vị] [Diễn giải kỳ báo cáo]-[Diễn giải kỳ kế hoạch]/[Diễn giải kỳ năm]
        return `Báo cáo ${departmentName} ${reportPeriodDesc}-${monthlyPeriodDesc}/${yearlyPeriodDesc}`;
    };

    const summaryItems = [
        { className: 'summary-label', content: 'Tổng định mức' },
        { className: 'summary-spacer', content: null },
        { className: 'summary-spacer', content: null },
        { className: 'summary-result', content: null },
        { className: 'summary-complete', content: null },
        { className: 'summary-progress', content: null },
        { className: 'summary-value', content: calculateTotalTime('estimatedTime') },
        { className: 'summary-actual', content: calculateTotalTime('actualTime') },
        { className: 'summary-note', content: null },
    ];

    // Functions xử lý modal confirmation
    const showConfirmModal = (type, message) => {
        setConfirmModal({
            open: true,
            type,
            message
        });
    };

    const hideConfirmModal = () => {
        setConfirmModal({
            open: false,
            type: '',
            message: ''
        });
    };

    // Wrapper functions cho các actions với confirmation
    const handleSubmitWithConfirm = async () => {
        try {
            setLoading(true);
            const userInfo = getUserInfoAruze();
            const reportId = reportData?.formData?.report_id || reportData?.detailData?.id;

            if (!reportId) {
                // Nếu chưa có reportId, giữ nguyên logic ban đầu
                setLoading(false);
                showConfirmModal('submit', 'Bạn đã chắc chắn muốn Gửi duyệt báo cáo?');
                return;
            }

            // Gọi API getDetail để kiểm tra trạng thái kpi_assign_target_data
            const checkParams = {
                login: userInfo.login,
                id: Number(reportId)
            };

            const checkResponse = await getReportDetailApi(checkParams);
            
            if (checkResponse?.data?.result?.RESULT === 'SUCCESS') {
                const detailData = checkResponse?.data?.result?.DATA;
                const kpiAssignTargetData = detailData?.kpi_assign_target_data;
                const state = kpiAssignTargetData?.state;

                if (state === 'inactive') {
                    // Hiển thị popup cập nhật dữ liệu
                    setUpdateDataInfo({
                        reportId: Number(reportId)
                    });
                    setOpenUpdateDataModal(true);
                    setLoading(false);
                    return;
                }
            }

            // Nếu không phải inactive hoặc có lỗi, giữ nguyên logic ban đầu
            setLoading(false);
            showConfirmModal('submit', 'Bạn đã chắc chắn muốn Gửi duyệt báo cáo?');
        } catch (error) {
            // Nếu có lỗi khi gọi API kiểm tra, giữ nguyên logic ban đầu
            setLoading(false);
            showConfirmModal('submit', 'Bạn đã chắc chắn muốn Gửi duyệt báo cáo?');
        }
    };

    const handleDenyWithConfirm = () => {
        showConfirmModal('deny', 'Bạn đã chắc chắn muốn Từ chối báo cáo?');
    };

    const handleApproveWithConfirm = () => {
        showConfirmModal('approve', 'Bạn đã chắc chắn muốn Duyệt báo cáo?');
    };

    const handleCancelReportWithConfirm = () => {
        showConfirmModal('cancel', 'Bạn đã chắc chắn muốn Hủy báo cáo?');
    };

    const handleEdit = () => {
        const reportId = reportData?.formData?.report_id || reportData?.detailData?.id;
        history.push({
            pathname: '/request/department-report',
            state: {
                reportId,
                isFromEdit: true
            }
        });
    };

    const handleDeleteWithConfirm = () => {
        showConfirmModal('delete', 'Bạn đã chắc chắn muốn Xoá báo cáo?');
    };

    const handleDelete = async () => {
        try {
            setLoading(true);
            const userInfo = getUserInfoAruze();
            const reportId = reportData?.formData?.report_id || reportData?.detailData?.id;

            const params = {
                login: userInfo.login,
                id: Number(reportId),
                params: {
                    record_id: Number(reportId)
                }
            };

            const response = await deleteReportApi(params);

            if (response?.data?.result?.RESULT === 'SUCCESS') {
                toastSuccess('Xoá báo cáo thành công');
                history.push('/request/work-report-list');
            } else {
                const errorMessage = response?.data?.result?.MESSAGE || 'Đã có lỗi khi xoá báo cáo';
                toastFail(errorMessage);
            }
        } catch (error) {
            toastFail('Đã có lỗi khi xoá báo cáo');
        } finally {
            setLoading(false);
        }
    };

    // Function xử lý confirm action
    const handleConfirmAction = async () => {
        const { type } = confirmModal;
        hideConfirmModal();

        try {
            if (type === 'submit') {
                await handleSubmit();
            } else if (type === 'deny') {
                await handleDeny();
            } else if (type === 'approve') {
                await handleApprove();
            } else if (type === 'cancel') {
                await handleCancelReport();
            } else if (type === 'delete') {
                await handleDelete();
            }
        } catch (error) {
            // Error handling đã được xử lý trong từng function riêng
        }
    };

    const handleSelectEmployee = (data) => {
        history.push({
            pathname: `${PATH_ROUTE.personalReport}`,
            state: {
                reportId: data.value,
                isFromDetail: true,
            },
        });
    };

    const handleExportExcel = async () => {
        const reportId = reportData?.detailData?.id || reportData?.formData?.report_id;
        const reportCode = reportData?.detailData?.code || reportData?.formData?.code || 'BaoCaoCongViec';
        if (!reportId) {
            toastFail('Không xác định được ID báo cáo');
            return;
        }
        setLoading(true);
        try {
            const userInfo = getUserInfoAruze();
            const res = await downloadReportApi({
                id: reportId,
                login: userInfo.login,
            });
            const data = res?.data?.result?.DATA;
            if (!data || !data[0]) throw new Error('No data');
            const base64 = data[0];
            const filename = data[1] || `${reportCode}.xlsx`;
            const byteCharacters = atob(base64);
            const byteArray = new Uint8Array(byteCharacters.length);
            for (let i = 0; i < byteCharacters.length; i++) {
                byteArray[i] = byteCharacters.charCodeAt(i);
            }
            const blob = new Blob([byteArray], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
            const url = window.URL.createObjectURL(blob);
            const link = document.createElement('a');
            link.href = url;
            link.setAttribute('download', filename);
            document.body.appendChild(link);
            link.click();
            link.remove();
            window.URL.revokeObjectURL(url);
        } catch (e) {
            toastFail('Xuất Excel thất bại');
        } finally {
            setLoading(false);
        }
    };

    return (
        <MainLayout showFooter={false}>
            <LoadingHelper openDialog={loading} />
            <Box className='department-report-wrapper'>
                <Header 
                    reportData={reportData} 
                    title={getReportTitle()} 
                    reportType='department'
                    isFromCreateNewPeriod={location.state?.isFromCreateNewPeriod}
                />

                <Box className='tabs-container'>
                    <Box>
                        <Box
                            className={`tab ${activeTab === 'work' ? 'active' : ''}`}
                            onClick={() => setActiveTab('work')}
                        >
                            Công việc
                        </Box>
                        <Box
                            className={`tab ${activeTab === 'target' ? 'active' : ''}`}
                            onClick={() => setActiveTab('target')}
                        >
                            Chỉ tiêu
                        </Box>
                    </Box>
                    <Box className='personal-select-container'>
                        <Box className='select-label'>Xem báo cáo của cá nhân</Box>
                        <Box className='select-wrapper'>
                            <SelectWithPagination
                                key={`personal-select-${personalOptions.length}`}
                                name='personal-select'
                                control={control}
                                value={selectedPerson}
                                setValue={setSelectedPerson}
                                placeholder='Chọn cá nhân'
                                isNoLabel={true}
                                isClearable={true}
                                isDisable={personalOptions.length === 0}
                                isMulti={false}
                                menuPosition='absolute'
                                handleChange={handleSelectEmployee}
                                apiConfig={{
                                    transformData: () => personalOptions,
                                    buildParams: () => ({}),
                                    customApi: async () => ({
                                        data: {
                                            result: {
                                                DATA: {
                                                    records: personalOptions,
                                                    total_record: personalOptions.length,
                                                },
                                            },
                                        },
                                    }),
                                }}
                                forceUpdate={personalOptions.length > 0}
                            />
                        </Box>
                    </Box>
                </Box>

                {activeTab === 'work' ? (
                    <>
                        {tableSections.length > 0 ? (
                            <TableContainer summary={summaryItems} headers={TABLE_HEADERS}>
                                <TreeTable
                                    sections={tableSections}
                                    headers={TABLE_HEADERS}
                                    onToggleMilestone={toggleMilestone}
                                    onInputChange={handleInputChange}
                                    hideCode={false}
                                    isFromDetail={location.state?.isFromDetail || false}
                                />
                            </TableContainer>
                        ) : (
                            <Box className='no-work-data'>
                                <Box className='no-data-message'>
                                    Không có dữ liệu công việc
                                </Box>
                            </Box>
                        )}
                        <Box className='footer-actions' style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            {/* Hiển thị tỷ lệ định mức */}
                            <Box style={{ marginLeft: 12 }}>
                                <Box style={{ display: 'flex', fontSize: 16, marginBottom: 4, color: '#000000' }}>
                                    <Typography style={{ fontSize: 16, color: '#000000', width: 200 }}>Tỷ lệ % định mức giao</Typography>
                                    <span style={{ color: '#000000', fontWeight: 500, fontSize: 16 }}>
                                        {
                                            reportData?.detailData?.assigned_standard_percentage ||
                                            reportData?.checkResponseData?.current_version_data?.assigned_standard_percentage ||
                                            reportData?.checkResponseData?.assigned_standard_percentage ||
                                            0
                                        }
                                    %</span>
                                </Box>
                                <Box style={{ display: 'flex', fontSize: 16, color: '#000000' }}>
                                    <Typography style={{ fontSize: 16, color: '#000000', width: 200 }}>Tỷ lệ % hiệu suất thực tế</Typography>
                                    <span style={{ color: '#000000', fontWeight: 500, fontSize: 16 }}>{
                                    reportData?.detailData?.actual_efficiency_percentage ||
                                    reportData?.checkResponseData?.current_version_data?.actual_efficiency_percentage ||
                                    reportData?.checkResponseData?.actual_efficiency_percentage ||
                                    0
                                    }%</span>
                                </Box>
                            </Box>
                            
                            <Box style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
                                <Box
                                    onClick={handleExportExcel}
                                    style={{
                                        padding: '8px 24px',
                                        borderRadius: '50px',
                                        border: '1px solid #005FAF',
                                        cursor: 'pointer',
                                        fontSize: '16px',
                                        fontWeight: '500',
                                        color: '#005FAF',
                                        backgroundColor: '#FFFFFF',
                                    }}
                                >
                                    Xuất Excel
                                </Box>
                                <Box
                                    className={`btn-cancel ${loading ? 'disabled' : ''}`}
                                    onClick={loading ? null : handleCancel}
                                >
                                    Đóng
                                </Box>
                                {!location.state?.isFromDetail && (
                                    <>
                                        <Box
                                            className={`btn-draft ${loading ? 'disabled' : ''}`}
                                            onClick={loading ? null : handleSaveDraft}
                                        >
                                            {loading ? 'Đang lưu...' : 'Lưu nháp'}
                                        </Box>
                                        <Box
                                            className={`btn-submit ${loading ? 'disabled' : ''}`}
                                            onClick={loading ? null : handleContinue}
                                        >
                                            Tiếp tục
                                        </Box>
                                    </>
                                )}
                                {location.state?.isFromDetail && reportState === 'draft' && (
                                    <>
                                        <Box
                                            className={`btn-edit ${loading ? 'disabled' : ''}`}
                                            onClick={loading ? null : handleEdit}
                                            style={{
                                                padding: '8px 28px',
                                                borderRadius: '50px',
                                                border: '1px solid #005FAF',
                                                cursor: loading ? 'not-allowed' : 'pointer',
                                                fontSize: '16px',
                                                fontWeight: '600',
                                                color: '#005FAF',
                                            }}
                                        >
                                            Chỉnh sửa
                                        </Box>
                                        <Box
                                            className={`btn-submit ${loading ? 'disabled' : ''}`}
                                            onClick={loading ? null : handleSubmitWithConfirm}
                                        >
                                            Gửi duyệt
                                        </Box>
                                        <Box
                                            className={`btn-delete ${loading ? 'disabled' : ''}`}
                                            onClick={loading ? null : handleDeleteWithConfirm}
                                            style={{
                                                padding: '8px 16px',
                                                borderRadius: '50px',
                                                border: '1px solid #EE0000',
                                                cursor: loading ? 'not-allowed' : 'pointer',
                                                fontSize: '16px',
                                                fontWeight: '600',
                                                color: '#EE0000',
                                            }}
                                        >
                                            Xoá
                                        </Box>
                                    </>
                                )}
                                {location.state?.isFromDetail && canCancel && reportState !== 'draft' && (
                                    <Box
                                        className={`btn-cancel-report ${loading ? 'disabled' : ''}`}
                                        onClick={loading ? null : handleCancelReportWithConfirm}
                                    >
                                        Hủy
                                    </Box>
                                )}
                                {location.state?.isFromDetail && canApprove && reportState !== 'draft' && (
                                    <Box
                                        className={`btn-deny ${loading ? 'disabled' : ''}`}
                                        onClick={loading ? null : handleDenyWithConfirm}
                                    >
                                        {loading ? 'Đang xử lý...' : 'Từ chối'}
                                    </Box>
                                )}
                                {location.state?.isFromDetail && canApprove && reportState !== 'draft' && (
                                    <Box
                                        className={`btn-approve ${loading ? 'disabled' : ''}`}
                                        onClick={loading ? null : handleApproveWithConfirm}
                                    >
                                        {loading ? 'Đang duyệt...' : 'Duyệt'}
                                    </Box>
                                )}
                            </Box>
                        </Box>
                    </>
                ) : (
                    <>
                        {(kpiData.professional.length > 0 || kpiData.personal.length > 0 || kpiData.management.length > 0) ? (
                            <DepartmentPerformanceReport
                                isEmbedded={true}
                                kpiData={kpiData}
                                reportData={reportData}
                                kpiFormData={kpiFormData}
                                onKpiDataChange={handleKpiDataChange}
                                onCancel={handleCancel}
                                onSaveDraft={!location.state?.isFromDetail ? handleSaveDraft : null}
                                onEdit={(location.state?.isFromDetail && reportState === 'draft') ? handleEdit : null}
                                onSubmit={(!location.state?.isFromDetail || reportState === 'draft') ? handleSubmitWithConfirm : null}
                                onApprove={location.state?.isFromDetail && canApprove && reportState !== 'draft' ? handleApproveWithConfirm : null}
                                onDeny={location.state?.isFromDetail && canApprove && reportState !== 'draft' ? handleDenyWithConfirm : null}
                                onCancelReport={location.state?.isFromDetail && canCancel && reportState !== 'draft' ? handleCancelReportWithConfirm : null}
                                onDelete={(location.state?.isFromDetail && reportState === 'draft') ? handleDeleteWithConfirm : null}
                                loading={loading}
                                isFromDetail={location.state?.isFromDetail || false}
                                isNewVersion={location.state?.isNewVersion || false}
                                reportState={reportState}
                                reportWorkData={reportWorkData}
                                totalKpiReportPercent={
                                    reportData?.detailData?.total_kpi_report_percent ||
                                    reportData?.checkResponseData?.current_version_data?.total_kpi_report_percent ||
                                    reportData?.checkResponseData?.total_kpi_report_percent ||
                                    0
                                }
                            />
                        ) : (
                            <Box className='no-kpi-data'>
                                <Box className='no-data-message'>
                                    Không có dữ liệu chỉ tiêu
                                </Box>
                            </Box>
                        )}
                    </>
                )}
            </Box>

            {/* Modal xác nhận */}
            <CommonDialog
                open={confirmModal.open}
                onClose={hideConfirmModal}
                nameDialog=''
                title='Xác nhận'
                icon={icons?.bigNoti}
                maxWidth='xs'
                paddingTitle='16px 16px 0 16px'
                contentPadding='0'
                actionsPadding='0 24px 20px 24px'
                titleStyle={{
                    margin: '20px 0 10px 0',
                }}
                primaryButton={{
                    text: 'Đồng ý',
                    variant: 'contained',
                    onClick: handleConfirmAction,
                    width: '128px',
                }}
                secondaryButton={{
                    text: 'Không',
                    variant: 'outlined',
                    onClick: hideConfirmModal,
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
                        {confirmModal.message}
                    </Typography>
                </Box>
            </CommonDialog>

            {/* Modal xác nhận cập nhật dữ liệu mới */}
            <CommonDialog
                open={openUpdateDataModal}
                onClose={setOpenUpdateDataModal}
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
                    text: 'Đồng ý',
                    variant: 'contained',
                    onClick: handleConfirmUpdateData,
                    width: '128px',
                }}
                secondaryButton={{
                    text: 'Không',
                    variant: 'outlined',
                    onClick: handleCancelUpdateData,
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
                        Bảng giao việc chi tiết tương ứng đã được cập nhật, bạn có muốn cập nhật dữ liệu mới nhất không?
                    </Typography>
                </Box>
            </CommonDialog>
        </MainLayout>
    );
}
