import React, { useState, useEffect, useMemo, useRef } from 'react';
import { Box } from '@material-ui/core';
import { useParams, useLocation, useHistory } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { getUserInfoAruze } from '@commons/storage';
import { LoadingHelper } from '@helpers/index';
import { toastFail } from '@commons/utils';

import MainLayout from '@commons/MainLayout';
import Header from './Header';
import Filter from './Filter';
import TableTargetAllocation from './TableTargetAllocation';
import Footer from './Footer';
import { PATH_ROUTE } from '@constants/pathRoute';
import * as settingCommonAction from '@services/actions/settingCommon';
import {
    getEmployeeAssignDetailAction,
    getEmployeeListDataAction,
    getKpiListAction,
} from '@services/actions/employeeAssignConfig';
import { checkCreateEmployeeAssignApi } from '@services/apis/employeeAssignConfigApi';

import './index.scss';

export default function TargetAllocation() {
    const { id } = useParams();
    const location = useLocation();
    const history = useHistory();
    const dispatch = useDispatch();
    const userInfo = getUserInfoAruze();
    const employeeAssignDetail = useSelector((state) => state?.employeeAssignConfig?.employeeAssignDetail);
    const isLoadingDetail = useSelector((state) => state?.employeeAssignConfig?.status?.isLoadingDetail);
    const employeeListData = useSelector((state) => state?.employeeAssignConfig?.employeeListData);
    const isLoadingEmployeeList = useSelector((state) => state?.employeeAssignConfig?.status?.isLoadingEmployeeList);
    const kpiListData = useSelector((state) => state?.employeeAssignConfig?.kpiListData);
    const isLoadingKpiList = useSelector((state) => state?.employeeAssignConfig?.status?.isLoadingKpiList);

    // Lấy query params từ URL (trường hợp tạo mới - case 3)
    const queryParams = useMemo(() => {
        const searchParams = new URLSearchParams(location.search);
        const departmentNameRaw = decodeURIComponent(searchParams.get('department_name') || '');
        // Loại bỏ phần code ở đầu (format: "[code] - name" -> chỉ lấy "name")
        const departmentName = departmentNameRaw.includes(' - ') 
            ? departmentNameRaw.split(' - ').slice(1).join(' - ') 
            : departmentNameRaw;
        
        return {
            kpi_assign_id: searchParams.get('kpi_assign_id'),
            department_id: searchParams.get('department_id'),
            monthly_period_id: searchParams.get('monthly_period_id'),
            period_name: decodeURIComponent(searchParams.get('period_name') || ''),
            department_name: departmentName,
            isUpgrade: searchParams.get('isUpgrade'),
            yearly_period_name: decodeURIComponent(searchParams.get('yearly_period_name') || ''),
            yearly_period_id: searchParams.get('yearly_period_id'),
            yearly_period_description: searchParams.get('yearly_period_description'),
            monthly_period_description: searchParams.get('monthly_period_description'),
        };
    }, [location.search]);

    // finalQueryParams giờ đơn giản hơn vì kpi_assign_id đã được truyền qua URL
    const finalQueryParams = queryParams;

    const [listKPI, setListKPI] = useState([]);
    const [employees, setEmployees] = useState([]);
    
    // Kiểm tra query parameter để tự động vào edit mode
    const shouldAutoEdit = useMemo(() => {
        const searchParams = new URLSearchParams(location.search);
        return searchParams.get('edit') === 'true';
    }, [location.search]);
    
    const [isEditMode, setIsEditMode] = useState(shouldAutoEdit);
    const tableRef = useRef(null);

    // Tự động set edit mode khi có query parameter edit=true
    useEffect(() => {
        if (shouldAutoEdit && id) {
            setIsEditMode(true);
        }
    }, [shouldAutoEdit, id]);

    // Call API để lấy chi tiết khi có id
    useEffect(() => {
        if (id) {
            dispatch(getEmployeeAssignDetailAction({
                login: userInfo?.login,
                id: Number(id),
            }));
        }
    }, [id, dispatch, userInfo?.login]);

    // Call API để lấy danh sách nhân viên khi có department_id từ URL (trường hợp tạo mới - case 3)
    useEffect(() => {
        if (!id && queryParams.department_id) {
            dispatch(getEmployeeListDataAction({
                login: userInfo?.login,
                params: {
                    filter_conditions: {
                        department_id: Number(queryParams.department_id),
                    },
                },
            }));
        }
    }, [id, queryParams.department_id, dispatch, userInfo?.login]);

    // Call API để lấy danh sách KPI khi có kpi_assign_id từ URL (trường hợp tạo mới - case 3)
    useEffect(() => {
        if (!id && finalQueryParams.kpi_assign_id) {
            const filterConditions = {
                kpi_assign_id: Number(finalQueryParams.kpi_assign_id),
                keyword: '',
            };
            if (finalQueryParams.monthly_period_id) {
                filterConditions.monthly_period_id = Number(finalQueryParams.monthly_period_id);
            }
            dispatch(getKpiListAction({
                login: userInfo?.login,
                params: {
                    filter_conditions: filterConditions,
                },
            }));
        }
    }, [id, finalQueryParams.kpi_assign_id, finalQueryParams.monthly_period_id, dispatch, userInfo?.login]);

    // Call API check_create khi có department_id + monthly_period_id (case 3: tạo mới; isUpgrade=1: tạo phiên bản mới)
    const [upgradeData, setUpgradeData] = useState(null);
    const [isLoadingUpgrade, setIsLoadingUpgrade] = useState(false);
    
    useEffect(() => {
        if (!id && queryParams.department_id && queryParams.monthly_period_id) {
            const fetchUpgradeData = async () => {
                setIsLoadingUpgrade(true);
                try {
                    const response = await checkCreateEmployeeAssignApi({
                        login: userInfo?.login,
                        params: {
                            department_id: Number(queryParams.department_id),
                            monthly_period_id: Number(queryParams.monthly_period_id),
                        }
                    });
                    
                    const result = response?.data?.result;
                    
                    if (result?.RESULT === 'SUCCESS' && result?.DATA) {
                        setUpgradeData(result.DATA);
                        
                        const data = result.DATA;
                        
                        // Case 3: tạo mới — gọi get_kpi_list bằng kpi_assign_id từ response (khi URL chưa có)
                        if (data.case === 3 && data.kpi_assign_id && !queryParams.kpi_assign_id) {
                            dispatch(getEmployeeListDataAction({
                                login: userInfo?.login,
                                params: {
                                    filter_conditions: {
                                        department_id: Number(queryParams.department_id),
                                    },
                                },
                            }));
                            dispatch(getKpiListAction({
                                login: userInfo?.login,
                                params: {
                                    filter_conditions: {
                                        kpi_assign_id: Number(data.kpi_assign_id),
                                        keyword: '',
                                    },
                                },
                            }));
                        }
                        
                        // Case 2 (isUpgrade): có current_version_data, lấy items từ đó
                        if (data.current_version_data?.items) {
                            dispatch(getEmployeeListDataAction({
                                login: userInfo?.login,
                                params: {
                                    filter_conditions: {
                                        department_id: Number(queryParams.department_id),
                                    },
                                },
                            }));
                            const kpiAssignId = data.current_version_data.kpi_assign_id;
                            if (kpiAssignId) {
                                dispatch(getKpiListAction({
                                    login: userInfo?.login,
                                    params: {
                                        filter_conditions: {
                                            kpi_assign_id: Number(kpiAssignId),
                                            keyword: '',
                                        },
                                    },
                                }));
                            }
                        }
                    }
                } catch (error) {
                    console.error('Error fetching upgrade data:', error);
                    toastFail('Không thể tải dữ liệu phiên bản cũ');
                } finally {
                    setIsLoadingUpgrade(false);
                }
            };
            
            fetchUpgradeData();
        }
    }, [
        id,
        queryParams.department_id,
        queryParams.monthly_period_id,
        dispatch,
        userInfo?.login
    ]);

    // Map data từ API response về format listKPI và employees
    const mappedData = useMemo(() => {
        // Trường hợp có id: lấy từ employeeAssignDetail
        if (id && employeeAssignDetail?.items && Array.isArray(employeeAssignDetail.items)) {
            const items = employeeAssignDetail.items;
            
            // Group items theo objective_month_item_id và kpi_id
            // Khi items có report_period_id: build period_ids cho kpi_assign_data
            const groupedByObjective = {};
            items.forEach((item) => {
                const objectiveId = item.objective_month_item_id?.id;
                const kpiId = item.kpi_id?.id;
                if (!objectiveId || !kpiId) return;

                if (!groupedByObjective[objectiveId]) {
                    groupedByObjective[objectiveId] = {
                        objective_month_item_id: objectiveId,
                        objective_month_item_name: item.objective_month_item_id?.name || '',
                        objective_month_item_code: item.objective_month_item_id?.code || '',
                        kpi_assign_data: [],
                    };
                }

                // Kiểm tra xem KPI này đã có trong group chưa
                const existingKpi = groupedByObjective[objectiveId].kpi_assign_data.find(
                    (kpi) => kpi.kpi_id?.id === kpiId
                );

                if (!existingKpi) {
                    const hasNestedPeriods = Array.isArray(item?.period_ids) && item.period_ids.length > 0;
                    const periodIdFromItems = item.report_period_id?.id ?? item.report_period_id;
                    const hasReportPeriod = periodIdFromItems != null;

                    if (hasNestedPeriods) {
                        const sameKpiItems = items.filter(
                            (i) =>
                                i.objective_month_item_id?.id === objectiveId &&
                                i.kpi_id?.id === kpiId
                        );
                        const periodIds = (item.period_ids || []).map((period) => ({
                            ...period,
                        }));
                        const totalAmount = periodIds.reduce((sum, period) => sum + (Number(period?.amount) || 0), 0);
                        const employeePeriodIdsByEmployee = {};

                        sameKpiItems.forEach((kpiItem) => {
                            const empId = kpiItem.employee_id?.id ?? kpiItem.employee_id;
                            if (empId == null) return;

                            employeePeriodIdsByEmployee[empId] = Array.isArray(kpiItem?.employee_period_ids)
                                ? kpiItem.employee_period_ids.map((employeePeriod) => ({ ...employeePeriod }))
                                : [];
                        });

                        groupedByObjective[objectiveId].kpi_assign_data.push({
                            kpi_id: item.kpi_id || {},
                            assign_ratio: item.kpi_id?.ratio || 0,
                            assign_amount: item.kpi_id?.ratio || 0,
                            amount: totalAmount,
                            period_ids: periodIds,
                            employee_period_ids_by_employee: employeePeriodIdsByEmployee,
                        });
                    } else if (hasReportPeriod) {
                        // Items có report_period_id: build period_ids, group theo (objective, kpi, report_period_id)
                        const periodMap = new Map(); // periodId -> { id, description, amount }
                        items
                            .filter((i) =>
                                i.objective_month_item_id?.id === objectiveId &&
                                i.kpi_id?.id === kpiId &&
                                (i.report_period_id?.id ?? i.report_period_id) != null
                            )
                            .forEach((i) => {
                                const pid = i.report_period_id?.id ?? i.report_period_id;
                                const assignForPeriod = items
                                    .filter((x) =>
                                        x.objective_month_item_id?.id === objectiveId &&
                                        x.kpi_id?.id === kpiId &&
                                        (x.report_period_id?.id ?? x.report_period_id) === pid
                                    )
                                    .reduce((sum, x) => sum + (x.assign_amount || 0), 0);
                                const periodDesc = i.report_period_id?.description ?? i.report_period_id?.name ?? '';
                                const periodAmountFromApi = i.report_period_id?.amount ?? i.report_period_id?.target;
                                const periodAmount = periodAmountFromApi != null && periodAmountFromApi !== ''
                                    ? Number(periodAmountFromApi)
                                    : assignForPeriod;
                                if (!periodMap.has(pid)) {
                                    periodMap.set(pid, {
                                        id: pid,
                                        description: periodDesc,
                                        amount: periodAmount,
                                    });
                                } else {
                                    const existing = periodMap.get(pid);
                                    if (existing.amount === 0 || existing.amount == null) {
                                        existing.amount = periodAmount;
                                    }
                                }
                            });
                        const periodIds = Array.from(periodMap.values());
                        const totalAmount = periodIds.reduce((sum, p) => sum + (Number(p?.amount) || 0), 0);

                        groupedByObjective[objectiveId].kpi_assign_data.push({
                            kpi_id: item.kpi_id || {},
                            assign_ratio: item.kpi_id?.ratio || 0,
                            assign_amount: item.kpi_id?.ratio || 0,
                            amount: totalAmount,
                            period_ids: periodIds,
                        });
                    } else {
                        // Không có report_period_id: giữ logic cũ
                        const totalAmount = items
                            .filter((i) =>
                                i.objective_month_item_id?.id === objectiveId &&
                                i.kpi_id?.id === kpiId
                            )
                            .reduce((sum, i) => sum + (i.assign_amount || 0), 0);

                        groupedByObjective[objectiveId].kpi_assign_data.push({
                            kpi_id: item.kpi_id || {},
                            assign_ratio: item.kpi_id?.ratio || 0,
                            assign_amount: item.kpi_id?.ratio || 0,
                            amount: totalAmount,
                        });
                    }
                }
            });

            // Convert object thành array
            const listKPI = Object.values(groupedByObjective);

            // Lấy unique employees từ items
            const employeeMap = new Map();
            items.forEach((item) => {
                const employeeId = item?.employee_id?.id ?? item?.employee_id;
                if (employeeId == null) return;

                const rawEmp = item?.employee_id;
                if (!employeeMap.has(employeeId)) {
                    employeeMap.set(employeeId, {
                        id: employeeId,
                        name: rawEmp?.name || '',
                        code: rawEmp?.code || '',
                        work_email: rawEmp?.work_email || '',
                        is_manager: Boolean(item?.is_manager_kpi) || false,
                        is_manager_role: Boolean(rawEmp?.is_manager) || false,
                        position: rawEmp?.position || {},
                    });
                } else {
                    const existing = employeeMap.get(employeeId);
                    // OR qua tất cả items để đảm bảo flag manager đúng
                    existing.is_manager = existing.is_manager || Boolean(item?.is_manager_kpi);
                    existing.is_manager_role =
                        existing.is_manager_role || Boolean(rawEmp?.is_manager);

                    // Update lại thông tin nếu lần gặp trước thiếu
                    existing.name = existing.name || rawEmp?.name || '';
                    existing.code = existing.code || rawEmp?.code || '';
                    existing.work_email = existing.work_email || rawEmp?.work_email || '';
                    existing.position = existing.position || rawEmp?.position || {};
                }
            });
            const employees = Array.from(employeeMap.values());

            return { listKPI, employees, items }; // Trả về items để populate vào form
        }

        // Trường hợp không có id (tạo mới): lấy từ kpiListData và employeeListData
        if (!id) {
            // Lấy listKPI từ kpiListData - chuẩn hóa cấu trúc (API có thể trả DATA, DATA.records, hoặc mảng phẳng)
            const raw = kpiListData?.records ?? kpiListData;
            const rawArr = (raw && Array.isArray(raw)) ? raw : [];

            // Nếu phần tử có kpi_assign_data thì format đã đúng theo objective.
            // Ngược lại có thể là mảng KPI phẳng và cần nhóm lại.
            const listKPI = rawArr.length > 0 && Array.isArray(rawArr[0]?.kpi_assign_data)
                ? rawArr
                : (() => {
                    if (rawArr.length === 0) return [];
                    const first = rawArr[0];
                    if (first?.objective_month_item_id != null && first?.kpi_id != null) {
                        const grouped = {};
                        rawArr.forEach((it) => {
                            const objId = it.objective_month_item_id?.id ?? it.objective_month_item_id;
                            if (!objId) return;
                            if (!grouped[objId]) {
                                grouped[objId] = {
                                    objective_month_item_id: typeof it.objective_month_item_id === 'object'
                                        ? it.objective_month_item_id
                                        : objId,
                                    objective_month_item_name: it.objective_month_item_id?.name || '',
                                    objective_month_item_code: it.objective_month_item_id?.code || '',
                                    kpi_assign_data: [],
                                };
                            }
                            grouped[objId].kpi_assign_data.push(it);
                        });
                        return Object.values(grouped);
                    }
                    return rawArr;
                })();

            // Lấy employees từ employeeListData
            const employees = (employeeListData && Array.isArray(employeeListData))
                ? employeeListData.map((emp) => ({
                    id: emp.id,
                    name: emp.name || '',
                    code: emp.code || '',
                    work_email: emp.work_email || '',
                    is_manager: emp.is_manager || false,
                    is_manager_role: emp.is_manager || false,
                    position: emp.position || {},
                }))
                : [];

            return { listKPI, employees };
        }

        return { listKPI: [], employees: [] };
    }, [id, employeeAssignDetail, employeeListData, kpiListData]);

    const generateVersionCode = (planCode, termCode, existingVersion = '') => {
        if (!planCode || !termCode) return '';

        const planLastTwo = planCode.slice(-2);

        const prefix = `CT.${termCode}.${planLastTwo}`;

        if (existingVersion && existingVersion.startsWith(prefix)) {
            const parts = existingVersion.split('.');
            const lastPart = parts[parts.length - 1];
            const nextNumber = String(Number(lastPart) + 1).padStart(2, '0');
            return `${prefix}.${nextNumber}`;
        }
        
        // Nếu không có hoặc khác prefix, bắt đầu từ 01
        return `${prefix}.01`;
    };

    // Update state khi mappedData thay đổi
    useEffect(() => {
        if (mappedData.listKPI.length > 0 || mappedData.employees.length > 0) {
            setListKPI(mappedData.listKPI);
            setEmployees(mappedData.employees);
        }
    }, [mappedData]);

    // Populate data vào form khi ở mode view (có id và có items từ API)
    useEffect(() => {
        if (id && mappedData.items && tableRef?.current?.populateFormData) {
            tableRef.current.populateFormData(mappedData.items);
        }
    }, [id, mappedData.items, tableRef]);

    // Populate data từ upgradeData (isUpgrade=1) vào form
    useEffect(() => {
        if (!id && upgradeData?.current_version_data?.items && tableRef?.current?.populateFormData) {
            // Map items từ upgradeData về format tương tự mappedData.items
            const upgradeItems = upgradeData.current_version_data.items.map((item) => ({
                id: item.id,
                kpi_id: item.kpi_id,
                objective_month_item_id: item.objective_month_item_id,
                employee_id: item.employee_id,
                report_period_id: item.report_period_id,
                assign_amount: item.assign_amount,
                is_kpi_assigned: item.is_kpi_assigned,
                is_manager_kpi: item.is_manager_kpi,
                is_employee_kpi: item.is_employee_kpi,
                job_standard: item.job_standard,
                period_ids: item.period_ids || [],
                employee_period_ids: item.employee_period_ids || [],
            }));
            
            tableRef.current.populateFormData(upgradeItems);
        }
    }, [id, upgradeData, tableRef]);

    // Set breadcrumb dựa trên mode
    useEffect(() => {
        const breadcrumbItems = [
            { label: 'EWG', path: '/home-page' },
            { label: 'Bảng phân bổ chỉ tiêu cá nhân', path: PATH_ROUTE.employeeAssignConfig },
        ];

        if (id) {
            if (isEditMode) {
                // Mode chỉnh sửa: bỏ qua "Chi tiết", đi thẳng từ "Danh sách" sang "Chỉnh sửa"
                breadcrumbItems.push({
                  label: 'Khai báo',
                });
            } else {
                // Mode xem chi tiết
                breadcrumbItems.push({
                    label: 'Xem chi tiết',
                    path: `${PATH_ROUTE.createEmployeeAssignConfig}/${id}`,
                });
            }
        } else {
            // Mode tạo mới
            breadcrumbItems.push({
                label: 'Khai báo',
            });
        }

        dispatch(settingCommonAction.setBreadcrumb(breadcrumbItems));

        return () => {
            dispatch(settingCommonAction.clearBreadcrumb());
        };
    }, [dispatch, id, isEditMode]);

    // Xác định title cho Header
    const headerTitle = useMemo(() => {
        // Nếu là tạo mới (không có id): hiển thị "Phân bổ chỉ tiêu cá nhân"
        if (!id) {
            // Nếu có upgradeData (case tạo phiên bản mới), lấy từ current_version_data
            // if (upgradeData?.kpi_assign_data?.name) {
            //     return upgradeData.kpi_assign_data.name;
            // }
            // Nối chuỗi với department_id, monthly_period_id, yearly_period_id
            const departmentName = upgradeData?.current_version_data?.department_id?.name ||
                queryParams?.department_name || '';
            const monthlyPeriod = upgradeData?.current_version_data?.monthly_period_id?.description ||
                queryParams?.monthly_period_description || '';
            const yearlyPeriod = upgradeData?.current_version_data?.yearly_period_id?.description ||
                queryParams?.yearly_period_description || '';
            
            let title = 'Phân bổ chỉ tiêu cá nhân';
            if (departmentName) title += ` ${departmentName}`;
            if (monthlyPeriod && yearlyPeriod) title += ` ${monthlyPeriod}/${yearlyPeriod}`;
            
            return title;
        }
        // Nếu là view hoặc chỉnh sửa (có id): lấy từ name trong employeeAssignDetail
        return employeeAssignDetail?.name || 'Phân bổ chỉ tiêu cá nhân';
    }, [id, employeeAssignDetail?.name, upgradeData]);

    const getVersionCode = () => {
        const searchParams = new URLSearchParams(location.search);

        if (searchParams.get('isUpgrade') === '1') {
            const yearlyCode = upgradeData?.current_version_data?.yearly_period_id?.code || '';
            const monthlyCode = upgradeData?.current_version_data?.monthly_period_id?.code || '';
            const lastTwoDigits = monthlyCode.slice(-2);
            const currentVersion = upgradeData?.current_version_data?.version || '';
            
            if (!yearlyCode || !lastTwoDigits) return currentVersion;
            
            const versionPrefix = `CT.${yearlyCode}.${lastTwoDigits}`;
            const versionParts = currentVersion.split('.');
            const currentVersionNumber = versionParts[versionParts.length - 1] || '01';
            const nextNumber = String(Number(currentVersionNumber) + 1).padStart(2, '0');
            
            return `${versionPrefix}.${nextNumber}`;
        }

        if (id) {
            const yearlyCode = employeeAssignDetail?.yearly_period_id?.code || '';
            const monthlyCode = employeeAssignDetail?.monthly_period_id?.code || '';
            const lastTwoDigits = monthlyCode.slice(-2);
            const versionPrefix = yearlyCode && lastTwoDigits ? `CT.${yearlyCode}.${lastTwoDigits}` : '';
            const versionParts = employeeAssignDetail?.version?.split('.') || [];
            const versionNumber = versionParts[versionParts.length - 1] || '01';
            return versionPrefix ? `${versionPrefix}.${versionNumber}` : (employeeAssignDetail?.version || '');
        }

        const planCode = searchParams.get('plan_code') || '';
        const termCode = searchParams.get('term_code') || '';

        if (planCode && termCode) {
            const existingVersion =
                upgradeData?.current_version_data?.version ||
                upgradeData?.kpi_assign_data?.version ||
                '';

            return generateVersionCode(planCode, termCode, existingVersion);
        }

        return upgradeData?.current_version_data?.version || '';
    };

    return (
        <MainLayout>
            <LoadingHelper 
                openDialog={
                    isLoadingDetail || 
                    isLoadingEmployeeList || 
                    isLoadingKpiList || 
                    isLoadingUpgrade
                } 
            />
            <Box className='target-allocation'>
                <Header 
                    title={headerTitle} 
                    status={id ? (employeeAssignDetail?.state || null) : null}
                />

                <Filter 
                    periodName={
                        !id 
                            ? (upgradeData?.current_version_data
                                ? [
                                    upgradeData.current_version_data.yearly_period_id?.description,
                                    upgradeData.current_version_data.monthly_period_id?.description
                                  ].filter(v => v !== null && v !== undefined && v !== '').join(', ')
                                : [
                                    finalQueryParams?.yearly_period_name,
                                    finalQueryParams?.period_name,
                                ]
                                    .filter(Boolean)
                                    .join(', '))
                            : [
                                employeeAssignDetail?.yearly_period_id?.description,
                                employeeAssignDetail?.monthly_period_id?.description
                              ].filter(v => v !== null && v !== undefined && v !== '').join(', ')
                    }
                    departmentName={
                        !id
                            ? (upgradeData?.current_version_data?.department_id?.name
                                || finalQueryParams.department_name)
                            : (employeeAssignDetail?.department_id?.name || '')
                    }
                    copyVersion={
                        id 
                            ? (employeeAssignDetail?.old_version_id?.version || '') 
                            : (upgradeData?.current_version_data?.version || '')
                    }
                    versionCode= {getVersionCode()}
                    kpiAssignVersion={
                        id
                            ? (employeeAssignDetail?.kpi_assign_data?.version || '')
                            : (upgradeData?.current_version_data?.kpi_assign_data?.version
                                || upgradeData?.kpi_assign_data?.version
                                || upgradeData?.kpi_assign_data?.version || '')
                    }
                />

                <Box className='wrap-content'>
                    <Box className='wrap-table'>
                        <TableTargetAllocation
                            ref={tableRef}
                            listKPI={listKPI}
                            employees={employees}
                            isViewMode={!!id && !isEditMode}
                            existingItems={id ? (mappedData.items || []) : []}
                        />

                        <Footer 
                            tableRef={tableRef}
                            queryParams={finalQueryParams}
                            id={id}
                            history={history}
                            employeeAssignDetail={employeeAssignDetail}
                            isEditMode={isEditMode}
                            setIsEditMode={setIsEditMode}
                            upgradeData={upgradeData}
                        />
                    </Box>
                </Box>
            </Box>
        </MainLayout>
    );
}
