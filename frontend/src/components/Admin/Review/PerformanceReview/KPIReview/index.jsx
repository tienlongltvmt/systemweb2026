import React, { useState, useEffect, useMemo } from 'react';
import { useHistory } from 'react-router-dom';
import { Box, Typography, Tooltip } from '@material-ui/core';
import { Publish } from '@material-ui/icons';
import { useDispatch } from 'react-redux';
import { useForm } from 'react-hook-form';
import { useLocation } from 'react-router-dom';
import MainLayout from '@commons/MainLayout';
import SelectWithPagination from '@commons/Pagination/components/SelectWithPagination';
import KPITable from '../components/KPITable';
import PopupOverview from '../components/PopupOverview';
import * as settingCommonAction from '@services/actions/settingCommon';
import { PATH_ROUTE } from '@constants/pathRoute';
import { personalOptions } from './mockData';
import './index.scss';
import ButtonContainer from '@commons/Button/ButtonContainer';
import ButtonIconText from '@commons/Button/ButtomIconText';
import { getUserInfoAruze } from '@commons/storage';

import { actionSubmitApi, getDetailApi, actionApproveApi } from "@services/apis/review";
import { LoadingHelper } from '@helpers/index';
import { toastFail, toastSuccess } from '@commons/utils';
import { useParams } from 'react-router-dom';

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
                weight: kpi.assign_ratio,
                targetValue: kpi.target_amount,
                value: kpi.assign_amount,
                unit: kpi.kpi_id.uom?.name || '',
                progress: kpi.progress,
                systemValue: kpi.system_amount,
                actualValue: kpi.actual_amount,
                completionRate: kpi.completion_rate,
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
            type: 'department',
            directItems: transformKPIItems(allKPIs),
            members,
            assignStandard: dept.assign_standard,
            actualStandard: dept.actual_standard,
            hasReportLink: !!dept.report_id,
            reportId: dept.report_id || null
        };
    }).filter(Boolean);

    // Lấy tên bộ phận đầu tiên để tạo title
    const departmentName = apiData.report_data[0]?.department_id?.name || '';
    const reportTitle = departmentName ? `Đánh giá chỉ tiêu ${departmentName}` : 'Đánh giá chỉ tiêu';

    return {
        reportTitle,
        evaluationInfo: {
            period: 'Tháng 9',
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

        const rows = Array.from(rowsMap.values()).map((row) => {
            const rowData = {
                id: row.id,
                kpiName: row.kpiName,
                total: row.total,
            };
            sortedEmployees.forEach((emp) => {
                rowData[emp.id] = row.employees[emp.id];
            });
            return rowData;
        });

        return { columns, rows };
    }, [data]);
    const [expandedDepts, setExpandedDepts] = useState({});
    const [expandedMembers, setExpandedMembers] = useState({});
    const [expandedGroups, setExpandedGroups] = useState({});
    const [isPopupOverviewOpen, setIsPopupOverviewOpen] = useState(false);
    const [selectedPerson, setSelectedPerson] = useState(null);
    const [hasInitialSubmit, setHasInitialSubmit] = useState(false); // theo dõi đã submit lần đầu chưa khi caseType === 'create'.
    const userInfo = getUserInfoAruze();
    const [isLoading, setIsLoading] = useState(false);

    // Expand tất cả tree khi data được load
    useEffect(() => {
        if (data?.departments) {
            const depts = {};
            const members = {};
            const groups = {};

            data.departments.forEach(dept => {
                depts[dept.id] = true;
                
                dept.members?.forEach(member => {
                    members[member.id] = true;
                    
                    member.groups?.forEach(group => {
                        groups[group.id] = true;
                    });
                });
            });

            setExpandedDepts(depts);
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

    // Tính toán currentRound: nếu caseType === 'create' và đã submit lần đầu, thì currentRound = 1
    const currentRound = (caseType === 'create' && hasInitialSubmit) 
        ? 1 
        : (data?.evaluationInfo.currentEvaluationRound || 1);
    
    // Kiểm tra mode hiển thị
    const showEvaluationSection = caseType !== 'create' || hasInitialSubmit;
    const showFilterControls = caseType !== 'create';

    // Tính toán width cho các cột cơ bản
    // Nếu không hiển thị phần đánh giá, các cột sẽ dàn đều với flex
    // Yêu cầu: các cột từ "Trọng số" tới "% Hoàn thành" và các cột ĐG.Lần 1,2,3... có width bằng nhau
    // Dùng width cố định (px) để tránh layout bị vỡ khi dùng clamp
    const uniformColWidth = 150;
    const baseColumnWidths = showEvaluationSection 
        ? [
            340,   // name (đơn vị/bộ phận/chi tiêu) giữ rộng hơn
            uniformColWidth,      // weight - Trọng số
            uniformColWidth,      // target - Chỉ tiêu
            uniformColWidth,      // value - Giá trị
            uniformColWidth,      // unit - DVT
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
    const canEditEvaluation = showEvaluationSection && !allRoundsAssessed;

    const baseColumns = [
        { 
            key: 'name', 
            label: 'Đơn vị/Bộ phận/Chỉ tiêu', 
            width: baseColumnWidths[0], 
            flex: showEvaluationSection ? undefined : 2, // Cột đầu lớn hơn
            minWidth: showEvaluationSection ? undefined : 200,
            maxWidth: showEvaluationSection ? undefined : 400
        },
        { 
            key: 'weight', 
            label: 'Trọng số', 
            width: baseColumnWidths[1],
            flex: showEvaluationSection ? undefined : 1
        },
        { 
            key: 'target', 
            label: 'Chỉ tiêu', 
            width: baseColumnWidths[2],
            flex: showEvaluationSection ? undefined : 1
        },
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
            flex: showEvaluationSection ? undefined : 0.8
        },
        { 
            key: 'progress', 
            label: 'Tiến độ CV', 
            width: baseColumnWidths[5],
            flex: showEvaluationSection ? undefined : 1.2
        },
        { 
            key: 'system', 
            label: 'GT Hệ thống', 
            width: baseColumnWidths[6],
            flex: showEvaluationSection ? undefined : 1.2
        },
        { 
            key: 'actual', 
            label: 'GT Thực hiện', 
            width: baseColumnWidths[7],
            flex: showEvaluationSection ? undefined : 1.2
        },
        { 
            key: 'completion', 
            label: '% Hoàn thành', 
            width: baseColumnWidths[8],
            flex: showEvaluationSection ? undefined : 1.2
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
            width: 320,
            isInput: true,
        },
    ] : [];

    const columns = [
        ...baseColumns,
        ...evaluationColumns,
        ...inputColumns,
    ];

    useEffect(() => {
        dispatch(
            settingCommonAction.setBreadcrumb([
                { label: 'MyEWG', path: '/home-page' },
                { label: 'Đánh giá', path: PATH_ROUTE.planConfig },
                { label: 'Đánh giá chỉ tiêu' },
            ])
        );
        return () => {
            dispatch(settingCommonAction.clearBreadcrumb());
        };
    }, [dispatch]);

    const toggleDept = (deptId) =>
        setExpandedDepts((prev) => ({ ...prev, [deptId]: !prev[deptId] }));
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

    const handleViewOverview = () => setIsPopupOverviewOpen(true);
    const handleCloseOverview = () => setIsPopupOverviewOpen(false);
    
    const onChangeUnit = async (selectedOption) => {
        const departmentId = selectedOption?.value;
        if (!departmentId || !assignId) {
            setValue('departmentId', selectedOption);
            return;
        }
        setValue('departmentId', selectedOption);
        setIsLoading(true);
        try {
            const payload = {
                login: userInfo?.login,
                params: {
                    department_id: departmentId,
                },
                id: Number(assignId),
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
            
            // Log ra data của các record đã nhập
            console.log('Submitted records:', submittedRecords);
            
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
    
    const handleInitialSubmit = async () => {
        if (caseType === 'create' && !hasInitialSubmit) {
            setIsLoading(true);
            try {
                const res = await submitInitialApi();
                console.log('res', res?.data)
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
                            setHasInitialSubmit(true);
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
        let hasValidRecord = false;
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
            // Nhưng chỉ khi thực sự là empty string, không phải khi đã có giá trị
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
            
            // Nếu nhập một trong hai thì phải nhập cả hai
            if (hasValue || hasNote) {
                let hasError = false;
                if (!hasValue) {
                    setError(field.evaluatedValue, {
                        type: 'manual',
                        message: 'Vui lòng nhập giá trị đánh giá'
                    });
                    hasError = true;
                    if (!firstErrorField) {
                        firstErrorField = field.evaluatedValue;
                        firstErrorMessage = 'Vui lòng nhập giá trị đánh giá';
                    }
                }
                if (!hasNote) {
                    setError(field.evaluatedNote, {
                        type: 'manual',
                        message: 'Vui lòng nhập nội dung đánh giá'
                    });
                    hasError = true;
                    if (!firstErrorField) {
                        firstErrorField = field.evaluatedNote;
                        firstErrorMessage = 'Vui lòng nhập nội dung đánh giá';
                    }
                }
                if (hasError) {
                    return false;
                }
                // Có cả hai thì đây là record hợp lệ
                hasValidRecord = true;
            }
        }

        // Kiểm tra có ít nhất 1 record được nhập
        if (!hasValidRecord) {
            if (fieldNames.length > 0) {
                const firstField = fieldNames[0];
                setError(firstField.evaluatedValue, {
                    type: 'manual',
                    message: ''
                });
                setError(firstField.evaluatedNote, {
                    type: 'manual',
                    message: ''
                });
                toastFail('Vui lòng nhập giá trị và nội dung đánh giá');
            }
            return false;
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
    
    const handleViewReport = (id) => {
        history.push({
            pathname: `${PATH_ROUTE.departmentReport}`,
            state: {
                detailId: id
            }
        });
    }

    const getSubmitButtonText = () => {
        // Dựa trên assessment_rounds để xác định text nút submit
        // Trạng thái đánh giá:
        // - assessed: đã đánh giá
        // - to_assessment: chờ đánh giá (vòng hiện tại)
        // - pending: chờ đến lượt đánh giá

        const rounds = data?.assessmentRounds || [];
        const totalRounds = rounds.length;

        if (!totalRounds) return 'Hoàn tất';

        // Tìm vòng đang chờ đánh giá (to_assessment)
        const currentIdx = rounds.findIndex((round) => round.status === 'to_assessment');

        // Nếu không có vòng nào đang chờ đánh giá → coi như đã xong
        if (currentIdx === -1) return 'Hoàn tất';

        // Nếu đang ở vòng cuối cùng → Hoàn tất
        if (currentIdx === totalRounds - 1) {
            return 'Hoàn tất';
        }

        // Nếu đang ở vòng kế cuối → Gửi duyệt
        if (currentIdx === totalRounds - 2) {
            return 'Gửi duyệt';
        }

        // Các vòng còn lại → Gửi đánh giá lần {currentIdx + 2}
        return `Gửi đánh giá lần ${currentIdx + 2}`;
    };

    return (
        <MainLayout>
            <LoadingHelper openDialog={isLoading} />
            <Box className='kpi-review-container'>
                <Box className='kpi-review-header'>
                    <Tooltip title={data?.reportTitle || ''} arrow>
                        <Typography variant='h5' className='report-title'>{data?.reportTitle}</Typography>
                    </Tooltip>
                    <Box className='header-actions'>
                        {showFilterControls && (
                            <>
                                <p className='select-label'>Tìm theo đơn vị</p>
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
                                
                                {/* <p className='select-label'>Tìm theo cá nhân</p>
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
                            </>
                        )}
                        <Box className='btn-export'>
                            <svg
                                width='20'
                                height='20'
                                viewBox='0 0 20 20'
                                fill='none'
                                xmlns='http://www.w3.org/2000/svg'
                            >
                                <path
                                    d='M12.0358 4.70211L11.5054 5.23244L12.0358 4.70211ZM14.411 7.07737L13.8807 7.6077H13.8807L14.411 7.07737ZM15.7924 8.76907L15.0962 9.04811V9.04811L15.7924 8.76907ZM4.70294 15.8853L5.26041 15.3836H5.26041L4.70294 15.8853ZM15.2971 15.8853L14.7396 15.3836L14.7396 15.3836L15.2971 15.8853ZM11.2 16.6663V15.9163H8.8V16.6663V17.4163H11.2V16.6663ZM4 11.333H4.75V8.66634H4H3.25V11.333H4ZM16 11.0416H15.25V11.333H16H16.75V11.0416H16ZM12.0358 4.70211L11.5054 5.23244L13.8807 7.6077L14.411 7.07737L14.9414 6.54704L12.5661 4.17178L12.0358 4.70211ZM16 11.0416H16.75C16.75 9.93301 16.7627 9.17394 16.4886 8.49003L15.7924 8.76907L15.0962 9.04811C15.2373 9.40006 15.25 9.81073 15.25 11.0416H16ZM14.411 7.07737L13.8807 7.6077C14.7053 8.43229 14.9588 8.70514 15.0962 9.04811L15.7924 8.76907L16.4886 8.49003C16.2108 7.79714 15.6818 7.28748 14.9414 6.54704L14.411 7.07737ZM8.81788 3.33301V4.08301C9.79448 4.08301 10.0696 4.09685 10.3114 4.19993L10.6055 3.51002L10.8997 2.82011C10.3111 2.56916 9.67127 2.58301 8.81788 2.58301V3.33301ZM12.0358 4.70211L12.5661 4.17178C11.9335 3.53922 11.4801 3.06758 10.8997 2.82011L10.6055 3.51002L10.3114 4.19993C10.5613 4.30648 10.7846 4.51156 11.5054 5.23244L12.0358 4.70211ZM8.8 16.6663V15.9163C7.64514 15.9163 6.8627 15.9144 6.27736 15.8269C5.72239 15.744 5.45376 15.5984 5.26041 15.3836L4.70294 15.8853L4.14547 16.387C4.65507 16.9532 5.3036 17.1981 6.05574 17.3105C6.7775 17.4183 7.69211 17.4163 8.8 17.4163V16.6663ZM4 11.333H3.25C3.25 12.571 3.24871 13.5674 3.3433 14.3492C3.43961 15.1451 3.64606 15.8321 4.14547 16.387L4.70294 15.8853L5.26041 15.3836C5.05689 15.1574 4.91186 14.8254 4.83244 14.169C4.75129 13.4984 4.75 12.6092 4.75 11.333H4ZM11.2 16.6663V17.4163C12.3079 17.4163 13.2225 17.4183 13.9443 17.3105C14.6964 17.1981 15.3449 16.9532 15.8545 16.387L15.2971 15.8853L14.7396 15.3836C14.5462 15.5984 14.2776 15.744 13.7226 15.8269C13.1373 15.9144 12.3549 15.9163 11.2 15.9163V16.6663ZM16 11.333H15.25C15.25 12.6092 15.2487 13.4984 15.1676 14.169C15.0881 14.8254 14.9431 15.1574 14.7396 15.3836L15.2971 15.8853L15.8545 16.387C16.3539 15.8321 16.5604 15.1451 16.6567 14.3492C16.7513 13.5674 16.75 12.571 16.75 11.333H16ZM4 8.66634H4.75C4.75 7.39013 4.75129 6.50096 4.83244 5.83038C4.91186 5.17397 5.05689 4.84192 5.26041 4.61578L4.70294 4.11406L4.14547 3.61233C3.64606 4.16724 3.43961 4.85426 3.3433 5.65019C3.24871 6.43194 3.25 7.42839 3.25 8.66634H4ZM8.81788 3.33301V2.58301C7.70395 2.58301 6.78514 2.58107 6.0607 2.6888C5.30645 2.80096 4.65568 3.04543 4.14547 3.61233L4.70294 4.11406L5.26041 4.61578C5.45315 4.40163 5.72252 4.25558 6.28133 4.17248C6.86995 4.08495 7.65714 4.08301 8.81788 4.08301V3.33301Z'
                                    fill='#005FAF'
                                />
                                <path
                                    d='M6.66602 10.667L10.4373 14.4382'
                                    stroke='#005FAF'
                                    strokeWidth='1.5'
                                    strokeLinecap='round'
                                />
                                <path
                                    d='M10.4375 10.667L6.66626 14.4382'
                                    stroke='#005FAF'
                                    strokeWidth='1.5'
                                    strokeLinecap='round'
                                />
                                <path
                                    d='M10.666 3.33301V5.11079C10.666 6.78689 10.666 7.62494 11.0999 8.14564C11.5338 8.66634 12.2322 8.66634 13.629 8.66634H15.9993'
                                    stroke='#005FAF'
                                    strokeWidth='1.5'
                                />
                            </svg>
                            <span>Xuất excel</span>
                        </Box>
                        <Box className='btn-import'>
                            <Publish />
                            <span>Import</span>
                        </Box>
                    </Box>
                </Box>

                {data && (
                    <KPITable
                        data={data}
                        columns={columns}
                        currentRound={currentRound}
                        showEvaluationSection={showEvaluationSection}
                        canEditEvaluation={canEditEvaluation}
                        evaluationColumnsCount={evaluationColumns.length}
                        baseColumnsCount={baseColumns.length}
                        expandedDepts={expandedDepts}
                        expandedMembers={expandedMembers}
                        expandedGroups={expandedGroups}
                        toggleDept={toggleDept}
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
                            title='Hủy'
                            onClick={handleCancel}
                        />

                        {/* Button "Submit" chỉ hiển thị khi caseType === 'create' và chưa submit lần đầu */}
                        {caseType === 'create' && !hasInitialSubmit && (
                            <ButtonContainer
                                styleTitle={{ fontWeight: 600, fontSize: '16px', color: '#fff' }}
                                style={{
                                    backgroundColor: '#005FAF',
                                    borderRadius: '50px',
                                    padding: '10px 46px',
                                    height: 'auto',
                                }}
                                title='Submit'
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
                            title='Xem tổng quát'
                            onClick={handleViewOverview}
                        />

                        {canEditEvaluation && (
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
        </MainLayout>
    );
};

export default KPIReview;
