import React, { useEffect, useState } from 'react';
import { useHistory } from 'react-router-dom';
import { Box, Typography } from '@material-ui/core';
import FilterWorkReportList from './FilterWorkReportList';
import ActionWorkReportList from './ActionWorkReportList';
import CustomizedGroupTable from '@commons/CustomizedGroupTable';
import { columns } from './Column';
import CustomizePagination from '@commons/CustomizePagination';
import MainLayout from '@commons/MainLayout';
import CommonDialog from '@newCommon/Dialog';
import { icons } from '@assets/index';
import { useForm } from 'react-hook-form';
import _ from 'lodash';
import './index.scss';
import { useDispatch, useSelector } from 'react-redux';
import { getUserInfoAruze, getUserProfileLogin } from '@commons/storage';
import { LoadingHelper } from '@helpers/index';
import useToggle from '@newCommon/useToggle';
import * as settingCommonAction from '@services/actions/settingCommon';
import { getReportListApi, deleteReportApi, checkCreateDepartmentReportApi, checkCreateEmployeeReportApi, updateLatestEmployeeReportApi, downloadReportApi } from '@services/apis/workReport';
import PopupCreateWorkReport from './PopupCreateWorkReport';
import PopupWarnWorkReportDepartment from './PopupWarnWorkReportDepartment';
import { commonApi } from '@services/apis/common';
import { getYearlyPeriodList, getMonthlyPeriodList, getReportPeriodList } from '@services/actions/requestAssign';
import { toastFail, showPlanStatus } from '@commons/utils';
import PopupPlanReport from './PopupPlanReport';


export default function WorkReportList() {
    const history = useHistory();
    const userInfo = getUserInfoAruze();
    const userProfile = getUserProfileLogin();
    const dispatch = useDispatch();

    const {
        formState: { errors },
        handleSubmit,
        control,
        setValue: setFormValue,
        getValues,
        watch,
    } = useForm({
        defaultValues: {},
    });

    useEffect(() => {
        dispatch(
            settingCommonAction.setBreadcrumb([
                { label: 'EWG', path: '/home-page' },
                { label: 'Báo cáo công việc' },
            ])
        );
        return () => {
            dispatch(settingCommonAction.clearBreadcrumb());
        };
    }, [dispatch]);

    // Paging
    const [limit, setLimit] = React.useState(20);
    const [page, setPage] = React.useState(1);
    const [selected, setSelected] = useState([]);

    const [openDeleteModal, setOpenDeleteModal] = useToggle(false);
    const [openCreateModal, setOpenCreateModal] = useToggle(false);
    const [openConfirmEditModal, setOpenConfirmEditModal] = useToggle(false);
    const [openWarnDepartmentModal, setOpenWarnDepartmentModal] = useToggle(false);
    const [openUpdateDataModal, setOpenUpdateDataModal] = useToggle(false);
    const [itemIdToDelete, setItemIdToDelete] = useState('');
    const [editConfirmData, setEditConfirmData] = useState(null);
    const [warnDepartmentData, setWarnDepartmentData] = useState(null);
    const [updateDataInfo, setUpdateDataInfo] = useState(null);
    const [openPlanReportModal, setOpenPlanReportModal] = useToggle(false);
    const [defaultValues, setDefaultValues] = useState(null);
    const scrollContainerRef = React.useRef(null);
    const [maxHeight, setMaxHeight] = React.useState('calc(100vh - 350px)');

    const [searchParams, setSearchParams] = useState({
        searchText: '',
        reportType: null, // Loại báo cáo
        yearPeriod: null, // Kỳ năm
        planPeriod: null, // Kỳ kế hoạch
        reportPeriod: null, // Kỳ báo cáo
        status: null, // Trạng thái (advanced)
        unit: null, // Đơn vị (advanced)
        createUser: [], // Người tạo (advanced) - multi select
        createDate: [], // Ngày tạo (advanced) - range
    });
    const [canSearchWithUnit, setCanSearchWithUnit] = useState(false);
    const [canSearchWhenSelectOption, setCanSearchWhenSelectOption] = useState(false);

    // Data from API
    const [workReportList, setWorkReportList] = useState([]);
    const [totalDataTable, setTotalDataTable] = useState(0);
    const [loading, setLoading] = useState(false);

    const handleSearch = () => {
        if (page !== 1) {
            setPage(1);
        } else {
            fetchDataList();
        }
    };

    const fetchDataList = async () => {
        setLoading(true);
        try {
            const filter_conditions = {};

            // Chỉ thêm vào filter_conditions nếu có giá trị
            if (searchParams.searchText) {
                filter_conditions.keyword = searchParams.searchText;
            }
            if (searchParams.reportPeriod?.id) {
                filter_conditions.report_period_ids = [Number(searchParams.reportPeriod.id)];
            }
            if (searchParams.yearPeriod?.id) {
                filter_conditions.yearly_period_id = [Number(searchParams.yearPeriod.id)];
            }
            if (searchParams.planPeriod?.id) {
                filter_conditions.monthly_period_id = [Number(searchParams.planPeriod.id)];
            }
            if (searchParams.unit?.id) {
                filter_conditions.department_ids = [Number(searchParams.unit.id)];
            }
            if (Array.isArray(searchParams.createUser) && searchParams.createUser.length > 0) {
                filter_conditions.create_uid = searchParams.createUser.map((user) => user.id);
            }
            if (searchParams.createDate && searchParams.createDate.length === 2 && searchParams.createDate[0] && searchParams.createDate[1]) {
                filter_conditions.from_date = searchParams.createDate[0].format('YYYY-MM-DD');
                filter_conditions.to_date = searchParams.createDate[1].format('YYYY-MM-DD');
            }
            if (searchParams.status?.code) {
                filter_conditions.state_list = [String(searchParams.status.code)];
            }
            if (searchParams.reportType?.code) {
                filter_conditions.report_type = searchParams.reportType.code;
            }

            const params = {
                login: userInfo.login,
                params: {
                    limit,
                    page,
                    filter_conditions,
                },
            };

            const response = await getReportListApi(params);
            const records = response?.data?.result?.DATA?.records || [];
            const total = response?.data?.result?.DATA?.total_record || 0;

            setWorkReportList(records);
            setTotalDataTable(total);
        } catch (error) {
            setWorkReportList([]);
            setTotalDataTable(0);
        } finally {
            setLoading(false);
        }
    };

    const clickDeleteButton = (selectedId) => {
        setItemIdToDelete(selectedId);
        setOpenDeleteModal();
    };

    const handleEditReport = (reportId, row) => {
        // Lấy report_type từ row data
        const reportType = row?.report_type;

        if (!reportType) {
            toastFail('Không thể xác định loại báo cáo');
            return;
        }

        // Chỉ truyền reportId và reportType, để màn hình chi tiết tự call API
        if (reportType === 'employee' || reportType === 'personal') {
            history.push({
                pathname: '/request/personal-report',
                state: {
                    reportId: reportId,
                    reportType: 'employee',
                    isFromEdit: true
                }
            });
        } else if (reportType === 'department') {
            history.push({
                pathname: '/request/department-report',
                state: {
                    reportId: reportId,
                    reportType: 'department',
                    isFromEdit: true
                }
            });
        } else {
            toastFail('Loại báo cáo không được hỗ trợ');
        }
    };

    const handleClickRow = (id, request_id, row) => {
        // Lấy report_type từ row data
        const reportType = row?.report_type;
        if (!reportType) {
            toastFail('Không thể xác định loại báo cáo');
            return;
        }

        // Chỉ truyền reportId và reportType, để màn hình chi tiết tự call API
        if (reportType === 'employee' || reportType === 'personal') {
            history.push({
                pathname: '/request/personal-report',
                state: {
                    reportId: id,
                    reportType: 'employee',
                    isFromDetail: true
                }
            });
        } else if (reportType === 'department') {
            history.push({
                pathname: '/request/department-report',
                state: {
                    reportId: id,
                    reportType: 'department',
                    isFromDetail: true
                }
            });
        } else {
            toastFail('Loại báo cáo không được hỗ trợ');
        }
    };

    const handleClickUpgrade = async (row) => {
        try {
            setLoading(true);

            const reportType = row.report_type === 'employee' ? 'personal' : 'department';
            const apiParams = {
                login: userInfo.login,
                params: {
                    report_period_id: row.report_period_id?.id,
                },
            };

            if (reportType === 'personal') {
                apiParams.params.employee_id = row.employee_id?.id;
            } else {
                apiParams.params.department_id = row.department_id?.id;
            }

            const res = reportType === 'personal'
                ? await checkCreateEmployeeReportApi(apiParams)
                : await checkCreateDepartmentReportApi(apiParams);

            const result = res?.data?.result?.RESULT;

            if (result === 'ERROR') {
                toastFail(res?.data?.result?.MESSAGE || 'Đã có lỗi xảy ra');
                return;
            }

            if (result === 'SUCCESS') {
                const responseData = res?.data?.result?.DATA;
                const caseValue = responseData?.case;

                if (caseValue === 1) {
                    // Kiểm tra state của lastest_kpi_assign_target
                    if (reportType === 'personal') {
                        if (responseData?.record_id?.kpi_assign_target_data?.state === 'inactive'
                            && responseData?.lastest_kpi_assign_target.id !== 0) {
                            setUpdateDataInfo({
                                targetReportPeriodId: row.report_period_id?.id,
                                reportPeriodDesc: row.report_period_id?.description,
                                monthlyPeriodDesc: row.monthly_period_id?.description,
                                yearlyPeriodDesc: row.yearly_period_id?.description,
                                startDate: row.report_period_id?.start_date,
                                endDate: row.report_period_id?.to_date,
                                responseData: responseData
                            });
                            setOpenUpdateDataModal(true);
                            return;
                        }
                    }
                    // Tạo message dựa trên loại báo cáo
                    const reportTypeText = reportType === 'personal' ? 'cá nhân' : 'đơn vị';
                    const confirmMessage = `Đang tồn tại bản báo cáo ${reportTypeText} đang soạn thảo, bạn có muốn sửa không?`;

                    // Lưu data để sử dụng khi user confirm edit
                    setEditConfirmData({
                        recordId: responseData?.record_id?.id,
                        reportType: reportType,
                        confirmMessage: confirmMessage
                    });
                    // Hiển thị modal xác nhận edit
                    setOpenConfirmEditModal(true);
                } else if (caseValue === 2) {
                    const currentVersionData = responseData?.current_version_data;
                    const reportState = currentVersionData?.state;

                    if (reportState === 'sent' || reportState === 'approve') {
                        let message = '';
                        if (reportType === 'personal') {
                            const employeeCode = currentVersionData?.employee_id?.code || '';
                            const employeeName = currentVersionData?.employee_id?.name || '';
                            const statusText = reportState === 'sent' ? 'đang chờ phê duyệt' : 'đã có hiệu lực';
                            message = `Báo cáo cá nhân của [${employeeCode}] – ${employeeName} ${statusText}`;
                        } else {
                            const departmentCode = currentVersionData?.department_id?.code || '';
                            const departmentName = currentVersionData?.department_id?.name || '';
                            const statusText = reportState === 'sent' ? 'đang chờ phê duyệt' : 'đã có hiệu lực';
                            message = `Báo cáo đơn vị của [${departmentCode}] – ${departmentName} ${statusText}`;
                        }
                        toastFail(message);
                        return;
                    }
                    const formData = {
                        report_type: reportType,
                        report_period_id: row.report_period_id?.id,
                        employee_id: row.employee_id?.id,
                        department_id: row.department_id?.id,
                        employee_name: row.employee_id?.name,
                        department_name: row.department_id?.name,
                        report_period_start_date: row.report_period_id?.start_date,
                        report_period_to_date: row.report_period_id?.to_date,
                        report_period_description: row?.report_period_id?.description,
                        monthly_period_name: row?.monthly_period_id?.description,
                        yearly_period_description: row?.yearly_period_id?.description,
                    };

                    const reportData = {
                        formData: formData,
                        checkResponseData: {
                            ...responseData,
                            kpi_data: responseData?.current_version_data?.kpi_data || {},
                            kpi_assign_target_id: responseData?.current_version_data?.kpi_assign_target_id,
                            kpi_assign_employee_id: responseData?.current_version_data?.kpi_assign_employee_id,
                            kpi_professional_percent: responseData?.current_version_data?.kpi_professional_percent || 0,
                            kpi_personal_percent: responseData?.current_version_data?.kpi_personal_percent || 0,
                            kpi_management_percent: responseData?.current_version_data?.kpi_management_percent || 0
                        },
                        workData: {
                            prev_period: responseData?.current_version_data?.requests_data?.prev_period || [],
                            current_period: responseData?.current_version_data?.requests_data?.current_period || [],
                            next_period: responseData?.current_version_data?.requests_data?.next_period || []
                        },
                        kpiData: responseData?.current_version_data?.kpi_data || {},
                        kpi_assign_target_id: responseData?.current_version_data?.kpi_assign_target_id,
                        kpi_assign_employee_id: responseData?.current_version_data?.kpi_assign_employee_id
                    };

                    if (reportType === 'personal') {
                        history.push({
                            pathname: '/request/personal-report',
                            state: {
                                reportData: reportData,
                                isFromCreate: true,
                                isNewVersion: true
                            }
                        });
                    } else {
                        history.push({
                            pathname: '/request/department-report',
                            state: {
                                reportData: reportData,
                                isFromCreate: true,
                                isNewVersion: true
                            }
                        });
                    }
                } else {
                    toastFail('Không đủ điều kiện nâng cấp bản ghi');
                }
            }
        } catch (error) {
            // Handle error silently
        } finally {
            setLoading(false);
        }
    };

    const handleClickCreateNewPeriod = (row) => {
        const reportType = row.report_type === 'employee' ? 'personal' : 'department';
        const department_id = row.department_id?.id;
        const employee_id = row.employee_id?.id;
        const report_period_id = row.report_period_id?.id;
        const monthly_period_id = row.monthly_period_id?.id;
        const yearly_period_id = row.yearly_period_id?.id;

        dispatch(
            getYearlyPeriodList(
                {
                    login: userInfo.login,
                    params: {
                        limit: limit,
                        page: page,
                        filter_conditions: { keyword: '', get_past: false }
                    },
                },
                (yearlyPeriodList) => {
                    // Lưu defaults vào state
                    if (yearlyPeriodList?.defaults && !defaultValues) {
                        setDefaultValues(yearlyPeriodList.defaults);
                    }
                    
                    if (!yearlyPeriodList?.records) {
                        toastFail('Không lấy được danh sách kỳ năm');
                        return;
                    }

                    const yearlyIndex = yearlyPeriodList.records.findIndex(item => item.id === yearly_period_id);
                    if (yearlyIndex === -1) {
                        toastFail('Không tìm thấy kỳ năm hiện tại');
                        return;
                    }

                    dispatch(
                        getMonthlyPeriodList(
                            { login: userInfo.login, params: { yearly_period_id } },
                            (monthlyPeriodList) => {
                                if (!monthlyPeriodList?.records) {
                                    toastFail('Không lấy được danh sách kỳ tháng');
                                    return;
                                }

                                const monthlyIndex = monthlyPeriodList.records.findIndex(item => item.id === monthly_period_id);
                                if (monthlyIndex === -1) {
                                    toastFail('Không tìm thấy kỳ tháng hiện tại');
                                    return;
                                }

                                dispatch(
                                    getReportPeriodList(
                                        { login: userInfo.login, params: { monthly_period_id } },
                                        (reportPeriodList) => {
                                            if (!reportPeriodList?.records) {
                                                toastFail('Không lấy được danh sách kỳ báo cáo');
                                                return;
                                            }

                                            const reportIndex = reportPeriodList.records.findIndex(item => item.id === report_period_id);
                                            if (reportIndex === -1) {
                                                toastFail('Không tìm thấy kỳ báo cáo hiện tại');
                                                return;
                                            }

                                            if (reportIndex < reportPeriodList.records.length - 1) {
                                                const nextReport = reportPeriodList.records[reportIndex + 1];
                                                const currentMonthly = monthlyPeriodList.records[monthlyIndex];
                                                const currentYearly = yearlyPeriodList.records[yearlyIndex];
                                                processCreateReport(
                                                    nextReport.id, 
                                                    nextReport.description, 
                                                    currentMonthly.description, 
                                                    currentYearly.description, 
                                                    nextReport.start_date, 
                                                    nextReport.to_date || nextReport.end_date,
                                                    nextReport, // reportPeriod object
                                                    currentMonthly, // monthlyPeriod object
                                                    currentYearly // yearlyPeriod object
                                                );
                                            } else if (monthlyIndex < monthlyPeriodList.records.length - 1) {
                                                const nextMonthly = monthlyPeriodList.records[monthlyIndex + 1];
                                                const currentYearly = yearlyPeriodList.records[yearlyIndex];
                                                dispatch(
                                                    getReportPeriodList(
                                                        { login: userInfo.login, params: { monthly_period_id: nextMonthly.id } },
                                                        (nextReportList) => {
                                                            if (!nextReportList?.records?.length) {
                                                                toastFail('Không có kỳ báo cáo trong kỳ tháng tiếp theo');
                                                                return;
                                                            }
                                                            const nextReport = nextReportList.records[0];
                                                            processCreateReport(
                                                                nextReport.id, 
                                                                nextReport.description, 
                                                                nextMonthly.description, 
                                                                currentYearly.description, 
                                                                nextReport.start_date, 
                                                                nextReport.to_date || nextReport.end_date,
                                                                nextReport, // reportPeriod object
                                                                nextMonthly, // monthlyPeriod object
                                                                currentYearly // yearlyPeriod object
                                                            );
                                                        }
                                                    )
                                                );
                                            } else if (yearlyIndex < yearlyPeriodList.records.length - 1) {
                                                const nextYearly = yearlyPeriodList.records[yearlyIndex + 1];
                                                dispatch(
                                                    getMonthlyPeriodList(
                                                        { login: userInfo.login, params: { yearly_period_id: nextYearly.id } },
                                                        (nextMonthlyList) => {
                                                            if (!nextMonthlyList?.records?.length) {
                                                                toastFail('Không có kỳ tháng trong kỳ năm tiếp theo');
                                                                return;
                                                            }
                                                            dispatch(
                                                                getReportPeriodList(
                                                                    { login: userInfo.login, params: { monthly_period_id: nextMonthlyList.records[0].id } },
                                                                    (finalReportList) => {
                                                                        if (!finalReportList?.records?.length) {
                                                                            toastFail('Không có kỳ báo cáo');
                                                                            return;
                                                                        }
                                                                        const nextReport = finalReportList.records[0];
                                                                        processCreateReport(
                                                                            nextReport.id, 
                                                                            nextReport.description, 
                                                                            nextMonthlyList.records[0].description, 
                                                                            nextYearly.description, 
                                                                            nextReport.start_date, 
                                                                            nextReport.to_date || nextReport.end_date,
                                                                            nextReport, // reportPeriod object
                                                                            nextMonthlyList.records[0], // monthlyPeriod object
                                                                            nextYearly // yearlyPeriod object
                                                                        );
                                                                    }
                                                                )
                                                            );
                                                        }
                                                    )
                                                );
                                            } else {
                                                toastFail('Không đủ điều kiện tạo báo cáo kỳ sau');
                                            }
                                        }
                                    )
                                );
                            }
                        )
                    );
                }
            )
        );

        const processCreateReport = async (targetReportPeriodId, reportPeriodDesc, monthlyPeriodDesc, yearlyPeriodDesc, startDate, endDate, reportPeriodObj = null, monthlyPeriodObj = null, yearlyPeriodObj = null) => {
            try {
                setLoading(true);
                const apiParams = {
                    login: userInfo.login,
                    params: { report_period_id: targetReportPeriodId },
                };

                if (reportType === 'personal') {
                    apiParams.params.employee_id = employee_id;
                } else {
                    apiParams.params.department_id = department_id;
                }

                const res = reportType === 'personal'
                    ? await checkCreateEmployeeReportApi(apiParams)
                    : await checkCreateDepartmentReportApi(apiParams);

                if (res?.data?.result?.RESULT === 'ERROR') {
                    toastFail(res?.data?.result?.MESSAGE || 'Đã có lỗi xảy ra');
                    return;
                }

                if (res?.data?.result?.RESULT === 'SUCCESS') {
                    const responseData = res?.data?.result?.DATA;
                    const caseValue = responseData?.case;

                    if (caseValue === 1) {
                        // Kiểm tra state của lastest_kpi_assign_target
                        if (reportType === 'personal') {
                            if (responseData?.record_id?.kpi_assign_target_data?.state === 'inactive'
                                && responseData?.lastest_kpi_assign_target.id !== 0) {
                                setUpdateDataInfo({
                                    targetReportPeriodId,
                                    reportPeriodDesc,
                                    monthlyPeriodDesc,
                                    yearlyPeriodDesc,
                                    startDate,
                                    endDate,
                                    responseData
                                });
                                setOpenUpdateDataModal(true);
                                return;
                            }
                        }
                        // Tồn tại báo cáo đang soạn thảo
                        const reportTypeText = reportType === 'personal' ? 'cá nhân' : 'đơn vị';
                        const confirmMessage = `Đang tồn tại bản báo cáo ${reportTypeText} đang soạn thảo, bạn có muốn sửa không?`;

                        setEditConfirmData({
                            recordId: responseData?.record_id?.id,
                            reportType: reportType,
                            confirmMessage: confirmMessage
                        });
                        setOpenConfirmEditModal(true);
                    } else if (caseValue === 3) {
                        if (reportType === 'department') {
                            const employeeReportsSummary = responseData?.employee_reports_summary || [];
                            const childDepartmentReportsSummary = responseData?.child_department_report_summary || [];
                            const caseType = responseData?.case_type;
                            const reportsSummary = employeeReportsSummary.length > 0 ? employeeReportsSummary : childDepartmentReportsSummary;
                            const hasUncompletedReports = reportsSummary.some(item => item.report_id === 0);
                            const isErrorCase = caseType === 'error';

                            if (isErrorCase || hasUncompletedReports) {
                                const unCompletedEmploy = reportsSummary
                                    .filter(item => item.report_id === 0)
                                    .map(item => {
                                        if (item.employee_id) {
                                            return {
                                                name: `${item.employee_name} ${item.employee_code ? `(${item.employee_code})` : ''}`.trim(),
                                                id: item.employee_id
                                            };
                                        } else if (item.department_id) {
                                            return {
                                                name: `${item.department_name} ${item.department_code ? `(${item.department_code})` : ''}`.trim(),
                                                id: item.department_id
                                            };
                                        }
                                        return null;
                                    })
                                    .filter(item => item !== null);

                                const completedEmploy = reportsSummary
                                    .filter(item => item.report_id > 0)
                                    .map(item => {
                                        const statusInfo = showPlanStatus(item.report_state);
                                        const statusValue = statusInfo?.value || item.report_state;
                                        const statusLabel = statusInfo?.label || '';

                                        if (item.employee_id) {
                                            return {
                                                name: `${item.employee_name} ${item.employee_code ? `(${item.employee_code})` : ''}`.trim(),
                                                id: item.employee_id,
                                                status: statusValue,
                                                statusLabel: statusLabel
                                            };
                                        } else if (item.department_id) {
                                            return {
                                                name: `${item.department_name} ${item.department_code ? `(${item.department_code})` : ''}`.trim(),
                                                id: item.department_id,
                                                status: statusValue,
                                                statusLabel: statusLabel
                                            };
                                        }
                                        return null;
                                    })
                                    .filter(item => item !== null);

                                setWarnDepartmentData({
                                    unCompletedEmploy: unCompletedEmploy,
                                    completedEmploy: completedEmploy,
                                    reportData: {
                                        formData: { report_type: reportType, report_period_id: targetReportPeriodId, employee_id, department_id },
                                        checkResponseData: responseData,
                                        workData: {
                                            prev_period: responseData?.requests_data?.prev_period || [],
                                            current_period: responseData?.requests_data?.current_period || [],
                                            next_period: responseData?.requests_data?.next_period || []
                                        },
                                        kpiData: responseData?.kpi_data || {},
                                        kpi_assign_target_id: responseData?.kpi_assign_target_id,
                                        kpi_assign_employee_id: responseData?.kpi_assign_employee_id,
                                        sourceRowData: {
                                            report_period: reportPeriodDesc,
                                            monthly_period: monthlyPeriodDesc,
                                            yearly_period: yearlyPeriodDesc,
                                            start_date: startDate,
                                            end_date: endDate,
                                            version_code: row?.old_version_id?.version,
                                            report_name: row?.name,
                                            report_code: row?.code,
                                            department_name: row?.department_id.name,
                                        }
                                    }
                                });

                                setOpenWarnDepartmentModal(true);
                                return;
                            }
                        }

                        const reportData = {
                            formData: { report_type: reportType, report_period_id: targetReportPeriodId, employee_id, department_id },
                            checkResponseData: responseData,
                            workData: {
                                prev_period: responseData?.requests_data?.prev_period || [],
                                current_period: responseData?.requests_data?.current_period || [],
                                next_period: responseData?.requests_data?.next_period || []
                            },
                            kpiData: responseData?.kpi_data || {},
                            kpi_assign_target_id: responseData?.kpi_assign_target_id,
                            kpi_assign_employee_id: responseData?.kpi_assign_employee_id,
                            sourceRowData: {
                                report_period: reportPeriodDesc,
                                monthly_period: monthlyPeriodDesc,
                                yearly_period: yearlyPeriodDesc,
                                start_date: startDate,
                                end_date: endDate,
                                version_code: row?.old_version_id?.version,
                                version: row?.version, // Thêm version hiện tại
                                report_name: row?.name,
                                report_code: row?.code,
                                employee_name: row?.employee_id.name,
                                // Thêm objects với code để tạo version đúng
                                report_period_id: reportPeriodObj || { id: targetReportPeriodId, description: reportPeriodDesc },
                                monthly_period_id: monthlyPeriodObj || { description: monthlyPeriodDesc },
                                yearly_period_id: yearlyPeriodObj || { description: yearlyPeriodDesc },
                                department_name: row?.department_id.name,
                            }
                        };

                        history.push({
                            pathname: reportType === 'personal' ? '/request/personal-report' : '/request/department-report',
                            state: { reportData, isFromCreate: true, isFromCreateNewPeriod: true }
                        });
                    } else if (caseValue === 2) {
                        const currentVersionData = responseData?.current_version_data;
                        const reportState = currentVersionData?.state;

                        if (reportState === 'reject') {
                            const reportTypeText = reportType === 'personal' ? 'cá nhân' : 'đơn vị';
                            
                            const reportData = {
                                formData: { report_type: reportType, report_period_id: targetReportPeriodId, employee_id, department_id },
                                checkResponseData: {
                                    ...responseData,
                                    kpi_data: responseData?.current_version_data?.kpi_data || {},
                                    kpi_assign_target_id: responseData?.current_version_data?.kpi_assign_target_id,
                                    kpi_assign_employee_id: responseData?.current_version_data?.kpi_assign_employee_id,
                                    kpi_professional_percent: responseData?.current_version_data?.kpi_professional_percent || 0,
                                    kpi_personal_percent: responseData?.current_version_data?.kpi_personal_percent || 0,
                                    kpi_management_percent: responseData?.current_version_data?.kpi_management_percent || 0
                                },
                                workData: {
                                    prev_period: responseData?.current_version_data?.requests_data?.prev_period || [],
                                    current_period: responseData?.current_version_data?.requests_data?.current_period || [],
                                    next_period: responseData?.current_version_data?.requests_data?.next_period || []
                                },
                                kpiData: responseData?.current_version_data?.kpi_data || {},
                                kpi_assign_target_id: responseData?.current_version_data?.kpi_assign_target_id,
                                kpi_assign_employee_id: responseData?.current_version_data?.kpi_assign_employee_id,
                                sourceRowData: {
                                    report_period: reportPeriodDesc,
                                    monthly_period: monthlyPeriodDesc,
                                    yearly_period: yearlyPeriodDesc,
                                    start_date: startDate,
                                    end_date: endDate,
                                    version_code: row?.old_version_id?.version,
                                    report_name: row?.name,
                                    report_code: row?.code,
                                    employee_name: row?.employee_id?.name,
                                    department_name: row?.department_id?.name,
                                }
                            };

                            // Hiển thị popup xác nhận tạo phiên bản mới
                            setEditConfirmData({
                                isNewVersion: true,
                                isFromCreateNewPeriod: true,
                                reportType: reportType,
                                reportData: reportData,
                                confirmMessage: `Đã tồn tại bản báo cáo ${reportTypeText} trước đó bị từ chối, bạn có muốn tạo phiên bản mới không?`
                            });
                            setOpenConfirmEditModal(true);
                        } else if (reportState === 'sent' || reportState === 'approve') {
                            // Tạo message với thông tin nhân viên hoặc đơn vị
                            let message = '';
                            if (currentVersionData?.report_type === 'employee' || currentVersionData?.report_type === 'personal') {
                                const employeeCode = currentVersionData?.employee_id?.code || '';
                                const employeeName = currentVersionData?.employee_id?.name || '';
                                const statusText = reportState === 'sent' ? 'đang chờ phê duyệt' : 'đã có hiệu lực';
                                message = `Báo cáo cá nhân của [${employeeCode}] – ${employeeName} ${statusText}`;
                            } else if (currentVersionData?.report_type === 'department') {
                                const departmentCode = currentVersionData?.department_id?.code || '';
                                const departmentName = currentVersionData?.department_id?.name || '';
                                const statusText = reportState === 'sent' ? 'đang chờ phê duyệt' : 'đã có hiệu lực';
                                message = `Báo cáo đơn vị của [${departmentCode}] – ${departmentName} ${statusText}`;
                            }
                            toastFail(message);
                        } else {
                            toastFail('Không đủ điều kiện tạo báo cáo kỳ sau');
                        }
                    } else {
                        toastFail('Không đủ điều kiện tạo báo cáo kỳ sau');
                    }
                } else {
                    toastFail('Không đủ điều kiện tạo báo cáo kỳ sau');
                }
            } catch (error) {
                toastFail('Đã có lỗi xảy ra');
            } finally {
                setLoading(false);
            }
        };
    };

    const handleExportRow = async (row) => {
        setLoading(true);
        try {
            const res = await downloadReportApi({
                id: row.id,
                login: userInfo.login,
            });
            const data = res?.data?.result?.DATA;
            if (!data || !data[0]) throw new Error('No data');
            const base64 = data[0];
            const filename = data[1] || `${row?.code || 'BaoCaoCongViec'}.xlsx`;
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

    const cols = React.useMemo(
        () => columns(
            clickDeleteButton,
            workReportList,
            handleEditReport,
            handleClickUpgrade,
            handleClickCreateNewPeriod,
            handleExportRow
        ),
        [workReportList, handleEditReport]
    );

    useEffect(() => {
        const handleKeyPress = (event) => {
            if (event.key === 'Enter' && !event.shiftKey) {
                const target = event.target;
                const isTextarea = target.tagName === 'TEXTAREA';
                const isMultilineInput = target.getAttribute('aria-multiline') === 'true';

                if (!isTextarea && !isMultilineInput) {
                    event.preventDefault();
                    handleSearch();
                }
            }
        };

        document.addEventListener('keydown', handleKeyPress);

        return () => {
            document.removeEventListener('keydown', handleKeyPress);
        };
    }, [handleSearch]);

    useEffect(() => {
        if (canSearchWithUnit) {
            fetchDataList();
        }
    }, [page, limit, canSearchWithUnit]);

    useEffect(() => {
        if (canSearchWhenSelectOption) {
            handleSearch();
        }
    }, [searchParams.reportType, searchParams.yearPeriod, searchParams.planPeriod, searchParams.reportPeriod]);

    // Cho phép tìm kiếm khi component mount
    useEffect(() => {
        setCanSearchWithUnit(true);
    }, []);

    React.useEffect(() => {
        const calculateMaxHeight = () => {
            const headerPageEl = document.querySelector('.header-page');
            const headerPageHeight = headerPageEl 
                ? (headerPageEl.getBoundingClientRect().height + 20)
                : 0;
            
            const filterArreaEl = document.querySelector('.filter-arrea');
            const filterArreaHeight = filterArreaEl 
                ? filterArreaEl.getBoundingClientRect().height
                : 0;

            const headerActionEl = document.querySelector('.header-action');
            const headerActionHeight = headerActionEl
                ? headerActionEl.getBoundingClientRect().height
                : 0;

            const footerEl = document.querySelector('.wrap-footer');
            const footerHeight = footerEl
                ? footerEl.getBoundingClientRect().height
                : 0;

            const paginationEl = document.querySelector('.pagination-wrapper');
            const paginationHeight = paginationEl
                ? paginationEl.getBoundingClientRect().height
                : 0;
            
            const viewportHeightPx = window.innerHeight;
            const totalOffset = headerPageHeight + filterArreaHeight + headerActionHeight + footerHeight + paginationHeight;
            let calculatedMaxHeight = viewportHeightPx - totalOffset - 50;
            
            const scrollContainerEl = scrollContainerRef.current;
            if (scrollContainerEl && calculatedMaxHeight > 0) {
                setMaxHeight(`${calculatedMaxHeight}px`);
                
                setTimeout(() => {
                    const actualHeight = scrollContainerEl.getBoundingClientRect().height;
                    const ratio = actualHeight / calculatedMaxHeight;
                    
                    if (ratio > 0 && ratio < 1) {
                        const adjustedMaxHeight = calculatedMaxHeight / ratio;
                        setMaxHeight(`${adjustedMaxHeight}px`);
                    }
                }, 1000);
            } else {
                setMaxHeight(`${calculatedMaxHeight}px`);
            }
        };

        const timeoutId = setTimeout(calculateMaxHeight, 0);
        
        window.addEventListener('resize', calculateMaxHeight);
        
        const headerPageEl = document.querySelector('.header-page');
        const filterArreaEl = document.querySelector('.filter-arrea');
        const headerActionEl = document.querySelector('.header-action');
        const footerEl = document.querySelector('.wrap-footer');
        const paginationEl = document.querySelector('.pagination-wrapper');
        
        const resizeObserver = new ResizeObserver(() => {
            calculateMaxHeight();
        });
        
        if (headerPageEl) {
            resizeObserver.observe(headerPageEl);
        }
        if (filterArreaEl) {
            resizeObserver.observe(filterArreaEl);
        }
        if (headerActionEl) {
            resizeObserver.observe(headerActionEl);
        }
        if (footerEl) {
            resizeObserver.observe(footerEl);
        }
        if (paginationEl) {
            resizeObserver.observe(paginationEl);
        }
        
        return () => {
            clearTimeout(timeoutId);
            window.removeEventListener('resize', calculateMaxHeight);
            resizeObserver.disconnect();
        };
    }, []);

    const handleConfirmDelete = async () => {
        setOpenDeleteModal();
        setLoading(true);
        try {
            const params = {
                login: userInfo.login,
                params: {
                    record_id: Number(itemIdToDelete),
                },
            };
            await deleteReportApi(params);
            // Refresh list after delete
            handleSearch();
        } catch (error) {
            // Handle delete error silently
        } finally {
            setLoading(false);
        }
    };

    const handleAddNew = () => {
        if (defaultValues) {
            setOpenCreateModal(true);
        } else {
            dispatch(
                getYearlyPeriodList(
                    {
                        login: userInfo.login,
                        params: {
                            limit: 20,
                            page: 1,
                            filter_conditions: {
                                keyword: '',
                                get_past: false,
                            },
                        },
                    },
                    (yearlyPeriodList) => {
                        const defaults = yearlyPeriodList?.defaults;
                        setDefaultValues(defaults);
                        setOpenCreateModal(true);
                    }
                )
            );
        }
    };

    const handleCloseCreateModal = () => {
        setOpenCreateModal(false);
    };

    const handleOpenPlanReport = () => {
        setOpenPlanReportModal(true);
    };

    const handleSubmitCreate = async (data) => {
        try {
            setLoading(true);

            // Chuẩn bị params cho API
            const apiParams = {
                login: userInfo.login,
                params: {
                    report_period_id: data.report_period_id,
                },
            };

            let res;

            // Gọi API tương ứng với loại báo cáo
            if (data.report_type === 'personal') {
                // Báo cáo cá nhân - gọi API check_create_employee_report
                apiParams.params.employee_id = data.employee_id;
                res = await checkCreateEmployeeReportApi(apiParams);
            } else if (data.report_type === 'department') {
                // Báo cáo đơn vị - gọi API check_create_department_report
                apiParams.params.department_id = data.department_id;
                res = await checkCreateDepartmentReportApi(apiParams);
            }


            // Kiểm tra response từ API
            const result = res?.data?.result?.RESULT;

            if (result === 'ERROR') {
                // Hiển thị thông báo lỗi và dừng logic
                const errorMessage = res?.data?.result?.MESSAGE || 'Đã có lỗi xảy ra khi tạo báo cáo';
                toastFail(errorMessage);
                return;
            }

            if (result === 'SUCCESS') {
                // Lấy data từ response
                const responseData = res?.data?.result?.DATA;
                const caseValue = responseData?.case;

                // Kiểm tra case và xử lý tương ứng
                if (caseValue === 1) {
                    // Kiểm tra state của lastest_kpi_assign_target
                    if (data.report_type === 'personal') {
                        if (responseData?.record_id?.kpi_assign_target_data?.state === 'inactive'
                                    && responseData?.lastest_kpi_assign_target.id !== 0) {
                            setUpdateDataInfo({
                                formData: data,
                                responseData: responseData
                            });
                            setOpenUpdateDataModal(true);
                            return;
                        }
                    }
                    // Tạo message dựa trên loại báo cáo
                    const reportTypeText = data.report_type === 'personal' ? 'cá nhân' : 'đơn vị';
                    const confirmMessage = `Đang tồn tại bản báo cáo ${reportTypeText} đang soạn thảo, bạn có muốn sửa không?`;

                    // Lưu data để sử dụng khi user confirm edit
                    setEditConfirmData({
                        recordId: responseData?.record_id?.id,
                        reportType: data.report_type,
                        confirmMessage: confirmMessage
                    });
                    // Hiển thị modal xác nhận edit
                    setOpenConfirmEditModal(true);
                } else if (caseValue === 2) {
                    const currentVersionData = responseData?.current_version_data;
                    const reportState = currentVersionData?.state;

                    // Kiểm tra trạng thái của báo cáo hiện tại
                    if (reportState === 'sent' || reportState === 'approve') {
                        // Tạo message với thông tin nhân viên hoặc đơn vị
                        let message = '';
                        if (data.report_type === 'personal') {
                            const employeeCode = currentVersionData?.employee_id?.code || '';
                            const employeeName = currentVersionData?.employee_id?.name || '';
                            const statusText = reportState === 'sent' ? 'đang chờ phê duyệt' : 'đã có hiệu lực';
                            message = `Báo cáo cá nhân của [${employeeCode}] – ${employeeName} ${statusText}`;
                        } else if (data.report_type === 'department') {
                            const departmentCode = currentVersionData?.department_id?.code || '';
                            const departmentName = currentVersionData?.department_id?.name || '';
                            const statusText = reportState === 'sent' ? 'đang chờ phê duyệt' : 'đã có hiệu lực';
                            message = `Báo cáo đơn vị của [${departmentCode}] – ${departmentName} ${statusText}`;
                        }
                        toastFail(message);
                        return;
                    } else {
                        // Hiển thị popup xác nhận tạo phiên bản mới
                        const getStateDisplayName = (state) => {
                            switch (state) {
                                case 'reject': return 'từ chối';
                                case 'cancel': return 'hủy bỏ';
                                default: return state || 'không xác định';
                            }
                        };

                        const stateDisplayName = getStateDisplayName(reportState);
                        const reportTypeText = data.report_type === 'personal' ? 'cá nhân' : 'đơn vị';

                        // Lưu data để sử dụng khi user confirm tạo version mới
                        setEditConfirmData({
                            isNewVersion: true,
                            reportType: data.report_type,
                            formData: data,
                            responseData: responseData,
                            confirmMessage: `Đã tồn tại bản báo cáo ${reportTypeText} trước đó bị ${stateDisplayName}, bạn có muốn tạo phiên bản mới không?`
                        });

                        // Hiển thị modal xác nhận
                        setOpenConfirmEditModal(true);
                        return;
                    }
                } else if (caseValue === 3) {
                    const lastTwoDigitMonthlyCode = data?.monthly_period_code?.code ? data?.monthly_period_code?.code.slice(-2).padStart(2, '0') : '00';
                    // Kiểm tra employee_reports_summary / child_department_report_summary cho báo cáo đơn vị
                    if (data.report_type === 'department') {
                        const rawEmployeeSummary = responseData?.employee_reports_summary;
                        const rawChildDeptSummary = responseData?.child_department_report_summary;

                        const employeeReportsSummary = Array.isArray(rawEmployeeSummary)
                            ? rawEmployeeSummary
                            : [];

                        const childDepartmentReportsSummary = Array.isArray(rawChildDeptSummary)
                            ? rawChildDeptSummary
                            : [];

                        const caseType = responseData?.case_type;

                        // Nếu employee_reports_summary rỗng, sử dụng child_department_report_summary
                        const reportsSummary = employeeReportsSummary.length > 0
                            ? employeeReportsSummary
                            : childDepartmentReportsSummary;

                        // Flag: true nếu đang hiển thị theo child_department_report_summary (báo cáo theo ĐƠN VỊ con)
                        const isChildDepartmentSummary =
                            Array.isArray(childDepartmentReportsSummary) &&
                            childDepartmentReportsSummary.length > 0;

                        // Nếu không có summary nào ⇒ không có gì để cảnh báo, đi thẳng flow tạo báo cáo
                        if (!Array.isArray(reportsSummary) || reportsSummary.length === 0) {
                            // Đóng modal trước khi redirect
                            handleCloseCreateModal();

                            const reportData = {
                                formData: {
                                    ...data,
                                    code: `BCDV.${data?.yearly_period_year}.${lastTwoDigitMonthlyCode}.${data?.report_period_sequence?.sequence}`
                                },
                                checkResponseData: responseData,
                                workData: {
                                    prev_period: responseData?.requests_data?.prev_period || [],
                                    current_period: responseData?.requests_data?.current_period || [],
                                    next_period: responseData?.requests_data?.next_period || []
                                },
                                kpiData: responseData?.kpi_data || {},
                                kpi_assign_target_id: responseData?.kpi_assign_target_id,
                                kpi_assign_employee_id: responseData?.kpi_assign_employee_id
                            };

                            history.push({
                                pathname: '/request/department-report',
                                state: {
                                    reportData: reportData,
                                    isFromCreate: true
                                }
                            });
                            return;
                        }

                        // Kiểm tra case_type === "error" hoặc có object nào có report_id = 0
                        const hasUncompletedReports = reportsSummary.some(item => item.report_id === 0);
                        const isErrorCase = caseType === 'error';

                        if (isErrorCase || hasUncompletedReports) {
                            // Phân chia nhân viên/đơn vị thành 2 nhóm cho PopupWarnWorkReportDepartment
                            // Xử lý cả employee_reports_summary và child_department_report_summary
                            const unCompletedEmploy = reportsSummary
                                .filter(item => item.report_id === 0)
                                .map(item => {
                                    // Kiểm tra xem là employee hay department
                                    if (item.employee_id) {
                                        return {
                                            name: `${item.employee_name} ${item.employee_code ? `(${item.employee_code})` : ''}`.trim(),
                                            id: item.employee_id
                                        };
                                    } else if (item.department_id) {
                                        return {
                                            name: `${item.department_name} ${item.department_code ? `(${item.department_code})` : ''}`.trim(),
                                            id: item.department_id
                                        };
                                    }
                                    return null;
                                })
                                .filter(item => item !== null);

                            const completedEmploy = reportsSummary
                                .filter(item => item.report_id > 0)
                                .map(item => {
                                    const statusInfo = showPlanStatus(item.report_state);
                                    const statusValue = statusInfo?.value || item.report_state;
                                    const statusLabel = statusInfo?.label || '';

                                    // Kiểm tra xem là employee hay department
                                    if (item.employee_id) {
                                        return {
                                            name: `${item.employee_name} ${item.employee_code ? `(${item.employee_code})` : ''}`.trim(),
                                            id: item.employee_id,
                                            status: statusValue,
                                            statusLabel: statusLabel,
                                        };
                                    }

                                    if (item.department_id) {
                                        return {
                                            name: `${item.department_name} ${item.department_code ? `(${item.department_code})` : ''}`.trim(),
                                            id: item.department_id,
                                            status: statusValue,
                                            statusLabel: statusLabel,
                                        };
                                    }

                                    return null;
                                })
                                .filter(item => item !== null);

                            // Lưu data để hiển thị trong popup warning
                            setWarnDepartmentData({
                                unCompletedEmploy: unCompletedEmploy,
                                completedEmploy: completedEmploy,
                                // true: popup đang hiển thị danh sách ĐƠN VỊ (child_department_report_summary)
                                // false: popup hiển thị danh sách NHÂN VIÊN (employee_reports_summary)
                                isChildDepartmentSummary,
                                // Lưu reportData để có thể sử dụng sau này nếu cần
                                reportData: {
                                    formData: data,
                                    checkResponseData: responseData,
                                    workData: {
                                        prev_period: responseData?.requests_data?.prev_period || [],
                                        current_period: responseData?.requests_data?.current_period || [],
                                        next_period: responseData?.requests_data?.next_period || []
                                    },
                                    kpiData: responseData?.kpi_data || {},
                                    kpi_assign_target_id: responseData?.kpi_assign_target_id,
                                    kpi_assign_employee_id: responseData?.kpi_assign_employee_id
                                }
                            });

                            // Hiển thị popup warning (giữ popup create mở)
                            setOpenWarnDepartmentModal(true);
                            return;
                        }

                    }
                    // Đóng modal trước khi redirect
                    handleCloseCreateModal();

                    // Chuẩn bị dữ liệu để truyền sang màn hình báo cáo
                    const reportData = {
                        formData: {
                            ...data,
                            code: `${data.report_type === 'department' ? 'BCDV' : 'BCCN'}.${data?.yearly_period_year}.${lastTwoDigitMonthlyCode}.${data?.report_period_sequence?.sequence}`,
                        },
                        checkResponseData: responseData,
                        workData: {
                            prev_period: responseData?.requests_data?.prev_period || [],
                            current_period: responseData?.requests_data?.current_period || [],
                            next_period: responseData?.requests_data?.next_period || []
                        },
                        kpiData: responseData?.kpi_data || {},
                        kpi_assign_target_id: responseData?.kpi_assign_target_id,
                        kpi_assign_employee_id: responseData?.kpi_assign_employee_id
                    };
                    // Redirect tới màn hình tương ứng với dữ liệu
                    if (data.report_type === 'personal') {
                        history.push({
                            pathname: '/request/personal-report',
                            state: {
                                reportData: reportData,
                                isFromCreate: true
                            }
                        });
                    } else if (data.report_type === 'department') {
                        history.push({
                            pathname: '/request/department-report',
                            state: {
                                reportData: reportData,
                                isFromCreate: true
                            }
                        });
                    }
                }
            }

        } catch (error) {
            // Handle error silently or with toast
        } finally {
            setLoading(false);
        }
    };

    const handleConfirmEdit = async () => {
        setOpenConfirmEditModal(false);

        const { formData, responseData, reportType, reportData } = editConfirmData;
        if (editConfirmData?.isNewVersion) {
            // Trường hợp tạo phiên bản mới (case 2)
            handleCloseCreateModal();

            // Nếu là từ CreateNewPeriod, sử dụng reportData có sẵn
            if (editConfirmData?.isFromCreateNewPeriod && reportData) {
                if (reportType === 'personal') {
                    history.push({
                        pathname: '/request/personal-report',
                        state: { reportData, isFromCreate: true, isFromCreateNewPeriod: true, isNewVersion: true }
                    });
                } else {
                    history.push({
                        pathname: '/request/department-report',
                        state: { reportData, isFromCreate: true, isFromCreateNewPeriod: true, isNewVersion: true }
                    });
                }
            } else {
                // Chuẩn bị dữ liệu để truyền sang màn hình báo cáo
                const preparedReportData = {
                    formData: formData,
                    checkResponseData: {
                        ...responseData,
                        kpi_data: responseData?.current_version_data?.kpi_data || {},
                        kpi_assign_target_id: responseData?.current_version_data?.kpi_assign_target_id,
                        kpi_assign_employee_id: responseData?.current_version_data?.kpi_assign_employee_id,
                        kpi_professional_percent: responseData?.current_version_data?.kpi_professional_percent || 0,
                        kpi_personal_percent: responseData?.current_version_data?.kpi_personal_percent || 0,
                        kpi_management_percent: responseData?.current_version_data?.kpi_management_percent || 0
                    },
                    workData: {
                        prev_period: responseData?.current_version_data?.requests_data?.prev_period || [],
                        current_period: responseData?.current_version_data?.requests_data?.current_period || [],
                        next_period: responseData?.current_version_data?.requests_data?.next_period || []
                    },
                    kpiData: responseData?.current_version_data?.kpi_data || {},
                    kpi_assign_target_id: responseData?.current_version_data?.kpi_assign_target_id,
                    kpi_assign_employee_id: responseData?.current_version_data?.kpi_assign_employee_id
                };

                // Redirect tới màn hình tương ứng
                if (formData.report_type === 'personal') {
                    history.push({
                        pathname: '/request/personal-report',
                        state: {
                            reportData: preparedReportData,
                            isFromCreate: true,
                            isNewVersion: true
                        }
                    });
                } else if (formData.report_type === 'department') {
                    history.push({
                        pathname: '/request/department-report',
                        state: {
                            reportData: preparedReportData,
                            isFromCreate: true,
                            isNewVersion: true
                        }
                    });
                }
            }
        } else if (editConfirmData?.recordId) {
            // Trường hợp edit báo cáo tồn tại (case 1)
            await handleEditReport(editConfirmData.recordId, {report_type: reportType});
        }

        // Reset data
        setEditConfirmData(null);
    };

    const handleCancelEdit = () => {
        setOpenConfirmEditModal(false);
        setEditConfirmData(null);
    };

    const handleCloseWarnDepartment = () => {
        setOpenWarnDepartmentModal(false);
        setWarnDepartmentData(null);
    };

    const handleConfirmUpdateData = async () => {
        setOpenUpdateDataModal(false);
        if (!updateDataInfo) return;

        const { formData, responseData } = updateDataInfo;
        setUpdateDataInfo(null);

        try {
            setLoading(true);

            // Gọi API update latest employee report
            const updateParams = {
                login: userInfo.login,
                id: responseData?.record_id?.id,
                params: {
                    lastest_kpi_assign_target_id: responseData?.lastest_kpi_assign_target?.id
                }
            };

            const updateRes = await updateLatestEmployeeReportApi(updateParams);

            if (updateRes?.data?.result?.RESULT !== 'SUCCESS') {
                toastFail(updateRes?.data?.result?.MESSAGE || 'Cập nhật dữ liệu thất bại');
                return;
            }

            // Chuyển đến màn detail của report
            handleCloseCreateModal();
            const reportId = responseData?.record_id?.id;
            const reportType = formData?.report_type || responseData?.record_id?.report_type;

            if (reportType === 'personal' || reportType === 'employee') {
                history.push({
                    pathname: '/request/personal-report',
                    state: {
                        reportId: reportId,
                        reportType: 'employee',
                        isFromEdit: true
                    }
                });
            } else if (reportType === 'department') {
                history.push({
                    pathname: '/request/department-report',
                    state: {
                        reportId: reportId,
                        reportType: 'department',
                        isFromEdit: true
                    }
                });
            }
        } catch (error) {
            toastFail('Đã có lỗi xảy ra');
        } finally {
            setLoading(false);
        }
    };

    const handleCancelUpdateData = () => {
        setOpenUpdateDataModal(false);
        setUpdateDataInfo(null);
    };

    return (
        <MainLayout showFooter={true}>
            <LoadingHelper openDialog={loading} />
            <FilterWorkReportList
                handleSearch={handleSearch}
                searchParams={searchParams}
                setSearchParams={setSearchParams}
                setCanSearchWhenSelectOption={setCanSearchWhenSelectOption}
            />

            <ActionWorkReportList
                title='Danh sách báo cáo công việc'
                handAddNew={handleAddNew}
                onOpenPlanReport={handleOpenPlanReport}
            />

            <Box ref={scrollContainerRef}>
                <CustomizedGroupTable
                    defaultCollapse
                    hideExpandIcon={true}
                    handleClickRow={handleClickRow}
                    selected={selected}
                    setSelected={setSelected}
                    columns={cols}
                    dataSource={workReportList}
                    checkboxHeaderAlign={'center'}
                    checkboxCellAlign={'center'}
                    checkboxHeaderWidth={'56px'}
                    checkboxCellWidth={'56px'}
                    checkboxHeaderStyle={{ padding: '0' }}
                    checkboxCellStyle={{ padding: '0' }}
                    height={maxHeight}
                    {...(Array.isArray(workReportList) &&
                        workReportList.length > 0 && {
                        styleScrollX: {
                            overflowX: 'auto',
                            overflowY: 'auto',
                            xl: { overflowX: 'auto' },
                        },
                    })}
                />
            </Box>

            <CustomizePagination
                limit={limit}
                setLimit={setLimit}
                setPage={setPage}
                page={page}
                total={totalDataTable}
            />

            {/* Popup tạo báo cáo mới */}
            <PopupCreateWorkReport
                open={openCreateModal}
                onClose={handleCloseCreateModal}
                onSubmit={handleSubmitCreate}
                defaultValues={defaultValues}
            />

            {/* Popup filter + load báo cáo kế hoạch */}
            <PopupPlanReport
                open={openPlanReportModal}
                onClose={() => setOpenPlanReportModal(false)}
            />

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
                        Bạn có muốn xóa báo cáo này không?
                    </Typography>
                </Box>
            </CommonDialog>

            {/* Modal xác nhận sửa báo cáo tồn tại */}
            <CommonDialog
                open={openConfirmEditModal}
                onClose={setOpenConfirmEditModal}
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
                    onClick: handleConfirmEdit,
                    width: '128px',
                }}
                secondaryButton={{
                    text: 'Không',
                    variant: 'outlined',
                    onClick: handleCancelEdit,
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
                        {editConfirmData?.confirmMessage ||
                            `Đang tồn tại bản báo cáo ${editConfirmData?.reportType === 'personal' ? 'cá nhân' : 'đơn vị'
                            } đang soạn thảo, bạn có muốn sửa không?`
                        }
                    </Typography>
                </Box>
            </CommonDialog>

            {/* Modal cảnh báo khi có nhân viên chưa hoàn thành báo cáo */}
            <PopupWarnWorkReportDepartment
                open={openWarnDepartmentModal}
                onClose={handleCloseWarnDepartment}
                data={warnDepartmentData}
            />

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
