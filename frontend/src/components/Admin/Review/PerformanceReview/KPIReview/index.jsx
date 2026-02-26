import React, { useState, useEffect, useMemo } from 'react';
import { useHistory } from 'react-router-dom';
import { Box, Typography } from '@material-ui/core';
import { useDispatch } from 'react-redux';
import { useForm } from 'react-hook-form';
import { useLocation } from 'react-router-dom';
import MainLayout from '@commons/MainLayout';
import SelectWithPagination from '@commons/Pagination/components/SelectWithPagination';
import KPITable from '../components/KPITable';
import PopupOverview from '../components/PopupOverview';
import * as settingCommonAction from '@services/actions/settingCommon';
import { PATH_ROUTE } from '@constants/pathRoute';
import { COMPONENT_TYPE } from '@constants/options';
import './index.scss';
import ButtonContainer from '@commons/Button/ButtonContainer';
import ButtonIconText from '@commons/Button/ButtomIconText';
import { getUserInfoAruze } from '@commons/storage';

import { actionSubmitApi, getDetailApi, actionApproveApi, getDepartmentReportSummary, applyDepartmentReports } from "@services/apis/review";
import { LoadingHelper } from '@helpers/index';
import { toastFail, toastSuccess } from '@commons/utils';
import { useParams } from 'react-router-dom';
import TypographySystem from '@newCommon/Typography';
import icons from '@assets/icon';
import { deletePerformanceApi } from '@services/apis/performanceReview';
import CommonDialog from '@newCommon/Dialog';
import ViewInfo from './ViewInfo';

// Hàm chuyển đổi dữ liệu từ API sang cấu trúc của component
const transformKPIData = (apiData) => {
    if (!apiData) return null;

    // Tìm vòng đánh giá hiện tại (vòng đầu tiên chưa đánh giá hoặc đang chờ đánh giá)
    const assessmentRounds = apiData.assessment_rounds || [];
    const currentAssessmentRound = assessmentRounds.find(
        round => round.status === 'to_assessment'
    ) || (assessmentRounds.length > 0 ? assessmentRounds[assessmentRounds.length - 1] : null);

    const currentRoundIndex = currentAssessmentRound 
        ? assessmentRounds.findIndex(
            round => round.id === currentAssessmentRound.id
        )
        : -1;

    // Chuyển đổi KPI items
    const transformKPIItems = (kpiArray) => {
        if (!kpiArray || !Array.isArray(kpiArray)) return [];
        return kpiArray.map(kpi => {
            if (!kpi || !kpi.kpi_id) return null;
            const assessmentData = {};
            (kpi.assessment_ids || []).forEach((assessment, index) => {
                assessmentData[`phase${index + 1}Score`] = assessment.assessment_value;
                // note từ BE có thể là false → ép về '' để hiển thị đẹp trong tooltip
                assessmentData[`phase${index + 1}Note`] = assessment.note || '';
            });

            const currentAssessment = kpi.assessment_ids?.[currentRoundIndex];

            return {
                id: kpi.kpi_id.id,
                kpiName: kpi.kpi_id.name || '',
                kpiType: kpi.kpi_id.kpi_type || '',
                weight: kpi.assign_ratio,
                targetValue: kpi.target_amount,
                value: kpi.assign_amount,
                unit: kpi.kpi_id.uom?.name || '',
                progress: kpi.progress,
                systemValue: kpi.system_amount,
                actualValue: kpi.actual_amount,
                completionRate: kpi.completion_rate != null ? parseFloat(parseFloat(kpi.completion_rate).toFixed(2)) : null,
                ...assessmentData,
                evaluatedValue: currentAssessment?.assessment_value || 0,
                evaluatedNote: currentAssessment?.note || '',
                assessmentRecordId: currentAssessment?.assessment_record_id || null
            };
        }).filter(Boolean);
    };

    // Chuyển đổi dữ liệu departments
    const departments = (apiData.report_data || []).map(dept => {
        if (!dept || !dept.department_id) return null;
        const allKPIs = [
            ...(dept.kpi_data?.management || []),
            ...(dept.kpi_data?.professional || [])
        ];

        // Chuyển đổi employee data
        const members = (dept.employee_data || []).map(emp => {
            if (!emp || !emp.employee_id) return null;
            const employeeKPIs = [
                ...(emp.kpi_data?.management || []),
                ...(emp.kpi_data?.professional || []),
                ...(emp.kpi_data?.personal || [])
            ];

            // Nhóm KPI theo loại
            const professionalKPIs = [
                ...(emp.kpi_data?.professional || []),
                ...(emp.kpi_data?.management || [])
            ];
            const personalKPIs = emp.kpi_data?.personal || [];

            const groups = [];
            if (professionalKPIs.length > 0) {
                groups.push({
                    id: `g_emp_${emp.employee_id.id}_professional`,
                    groupName: 'Chỉ tiêu Chuyên môn',
                    items: transformKPIItems(professionalKPIs)
                });
            }
            if (personalKPIs.length > 0) {
                groups.push({
                    id: `g_emp_${emp.employee_id.id}_personal`,
                    groupName: 'Chỉ tiêu Cá nhân',
                    items: transformKPIItems(personalKPIs)
                });
            }

            return {
                id: emp.employee_id.id,
                name: emp.employee_id.name || '',
                type: 'employee',
                totalAssignedQuota: emp.assign_standard,
                totalActualQuota: emp.actual_standard,
                hasReportLink: true,
                reportId: emp.report_id,
                groups
            };
        }).filter(Boolean);

        return {
            id: dept.department_id.id,
            name: dept.department_id.name || '',
            code: dept.department_id.code || '',
            type: 'department',
            directItems: transformKPIItems(allKPIs),
            members,
            assignStandard: dept.assign_standard,
            actualStandard: dept.actual_standard,
            hasReportLink: !!dept.report_id,
            reportId: dept.report_id || null
        };
    }).filter(Boolean);

    // Lấy reportTitle từ name của API detail
    const reportTitle = apiData.name || 'Đánh giá chỉ tiêu';

    return {
        reportTitle,
        evaluationInfo: {
            // period: 'Tháng 9',
            phase: currentAssessmentRound?.name || '',
            currentEvaluationRound: currentRoundIndex >= 0 ? currentRoundIndex + 1 : 1,
            totalAssignedQuota: apiData.total_assign_standard || 0,
            totalActualQuota: apiData.total_actual_standard || 0
        },
        assessmentRounds: apiData.assessment_rounds || [],
        departments
    };
};

const KPIReview = () => {
    const history = useHistory();
    const dispatch = useDispatch();
    const { control, getValues, setValue, setError, clearErrors, watch, formState: { errors } } = useForm();
    const { id: assignId } = useParams();
    const [idInitialSubmit, setIdInitialSubmit] = useState(null);
    const location = useLocation();
    const [kpiReviewData, setKpiReviewData] = useState(location.state?.kpiReviewData);
    const caseType = location.state?.caseType;
    const data = useMemo(() => transformKPIData(kpiReviewData), [kpiReviewData]);
    const rootDepartmentId = useMemo(() => {
        return (
            kpiReviewData?.department_id?.id
        );
    }, [kpiReviewData]);
    const overviewData = useMemo(() => {
        if (!data?.departments?.length) return null;

        const rowsMap = new Map();
        const employees = [];
        const employeeSet = new Set();

        const addRow = (deptId, item, memberId = null) => {
            if (!item?.id) return;
            const rowKey = `${deptId || 'dept'}_${item.id}`;
            if (!rowsMap.has(rowKey)) {
                rowsMap.set(rowKey, {
                    id: rowKey,
                    departmentId: deptId,
                    kpiName: item.kpiName || item.name || '',
                    total: null,
                    employees: {},
                });
            }
            const row = rowsMap.get(rowKey);
            if (memberId) {
                row.employees[memberId] = item.completionRate ?? null;
            } else if (row.total === null || row.total === undefined) {
                row.total = item.completionRate ?? null;
            }
        };

        data.departments.forEach((dept) => {
            const deptId = dept.id;
            (dept.directItems || []).forEach((item) => addRow(deptId, item));

            (dept.members || []).forEach((member) => {
                if (!employeeSet.has(member.id)) {
                    employeeSet.add(member.id);
                    employees.push({
                        id: member.id,
                        name: member.name || '',
                    });
                }
                member.groups?.forEach((group) => {
                    group.items?.forEach((item) => addRow(deptId, item, member.id));
                });
            });
        });

        if (!rowsMap.size) return null;

        const sortedEmployees = employees.sort((a, b) => a.name.localeCompare(b.name));

        const columns = [
            { key: 'kpiName', label: 'Chỉ tiêu' },
            { key: 'total', label: '% Hoàn thành' },
            ...sortedEmployees.map((emp) => ({
                key: emp.id,
                label: emp.name,
            })),
        ];

        const allRows = Array.from(rowsMap.values()).map((row) => {
            const rowData = {
                id: row.id,
                departmentId: row.departmentId,
                kpiName: row.kpiName,
                total: row.total,
            };
            sortedEmployees.forEach((emp) => {
                rowData[emp.id] = row.employees[emp.id];
            });
            return rowData;
        });

        // Nhóm theo đơn vị, giữ đúng thứ tự data.departments
        const deptOrderMap = new Map(
            data.departments.map((d, idx) => [d.id, { index: idx, code: d.code || '', name: d.name || '' }])
        );
        const rowsByDept = new Map();
        allRows.forEach((row) => {
            const deptId = row.departmentId;
            if (!rowsByDept.has(deptId)) {
                const info = deptOrderMap.get(deptId) || { index: 999, code: String(deptId), name: '' };
                rowsByDept.set(deptId, {
                    id: deptId,
                    code: info.code,
                    name: info.name,
                    order: info.index,
                    rows: [],
                });
            }
            rowsByDept.get(deptId).rows.push(row);
        });
        const departments = Array.from(rowsByDept.values()).sort((a, b) => a.order - b.order);

        return { columns, departments };
    }, [data]);
    const [expandedDepts, setExpandedDepts] = useState({});
    const [expandedDeptItems, setExpandedDeptItems] = useState({});
    const [expandedMembers, setExpandedMembers] = useState({});
    const [expandedGroups, setExpandedGroups] = useState({});
    const [isPopupOverviewOpen, setIsPopupOverviewOpen] = useState(false);
    const [selectedPerson, setSelectedPerson] = useState(null);
    const [openDeleteModal, setOpenDeleteModal] = useState(false);
    const [openReportStatusDialog, setOpenReportStatusDialog] = useState(false);
    const [openInvalidStatusDialog, setOpenInvalidStatusDialog] = useState(false);
    const [rejectedDepartmentIds, setRejectedDepartmentIds] = useState([]);
    const userInfo = getUserInfoAruze();
    const [isLoading, setIsLoading] = useState(false);
    const uId = userInfo?.uid;
    const DEPARTMENT_TYPE = 'department';
    const EMPLOYEE_TYPE = 'employee';

    // Expand tất cả tree khi data được load
    useEffect(() => {
        if (data?.departments) {
            const depts = {};
            const deptItems = {};
            const members = {};
            const groups = {};

            data.departments.forEach(dept => {
                depts[dept.id] = true;
                deptItems[dept.id] = true;
                
                dept.members?.forEach(member => {
                    members[member.id] = true;
                    
                    member.groups?.forEach(group => {
                        groups[group.id] = true;
                    });
                });
            });

            setExpandedDepts(depts);
            setExpandedDeptItems(deptItems);
            setExpandedMembers(members);
            setExpandedGroups(groups);
        }
    }, [data]);

    useEffect(() => {
        const fetchDetail = async () => {
            if (!assignId) return;
            try {
                setIsLoading(true);
                const res = await getDetailApi({
                    login: userInfo?.login,
                    id: Number(assignId)
                });
                
                if (res?.data?.result?.RESULT === 'SUCCESS') {
                    const detailData = res?.data?.result?.DATA;
                    // Cập nhật kpiReviewData với data mới từ API
                    setKpiReviewData(detailData);
                } else {
                    toastFail(res?.data?.result?.MESSAGE || 'Không thể lấy thông tin chi tiết');
                }
            } catch (error) {
                console.error('error', error);
                toastFail('Có lỗi xảy ra khi lấy thông tin chi tiết');
            } finally {
                setIsLoading(false);
            }
        };

        fetchDetail();
    }, [assignId])

    // Kiểm tra bản ghi đã submit lần đầu chưa
    // Đã submit lần đầu = state !== 'draft' HOẶC có round nào đó không phải 'pending'
    const assessmentRoundsFromApi = kpiReviewData?.assessment_rounds || [];
    const isDraftState = kpiReviewData?.state === 'draft';
    const allRoundsPending = assessmentRoundsFromApi.length > 0 && 
        assessmentRoundsFromApi.every(round => round.status === 'pending');
    const hasInitialSubmit = !isDraftState || !allRoundsPending;
    
    // Tính toán currentRound: nếu đã submit lần đầu, thì currentRound = 1 hoặc theo data
    const currentRound = hasInitialSubmit 
        ? (data?.evaluationInfo.currentEvaluationRound || 1)
        : 1;
    
    // Kiểm tra mode hiển thị - chỉ hiển thị phần đánh giá khi đã submit lần đầu
    const showEvaluationSection = hasInitialSubmit;
    const showFilterControls = caseType !== 'create';

    // Tính toán width cho các cột cơ bản
    // Nếu không hiển thị phần đánh giá, các cột sẽ dàn đều với flex
    // Yêu cầu: các cột từ "Trọng số" tới "% Hoàn thành" và các cột ĐG.Lần 1,2,3... có width bằng nhau
    // Dùng width cố định (px) để tránh layout bị vỡ khi dùng clamp
    const uniformColWidth = 138;
    const uniformColWidth2 = 80;
    const baseColumnWidths = showEvaluationSection 
        ? [
            340,   // name (đơn vị/bộ phận/chi tiêu) giữ rộng hơn
            uniformColWidth2,      // weight - Trọng số
            uniformColWidth2,      // target - Chỉ tiêu
            uniformColWidth2,      // value - Giá trị
            uniformColWidth2,      // unit - DVT
            uniformColWidth,      // progress - Tiến độ CV
            uniformColWidth,      // system - GT Hệ thống
            uniformColWidth,      // actual - GT Thực hiện
            uniformColWidth,      // completion - % Hoàn thành
        ]
        : [
            undefined, // name - sẽ dùng flex
            undefined, // weight - sẽ dùng flex
            undefined, // target - sẽ dùng flex
            undefined, // value - sẽ dùng flex
            undefined, // unit - sẽ dùng flex
            undefined, // progress - sẽ dùng flex
            undefined, // system - sẽ dùng flex
            undefined, // actual - sẽ dùng flex
            undefined, // completion - sẽ dùng flex
        ];

    const allRoundsAssessed = (data?.assessmentRounds || []).every(
        (round) => round.status === 'assessed'
    );
    
    // Kiểm tra điều kiện hiển thị button Submit: state = 'draft' và uId = create_uid.id
    const creatorId = kpiReviewData?.create_uid?.id;
    const hasPermissionToSubmit = isDraftState && creatorId ? Number(uId) === Number(creatorId) : false;
    const shouldShowSubmitButton = hasPermissionToSubmit;
    
    // Kiểm tra quyền: uId có trong user_ids của round hiện tại không (cho phần đánh giá)
    const currentRoundForAssessment = assessmentRoundsFromApi.find(
        (round) => round.status === 'to_assessment'
    ) || assessmentRoundsFromApi.find(
        (round) => round.status === 'pending'
    ) || assessmentRoundsFromApi.find(
        (round) => round.status !== 'assessed'
    );
    
    const hasPermissionToEdit = currentRoundForAssessment 
        ? (currentRoundForAssessment.user_ids || []).includes(Number(uId))
        : false;
    
    const canEditEvaluation = showEvaluationSection && !allRoundsAssessed && hasPermissionToEdit;

    const baseColumns = [
        { 
            key: 'name', 
            label: 'Đơn vị/Bộ phận/Chỉ tiêu', 
            width: baseColumnWidths[0], 
            // flex: showEvaluationSection ? undefined : 2, 
            flex: showEvaluationSection ? undefined : '2 1 1.7%', // Cột đầu lớn hơn
            minWidth: showEvaluationSection ? undefined : 200,
            maxWidth: showEvaluationSection ? undefined : 400
        },
        { 
            key: 'weight', 
            label: 'Trọng số', 
            width: baseColumnWidths[1],
            flex: showEvaluationSection ? undefined : 1
        },
        // Ẩn cột chỉ tiêu
        // { 
        //     key: 'target', 
        //     label: 'Chỉ tiêu', 
        //     width: baseColumnWidths[2],
        //     flex: showEvaluationSection ? undefined : 1
        // },
        { 
            key: 'value', 
            label: 'Giá trị', 
            width: baseColumnWidths[3],
            flex: showEvaluationSection ? undefined : 1
        },
        { 
            key: 'unit', 
            label: 'DVT', 
            width: baseColumnWidths[4],
            flex: showEvaluationSection ? undefined : 1
        },
        { 
            key: 'progress', 
            label: 'Tiến độ CV', 
            width: baseColumnWidths[5],
            flex: showEvaluationSection ? undefined : 1
        },
        { 
            key: 'system', 
            label: 'GT Hệ thống', 
            width: baseColumnWidths[6],
            flex: showEvaluationSection ? undefined : 1
        },
        { 
            key: 'actual', 
            label: 'GT Thực hiện', 
            width: baseColumnWidths[7],
            flex: showEvaluationSection ? undefined : 1
        },
        { 
            key: 'completion', 
            label: '% Hoàn thành', 
            width: baseColumnWidths[8],
            flex: showEvaluationSection ? undefined : 1
        },
    ];

    const assessmentRounds = data?.assessmentRounds || [];
    // Chỉ hiển thị cột đánh giá cho các round đã được đánh giá (status === 'assessed')
    // Không hiển thị khi status === 'pending' hoặc 'to_assessment' vì chưa được đánh giá
    const evaluatedRounds = assessmentRounds.filter(round => round.status === 'assessed');
    const evaluationColumns = showEvaluationSection
        ? evaluatedRounds.map((round, index) => {
            // Tìm index gốc của round này trong assessmentRounds để map đúng phase
            const originalIndex = assessmentRounds.findIndex(r => r.id === round.id);
            return {
                key: `phase${originalIndex + 1}Score`,
                label: `ĐG.Lần ${originalIndex + 1}`,
                width: uniformColWidth, // dùng chung width với các cột số liệu phía trước
                roundIndex: originalIndex,
                status: round.status
            };
        })
        : [];

    const inputColumns = canEditEvaluation ? [
        {
            key: 'evaluatedValue',
            label: `Giá trị đánh giá lần ${currentRound}`,
            width: 150,
            isInput: true,
        },
        {
            key: 'evaluatedNote',
            label: 'Nội dung đánh giá',
            width: 400,
            isInput: true,
        },
    ] : [];

    const columns = [
        ...baseColumns,
        ...evaluationColumns,
        ...inputColumns,
    ];

    useEffect(() => {
        // Xác định label breadcrumb dựa trên chế độ
        // Kiểm tra caseType để xác định chế độ view/edit
        const isViewOnly = caseType === COMPONENT_TYPE.VIEW_DETAIL;
        const breadcrumbLabel = isViewOnly ? 'Xem chi tiết' : 'Khai báo';
        
        dispatch(
            settingCommonAction.setBreadcrumb([
                { label: 'EWG', path: '/home-page' },
                { label: 'Đánh giá chỉ tiêu', path: PATH_ROUTE.performanceList },
                { label: breadcrumbLabel },
            ])
        );
        return () => {
            dispatch(settingCommonAction.clearBreadcrumb());
        };
    }, [dispatch, caseType]);

    const toggleDeptItems = (deptId) => {
        setExpandedDeptItems((prev) => {
            const isCurrentlyExpanded = prev[deptId] === true;
            const newState = { ...prev, [deptId]: !isCurrentlyExpanded };
            
            // Nếu đang collapse department (từ expanded -> collapsed), cũng collapse tất cả members và groups bên trong
            if (isCurrentlyExpanded && data?.departments) {
                const dept = data.departments.find(d => d.id === deptId);
                if (dept) {
                    // Collapse tất cả members của department này
                    setExpandedMembers((prevMembers) => {
                        const newMembers = { ...prevMembers };
                        dept.members?.forEach(member => {
                            newMembers[member.id] = false;
                        });
                        return newMembers;
                    });
                    
                    // Collapse tất cả groups của tất cả members trong department này
                    setExpandedGroups((prevGroups) => {
                        const newGroups = { ...prevGroups };
                        dept.members?.forEach(member => {
                            member.groups?.forEach(group => {
                                newGroups[group.id] = false;
                            });
                        });
                        return newGroups;
                    });
                }
            }
            
            return newState;
        });
    };
    const toggleMember = (memberId) =>
        setExpandedMembers((prev) => ({ ...prev, [memberId]: !prev[memberId] }));
    const toggleGroup = (groupId) =>
        setExpandedGroups((prev) => ({ ...prev, [groupId]: !prev[groupId] }));
    const handleInputChange = (itemId, field, value) =>
        console.log('Input changed:', itemId, field, value);

    const handleCancel = () => {
        history.push({
            pathname: PATH_ROUTE.performanceList,
        });
    };

    const handleDelete = () => {
        setOpenDeleteModal(true);
    };

    const handleConfirmDelete = async () => {
        setOpenDeleteModal(false);
        setIsLoading(true);
        try {
            const params = {
                login: userInfo.login,
                params: {
                    record_id: Number(assignId || kpiReviewData?.id),
                },
            };
            await deletePerformanceApi(params);
            
            // Redirect về list sau khi xóa thành công
            toastSuccess('Xóa đánh giá thành công');
            history.push({
                pathname: PATH_ROUTE.performanceList,
            });
        } catch (error) {
            console.error('Delete performance review error:', error);
            toastFail('Có lỗi xảy ra khi xóa đánh giá');
        } finally {
            setIsLoading(false);
        }
    };

    const handleViewOverview = () => setIsPopupOverviewOpen(true);
    const handleCloseOverview = () => setIsPopupOverviewOpen(false);
    
    const onChangeUnit = async (selectedOption) => {
        const departmentId = selectedOption?.value;
        const recordId = assignId || kpiReviewData?.id;
        if (!recordId) {
            return;
        }

        setIsLoading(true);
        try {
            const payload = {
                login: userInfo?.login,
                params: departmentId ? {
                    department_id: departmentId,
                } : {},
                id: Number(recordId),
            };
            const res = await getDetailApi(payload);
            if (res?.data?.result?.RESULT === 'SUCCESS') {
                const detailData = res?.data?.result?.DATA;
                setKpiReviewData(detailData);
            } else {
                toastFail(res?.data?.result?.MESSAGE || 'Không thể lấy thông tin chi tiết');
            }
        } catch (error) {
            console.error('Error fetching detail by department:', error);
            toastFail('Có lỗi xảy ra khi lấy thông tin chi tiết');
        } finally {
            setIsLoading(false);
        }
    };
    
    // Submit lần đầu
    const submitInitialApi = async () => {
        try {
            const id = kpiReviewData?.id;
            const response = await actionSubmitApi({
                login: userInfo?.login,
                id: Number(id)
            });
    
            if (response?.data?.result?.RESULT === 'SUCCESS') {
                return {
                    success: true,
                    data: response?.data?.result
                };
            } else {
                return {
                    success: false,
                    error: response?.data?.result?.MESSAGE || 'Có lỗi xảy ra'
                };
            }
        } catch (error) {
            return {
                success: false,
                error: error?.response?.data?.result?.MESSAGE || 'Có lỗi xảy ra khi submit'
            };
        }
    };
    

    // Duyệt các lần tiếp theo
    const submitNextRound = async () => {
        try {
            setIsLoading(true);
            const fieldNames = getAllFieldNames();
            const formValues = getValues();
            
            // Hàm lấy giá trị từ nested object
            const getNestedValue = (path) => {
                const keys = path.split('.');
                let value = formValues;
                for (const key of keys) {
                    if (value && typeof value === 'object' && key in value) {
                        value = value[key];
                    } else {
                        return undefined;
                    }
                }
                return value;
            };
            
            // Thu thập data của các record đã nhập
            const submittedRecords = [];
            
            for (const field of fieldNames) {
                let evaluatedValue = getNestedValue(field.evaluatedValue);
                let evaluatedNote = getNestedValue(field.evaluatedNote);
                
                // Fallback: thử watch() và getValues()
                if (evaluatedValue === undefined || evaluatedValue === null) {
                    evaluatedValue = watch(field.evaluatedValue);
                    if (evaluatedValue === undefined || evaluatedValue === null) {
                        evaluatedValue = getValues(field.evaluatedValue);
                    }
                }
                if (evaluatedNote === undefined || evaluatedNote === null) {
                    evaluatedNote = watch(field.evaluatedNote);
                    if (evaluatedNote === undefined || evaluatedNote === null) {
                        evaluatedNote = getValues(field.evaluatedNote);
                    }
                }
                
                // Xử lý empty string và string "undefined"
                if (evaluatedValue === '' || evaluatedValue === 'undefined') {
                    evaluatedValue = undefined;
                }
                if (evaluatedNote === '' || evaluatedNote === 'undefined') {
                    evaluatedNote = undefined;
                }
                
                // Kiểm tra xem record này có được nhập không
                let hasValue = false;
                if (evaluatedValue !== undefined && evaluatedValue !== null && evaluatedValue !== '') {
                    if (typeof evaluatedValue === 'number') {
                        hasValue = evaluatedValue > 0;
                    } else if (typeof evaluatedValue === 'string') {
                        const trimmed = evaluatedValue.trim();
                        if (trimmed !== '' && trimmed !== 'undefined' && trimmed !== 'null') {
                            const numValue = parseFloat(trimmed);
                            hasValue = !isNaN(numValue) && numValue > 0;
                        }
                    }
                }
                
                let hasNote = false;
                if (evaluatedNote !== undefined && evaluatedNote !== null && evaluatedNote !== '') {
                    if (typeof evaluatedNote === 'number') {
                        hasNote = true;
                    } else if (typeof evaluatedNote === 'string') {
                        const trimmed = evaluatedNote.trim();
                        hasNote = trimmed !== '' && trimmed !== 'undefined' && trimmed !== 'null';
                    }
                }
                
                // Nếu có cả value và note thì đây là record đã nhập
                if (hasValue && hasNote) {
                    submittedRecords.push({
                        itemId: field.itemId,
                        itemName: field.itemName,
                        assessmentRecordId: field.assessmentRecordId || null,
                        evaluatedValue: evaluatedValue,
                        evaluatedNote: evaluatedNote,
                        fieldPath: {
                            evaluatedValue: field.evaluatedValue,
                            evaluatedNote: field.evaluatedNote
                        }
                    });
                }
            }
            
            const assessment_data = submittedRecords?.map((item) => {
                return {
                    assessment_record_id: Number(item.assessmentRecordId),
                    assessment_value: Number(item.evaluatedValue),
                    note: item.evaluatedNote,
                }
            })
            const payload = {
                login: userInfo?.login,
                params: {
                    assessment_data: [...assessment_data]
                },
                id: Number(caseType === 'create' ? idInitialSubmit : assignId)
            }
            const response = await actionApproveApi(payload);
            //console.log('response', response);
            // {
            //     "jsonrpc": "2.0",
            //     "id": 50,
            //     "result": {
            //         "RESULT": "SUCCESS",
            //         "DATA": 50,
            //         "STATUS_CODE": "00"
            //     }
            // }
            if (response?.data?.result?.RESULT === "SUCCESS") {
                toastSuccess('Đánh giá thành công')
                history.push({
                    pathname: PATH_ROUTE.performanceList,
                });
            } else {
                toastFail(response?.data?.result?.MESSAGE);
            }
        } catch (error) {
            console.error('Error in submitNextRound:', error);
        } finally {
            setIsLoading(false);
        }
    }
    
    const checkReportDataStatus = async (reportData) => {
        const rejectedOrCancelledDepts = [];
        reportData?.forEach((report) => {
            if (report.report_state === 'reject' || report.report_state === 'cancel') {
                rejectedOrCancelledDepts.push(report.department_id.id);
            }
        });
        
        if (rejectedOrCancelledDepts.length > 0) {
            setRejectedDepartmentIds(rejectedOrCancelledDepts);
            try {
                const response = await getDepartmentReportSummary({
                    login: userInfo?.login,
                    params: {
                        department_ids: rejectedOrCancelledDepts,
                        report_period_id: kpiReviewData?.report_period_id?.id
                    }
                });
                
                if (response?.data?.result?.RESULT === 'SUCCESS') {
                    const summaryData = response?.data?.result?.DATA || [];
                    const hasInvalidStatus = summaryData.some(
                        item => item.report_state !== 'sent' && item.report_state !== 'approve'
                    );
                    
                    if (hasInvalidStatus) {
                        setOpenInvalidStatusDialog(true);
                    } else {
                        setOpenReportStatusDialog(true);
                    }
                    return true; // Có dialog hiển thị, dừng lại
                }
            } catch (error) {
                console.error('Error checking department report summary:', error);
            }
        }
        return false; // Không có rejected/cancelled depts, tiếp tục
    };
    
    const handleApplyDepartmentReports = async () => {
        setOpenReportStatusDialog(false);
        setIsLoading(true);
        try {
            const response = await applyDepartmentReports({
                login: userInfo?.login,
                id: Number(assignId || kpiReviewData?.id),
                params: {
                    department_ids: rejectedDepartmentIds
                }
            });
            
            if (response?.data?.result?.RESULT === 'SUCCESS') {
                const detailRes = await getDetailApi({
                    login: userInfo?.login,
                    id: Number(assignId || kpiReviewData?.id)
                });
                
                if (detailRes?.data?.result?.RESULT === 'SUCCESS') {
                    setKpiReviewData(detailRes?.data?.result?.DATA);
                    toastSuccess('Cập nhật dữ liệu thành công');
                }
            } else {
                toastFail(response?.data?.result?.MESSAGE || 'Có lỗi xảy ra');
            }
        } catch (error) {
            console.error('Error applying department reports:', error);
            toastFail('Có lỗi xảy ra khi cập nhật dữ liệu');
        } finally {
            setIsLoading(false);
        }
    };
    
    const handleInitialSubmit = async () => {
        if (shouldShowSubmitButton) {
            setIsLoading(true);
            try {
                // Kiểm tra trạng thái report trước khi submit
                const detailRes = await getDetailApi({
                    login: userInfo?.login,
                    id: Number(assignId || kpiReviewData?.id)
                });
                
                if (detailRes?.data?.result?.RESULT === 'SUCCESS') {
                    const detailData = detailRes?.data?.result?.DATA;
                    const checkResult = await checkReportDataStatus(detailData?.report_data);
                    // Nếu có rejected/cancelled depts (checkResult khác false), dừng lại
                    if (checkResult !== false) {
                        setIsLoading(false);
                        return;
                    }
                }
                
                const res = await submitInitialApi();
                if (res?.data?.RESULT === 'SUCCESS') {
                    setIdInitialSubmit(res?.data?.DATA);
                    
                    // Reload data để cập nhật status của assessment_rounds
                    try {
                        const detailRes = await getDetailApi({
                            login: userInfo?.login,
                            id: Number(res?.data?.DATA)
                        });
                        
                        if (detailRes?.data?.result?.RESULT === 'SUCCESS') {
                            const detailData = detailRes?.data?.result?.DATA;
                            setKpiReviewData(detailData);
                            // hasInitialSubmit sẽ được tính lại từ logic dựa trên state và assessment_rounds
                        } else {
                            toastFail(detailRes?.data?.result?.MESSAGE || 'Không thể lấy thông tin chi tiết');
                        }
                    } catch (detailError) {
                        console.error('Error fetching detail after initial submit:', detailError);
                        toastFail('Có lỗi xảy ra khi lấy thông tin chi tiết');
                    }
                } else {
                    toastFail(res.error || "Có lỗi xảy ra");
                }
            } catch (error) {
                toastFail('Có lỗi xảy ra khi submit');
            } finally {
                setIsLoading(false);
            }
        }
    };
    
    // Hàm thu thập tất cả các field names từ data structure
    const getAllFieldNames = () => {
        const fieldNames = [];
        if (!data?.departments) return fieldNames;

        data.departments.forEach(dept => {
            // Direct items
            dept.directItems?.forEach(item => {
                const contextPath = `${dept.id}.directItems.`;
                fieldNames.push({
                    evaluatedValue: `${contextPath}${item.id}.evaluatedValue`,
                    evaluatedNote: `${contextPath}${item.id}.evaluatedNote`,
                    itemId: item.id,
                    itemName: item.kpiName,
                    assessmentRecordId: item.assessmentRecordId || null
                });
            });

            // Member groups
            dept.members?.forEach(member => {
                member.groups?.forEach(group => {
                    group.items?.forEach(item => {
                        const contextPath = `${dept.id}.members.${member.id}.groups.${group.id}.`;
                        fieldNames.push({
                            evaluatedValue: `${contextPath}${item.id}.evaluatedValue`,
                            evaluatedNote: `${contextPath}${item.id}.evaluatedNote`,
                            itemId: item.id,
                            itemName: item.kpiName,
                            assessmentRecordId: item.assessmentRecordId || null
                        });
                    });
                });
            });
        });

        return fieldNames;
    };

    // Hàm validation
    const validateEvaluationData = () => {
        const fieldNames = getAllFieldNames();
        let firstErrorField = null;
        let firstErrorMessage = '';
        
        // Clear tất cả errors trước khi validate lại
        fieldNames.forEach(field => {
            clearErrors(field.evaluatedValue);
            clearErrors(field.evaluatedNote);
        });

        // Kiểm tra từng record
        for (const field of fieldNames) {
            // Sử dụng watch() để lấy giá trị trực tiếp từ form
            let evaluatedValue = watch(field.evaluatedValue);
            let evaluatedNote = watch(field.evaluatedNote);
            
            // Fallback: nếu watch() không trả về giá trị, thử getValues()
            if (evaluatedValue === undefined || evaluatedValue === null) {
                evaluatedValue = getValues(field.evaluatedValue);
            }
            if (evaluatedNote === undefined || evaluatedNote === null) {
                evaluatedNote = getValues(field.evaluatedNote);
            }
            
            // Xử lý empty string: nếu là empty string thì coi như không có giá trị
            if (evaluatedValue === '') {
                evaluatedValue = undefined;
            }
            if (evaluatedNote === '') {
                evaluatedNote = undefined;
            }
            
            // Kiểm tra có giá trị hợp lệ
            // - Nếu là number và > 0 thì hợp lệ (số 0 không được phép theo spec)
            // - Nếu là string thì phải không rỗng sau khi trim và parseFloat > 0
            // - Nếu là null/undefined/empty thì không hợp lệ
            let hasValue = false;
            if (evaluatedValue !== undefined && evaluatedValue !== null && evaluatedValue !== '') {
                if (typeof evaluatedValue === 'number') {
                    hasValue = evaluatedValue > 0; // Chỉ số dương mới hợp lệ
                } else if (typeof evaluatedValue === 'string') {
                    const trimmed = evaluatedValue.trim();
                    if (trimmed !== '' && trimmed !== 'undefined' && trimmed !== 'null') {
                        const numValue = parseFloat(trimmed);
                        hasValue = !isNaN(numValue) && numValue > 0; // Chỉ số dương mới hợp lệ
                    }
                }
            }
            
            let hasNote = false;
            if (evaluatedNote !== undefined && evaluatedNote !== null && evaluatedNote !== '') {
                if (typeof evaluatedNote === 'number') {
                    hasNote = true;
                } else if (typeof evaluatedNote === 'string') {
                    const trimmed = evaluatedNote.trim();
                    hasNote = trimmed !== '' && trimmed !== 'undefined' && trimmed !== 'null';
                }
            }
            
            // Rule: Nếu nhập một trong hai thì phải nhập cả hai
            // Có thể để trống cả 2 field, nhưng nếu đã nhập một thì phải nhập cả hai
            if (hasValue && !hasNote) {
                setError(field.evaluatedNote, {
                    type: 'manual',
                    message: 'Vui lòng nhập nội dung đánh giá'
                });
                if (!firstErrorField) {
                    firstErrorField = field.evaluatedNote;
                    firstErrorMessage = 'Vui lòng nhập nội dung đánh giá';
                }
                return false;
            }
            if (hasNote && !hasValue) {
                setError(field.evaluatedValue, {
                    type: 'manual',
                    message: 'Vui lòng nhập giá trị đánh giá'
                });
                if (!firstErrorField) {
                    firstErrorField = field.evaluatedValue;
                    firstErrorMessage = 'Vui lòng nhập giá trị đánh giá';
                }
                return false;
            }
        }

        return true;
    };

    const handleSubmit = async () => {
        // Validate trước khi submit
        if (!validateEvaluationData()) {
            return;
        }

        await submitNextRound();
    };
    
    const handleViewReport = (id, type) => {
        if (type === DEPARTMENT_TYPE) {
            history.push({
                pathname: `${PATH_ROUTE.departmentReport}`,
                state: {
                    reportId: id,
                    isFromDetail: true
                }
            });
        }
        
        if (type === EMPLOYEE_TYPE) {
            history.push({
                pathname: `${PATH_ROUTE.personalReport}`,
                state: {
                    reportId: id,
                    isFromDetail: true
                }
            });
        }
    }

    const getSubmitButtonText = () => {
        // Dựa trên assessment_rounds để xác định text nút submit
        // Trạng thái đánh giá:
        // - assessed: đã đánh giá
        // - to_assessment: chờ đánh giá (vòng hiện tại)
        // - pending: chờ đến lượt đánh giá

        const rounds = data?.assessmentRounds || [];
        const totalRounds = rounds.length;

        if (!totalRounds) return 'Xác nhận';

        // Tìm vòng đang chờ đánh giá (to_assessment)
        const currentIdx = rounds.findIndex((round) => round.status === 'to_assessment');

        // Nếu không có vòng nào đang chờ đánh giá → coi như đã xong
        if (currentIdx === -1) return 'Xác nhận';

        // Nếu đang ở vòng cuối cùng → Xác nhận
        if (currentIdx === totalRounds - 1) {
            return 'Xác nhận';
        }

        // Nếu đang ở vòng kế cuối → Gửi duyệt
        if (currentIdx === totalRounds - 2) {
            return 'Xác nhận';
        }

        // Các vòng còn lại → Gửi đánh giá lần {currentIdx + 2}
        // return `Gửi đánh giá lần ${currentIdx + 2}`;
        return `Xác nhận`;
    };

    return (
        <MainLayout>
            <LoadingHelper openDialog={isLoading} />
            <Box className='kpi-review-container'>
                <Box className='kpi-review-header'>
                    <TypographySystem variant="h1" tag="h1" className='report-title'>{data?.reportTitle}</TypographySystem>
                    <Box className='header-actions'>
                        <TypographySystem variant="contentMedium" tag="p" className='select-label'>Tìm theo đơn vị</TypographySystem>
                        <Box className='select-field-search'>
                            <SelectWithPagination
                                key={rootDepartmentId || 'department-select'}
                                name='departmentId'
                                control={control}
                                placeholder='Chọn đơn vị'
                                isNoLabel={true}
                                isDisable={false}
                                isMulti={false}
                                menuPosition='absolute'
                                apiConfig={{
                                    key: 'kpi.assessment.month.main',
                                    method: 'get_child_department',
                                    transformData: (response) => {
                                        const data = response?.data?.result?.DATA;
                                        const records = Array.isArray(data?.records)
                                            ? data.records
                                            : Array.isArray(data)
                                                ? data
                                                : data
                                                    ? [data]
                                                    : [];
                                        return records.map(dept => ({
                                            value: dept.id,
                                            label: dept.code
                                                ? `[${dept.code}] - ${dept.name || ''}`
                                                : dept.name || '',
                                        }));
                                    },
                                    buildParams: (page, limit, search) => {
                                        const filterConditions = {};
                                        if (rootDepartmentId) {
                                        filterConditions.department_id = rootDepartmentId;
                                        }

                                        if (search && typeof search === 'string' && search.trim() !== '') {
                                            filterConditions.keyword = search.trim();
                                        }

                                        return {
                                            filter_conditions: filterConditions,
                                        };
                                    },
                                    errorMessage: 'Đã có lỗi khi lấy danh sách đơn vị',
                                }}
                                handleChange={onChangeUnit}
                            />
                        </Box>
                        
                        {/* <TypographySystem variant="contentMedium" tag="p" className='select-label'>Tìm theo cá nhân</TypographySystem>
                        <Box className='select-field-search'>
                            <SelectWithPagination
                                name='personalId'
                                control={control}
                                value={selectedPerson}
                                setValue={setSelectedPerson}
                                placeholder='Chọn cá nhân'
                                isNoLabel={true}
                                isClearable={false}
                                isDisable={false}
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
                            />
                        </Box> */}
                       
                        <ButtonContainer
                            isLoading={false}
                            // onClick={handleShowDialogExport}
                            style={{
                                backgroundColor: '#fff',
                                height: 40,
                                borderRadius: 50,
                            }}
                            styleTitle={{
                                color: '#005FAF',
                            }}
                            preIcon={
                                <img
                                    src={icons.fileXcel}
                                    width={20}
                                    height={20}
                                    alt="fileXcel"
                                />
                            }
                            title={'Xuất excel'}
                        />

                        <ButtonContainer
                            isLoading={false}
                            // onClick={handleShowDialogExport}
                            style={{
                                backgroundColor: '#fff',
                                height: 40,
                                border: '1px solid #005FAF',
                                borderRadius: 50,
                            }}
                            styleTitle={{
                                color: '#005FAF',
                            }}
                            preIcon={
                                <img
                                    src={icons.iconUploadMinimalistic}
                                    width={20}
                                    height={20}
                                    alt="fileXcel"
                                />
                            }
                            title={'Import'}
                        />
                    </Box>
                </Box>

                <ViewInfo dataSrc={kpiReviewData} />

                {data && (
                    <KPITable
                        data={data}
                        columns={columns}
                        currentRound={currentRound}
                        showEvaluationSection={showEvaluationSection}
                        canEditEvaluation={canEditEvaluation}
                        evaluationColumnsCount={evaluationColumns.length}
                        baseColumnsCount={baseColumns.length}
                        expandedDeptItems={expandedDeptItems}
                        expandedMembers={expandedMembers}
                        expandedGroups={expandedGroups}
                        toggleDeptItems={toggleDeptItems}
                        toggleMember={toggleMember}
                        toggleGroup={toggleGroup}
                        handleInputChange={handleInputChange}
                        handleViewReport={handleViewReport}
                        control={control}
                        errors={errors}
                        clearErrors={clearErrors}
                        watch={watch}
                    />
                )}

                <Box className='kpi-review-footer'>
                    <Box
                        className='footer-summary'
                        style={{ display: 'flex', flexDirection: 'column', gap: 8 }}
                    >
                        <Box
                            style={{
                                display: 'flex',
                                alignItems: 'center',
                                gap: 24,
                            }}
                        >
                            <Typography style={{ width: 180 }}>
                                Tổng định mức giao
                            </Typography>
                            <p
                                style={{
                                    fontWeight: 600,
                                    fontSize: 18,
                                    color: '#005FAF',
                                }}
                            >
                                {data?.evaluationInfo.totalAssignedQuota} giờ
                            </p>
                        </Box>
                        <Box
                            style={{
                                display: 'flex',
                                alignItems: 'center',
                                gap: 24,
                            }}
                        >
                            <Typography style={{ width: 180 }}>
                                Tổng định mức thực tế
                            </Typography>
                            <p
                                style={{
                                    fontWeight: 600,
                                    fontSize: 18,
                                    color: '#151515',
                                }}
                            >
                                {data?.evaluationInfo.totalActualQuota} giờ
                            </p>
                        </Box>
                    </Box>
                    <Box className='footer-actions'>
                        <ButtonIconText
                            style={{
                                alignTtems: 'center',
                                width: 'unset',
                                height: 'unset',
                                padding: '9px 28px',
                                background: 'transparent',
                                borderRadius: '50px',
                            }}
                            styleTitle={{
                                color: '#005FAF',
                                fontSize: '16px',
                                fontWeight: '600',
                            }}
                            title='Đóng'
                            onClick={handleCancel}
                        />

                        {/* Kiểm tra điều kiện hiển thị button Submit: state = 'draft' và uId = create_uid.id */}
                        {shouldShowSubmitButton && (
                            <ButtonContainer
                                styleTitle={{ fontWeight: 600, fontSize: '16px', color: '#fff' }}
                                style={{
                                    backgroundColor: '#005FAF',
                                    borderRadius: '50px',
                                    padding: '10px 46px',
                                    height: 'auto',
                                }}
                                title='Xác nhận'
                                onClick={handleInitialSubmit}
                            />
                        )}

                        <ButtonContainer
                            styleTitle={{ fontWeight: 600, fontSize: '16px', color: '#fff' }}
                            style={{
                                backgroundColor: '#005FAF',
                                borderRadius: '50px',
                                padding: '10px 46px',
                                height: 'auto',
                            }}
                            title='Xem tổng quan'
                            onClick={handleViewOverview}
                        />

                        {showEvaluationSection && !allRoundsAssessed && hasPermissionToEdit && (
                            <ButtonIconText
                                style={{
                                    alignTtems: 'center',
                                    width: 'unset',
                                    height: 'unset',
                                    padding: '9px 28px',
                                    background: 'transparent',
                                    borderRadius: '50px',
                                    border: '1px solid #005FAF',
                                }}
                                styleTitle={{
                                    color: '#005FAF',
                                    fontSize: '16px',
                                    fontWeight: '600',
                                }}
                                title={getSubmitButtonText()}
                                onClick={handleSubmit}
                            />
                        )}

                        {isDraftState && hasPermissionToSubmit && (
                            <ButtonIconText
                                style={{
                                    alignTtems: 'center',
                                    width: 'unset',
                                    height: 'unset',
                                    padding: '9px 28px',
                                    background: '#005FAF',
                                    borderRadius: '50px',
                                }}
                                styleTitle={{
                                    color: '#fff',
                                    fontSize: '16px',
                                    fontWeight: '600',
                                }}
                                title='Xóa'
                                onClick={handleDelete}
                            />
                        )}
                      
                    </Box>
                </Box>
            </Box>

            {/* Popup Overview */}
            {isPopupOverviewOpen && (
                <PopupOverview 
                    isOpen={isPopupOverviewOpen}
                    onClose={handleCloseOverview}
                    data={overviewData}
                />
            )}

             {/* Modal xác nhận xóa */}
             <CommonDialog
                open={openDeleteModal}
                onClose={setOpenDeleteModal}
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
                        Bạn có muốn xóa bảng đánh giá này không?
                    </Typography>
                </Box>
            </CommonDialog>

            {/* Modal thông báo trạng thái report */}
            <CommonDialog
                open={openReportStatusDialog}
                onClose={() => setOpenReportStatusDialog(false)}
                nameDialog=''
                title='Thông báo'
                icon={icons?.bigNoti}
                maxWidth='sm'
                paddingTitle='16px 16px 0 16px'
                contentPadding='0'
                actionsPadding='0 24px 20px 24px'
                titleStyle={{
                    margin: '20px 0 10px 0',
                }}
                primaryButton={{
                    text: 'Đồng ý',
                    variant: 'contained',
                    onClick: handleApplyDepartmentReports,
                    width: '128px',
                }}
            >
                <Box style={{ textAlign: 'center', padding: '0 24px' }}>
                    <Typography
                        style={{
                            color: '#151515',
                            fontSize: '16px',
                            fontWeight: 400,
                            marginBottom: '16px',
                        }}
                    >
                        Một số phiên bản báo cáo cấp dưới đã được cập nhật, bạn cần ấn nút Đồng ý để hệ thống cập nhật dữ liệu mới nhất vào bảng đánh giá chỉ tiêu đang chỉnh sửa
                    </Typography>
                </Box>
            </CommonDialog>

            {/* Modal thông báo trạng thái không hợp lệ */}
            <CommonDialog
                open={openInvalidStatusDialog}
                onClose={() => setOpenInvalidStatusDialog(false)}
                nameDialog=''
                title='Thông báo'
                icon={icons?.bigNoti}
                maxWidth='sm'
                paddingTitle='16px 16px 0 16px'
                contentPadding='0'
                actionsPadding='0 24px 20px 24px'
                titleStyle={{
                    margin: '20px 0 10px 0',
                }}
                primaryButton={{
                    text: 'Đóng',
                    variant: 'contained',
                    onClick: () => setOpenInvalidStatusDialog(false),
                    width: '128px',
                }}
            >
                <Box style={{ textAlign: 'center', padding: '0 24px' }}>
                    <Typography
                        style={{
                            color: '#151515',
                            fontSize: '16px',
                            fontWeight: 400,
                            marginBottom: '16px',
                        }}
                    >
                        Một số phiên bản báo cáo cấp dưới đang ở trạng thái Hủy/Từ chối, bạn vui lòng xử lý các phiên bản báo cáo cấp dưới đạt điều kiện (Chờ phê duyệt/Hiệu lực) trước khi tiếp tục chỉnh sửa bảng đánh giá chỉ tiêu đơn vị
                    </Typography>
                </Box>
            </CommonDialog>
        </MainLayout>
    );
};

export default KPIReview;
