import React, { useEffect, useState } from 'react';
import { Box, Typography } from '@material-ui/core';
import { useLocation, useHistory } from 'react-router-dom';
import MainLayout from '@commons/MainLayout';
import * as settingCommonAction from '@services/actions/settingCommon';
import { useDispatch } from 'react-redux';
import { PATH_ROUTE } from '@constants/pathRoute';
import { getUserInfoAruze } from '@commons/storage';
import { addHoursToDateTime } from '@constants/shared';
import '../DepartmentReport/index.scss';
import TableContainer from '../components/TableContainer';
import TreeTable from '../components/TreeTable';
import DepartmentPerformanceReport from '../DepartmentPerformanceReport';
import SelectWithPagination from '@commons/Pagination/components/SelectWithPagination';
import { useForm } from 'react-hook-form';

const TABLE_HEADERS = [
    { key: 'work', label: 'Công việc', width: '375px', align: 'left', dataKey: 'name', hasInput: false },
    { key: 'assignee', label: 'Người nhận việc', width: '178px', align: 'left', dataKey: 'assignee', hasInput: false, noMarginLeft: true },
    { key: 'deadline', label: 'Deadline', width: '170px', align: 'left', dataKey: 'deadline', hasInput: false, useClamp: false },
    { key: 'complete_date', label: 'Ngày hoàn thành thực tế', width: '183px', align: 'left', dataKey: 'complete_date', hasInput: false, useClamp: false },
    { key: 'result', label: 'Kết quả cần đạt được', width: '178px', align: 'left', dataKey: 'result', hasInput: false, useClamp: false },
    { key: 'progress', label: 'Tiến độ', width: '100px', align: 'left', dataKey: 'progress', hasInput: false },
    { key: 'estimate', label: 'Định mức giao', width: '126px', align: 'left', dataKey: 'estimatedTime', hasInput: false, marginLeft: '-15px', useClamp: false },
    { key: 'actual', label: 'Định mức thực tế', width: '147px', align: 'left', dataKey: 'actualTime', hasInput: false, useClamp: false },
    { key: 'note', label: 'Ghi chú/tham chiếu', width: '330px', align: 'center', dataKey: 'note', hasInput: false },
];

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

export default function PlanReport() {
    const dispatch = useDispatch();
    const location = useLocation();
    const history = useHistory();
    const userInfo = getUserInfoAruze();
    const { control } = useForm(); // Chỉ dùng cho SelectWithPagination
    const [activeTab, setActiveTab] = useState('work');
    const [selectedReport, setSelectedReport] = useState(null);

    const planReportData = location.state?.planReportData;
    const [reportWorkData, setReportWorkData] = useState({ planTasks: [] });
    const [kpiData, setKpiData] = useState({ professional: [], personal: [], management: [] });
    const [reportData, setReportData] = useState(null);
    const [kpiFormData, setKpiFormData] = useState([]);

    useEffect(() => {
        dispatch(
            settingCommonAction.setBreadcrumb([
                { label: 'EWG', path: '/home-page' },
                { label: 'Báo cáo công việc', path: PATH_ROUTE.workReportList },
                { label: 'Xem báo cáo kế hoạch' },
            ])
        );
        return () => dispatch(settingCommonAction.clearBreadcrumb());
    }, [dispatch]);

    useEffect(() => {
        if (!planReportData) {
            history.replace(PATH_ROUTE.workReportList);
            return;
        }

        const { filter, data } = planReportData;
        const {
            objectives = [],
            tasks = [],
            kpiData: rawKpi = {},
            kpi_professional_percent = 75,
            kpi_personal_percent = 0,
            kpi_management_percent = 25,
            assigned_standard_percentage,
            actual_efficiency_percentage,
        } = data || {};

        setKpiData({
            professional: rawKpi.professional || [],
            personal: rawKpi.personal || [],
            management: rawKpi.management || [],
        });

        const parseProgress = (p) => {
            if (p == null || p === '') return 0;
            const s = typeof p === 'string' ? p.replace(/%/g, '').trim() : String(p);
            const n = Number(s);
            return Number.isFinite(n) ? n : 0;
        };

        const objectiveMap = {};
        objectives.forEach((obj) => {
            objectiveMap[obj.id] = { id: obj.id, name: obj.name || '', code: obj.code || '', expanded: true, tasks: [] };
        });

        // Chuẩn hóa parent_id (id phải là number) để TreeTable hiển thị đúng cấu trúc cha-con
        const normalizeParentId = (raw) => {
            if (!raw) return { id: 0 };
            const pid = raw.id != null ? Number(raw.id) : 0;
            if (!pid) return { id: 0 };
            return { id: pid, name_request: raw.name_request || raw.name || '' };
        };

        const formattedTasks = tasks.map((t) => ({
            id: Number(t.id) || t.id,
            name: t.name || '',
            code: t.code || '',
            assignee: t.assignee || '',
            assigneeId: t.assigneeId,
            deadline: formatDeadline(t.deadline),
            complete_date: formatDeadline(t.complete_date),
            result: t.result || '',
            progress: typeof t.progress === 'string' ? t.progress : `${t.progress || 0}%`,
            estimatedTime: t.estimatedTime ?? '0',
            actualTime: t.actualTime ?? '0',
            note: t.note || '',
            objectiveId: t.objectiveId,
            objectiveCode: t.objectiveCode,
            objectiveName: t.objectiveName,
            type: t.type,
            state: t.state,
            unplanned: t.unplanned,
            parent_id: normalizeParentId(t.parent_id),
            requestId: t.requestId,
            kpi_id: t.kpi_id,
        }));

        formattedTasks.forEach((task) => {
            const oid = task.objectiveId != null ? Number(task.objectiveId) : 0;
            if (!objectiveMap[oid]) {
                objectiveMap[oid] = {
                    id: oid,
                    name: task.objectiveName || '',
                    code: task.objectiveCode || '',
                    expanded: true,
                    tasks: [],
                };
            }
            objectiveMap[oid].tasks.push(task);
        });

        Object.values(objectiveMap).forEach((m) => {
            m.tasks.sort((a, b) => parseProgress(b.progress) - parseProgress(a.progress));
        });

        const milestones = Object.values(objectiveMap).filter((m) => m.tasks.length > 0);
        setReportWorkData({ planTasks: milestones });

        const initialKpiFormData = [];
        ['professional', 'personal', 'management'].forEach((groupId) => {
            (rawKpi[groupId] || []).forEach((item) => {
                initialKpiFormData.push({
                    id: item.id,
                    kpi_id: item.id,
                    actualValue: item.actual_amount || 0,
                    explanation: item.note || '',
                    groupId,
                    item_id: item.item_id || null,
                    completion_rate: item.completion_rate,
                    assign_ratio: item.assign_ratio ?? item.ratio,
                    assign_amount: item.assign_amount,
                    system_amount: item.system_amount,
                    progress: item.progress,
                });
            });
        });
        setKpiFormData(initialKpiFormData);

        const title = `Báo cáo kế hoạch ${userInfo?.department_name || ''} ${filter?.planPeriod?.label || ''}/${filter?.yearPeriod?.label || ''}`;
        setReportData({
            formData: {
                department_name: userInfo?.department_name,
                report_period_description: filter?.planPeriod?.label,
                monthly_period_name: filter?.planPeriod?.label,
                yearly_period_description: filter?.yearPeriod?.label,
            },
            checkResponseData: {
                kpi_professional_percent,
                kpi_personal_percent,
                kpi_management_percent,
                assigned_standard_percentage,
                actual_efficiency_percentage,
            },
        });

    }, [planReportData]);

    const toggleMilestone = (section, milestoneId) => {
        setReportWorkData((prev) => ({
            ...prev,
            planTasks: prev.planTasks.map((m) =>
                m.id === milestoneId ? { ...m, expanded: !m.expanded } : m
            ),
        }));
    };

    const tableSections = [
        { id: 'planTasks', title: 'Công việc', data: reportWorkData.planTasks || [] },
    ].filter((s) => s.data && s.data.length > 0);

    const calculateTotalTime = (timeType) => {
        let totalHours = 0;
        try {
            const planTasks = reportWorkData.planTasks || [];
            planTasks.forEach((milestone) => {
                if (milestone.tasks && Array.isArray(milestone.tasks)) {
                    milestone.tasks.forEach((task) => {
                        const timeValue = task[timeType];
                        if (timeValue !== null && timeValue !== undefined && timeValue !== '' && timeValue !== '0' && timeValue !== 0) {
                            const hours = Number(timeValue);
                            if (!isNaN(hours)) totalHours += hours;
                        }
                    });
                }
            });
        } catch (_) {
            return '0';
        }
        return totalHours.toString();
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

    const handleCancel = () => {
        history.push(PATH_ROUTE.workReportList);
    };

    const getReportTitle = () => {
        if (!planReportData) return 'Báo cáo kế hoạch';
        const { filter } = planReportData;
        return `Báo cáo kế hoạch ${userInfo?.department_name || ''} ${filter?.planPeriod?.label || ''}/${filter?.yearPeriod?.label || ''}`;
    };

    if (!planReportData) {
        return null;
    }

    const { data } = planReportData;
    const reportPeriods = data?.reportPeriods || [];
    const totalKpiPercent =
        (reportData?.checkResponseData?.kpi_professional_percent || 0) +
        (reportData?.checkResponseData?.kpi_personal_percent || 0) +
        (reportData?.checkResponseData?.kpi_management_percent || 0);

    return (
        <MainLayout showFooter={false}>
            <Box className="department-report-wrapper">
                <Box className="work-report-header" style={{ marginBottom: 30 }}>
                    <Typography component="h1" style={{ color: '#151515', fontSize: 24, fontWeight: 600, marginBottom: 12 }}>
                        {getReportTitle()}
                    </Typography>
                </Box>

                <Box className="tabs-container">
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
                    {reportPeriods.length > 0 && (
                        <Box className="personal-select-container">
                            <Box className="select-label">Xem báo cáo kỳ</Box>
                            <Box className="select-wrapper">
                                <SelectWithPagination
                                    key={`report-period-select-${reportPeriods.length}`}
                                    name="report-period-select"
                                    control={control}
                                    value={selectedReport}
                                    setValue={setSelectedReport}
                                    placeholder="Chọn kỳ báo cáo"
                                    isNoLabel={true}
                                    isClearable={true}
                                    isDisable={reportPeriods.length === 0}
                                    isMulti={false}
                                    menuPosition="absolute"
                                    handleChange={(val) => {
                                        setSelectedReport(val);
                                        const reportId = val?.reportId;
                                        if (reportId) {
                                            history.push({
                                                pathname: PATH_ROUTE.departmentReport,
                                                state: { reportId: Number(reportId), isFromDetail: true },
                                            });
                                        }
                                    }}
                                    apiConfig={{
                                        transformData: () => reportPeriods.map((item) => {
                                          // Loại bỏ description để tránh text màu nhạt #a29d9d
                                          return {
                                              id: item.id,
                                              value: item.value || item.id,
                                              label: item.label || item.description || '',
                                              reportId: item.reportId,
                                              // Không truyền field 'data' hoặc 'description'
                                          };
                                      }),
                                        buildParams: () => ({}),
                                        customApi: async () => ({
                                            data: {
                                                result: {
                                                    DATA: {
                                                        records: reportPeriods,
                                                        total_record: reportPeriods.length,
                                                    },
                                                },
                                            },
                                        }),
                                    }}
                                    forceUpdate={reportPeriods.length > 0}
                                />
                            </Box>
                        </Box>
                    )}
                </Box>

                {activeTab === 'work' ? (
                    <>
                        {tableSections.length > 0 ? (
                            <TableContainer summary={summaryItems} headers={TABLE_HEADERS}>
                                <TreeTable
                                    sections={tableSections}
                                    headers={TABLE_HEADERS}
                                    onToggleMilestone={toggleMilestone}
                                    onInputChange={() => {}}
                                    hideCode={false}
                                    isFromDetail
                                />
                            </TableContainer>
                        ) : (
                            <Box className="no-work-data">
                                <Box className="no-data-message">Không có dữ liệu công việc</Box>
                            </Box>
                        )}
                        <Box className="footer-actions" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <Box style={{ marginLeft: 12 }}>
                                <Box style={{ display: 'flex', fontSize: 16, marginBottom: 4, color: '#000000' }}>
                                    <Typography style={{ fontSize: 16, color: '#000000', width: 200 }}>
                                        Tỷ lệ % định mức giao
                                    </Typography>
                                    <span style={{ color: '#000000', fontWeight: 500, fontSize: 16 }}>
                                        {reportData?.checkResponseData?.actual_efficiency_percentage ?? 0}%
                                    </span>
                                </Box>
                                <Box style={{ display: 'flex', fontSize: 16, color: '#000000' }}>
                                    <Typography style={{ fontSize: 16, color: '#000000', width: 200 }}>
                                        Tỷ lệ % hiệu suất thực tế
                                    </Typography>
                                    <span style={{ color: '#000000', fontWeight: 500, fontSize: 16 }}>
                                        {reportData?.checkResponseData?.assigned_standard_percentage ?? 0}%
                                    </span>
                                </Box>
                            </Box>
                            <Box
                                className="btn-cancel"
                                onClick={handleCancel}
                                style={{
                                    padding: '8px 28px',
                                    borderRadius: '50px',
                                    fontSize: 16,
                                    fontWeight: 600,
                                    color: '#005FAF',
                                    background: 'transparent',
                                    border: 'none',
                                    cursor: 'pointer',
                                }}
                            >
                                Đóng
                            </Box>
                        </Box>
                    </>
                ) : (
                    <>
                        {(kpiData.professional?.length > 0 || kpiData.personal?.length > 0 || kpiData.management?.length > 0) ? (
                            <DepartmentPerformanceReport
                                isEmbedded
                                kpiData={kpiData}
                                reportData={reportData}
                                kpiFormData={kpiFormData}
                                onKpiDataChange={() => {}}
                                onCancel={handleCancel}
                                loading={false}
                                isFromDetail
                                reportWorkData={{}}
                                totalKpiReportPercent={totalKpiPercent}
                            />
                        ) : (
                            <Box className="no-kpi-data">
                                <Box className="no-data-message">Không có dữ liệu chỉ tiêu</Box>
                            </Box>
                        )}
                    </>
                )}
            </Box>
        </MainLayout>
    );
}
