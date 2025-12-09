import React, { useEffect, useState } from 'react';
import { Box, Typography } from '@material-ui/core';
import { useLocation, useHistory } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import MainLayout from '@commons/MainLayout';
import CommonDialog from '@newCommon/Dialog';
import { icons } from '@assets/index';
import * as settingCommonAction from '@services/actions/settingCommon';
import { useDispatch } from 'react-redux';
import { PATH_ROUTE } from '@constants/pathRoute';
import { getUserInfoAruze } from '@commons/storage';
import { createReportApi, updateReportApi } from '@services/apis/workReport';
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

const TABLE_HEADERS = [
    {
        key: 'work',
        label: 'Công việc',
        width: '375px',
        align: 'left',
        dataKey: 'name',
        hasInput: false,
        marginLeft: '36px'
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
    },
    {
        key: 'result',
        label: 'Kết quả cần đạt được',
        width: '178px',
        align: 'left',
        dataKey: 'result',
        hasInput: false,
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
    },
    {
        key: 'actual',
        label: 'Định mức thực tế',
        width: '147px',
        align: 'left',
        dataKey: 'actualTime',
        hasInput: false,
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
    const [kpiData, setKpiData] = useState({
        professional: [],
        personal: [],
        management: []
    });
    const [kpiFormData, setKpiFormData] = useState([]);
    const [selectedPerson, setSelectedPerson] = useState(null);
    const [personalOptions, setPersonalOptions] = useState([]);
    const [canApprove, setCanApprove] = useState(false);
    const [reportState, setReportState] = useState(null);
    const [loading, setLoading] = useState(false);

    // State cho modal xác nhận
    const [confirmModal, setConfirmModal] = useState({
        open: false,
        type: '', // 'submit', 'deny', 'approve'
        message: ''
    });

    // Hàm khởi tạo kpiFormData từ kpiData
    const initializeKpiFormData = (kpiData, isFromEdit = false, isNewVersion = false) => {
        const initialData = [];

        // Professional KPI
        if (kpiData.professional && kpiData.professional.length > 0) {
            kpiData.professional.forEach(item => {
                initialData.push({
                    id: item.id,
                    kpi_id: item.id,
                    actualValue: (isFromEdit && !isNewVersion) ? (item.actual_amount || 0) : 0,
                    explanation: (isFromEdit && !isNewVersion) ? (item.note || '') : '',
                    groupId: 'professional',
                    item_id: item.item_id || null
                });
            });
        }

        // Personal KPI
        if (kpiData.personal && kpiData.personal.length > 0) {
            kpiData.personal.forEach(item => {
                initialData.push({
                    id: item.id,
                    kpi_id: item.id,
                    actualValue: (isFromEdit && !isNewVersion) ? (item.actual_amount || 0) : 0,
                    explanation: (isFromEdit && !isNewVersion) ? (item.note || '') : '',
                    groupId: 'personal',
                    item_id: item.item_id || null
                });
            });
        }

        // Management KPI
        if (kpiData.management && kpiData.management.length > 0) {
            kpiData.management.forEach(item => {
                initialData.push({
                    id: item.id,
                    kpi_id: item.id,
                    actualValue: (isFromEdit && !isNewVersion) ? (item.actual_amount || 0) : 0,
                    explanation: (isFromEdit && !isNewVersion) ? (item.note || '') : '',
                    groupId: 'management',
                    item_id: item.item_id || null
                });
            });
        }

        return initialData;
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
                    assignee: request?.assignee_name || '',
                    deadline: request?.deadline_date || '',
                    result: request?.expect_work_result || '',
                    progress: `${request?.request_progress || 0}%`,
                    estimatedTime: request?.job_standard || '0',
                    actualTime: request?.actual_standard || '0',
                    note: isNewVersion ? '' : (item.note || ''), // Reset note nếu là new version
                    type: request?.type || 'task',
                    state: request?.state || {},
                    unplanned: request?.unplanned || false,
                    objectiveId: objective?.id || null,
                    objectiveCode: objective?.code || '',
                    objectiveName: objective?.name || ''
                };
            });
        };

        const createMilestoneFromTasks = (tasks, sectionTitle) => {
            if (!tasks || tasks.length === 0) return [];

            // Nhóm tasks theo objective_month_item_id
            const groupedByObjective = tasks.reduce((acc, task) => {
                const objectiveId = task.objectiveId || 'default';
                if (!acc[objectiveId]) {
                    acc[objectiveId] = {
                        id: objectiveId,
                        name: task.objectiveName || '',
                        code: task.objectiveCode || '',
                        expanded: true,
                        tasks: []
                    };
                }
                acc[objectiveId].tasks.push(task);
                return acc;
            }, {});

            return Object.values(groupedByObjective);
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
                    assignee: request?.assignee_name || '',
                    deadline: request?.deadline_date || '',
                    result: request?.expect_work_result || '',
                    progress: `${request?.request_progress || 0}%`,
                    estimatedTime: request?.job_standard || '0',
                    actualTime: request?.actual_standard || '0',
                    note: isNewVersion ? '' : (item.note || ''), // Reset note nếu là new version
                    type: request?.type || 'task',
                    state: request?.state || {},
                    unplanned: request?.unplanned || false,
                    objectiveId: objective?.id || null,
                    objectiveCode: objective?.code || '',
                    objectiveName: objective?.name || '',
                    item_id: item.item_id || null
                };
            });
        };

        const createMilestoneFromTasks = (tasks, sectionTitle) => {
            if (!tasks || tasks.length === 0) return [];

            const groupedByObjective = tasks.reduce((acc, task) => {
                const objectiveId = task.objectiveId || 'default';
                if (!acc[objectiveId]) {
                    acc[objectiveId] = {
                        id: objectiveId,
                        name: task.objectiveName || '',
                        code: task.objectiveCode || '',
                        expanded: true,
                        tasks: []
                    };
                }
                acc[objectiveId].tasks.push(task);
                return acc;
            }, {});

            return Object.values(groupedByObjective);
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
        // Nhận dữ liệu từ state nếu có
        const stateData = location.state?.reportData;
        const isFromEdit = location.state?.isFromEdit;
        const isFromCreate = location.state?.isFromCreate;
        const isFromDetail = location.state?.isFromDetail;
        const isNewVersion = location.state?.isNewVersion;

        if (stateData && (isFromCreate || isFromEdit || isFromDetail)) {
            setReportData(stateData);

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
            setKpiData(processedKpiData);

            // Khởi tạo kpiFormData với flag để biết là edit hay create
            const initialFormData = initializeKpiFormData(processedKpiData, isFromEdit || isFromDetail, isNewVersion);
            setKpiFormData(initialFormData);

            // Xử lý dropdown personal options từ employee_reports_summary
            const employeeReportsSummary = stateData?.checkResponseData?.employee_reports_summary;
            if (Array.isArray(employeeReportsSummary) && employeeReportsSummary.length > 0) {
                const options = employeeReportsSummary.map(emp => ({
                    value: emp.employee_id,
                    label: `${emp.employee_name} ${emp.employee_code || ''}`.trim(),
                    data: emp
                }));
                setPersonalOptions(options);
            }

            // Lưu reportState để sử dụng cho logic hiển thị button
            const currentReportState = stateData?.detailData?.state || stateData?.formData?.state;
            setReportState(currentReportState);

            // Kiểm tra quyền approve/deny cho detail mode
            if (isFromDetail) {
                const userInfo = getUserInfoAruze();
                const approverIds = stateData?.detailData?.approver_ids || [];

                // Kiểm tra nếu state = "sent" và user có trong approver_ids
                // mock luôn hiển thị button Duyệt và từ chối sau này sẽ udpate sau chờ BE
                // const userCanApprove = currentReportState === 'sent' && approverIds.includes(userInfo.id);
                const userCanApprove = currentReportState === 'sent';
                setCanApprove(userCanApprove);
            } else {
                setCanApprove(false);
            }
        } else {
            // Không có dữ liệu reportData -> redirect về danh sách báo cáo
            history.replace('/request/work-report-list');
            return;
        }

        dispatch(
            settingCommonAction.setBreadcrumb([
                { label: 'MyEWG', path: '/home-page' },
                { label: 'Báo cáo công việc', path: PATH_ROUTE.workReportList },
                { label: 'Báo cáo công việc đơn vị' },
            ])
        );

        return () => {
            dispatch(settingCommonAction.clearBreadcrumb());
        };
    }, [dispatch, location.state, history]);

    // useEffect để xử lý redirect khi chọn cá nhân
    useEffect(() => {
        if (selectedPerson && selectedPerson.data && selectedPerson.data.report_id > 0) {
            // Gọi API get_detail cho báo cáo cá nhân
            const redirectToPersonalReport = async () => {
                try {
                    setLoading(true);

                    // Import API function
                    const { getReportDetailApi } = await import('@services/apis/workReport');

                    const userInfo = getUserInfoAruze();
                    const params = {
                        login: userInfo.login,
                        id: Number(selectedPerson.data.report_id)
                    };

                    const response = await getReportDetailApi(params);

                    if (response?.data?.result?.RESULT === 'SUCCESS') {
                        const reportDetailData = response?.data?.result?.DATA;

                        // Chuẩn bị dữ liệu để truyền sang màn hình personal report detail
                        const personalReportData = {
                            detailData: reportDetailData,
                            formData: {
                                report_id: reportDetailData?.id,
                                report_type: 'personal',
                                report_period_id: reportDetailData?.report_period_id?.id,
                                employee_id: reportDetailData?.employee_id?.id,
                                employee_name: reportDetailData?.employee_id?.name,
                                employee_code: reportDetailData?.employee_id?.code,
                                state: reportDetailData?.state
                            },
                            workData: {
                                prev_period: reportDetailData?.requests_data?.prev_period || [],
                                current_period: reportDetailData?.requests_data?.current_period || [],
                                next_period: reportDetailData?.requests_data?.next_period || []
                            },
                            kpiData: reportDetailData?.kpi_data || {},
                            checkResponseData: {
                                kpi_data: reportDetailData?.kpi_data || {},
                                kpi_assign_target_id: reportDetailData?.kpi_assign_target_id,
                                kpi_assign_employee_id: reportDetailData?.kpi_assign_employee_id,
                                kpi_professional_percent: reportDetailData?.kpi_professional_percent || 0,
                                kpi_personal_percent: reportDetailData?.kpi_personal_percent || 0,
                                kpi_management_percent: reportDetailData?.kpi_management_percent || 0
                            }
                        };

                        // Redirect tới personal report detail mode - mở tab mới
                        const personalReportUrl = '/request/personal-report';
                        const personalReportState = {
                            reportData: personalReportData,
                            isFromDetail: true,
                            detailId: selectedPerson.data.report_id
                        };

                        // Mở tab mới với URL và state
                        const newWindow = window.open('', '_blank');
                        if (newWindow) {
                            // Tạo một form ẩn để truyền state qua POST
                            const form = document.createElement('form');
                            form.method = 'POST';
                            form.target = '_blank';
                            form.style.display = 'none';

                            const stateInput = document.createElement('input');
                            stateInput.type = 'hidden';
                            stateInput.name = 'reportState';
                            stateInput.value = JSON.stringify(personalReportState);

                            form.appendChild(stateInput);
                            document.body.appendChild(form);

                            // Sử dụng cả localStorage và sessionStorage để truyền dữ liệu
                            const stateKey = `personalReport_${Date.now()}_${Math.random()}`;

                            // Lưu vào cả 2 storage để tăng độ tin cậy
                            localStorage.setItem(stateKey, JSON.stringify(personalReportState));
                            sessionStorage.setItem(stateKey, JSON.stringify(personalReportState));

                            // Mở tab mới với URL có chứa stateKey
                            newWindow.location.href = `${window.location.origin}${personalReportUrl}?stateKey=${stateKey}`;

                            document.body.removeChild(form);
                        } else {
                            // Fallback nếu popup bị block
                            toastFail('Vui lòng cho phép popup để mở báo cáo cá nhân');
                        }

                        // Reset selectedPerson sau khi redirect
                        setSelectedPerson(null);
                    } else {
                        toastFail('Không thể tải báo cáo cá nhân');
                        setSelectedPerson(null);
                    }
                } catch (error) {
                    toastFail('Đã có lỗi khi tải báo cáo cá nhân');
                    setSelectedPerson(null);
                } finally {
                    setLoading(false);
                }
            };

            redirectToPersonalReport();
        }
    }, [selectedPerson, history]);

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
        let totalMinutes = 0;
        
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
                                    try {
                                        const minutes = parseTimeToMinutes(timeValue);
                                        totalMinutes += minutes;
                                    } catch (error) {
                                        // Bỏ qua task có lỗi parse
                                    }
                                }
                            });
                        }
                    });
                }
            });
        } catch (error) {
            return '0h0p'; // Return default value on error
        }

        return formatMinutesToTimeString(totalMinutes);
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

            const params = {
                login: userInfo.login,
                id: Number(reportId)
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
        const reportPeriodInfo = reportData?.detailData?.report_period_id || {};
        const yearlyPeriod = reportData?.detailData?.yearly_period_id || {};
        const monthlyPeriod = reportData?.detailData?.monthly_period_id || {};

        // Lấy thông tin đơn vị
        const departmentName = reportData?.formData?.department_name || reportData?.detailData?.department_id?.name || '';

        // Lấy caseValue từ reportData
        const caseValue = reportData?.checkResponseData?.case;

        // Tạo tên báo cáo theo quy tắc mới: Báo cáo + tên đơn vị + từ + ngày bắt đầu - ngày kết thúc
        let reportName = `Báo cáo ${departmentName}`;
        if (reportPeriodInfo.start_date && reportPeriodInfo.to_date) {
            const startDate = new Date(reportPeriodInfo.start_date);
            const endDate = new Date(reportPeriodInfo.to_date);
            const formattedStartDate = `${String(startDate.getDate()).padStart(2, '0')}/${String(startDate.getMonth() + 1).padStart(2, '0')}/${startDate.getFullYear()}`;
            const formattedEndDate = `${String(endDate.getDate()).padStart(2, '0')}/${String(endDate.getMonth() + 1).padStart(2, '0')}/${endDate.getFullYear()}`;
            reportName += `, từ ${formattedStartDate} - ${formattedEndDate}`;
        }

        // Tạo mã báo cáo theo quy tắc mới: BCDV.{năm}.{2 ký tự kỳ kế hoạch}.{sequence kỳ báo cáo}
        const yearCode = yearlyPeriod.code || new Date().getFullYear().toString();
        const monthlyCode = (monthlyPeriod.code || '01').toString().padStart(2, '0');
        const reportSequence = (reportPeriodInfo.sequence || 1).toString().padStart(2, '0');
        const reportCode = `BCDV.${yearCode}.${monthlyCode}.${reportSequence}`;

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
                                note: task.note || ''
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
            note: item.explanation || item.note || ''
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
                note: item.explanation || ''
            }));

        return {
            login: userInfo.login,
            id: Number(reportId),
            params: {
                submit: isSubmit,
                data: {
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

            if (isFromEdit) {
                // Edit mode - gọi API update
                const params = buildUpdateReportParams(false);
                const response = await updateReportApi(params);

                if (response?.data?.result?.RESULT === 'SUCCESS') {
                    toastSuccess('Lưu nháp thành công');
                    history.push('/request/work-report-list');
                } else {
                    const errorMessage = response?.data?.result?.MESSAGE || 'Đã có lỗi khi lưu nháp';
                    toastFail(errorMessage);
                }
            } else {
                // Create mode - gọi API create
                const params = buildCreateReportParams(false);
                const response = await createReportApi(params);

                if (response?.data?.result?.RESULT === 'SUCCESS') {
                    toastSuccess('Lưu nháp thành công');
                    history.push('/request/work-report-list');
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
        } catch (error) {
            toastFail('Đã có lỗi khi gửi duyệt');
        } finally {
            setLoading(false);
        }
    };

    // Lấy thông tin để hiển thị trong tiêu đề
    const getReportTitle = () => {
        const isFromEdit = location.state?.isFromEdit;

        if (isFromEdit) {
            // Từ edit - lấy từ formData đã được mapping
            const departmentName = reportData?.formData?.department_name || '';
            return `Báo cáo công việc ${departmentName}`.trim();
        } else {
            // Từ create - lấy từ formData
            return `Báo cáo công việc ${reportData?.formData?.department_name || ''}`;
        }
    };

    const summaryItems = [
        { className: 'summary-label', content: 'Tổng định mức' },
        { className: 'summary-spacer', content: null },
        { className: 'summary-spacer', content: null },
        { className: 'summary-result', content: null },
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
    const handleSubmitWithConfirm = () => {
        showConfirmModal('submit', 'Bạn đã chắc chắn muốn Gửi duyệt báo cáo?');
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
            }
        } catch (error) {
            // Error handling đã được xử lý trong từng function riêng
        }
    };

    return (
        <MainLayout showFooter={true}>
            <LoadingHelper openDialog={loading} />
            <Box className='department-report-wrapper'>
                <Header 
                    reportData={reportData} 
                    title={getReportTitle()} 
                    reportType='department' 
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
                                isClearable={false}
                                isDisable={personalOptions.length === 0}
                                isMulti={false}
                                menuPosition='absolute'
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
                        <Box className='footer-actions'>
                            <Box
                                className={`btn-cancel ${loading ? 'disabled' : ''}`}
                                onClick={loading ? null : handleCancel}
                            >
                                Đóng
                            </Box>
                            {(!location.state?.isFromDetail || reportState === 'draft') && (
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
                            {location.state?.isFromDetail && canApprove && reportState !== 'draft' && (
                                <>
                                    <Box
                                        className={`btn-cancel-report ${loading ? 'disabled' : ''}`}
                                        onClick={loading ? null : handleCancelReportWithConfirm}
                                    >
                                        Hủy
                                    </Box>
                                    <Box
                                        className={`btn-deny ${loading ? 'disabled' : ''}`}
                                        onClick={loading ? null : handleDenyWithConfirm}
                                    >
                                        {loading ? 'Đang xử lý...' : 'Từ chối'}
                                    </Box>
                                    <Box
                                        className={`btn-approve ${loading ? 'disabled' : ''}`}
                                        onClick={loading ? null : handleApproveWithConfirm}
                                    >
                                        {loading ? 'Đang duyệt...' : 'Duyệt'}
                                    </Box>
                                </>
                            )}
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
                                onSaveDraft={(!location.state?.isFromDetail || reportState === 'draft') ? handleSaveDraft : null}
                                onSubmit={(!location.state?.isFromDetail || reportState === 'draft') ? handleSubmitWithConfirm : null}
                                onApprove={location.state?.isFromDetail && canApprove && reportState !== 'draft' ? handleApproveWithConfirm : null}
                                onDeny={location.state?.isFromDetail && canApprove && reportState !== 'draft' ? handleDenyWithConfirm : null}
                                onCancelReport={location.state?.isFromDetail && canApprove && reportState !== 'draft' ? handleCancelReportWithConfirm : null}
                                loading={loading}
                                isFromDetail={location.state?.isFromDetail || false}
                                isNewVersion={location.state?.isNewVersion || false}
                                reportState={reportState}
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
        </MainLayout>
    );
}
