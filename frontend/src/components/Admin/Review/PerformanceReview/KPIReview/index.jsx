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
import { getChilđDepartmentApi } from '@services/apis/performanceReview';
import { personalOptions } from './mockData';
import { generateClamp } from '../utils';
import './index.scss';
import ButtonContainer from '@commons/Button/ButtonContainer';
import ButtonIconText from '@commons/Button/ButtomIconText';
import { getUserInfoAruze } from '@commons/storage';

import { actionSubmitApi, getDetailApi } from "@services/apis/review";
import { LoadingHelper } from '@helpers/index';
import { toastFail, toastSuccess } from '@commons/utils';
import { useParams } from 'react-router-dom';

// Hàm chuyển đổi dữ liệu từ API sang cấu trúc của component
const transformKPIData = (apiData) => {
    if (!apiData) return null;

    // Tìm vòng đánh giá hiện tại (vòng đầu tiên chưa đánh giá hoặc đang chờ đánh giá)
    const assessmentRounds = apiData.assessment_rounds || [];
    console.log('assessmentRounds', assessmentRounds);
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
                assessmentData[`phase${index + 1}Note`] = assessment.note;
            });

            return {
                id: `kpi_${kpi.kpi_id.id}`,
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
                evaluatedValue: kpi.assessment_ids?.[currentRoundIndex]?.assessment_value || 0,
                evaluatedNote: kpi.assessment_ids?.[currentRoundIndex]?.note || ''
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
                id: `emp_${emp.employee_id.id}`,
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
            id: `dept_${dept.department_id.id}`,
            name: dept.department_id.name || '',
            type: 'department',
            directItems: transformKPIItems(allKPIs),
            members,
            assignStandard: dept.assign_standard,
            actualStandard: dept.actual_standard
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
    const { control } = useForm();
    const { id: assignId } = useParams();
    const location = useLocation();
    const [kpiReviewData, setKpiReviewData] = useState(location.state?.kpiReviewData);
    const caseType = location.state?.caseType;
    const data = useMemo(() => transformKPIData(kpiReviewData), [kpiReviewData]);
    const [expandedDepts, setExpandedDepts] = useState({});
    const [expandedMembers, setExpandedMembers] = useState({});
    const [expandedGroups, setExpandedGroups] = useState({});
    const [isPopupOverviewOpen, setIsPopupOverviewOpen] = useState(false);
    const [selectedPerson, setSelectedPerson] = useState(null);
    const [hasInitialSubmit, setHasInitialSubmit] = useState(false); // theo dõi đã submit lần đầu chưa khi caseType === 'create'.
    const userInfo = getUserInfoAruze();
    const [isLoading, setIsLoading] = useState(false);

    console.log('kpiReviewData', kpiReviewData)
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
                    
                    // Kiểm tra xem đã có assessment_rounds chưa để xác định hasInitialSubmit
                    // Nếu có assessment_rounds và có ít nhất 1 round đã được đánh giá, thì đã submit lần đầu
                    if (caseType === 'create' && detailData?.assessment_rounds?.length > 0) {
                        const hasAssessments = detailData.assessment_rounds.some(
                            round => round.status !== 'to_assessment'
                        );
                        if (hasAssessments) {
                            setHasInitialSubmit(true);
                        }
                    }
                } else {
                    toastFail(res?.data?.result?.MESSAGE || 'Không thể lấy thông tin chi tiết');
                }
            } catch (error) {
                console.log('error', error);
                toastFail('Có lỗi xảy ra khi lấy thông tin chi tiết');
            } finally {
                setIsLoading(false);
            }
        };

        fetchDetail();
    }, [assignId, userInfo?.login, caseType])

    const currentRound = data?.evaluationInfo.currentEvaluationRound || 1;
    const isRound2 = currentRound === 2;
    const isRound3 = currentRound === 3;
    
    // Kiểm tra xem có hiển thị phần đánh giá không
    const showEvaluationSection = caseType !== 'create' || hasInitialSubmit;

    // Tính toán width cho các cột cơ bản
    // Nếu không hiển thị phần đánh giá, các cột sẽ dàn đều với flex
    const baseColumnWidths = showEvaluationSection 
        ? [
            generateClamp(340), // name
            generateClamp(77), // weight
            generateClamp(70), // target
            generateClamp(70), // value
            generateClamp(40), // unit
            generateClamp(99), // progress
            generateClamp(109), // system
            generateClamp(115), // actual
            generateClamp(118), // completion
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

    const columns = [
        { 
            key: 'name', 
            label: 'Đơn vị/Bộ phận/Chỉ tiêu', 
            width: baseColumnWidths[0], 
            flex: showEvaluationSection ? undefined : 2, // Cột đầu lớn hơn
            minWidth: showEvaluationSection ? undefined : generateClamp(200),
            maxWidth: showEvaluationSection ? undefined : generateClamp(400)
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
        ...(showEvaluationSection && (isRound2 || isRound3)
            ? [{ key: 'phase1Score', label: 'ĐG.Lần 1', width: generateClamp(90) }]
            : []),
        ...(showEvaluationSection && isRound3 ? [{ key: 'phase2Score', label: 'ĐG.Lần 2', width: generateClamp(90) }] : []),
        ...(showEvaluationSection ? [
            {
                key: 'evaluatedValue',
                label: `Giá trị đánh giá lần ${currentRound}`,
                width: generateClamp(154),
                isInput: true,
            },
            {
                key: 'evaluatedNote',
                label: 'Nội dung đánh giá',
                width: generateClamp(366),
                isInput: true,
            },
        ] : []),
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
    
    const submitInitialApi = async () => {
        try {
            const id = kpiReviewData?.id;
            const response = await actionSubmitApi({
                login: userInfo?.login,
                id: Number(id)
            });
    
            return {
                data: response?.data?.result
            };
        } catch (error) {
            return {
                success: false,
                error: error?.response?.data?.result?.MESSAGE
            };
        }
    };
    
    
    const handleInitialSubmit = async () => {
        if (caseType === 'create' && !hasInitialSubmit) {
            const res = await submitInitialApi();
            console.log('res', res)
            if (res.success) {
                setHasInitialSubmit(true);
            } else {
                toastFail(res.error || "Có lỗi xảy ra");
            }
        }
    };
    
    const handleSubmit = () => {
        const action =
            currentRound === 1
                ? 'Gửi đánh giá lần 2'
                : currentRound === 2
                ? 'Gửi duyệt'
                : 'Hoàn tất';
        console.log(`${action} clicked`);
        // TODO: Thêm logic lưu đánh giá ở đây
    };
    const handleViewReport = (memberId) => console.log('Xem báo cáo clicked for member:', memberId);

    const getSubmitButtonText = () => {
        if (currentRound === 1) return 'Gửi đánh giá lần 2';
        if (currentRound === 2) return 'Gửi duyệt';
        return 'Hoàn tất';
    };

    return (
        <MainLayout>
            <LoadingHelper openDialog={isLoading} />
            <Box className='kpi-review-container'>
                {caseType}
                <Box className='kpi-review-header'>
                    <Tooltip title={data?.reportTitle || ''} arrow>
                        <Typography variant='h5' className='report-title'>{data?.reportTitle}</Typography>
                    </Tooltip>
                    <Box className='header-actions'>
                        <Tooltip title='Tìm theo đơn vị' arrow>
                            <p className='select-label'>Tìm theo đơn vị</p>
                        </Tooltip>
                        <Box className='select-field-search'>
                            <SelectWithPagination
                                name='departmentId'
                                control={control}
                                placeholder='Chọn đơn vị'
                                isNoLabel={true}
                                isClearable={false}
                                isDisable={false}
                                isMulti={false}
                                menuPosition='absolute'
                                apiConfig={{
                                    transformData: (response) => {
                                        const departments = response?.data?.result?.DATA?.records || [];
                                        return departments.map(dept => ({
                                            value: dept.id,
                                            label: dept.name
                                        }));
                                    },
                                    buildParams: (page, limit, search) => {
                                        const departmentId = kpiReviewData?.report_data?.[0]?.department_id?.id || 666;
                                        const filterConditions = {
                                            department_id: departmentId
                                        };
                                        
                                        if (search && typeof search === 'string' && search.trim() !== '') {
                                            filterConditions.keyword = search.trim();
                                        }
                                        
                                        return {
                                            params: {
                                                filter_conditions: filterConditions
                                            }
                                        };
                                    },
                                    customApi: async (params) => {
                                        return await getChilđDepartmentApi(params);
                                    },
                                }}
                            />
                        </Box>
                        <Tooltip title='Tìm theo cá nhân' arrow>
                            <p className='select-label'>Tìm theo cá nhân</p>
                        </Tooltip>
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
                        </Box>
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
                        expandedDepts={expandedDepts}
                        expandedMembers={expandedMembers}
                        expandedGroups={expandedGroups}
                        toggleDept={toggleDept}
                        toggleMember={toggleMember}
                        toggleGroup={toggleGroup}
                        handleInputChange={handleInputChange}
                        handleViewReport={handleViewReport}
                    />
                )}

                <Box className='kpi-review-footer'>
                    <Box
                        className='footer-summary'
                        style={{ display: 'flex', flexDirection: 'column', gap: generateClamp(8) }}
                    >
                        <Box
                            style={{
                                display: 'flex',
                                alignItems: 'center',
                                gap: generateClamp(24),
                            }}
                        >
                            <Typography style={{ width: generateClamp(180) }}>
                                Tổng định mức giao
                            </Typography>
                            <p
                                style={{
                                    fontWeight: 600,
                                    fontSize: generateClamp(18),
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
                                gap: generateClamp(24),
                            }}
                        >
                            <Typography style={{ width: generateClamp(180) }}>
                                Tổng định mức thực tế
                            </Typography>
                            <p
                                style={{
                                    fontWeight: 600,
                                    fontSize: generateClamp(18),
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
                      
                    </Box>
                </Box>
            </Box>

            {/* Popup Overview */}
            {isPopupOverviewOpen && (
                <PopupOverview 
                    isOpen={isPopupOverviewOpen}
                    onClose={handleCloseOverview}
                />
            )}
        </MainLayout>
    );
};

export default KPIReview;
