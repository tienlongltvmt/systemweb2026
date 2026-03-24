import React, { useEffect, useRef, useState, useImperativeHandle, forwardRef } from 'react';
import { useForm, Controller } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup/dist/yup.js';

import {
    Box,
    Paper,
    IconButton,
    Table,
    TableHead,
    TableBody,
    TableRow,
    TableCell,
    Radio,
    RadioGroup,
    FormControlLabel,
} from '@material-ui/core';
import ExpandMoreIcon from '@material-ui/icons/ExpandMore';
import ChevronRightIcon from '@material-ui/icons/ChevronRight';

import InputSearchComponent from '@commons/InputSearchComponent';
import TypographySystem from '@newCommon/Typography';
import Checkbox from '@newCommon/Checkbox';

import NumberField from './NumberField';
import { toastFail } from '@commons/utils';
import CheckedBangGiaoIcon from '@assets/icon/checked_bang_giao.svg';

const TableTargetAllocation = forwardRef(
    ({ listKPI = [], employees = [], isViewMode = false, existingItems = [] }, ref) => {
    const rightTableRef = useRef(null);
    const leftTableRef = useRef(null);
    const resizerRef = useRef(null);
    const isDisabled = isViewMode; // Disable khi ở mode view (không phải mode edit)
    const [tableMaxHeight, setTableMaxHeight] = useState(520);

    // State cho search
    const [searchKPI, setSearchKPI] = useState('');
    const [searchEmployee, setSearchEmployee] = useState('');
    
    // State cho resizable columns
    const [leftWidth, setLeftWidth] = useState(50); // % chiều rộng bảng trái

    // State expand/collapse theo từng group
    const [expandedGroups, setExpandedGroups] = useState(() => {
        const initialExpanded = {};
        (listKPI || []).forEach((group, index) => {
            const key = group?.objective_month_item_id ?? `group-${index}`;
            initialExpanded[key] = true;
        });
        return initialExpanded;
    });

    // State để lưu giá trị job_norm của từng employee khi chuyển đổi role
    const [savedJobNormValues, setSavedJobNormValues] = useState({});

    // State expand/collapse cho từng KPI có period_ids
    const [expandedKpiRows, setExpandedKpiRows] = useState({});

    // Helper: KPI có period_ids hay không
    const hasPeriodIds = (item) =>
        Array.isArray(item?.period_ids) && item.period_ids.length > 0;

    // Helper: Chuẩn hóa groupKey (objective_month_item_id có thể là id hoặc object {id, name, ...})
    const normGroupKey = (group, fallback) => {
        const ob = group?.objective_month_item_id;
        if (ob != null) return (typeof ob === 'object' && ob !== null && ob.id != null) ? ob.id : ob;
        return fallback;
    };

    // Helper: Tên field amount - với period: amount_grp_item_p{periodId}_emp; không period: amount_grp_item_emp
    const getAmountFieldName = (groupKey, itemKey, periodId, empId) => {
        if (periodId != null) {
            return `amount_${groupKey}_${itemKey}_p${periodId}_${empId}`;
        }
        return `amount_${groupKey}_${itemKey}_${empId}`;
    };

    const getIsKpiAssignedFieldName = (groupKey, itemKey, periodId, empId) => {
        if (periodId != null) {
            return `is_kpi_assigned_${groupKey}_${itemKey}_p${periodId}_${empId}`;
        }
        return `is_kpi_assigned_${groupKey}_${itemKey}_${empId}`;
    };

    const normalizeText = (value) => String(value || '').trim().toLowerCase();

    const getEmployeePeriodEntries = (item, empId) => {
        const employeePeriodIdsByEmployee = item?.employee_period_ids_by_employee;
        if (empId != null && employeePeriodIdsByEmployee?.[empId]) {
            return employeePeriodIdsByEmployee[empId];
        }

        return Array.isArray(item?.employee_period_ids) ? item.employee_period_ids : [];
    };

    const getMappedReportPeriodId = (item, period, empId) => {
        const fallbackPeriodId = period?.id;
        const employeePeriodIds = getEmployeePeriodEntries(item, empId);

        if (employeePeriodIds.length === 0) {
            return fallbackPeriodId;
        }

        const matchedByDescription = employeePeriodIds.find(
            (employeePeriod) =>
                normalizeText(employeePeriod?.description) === normalizeText(period?.description)
        );

        return matchedByDescription?.report_period_id
            ?? matchedByDescription?.id
            ?? fallbackPeriodId;
    };

    const getManagerTargetValue = (item, periodId = null) => {
        if (periodId != null) {
            const matchedPeriod = (item?.period_ids || []).find((period) => period?.id === periodId);
            return Number(matchedPeriod?.amount || 0);
        }

        if (item?.kpi_id?.kpi_type === 'qualitative') {
            return Number(item?.kpi_id?.amount ?? item?.amount ?? 0);
        }

        const periods = Array.isArray(item?.period_ids) ? item.period_ids : [];
        if (periods.length > 0) {
            return periods.reduce((sum, period) => sum + (Number(period?.amount) || 0), 0);
        }

        return Number(item?.kpi_id?.amount ?? item?.amount ?? 0);
    };

    const renderRightReadonlyValue = (value) => (
        <Box
            style={{
                minHeight: 30,
                height: 30,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                width: '100%',
            }}
        >
            <TypographySystem
                variant='label'
                tag='p'
                style={{ textAlign: 'center', color: '#677383', margin: 0, lineHeight: '30px' }}
            >
                {value}
            </TypographySystem>
        </Box>
    );

    // Helper: Chuẩn hóa groupKey (objective_month_item_id có thể là object {id, name} hoặc primitive)
    const getGroupKey = (group, fallbackIndex) => {
        const obj = group?.objective_month_item_id;
        if (obj != null && typeof obj === 'object' && obj?.id != null) return obj.id;
        if (obj != null) return obj;
        return `group-${fallbackIndex}`;
    };

    const handleToggleKpiRow = (rowKey) => {
        setExpandedKpiRows((prev) => ({ ...prev, [rowKey]: !prev[rowKey] }));
    };

    // Đồng bộ lại expandedGroups khi listKPI thay đổi
    useEffect(() => {
        if (!Array.isArray(listKPI)) return;
        setExpandedGroups((prev) => {
            const next = {};
            listKPI.forEach((group, index) => {
                const key = group?.objective_month_item_id ?? `group-${index}`;
                next[key] = prev[key] !== undefined ? prev[key] : true;
            });
            return next;
        });
    }, [listKPI]);

    const {
        control,
        watch,
        setValue,
        getValues,
    } = useForm({
        resolver: yupResolver(),
        defaultValues: {},
    });

    const formValues = watch();

    // Filter listKPI dựa trên search term
    const filteredListKPI = React.useMemo(() => {
        if (!searchKPI || searchKPI.trim() === '') {
            return listKPI;
        }
        const searchTerm = searchKPI.toLowerCase().trim();
        return listKPI
            .map((group) => {
                const objectiveName = (group?.objective_month_item_name || '').toLowerCase();
                const kpiAssignData = Array.isArray(group?.kpi_assign_data) ? group.kpi_assign_data : [];
                
                // Nếu tên mục tiêu khớp, giữ nguyên toàn bộ group
                if (objectiveName.includes(searchTerm)) {
                    return group;
                }
                
                // Nếu không, filter các KPI con
                const filteredKPIs = kpiAssignData.filter((item) => {
                    const kpiName = (item?.kpi_id?.kpi_name || '').toLowerCase();
                    return kpiName.includes(searchTerm);
                });
                
                // Nếu có KPI con khớp, trả về group với KPI đã filter
                if (filteredKPIs.length > 0) {
                    return {
                        ...group,
                        kpi_assign_data: filteredKPIs
                    };
                }
                
                return null;
            })
            .filter(Boolean);
    }, [listKPI, searchKPI]);

    // Kiểm tra xem có KPI nào không phải qualitative không (để hiển thị cột "Tổng giá trị")
    const shouldShowTotalValueColumn = React.useMemo(() => {
        return filteredListKPI?.some((group) => {
            const kpiAssignData = Array.isArray(group?.kpi_assign_data) ? group.kpi_assign_data : [];
            return kpiAssignData.some(
                (item) => item?.kpi_id?.kpi_type !== 'qualitative'
            );
        });
    }, [filteredListKPI]);

    // Kiểm tra xem có KPI nào không phải qualitative không (để hiển thị cột "Giá trị" và "ĐVT")
    const shouldShowValueAndUnitColumns = React.useMemo(() => {
        return filteredListKPI?.some((group) => {
            const kpiAssignData = Array.isArray(group?.kpi_assign_data) ? group.kpi_assign_data : [];
            return kpiAssignData.some(
                (item) => item?.kpi_id?.kpi_type !== 'qualitative'
            );
        });
    }, [filteredListKPI]);

    // Filter employees dựa trên search term
    const filteredEmployees = React.useMemo(() => {
        if (!searchEmployee || searchEmployee.trim() === '') {
            return employees;
        }
        const searchTerm = searchEmployee.toLowerCase().trim();
        return employees.filter((emp) => {
            // Tìm theo tên nhân viên
            const empName = (emp?.name || '').toLowerCase();
            // Tìm theo email nhân viên
            const empEmail = (emp?.work_email || '').toLowerCase();
            return empName.includes(searchTerm) || empEmail.includes(searchTerm);
        });
    }, [employees, searchEmployee]);

    // Set default value cho Radio Role dựa trên is_manager từ API
    useEffect(() => {
        if (employees && employees.length > 0) {
            const currentValues = getValues();
            employees.forEach((emp) => {
                const empId = emp?.id ?? emp?.code;
                const roleFieldName = `employee_role_${empId}`;
                const isManager = Boolean(emp?.is_manager);

                // Chỉ set default value nếu chưa có giá trị
                if (currentValues[roleFieldName] === undefined) {
                    setValue(roleFieldName, isManager ? 'manager' : 'employee');
                }
            });
        }
    }, [employees, setValue, getValues]);

    // Pre-fill amount cho trường hợp phòng ban chỉ có 1 người (tạo mới từ get_kpi_list)
    // Để cột "Tổng giá trị" hiển thị đúng theo amount từ API
    const hasInitializedSingleEmployeeFromKpiList = useRef(false);
    useEffect(() => {
        if (
            !isViewMode &&
            Array.isArray(listKPI) &&
            listKPI.length > 0 &&
            Array.isArray(employees) &&
            employees.length === 1 &&
            (!Array.isArray(existingItems) || existingItems.length === 0) &&
            !hasInitializedSingleEmployeeFromKpiList.current
        ) {
            const emp = employees[0];
            const empId = emp?.id ?? emp?.code;
            if (empId == null) return;

            listKPI.forEach((group) => {
                const groupKey = group?.objective_month_item_id ?? `group-${group.index}`;
                const kpiAssignData = Array.isArray(group?.kpi_assign_data) ? group.kpi_assign_data : [];
                kpiAssignData.forEach((item) => {
                    const itemKey = item?.kpi_id?.id ?? `item-${item.index}`;
                    const periods = Array.isArray(item?.period_ids) ? item.period_ids : [];
                    if (periods.length > 0) {
                        periods.forEach((p) => {
                            const fname = getAmountFieldName(groupKey, itemKey, p?.id, empId);
                            setValue(fname, p?.amount != null && p?.amount !== '' ? Number(p.amount) : 0);
                            const isKpiAssignedFieldName = getIsKpiAssignedFieldName(
                                groupKey,
                                itemKey,
                                p?.id,
                                empId
                            );
                            setValue(isKpiAssignedFieldName, true);
                        });
                    } else {
                        const fieldName = getAmountFieldName(groupKey, itemKey, null, empId);
                        const value = item?.amount;
                        setValue(fieldName, value != null && value !== '' ? Number(value) : 0);
                        const isKpiAssignedFieldName = getIsKpiAssignedFieldName(
                            groupKey,
                            itemKey,
                            null,
                            empId
                        );
                        setValue(isKpiAssignedFieldName, true);
                    }
                });
            });
            hasInitializedSingleEmployeeFromKpiList.current = true;
        }
    }, [listKPI, employees, existingItems, isViewMode, setValue]);

    const collectFormData = () => {
        const allFormValues = getValues();
        const items = [];
        const isUpdateMode = Array.isArray(existingItems) && existingItems.length > 0;

        // Tạo map để lưu tất cả existing items (cho update mode)
        // Map cho KPI items: key = `${kpi_id}_${objective_month_item_id}_${employee_id}`
        const existingItemsMap = new Map();
        const allExistingItemsMap = new Map(); // Map để lưu toàn bộ existing items
        
        if (Array.isArray(existingItems)) {
            existingItems.forEach((existingItem) => {
                const rowId = existingItem.id ?? existingItem.item_id;
                const kpiId = existingItem.kpi_id?.id ?? existingItem.kpi_id;
                const objectiveId = existingItem.objective_month_item_id?.id
                    ?? existingItem.objective_month_item_id;
                const empId = existingItem.employee_id?.id ?? existingItem.employee_id;
                const nestedPeriods = Array.isArray(existingItem.period_ids)
                    ? existingItem.period_ids
                    : [];
                const periodIdTop = existingItem.report_period_id?.id
                    ?? existingItem.report_period_id;

                if (!rowId || kpiId == null || objectiveId == null || empId == null) return;

                const registerAssignmentKeysForPeriod = (periodEntity) => {
                    const candidates = new Set();
                    const rp = periodEntity?.report_period_id?.id ?? periodEntity?.report_period_id;
                    const directId = periodEntity?.id;
                    if (rp != null) candidates.add(rp);
                    if (directId != null) candidates.add(directId);
                    candidates.forEach((pkey) => {
                        existingItemsMap.set(`${kpiId}_${objectiveId}_${pkey}_${empId}`, rowId);
                    });
                };

                const buildRoleBase = () => ({
                    item_id: rowId,
                    kpi_id: kpiId,
                    objective_month_item_id: objectiveId,
                    employee_id: empId,
                    assign_amount: existingItem.assign_amount,
                    is_kpi_assigned: existingItem.is_kpi_assigned || false,
                    job_standard: existingItem.job_standard,
                    is_manager_kpi: existingItem.is_manager_kpi || false,
                    is_employee_kpi: existingItem.is_employee_kpi || false,
                });

                if (nestedPeriods.length > 0) {
                    nestedPeriods.forEach((p) => {
                        registerAssignmentKeysForPeriod(p);
                        const rid = p?.report_period_id?.id ?? p?.report_period_id ?? p?.id;
                        const baseItem = {
                            ...buildRoleBase(),
                            assign_amount: p.assign_amount ?? existingItem.assign_amount,
                            is_kpi_assigned: p.is_kpi_assigned ?? existingItem.is_kpi_assigned,
                            report_period_id: rid,
                        };
                        const aliasIds = new Set();
                        if (rid != null) aliasIds.add(rid);
                        if (p?.id != null) aliasIds.add(p.id);
                        aliasIds.forEach((pkey) => {
                            allExistingItemsMap.set(
                                `${kpiId}_${objectiveId}_${pkey}_${empId}`,
                                { ...baseItem, report_period_id: pkey },
                            );
                        });
                    });
                } else if (periodIdTop != null) {
                    registerAssignmentKeysForPeriod({
                        report_period_id: periodIdTop,
                        id: periodIdTop,
                    });
                    const key = `${kpiId}_${objectiveId}_${periodIdTop}_${empId}`;
                    const baseItem = buildRoleBase();
                    baseItem.report_period_id = periodIdTop;
                    allExistingItemsMap.set(key, baseItem);
                } else {
                    const key = `${kpiId}_${objectiveId}_${empId}`;
                    existingItemsMap.set(key, rowId);
                    allExistingItemsMap.set(key, buildRoleBase());
                }
            });
        }

        // Tạo map để lưu thông tin role của mỗi employee (job_standard, is_manager_kpi, is_employee_kpi)
        const employeeRoleMap = new Map();
        employees?.forEach((emp) => {
            const empId = emp?.id ?? emp?.code;
            const roleFieldName = `employee_role_${empId}`; // Dùng field mới
            const jobNormFieldName = `job_norm_${empId}`;

            const roleValue = allFormValues[roleFieldName]; // 'manager' | 'employee'
            const isManager = roleValue === 'manager';
            const isEmployee = roleValue === 'employee';
            
            const jobStandard = allFormValues[jobNormFieldName];

            // Luôn lưu role
            employeeRoleMap.set(empId, {
                job_standard: jobStandard != null && jobStandard !== '' 
                    ? Number(jobStandard) 
                    : 0,
                is_manager_kpi: isManager,
                is_employee_kpi: isEmployee,
            });
        });

        // Sử dụng listKPI gốc để collect data (không filter)
        listKPI?.forEach((group, groupIdx) => {
            const groupKey = group?.objective_month_item_id ?? `group-${groupIdx}`;
            const objectiveMonthItemId = group?.objective_month_item_id;
            const kpiAssignData = Array.isArray(group?.kpi_assign_data) ? group.kpi_assign_data : [];

            kpiAssignData.forEach((item, itemIdx) => {
                const itemKey = item?.kpi_id?.id ?? `item-${itemIdx}`;
                const kpiId = item?.kpi_id?.id;
                const periods = Array.isArray(item?.period_ids) ? item.period_ids : [];
                const hasPeriods = periods.length > 0;

                // Sử dụng employees gốc để collect data (không filter)
                employees?.forEach((emp) => {
                    const empId = emp?.id ?? emp?.code;
                    // Manager dựa trên role hiện tại (radio trong footer), thay vì chỉ dựa vào API `emp.is_manager`
                    const isManagerNow = Boolean(employeeRoleMap.get(empId)?.is_manager_kpi);
                    const isManagerFromStart = Boolean(emp?.is_manager); // Manager theo API ban đầu (chỉ dùng cho một số logic hiển thị)

                    if (hasPeriods) {
                        // KPI có period_ids: một item mỗi period
                        periods.forEach((period) => {
                            const periodId = period?.id;
                            const reportPeriodId = getMappedReportPeriodId(item, period, empId);
                            const fieldName = getAmountFieldName(groupKey, itemKey, periodId, empId);
                            const assignAmount = allFormValues[fieldName];
                            const isKpiAssignedFieldName = getIsKpiAssignedFieldName(
                                groupKey,
                                itemKey,
                                periodId,
                                empId
                            );
                            const isKpiAssigned = allFormValues[isKpiAssignedFieldName] || false;

                            const itemData = {
                                kpi_id: kpiId,
                                objective_month_item_id: objectiveMonthItemId,
                                employee_id: empId,
                                report_period_id: reportPeriodId,
                            };

                            const mapKey = `${kpiId}_${objectiveMonthItemId}_${periodId}_${empId}`;
                            const existingItemId = existingItemsMap.get(mapKey);
                            if (existingItemId) {
                                itemData.item_id = existingItemId;
                            }

                            if (isManagerNow) {
                                itemData.assign_amount = getManagerTargetValue(item, periodId);
                            } else {
                                itemData.assign_amount = (
                                    assignAmount != null &&
                                    assignAmount !== '' &&
                                    !Number.isNaN(Number(assignAmount))
                                )
                                    ? Number(assignAmount)
                                    : 0;
                            }

                            const employeeRole = employeeRoleMap.get(empId);
                            if (employeeRole) {
                                itemData.job_standard = employeeRole.job_standard;
                                itemData.is_manager_kpi = employeeRole.is_manager_kpi;
                                itemData.is_employee_kpi = employeeRole.is_employee_kpi;
                                itemData.is_kpi_assigned = isManagerNow ? true : isKpiAssigned;
                            } else {
                                itemData.is_kpi_assigned = isKpiAssigned;
                            }
                            items.push(itemData);
                        });
                    } else {
                        // KPI không có period_ids: logic cũ
                        const fieldName = getAmountFieldName(groupKey, itemKey, null, empId);
                        const assignAmount = allFormValues[fieldName];
                        const isKpiAssignedFieldName = getIsKpiAssignedFieldName(
                            groupKey,
                            itemKey,
                            null,
                            empId
                        );
                        const isKpiAssigned = allFormValues[isKpiAssignedFieldName] || false;

                        const itemData = {
                            kpi_id: kpiId,
                            objective_month_item_id: objectiveMonthItemId,
                            employee_id: empId,
                        };

                        const mapKey = `${kpiId}_${objectiveMonthItemId}_${empId}`;
                        const existingItemId = existingItemsMap.get(mapKey);
                        if (existingItemId) {
                            itemData.item_id = existingItemId;
                        }

                        if (isManagerNow) {
                            itemData.assign_amount = getManagerTargetValue(item);
                        } else {
                            itemData.assign_amount = (
                                assignAmount != null &&
                                assignAmount !== '' &&
                                !Number.isNaN(Number(assignAmount))
                            )
                                ? Number(assignAmount)
                                : 0;
                        }

                        const employeeRole = employeeRoleMap.get(empId);
                        if (employeeRole) {
                            itemData.job_standard = employeeRole.job_standard;
                            itemData.is_manager_kpi = employeeRole.is_manager_kpi;
                            itemData.is_employee_kpi = employeeRole.is_employee_kpi;
                            itemData.is_kpi_assigned = isManagerNow ? true : isKpiAssigned;
                        } else {
                            itemData.is_kpi_assigned = isKpiAssigned;
                        }
                        items.push(itemData);
                    }
                });
            });
        });

        // Nếu là update mode, cần thêm các items không thay đổi từ existingItems
        if (isUpdateMode) {
            // Tạo set để track các items đã được thêm từ form
            const formItemsKeys = new Set();
            items.forEach((item) => {
                if (item.kpi_id && item.objective_month_item_id && item.employee_id) {
                    const key = item.report_period_id != null
                        ? `${item.kpi_id}_${item.objective_month_item_id}_${item.report_period_id}_${item.employee_id}`
                        : `${item.kpi_id}_${item.objective_month_item_id}_${item.employee_id}`;
                    formItemsKeys.add(key);
                }
            });

            // Thêm các items từ existingItems mà chưa có trong form items
            allExistingItemsMap.forEach((existingItem, key) => {
                if (!formItemsKeys.has(key)) {
                    // Item này không có trong form (không thay đổi), vẫn cần truyền lên
                    const unchangedItem = {
                        item_id: existingItem.item_id,
                        kpi_id: existingItem.kpi_id,
                        objective_month_item_id: existingItem.objective_month_item_id,
                        employee_id: existingItem.employee_id,
                        assign_amount: existingItem.assign_amount,
                        is_kpi_assigned: existingItem.is_kpi_assigned,
                        job_standard: existingItem.job_standard,
                        is_manager_kpi: existingItem.is_manager_kpi,
                        is_employee_kpi: existingItem.is_employee_kpi,
                    };
                    if (existingItem.report_period_id != null) {
                        unchangedItem.report_period_id = existingItem.report_period_id;
                    }

                    // Cập nhật thông tin role từ form nếu có (có thể role đã thay đổi)
                    const employeeRole = employeeRoleMap.get(existingItem.employee_id);
                    if (employeeRole) {
                        unchangedItem.job_standard = employeeRole.job_standard;
                        unchangedItem.is_manager_kpi = employeeRole.is_manager_kpi;
                        unchangedItem.is_employee_kpi = employeeRole.is_employee_kpi;
                        
                        // Tìm employee để kiểm tra is_manager từ đầu
                        const emp = employees?.find(e => (e?.id ?? e?.code) === existingItem.employee_id);
                        const isManagerFromStart = Boolean(emp?.is_manager);
                        
                        // Logic truyền is_kpi_assigned:
                        // - Nếu là manager từ đầu (emp?.is_manager = true) → luôn truyền is_kpi_assigned = true
                        // - Nếu không → giữ nguyên giá trị hiện tại từ existingItem
                        if (isManagerFromStart) {
                            unchangedItem.is_kpi_assigned = true;
                        }
                        // Nếu không phải manager từ đầu, giữ nguyên giá trị từ existingItem
                    }

                    items.push(unchangedItem);
                }
            });
        }

        return { items };
    };

    // Function để validate giá trị vs tổng giá trị
    const validateFormData = () => {
        const allFormValues = getValues();
        const blockingErrors = []; // Lỗi chặn không cho lưu/xác nhận
        const warningErrors = []; // Lỗi warning nhưng vẫn cho phép xác nhận

        listKPI?.forEach((group) => {
            const groupKey = group?.objective_month_item_id ?? `group-${group.index}`;
            const kpiAssignData = Array.isArray(group?.kpi_assign_data) ? group.kpi_assign_data : [];

            kpiAssignData.forEach((item) => {
                const itemKey = item?.kpi_id?.id ?? `item-${item.index}`;
                const periods = Array.isArray(item?.period_ids) ? item.period_ids : [];
                const hasPeriods = periods.length > 0;
                // Khi có period_ids: warningValue = sum(period.amount)
                const warningValue = hasPeriods
                    ? periods.reduce((a, p) => a + (Number(p?.amount) || 0), 0)
                    : (item?.amount ?? 0);
                const kpiType = item?.kpi_id?.kpi_type; // positive/negative

                // Parse giá trị từ API
                const parseValue = (val) => {
                    if (!val || val === '') return 0;
                    const cleanVal = String(val).replace(/%/g, '').trim();
                    const num = parseFloat(cleanVal);
                    return Number.isNaN(num) ? 0 : num;
                };

                const targetValueNum = parseValue(warningValue);

                // Validate: Nếu giá trị = 0, phải có ít nhất 1 employee được check "giao chỉ tiêu"
                if (targetValueNum === 0) {
                    const hasKpiAssigned = employees?.some((emp) => {
                        const empId = emp?.id ?? emp?.code;
                        if (hasPeriods) {
                            return periods.some((period) => {
                                const isKpiAssignedFieldName = getIsKpiAssignedFieldName(
                                    groupKey,
                                    itemKey,
                                    period?.id,
                                    empId
                                );
                                return allFormValues[isKpiAssignedFieldName] === true;
                            });
                        }

                        const isKpiAssignedFieldName = getIsKpiAssignedFieldName(
                            groupKey,
                            itemKey,
                            null,
                            empId
                        );
                        return allFormValues[isKpiAssignedFieldName] === true;
                    });

                    if (!hasKpiAssigned) {
                        const kpiName = item?.kpi_id?.kpi_name || 'KPI';
                        blockingErrors.push({
                            kpiName,
                            message: 'cần chọn giao chỉ tiêu cho ít nhất 1 nhân viên',
                        });
                    }
                }

                // Validate positive/negative: chưa giao đủ chỉ tiêu
                // Tính tổng giá trị đã giao - dùng getAmountFieldName khi có period_ids
                let totalValue = 0;
                let targetValueForEmployees = targetValueNum;
                
                employees?.forEach((emp) => {
                    const empId = emp?.id ?? emp?.code;
                    const isManager = Boolean(emp?.is_manager);
                    
                    let parsedValue = 0;
                    if (hasPeriods) {
                        periods.forEach((p) => {
                            const fname = getAmountFieldName(groupKey, itemKey, p?.id, empId);
                            parsedValue += parseValue(allFormValues[fname]);
                        });
                    } else {
                        const fieldName = getAmountFieldName(groupKey, itemKey, null, empId);
                        parsedValue = parseValue(allFormValues[fieldName]);
                    }
                    
                    if (isManager) {
                        targetValueForEmployees -= parsedValue;
                    } else {
                        totalValue += parsedValue;
                    }
                });

                if (targetValueForEmployees > 0 && totalValue >= 0) {
                    // KPI thuận (positive): giá trị càng cao càng tốt
                    if (kpiType === 'positive') {
                        if (totalValue < targetValueForEmployees) {
                            const kpiName = item?.kpi_id?.kpi_name || 'KPI';
                            warningErrors.push({
                                kpiName,
                                message: 'Chưa giao đủ chỉ tiêu',
                            });
                        }
                    }
                    // KPI nghịch (negative): giá trị càng thấp càng tốt
                    else if (kpiType === 'negative') {
                        if (totalValue > targetValueNum) {
                            const kpiName = item?.kpi_id?.kpi_name || 'KPI';
                            warningErrors.push({
                                kpiName,
                                message: 'Chưa giao đủ chỉ tiêu',
                            });
                        }
                    }
                }
            });
        });

        return { blockingErrors, warningErrors };
    };

    // Function để populate data vào form từ API detail
    const populateFormData = (items) => {
        if (!Array.isArray(items)) return;

        // Tạo map để lưu job_standard và role info cho mỗi employee
        const employeeRoleMap = new Map();

        items.forEach((item, index) => {
            const objectiveId = item.objective_month_item_id?.id;
            const kpiId = item.kpi_id?.id;
            const empId = item.employee_id?.id;
            
            if (!empId) return;

            // Set assign_amount cho KPI items (kpiId > 0)
            if (objectiveId && kpiId && kpiId > 0) {
                const groupKey = objectiveId;
                const itemKey = kpiId;
                const itemPeriods = Array.isArray(item?.period_ids) ? item.period_ids : [];
                const employeePeriodEntries = getEmployeePeriodEntries(item, empId);

                if (itemPeriods.length > 0 && employeePeriodEntries.length > 0) {
                    itemPeriods.forEach((period) => {
                        const matchedEmployeePeriod = employeePeriodEntries.find(
                            (employeePeriod) =>
                                normalizeText(employeePeriod?.description) === normalizeText(period?.description)
                        );
                        const fieldName = getAmountFieldName(groupKey, itemKey, period?.id, empId);
                        const isKpiAssignedFieldName = getIsKpiAssignedFieldName(
                            groupKey,
                            itemKey,
                            period?.id,
                            empId
                        );

                        if (matchedEmployeePeriod?.assign_amount != null) {
                            setValue(fieldName, matchedEmployeePeriod.assign_amount);
                        }

                        if (matchedEmployeePeriod?.is_kpi_assigned) {
                            setValue(isKpiAssignedFieldName, true);
                        }
                    });
                } else {
                    const periodId = item.report_period_id?.id ?? item.report_period_id;
                    const fieldName = getAmountFieldName(groupKey, itemKey, periodId, empId);
                    const isKpiAssignedFieldName = getIsKpiAssignedFieldName(
                        groupKey,
                        itemKey,
                        periodId,
                        empId
                    );

                    if (item.assign_amount != null) {
                        setValue(fieldName, item.assign_amount);
                    }

                    if (item.is_kpi_assigned) {
                        setValue(isKpiAssignedFieldName, true);
                    }
                }
            }

            if (kpiId === 0 && !employeeRoleMap.has(empId)) {
                const roleInfo = {
                    job_standard: item.job_standard,
                    is_manager_kpi: item.is_manager_kpi || false,
                    is_employee_kpi: item.is_employee_kpi || false,
                };
                employeeRoleMap.set(empId, roleInfo);
            }
        });

        // Set role và job_standard cho mỗi employee
        employeeRoleMap.forEach((roleInfo, empId) => {
            const roleFieldName = `employee_role_${empId}`;
            const jobNormFieldName = `job_norm_${empId}`;
            
            // Set role: 'manager' hoặc 'employee'
            if (roleInfo.is_manager_kpi) {
                setValue(roleFieldName, 'manager');
            } else if (roleInfo.is_employee_kpi) {
                setValue(roleFieldName, 'employee');
            }
            
            // Set job_standard (bao gồm cả giá trị 0 và null)
            setValue(jobNormFieldName, roleInfo.job_standard ?? '');
        });
    };

    // Function để lấy data cho popup tổng quan
    const getOverviewData = () => {
        const allFormValues = getValues();
        const rows = [];
        const employeeColumns = [];

        // Tạo danh sách columns từ employees
        employees?.forEach((emp) => {
            const empId = emp?.id ?? emp?.code;
            const empName = emp?.name || emp?.code || '';
            employeeColumns.push({
                key: `emp_${empId}`,
                label: empName,
            });
        });

        // Duyệt qua tất cả KPI để tạo rows
        listKPI?.forEach((group) => {
            const groupKey = group?.objective_month_item_id ?? `group-${group.index}`;
            const kpiAssignData = Array.isArray(group?.kpi_assign_data) ? group.kpi_assign_data : [];

            kpiAssignData.forEach((item) => {
                const itemKey = item?.kpi_id?.id ?? `item-${item.index}`;
                const kpiName = item?.kpi_id?.kpi_name || '';
                const periods = Array.isArray(item?.period_ids) ? item.period_ids : [];
                const hasPeriods = periods.length > 0;
                // Khi có period_ids: targetValue = sum(period.amount)
                const targetValue = hasPeriods
                    ? periods.reduce((a, p) => a + (Number(p?.amount) || 0), 0)
                    : (item?.amount || 0);

                // Parse giá trị từ API
                const parseValue = (val) => {
                    if (!val || val === '') return 0;
                    const cleanVal = String(val).replace(/%/g, '').trim();
                    const num = parseFloat(cleanVal);
                    return Number.isNaN(num) ? 0 : num;
                };

                const targetValueNum = parseValue(targetValue);
                const kpiType = item?.kpi_id?.kpi_type;
                const isQualitative = kpiType === 'qualitative';
                const isZeroValue = targetValueNum === 0;

                // Tính tổng giá trị giao từ các input
                let totalAssigned = 0;
                const rowData = {
                    id: `kpi_${itemKey}`,
                    kpiName: kpiName,
                };

                employees?.forEach((emp) => {
                    const empId = emp?.id ?? emp?.code;
                    const isDisabledField = Boolean(emp?.is_manager);
                    let assignAmount = 0;
                    if (hasPeriods) {
                        periods.forEach((p) => {
                            const fname = getAmountFieldName(groupKey, itemKey, p?.id, empId);
                            assignAmount += parseValue(allFormValues[fname]);
                        });
                    } else {
                        const fieldName = getAmountFieldName(groupKey, itemKey, null, empId);
                        assignAmount = parseValue(allFormValues[fieldName]);
                    }
                    const isKpiAssigned = hasPeriods
                        ? periods.some((period) => {
                            const isKpiAssignedFieldName = getIsKpiAssignedFieldName(
                                groupKey,
                                itemKey,
                                period?.id,
                                empId
                            );
                            return allFormValues[isKpiAssignedFieldName] || false;
                        })
                        : (() => {
                            const isKpiAssignedFieldName = getIsKpiAssignedFieldName(
                                groupKey,
                                itemKey,
                                null,
                                empId
                            );
                            return allFormValues[isKpiAssignedFieldName] || false;
                        })();

                    // Nếu giá trị = 0 hoặc là qualitative KPI, hiển thị checkbox (true/false)
                    if (isZeroValue || isQualitative) {
                        rowData[`emp_${empId}`] = isKpiAssigned;
                        if (isKpiAssigned && !isDisabledField) {
                            totalAssigned += 1;
                        }
                    } else {
                        const numericAmount = Number.isFinite(assignAmount) ? assignAmount : 0;
                        rowData[`emp_${empId}`] = numericAmount;
                        if (!isDisabledField) {
                            totalAssigned += numericAmount;
                        }
                    }
                });

                // Lấy tổng giá trị đã giao (totalAssigned) để hiển thị trong cột "Tổng giá trị"
                // Nếu là qualitative hoặc zero value và không có checkbox nào được tích, để trống
                if ((isZeroValue || isQualitative) && totalAssigned === 0) {
                    rowData.total = '';
                } else {
                    rowData.total = totalAssigned;
                }
                // Lưu targetValue để tính warning trong PopupOverview
                rowData.targetValue = targetValue;
                // Lưu kpi_type để xác định logic warning
                rowData.kpiType = item?.kpi_id?.kpi_type;
                rowData.amount = item?.kpi_id?.amount;

                rows.push(rowData);

                // Nếu KPI có period_ids, thêm các dòng "tuần" vào PopupOverview
                if (hasPeriods) {
                    periods.forEach((period) => {
                        const periodId = period?.id;
                        const periodTarget = period?.amount ?? 0;
                        const periodTargetValueNum = parseValue(periodTarget);
                        const isZeroValuePeriod = periodTargetValueNum === 0;

                        let totalAssignedForPeriod = 0;
                        const periodRowData = {
                            id: `kpi_${itemKey}_p${periodId}`,
                            kpiName: period?.description ?? '',
                        };

                        employees?.forEach((emp) => {
                            const empId = emp?.id ?? emp?.code;
                            const isDisabledField = Boolean(emp?.is_manager);

                            const fieldName = getAmountFieldName(groupKey, itemKey, periodId, empId);
                            const isKpiAssignedFieldName = getIsKpiAssignedFieldName(
                                groupKey,
                                itemKey,
                                periodId,
                                empId
                            );

                            const isKpiAssigned = allFormValues[isKpiAssignedFieldName] || false;

                            // Với manager ở chế độ read-only, formValues có thể không có giá trị.
                            // Vì vậy, lấy trực tiếp theo hàm getManagerTargetValue để hiển thị đúng.
                            const numericAmount = isDisabledField
                                ? getManagerTargetValue(item, periodId)
                                : parseValue(allFormValues?.[fieldName]);

                            if (isZeroValuePeriod || isQualitative) {
                                periodRowData[`emp_${empId}`] = isKpiAssigned;
                                if (isKpiAssigned && !isDisabledField) {
                                    totalAssignedForPeriod += 1;
                                }
                            } else {
                                const v = Number.isFinite(numericAmount) ? numericAmount : 0;
                                periodRowData[`emp_${empId}`] = v;
                                if (!isDisabledField) {
                                    totalAssignedForPeriod += v;
                                }
                            }
                        });

                        if ((isZeroValuePeriod || isQualitative) && totalAssignedForPeriod === 0) {
                            periodRowData.total = '';
                        } else {
                            periodRowData.total = totalAssignedForPeriod;
                        }

                        periodRowData.targetValue = periodTarget;
                        periodRowData.kpiType = item?.kpi_id?.kpi_type;
                        periodRowData.amount = period?.amount ?? item?.kpi_id?.amount ?? item?.amount;

                        rows.push(periodRowData);
                    });
                }
            });
        });

        // Thêm row "Chỉ tiêu cá nhân" trước row "Định mức công việc chuyên môn"
        const personalTargetRowData = {
            id: 'personal_target_row',
            kpiName: 'Chỉ tiêu cá nhân',
            total: '', // Không hiển thị tổng cho row này
        };

        employees?.forEach((emp) => {
            const empId = emp?.id ?? emp?.code;
            const roleFieldName = `employee_role_${empId}`;
            
            const roleValue = allFormValues[roleFieldName];
            
            // Hiển thị loại chỉ tiêu
            let displayValue = '';
            if (roleValue === 'manager') {
                displayValue = 'Quản lý';
            } else if (roleValue === 'employee') {
                displayValue = 'Nhân viên';
            }
            
            personalTargetRowData[`emp_${empId}`] = displayValue;
        });

        rows.push(personalTargetRowData);

        // Thêm row "Định mức công việc chuyên môn" vào cuối
        const jobNormRowData = {
            id: 'job_norm_row',
            kpiName: 'Định mức công việc chuyên môn',
            total: '', // Không hiển thị tổng cho row này
        };

        employees?.forEach((emp) => {
            const empId = emp?.id ?? emp?.code;
            const jobNormFieldName = `job_norm_${empId}`;
            const jobNormValue = allFormValues[jobNormFieldName];
            
            // Hiển thị giá trị định mức, nếu không có thì hiển thị 0
            jobNormRowData[`emp_${empId}`] = 
                jobNormValue != null && jobNormValue !== '' && jobNormValue !== undefined
                    ? Number(jobNormValue)
                    : 0;
        });

        rows.push(jobNormRowData);

        return {
            columns: employeeColumns,
            rows: rows,
            employees: employees,
        };
    };

    // Function để validate warnings (cho xác nhận)
    const validateWarnings = () => {
        const warnings = [];

        listKPI?.forEach((group) => {
            const groupKey = group?.objective_month_item_id ?? `group-${group.index}`;
            const kpiAssignData = Array.isArray(group?.kpi_assign_data) ? group.kpi_assign_data : [];

            kpiAssignData.forEach((item) => {
                const itemKey = item?.kpi_id?.id ?? `item-${item.index}`;
                const periods = Array.isArray(item?.period_ids) ? item.period_ids : [];
                const hasPeriods = periods.length > 0;
                const warningValue = hasPeriods
                    ? periods.reduce((a, p) => a + (Number(p?.amount) || 0), 0)
                    : (item?.amount ?? 0);
                const kpiType = item?.kpi_id?.kpi_type;

                // Tính tổng giá trị từ form - dùng getAmountFieldName, loại trừ is_manager
                const totalFromEmployees =
                    employees?.reduce((sum, emp, empIndex) => {
                        const empId = emp?.id ?? emp?.code ?? empIndex;
                        if (emp?.is_manager) return sum;
                        let numeric = 0;
                        if (hasPeriods) {
                            periods.forEach((p) => {
                                const fname = getAmountFieldName(groupKey, itemKey, p?.id, empId);
                                const raw = formValues?.[fname] ?? 0;
                                numeric += raw === '' || raw === null || raw === undefined ? 0 : (Number(raw) || 0);
                            });
                        } else {
                            const fieldName = getAmountFieldName(groupKey, itemKey, null, empId);
                            const raw = formValues?.[fieldName] ?? 0;
                            numeric = raw === '' || raw === null || raw === undefined ? 0 : (Number(raw) || 0);
                        }
                        return sum + (Number.isFinite(numeric) ? numeric : 0);
                    }, 0) ?? 0;

                if (shouldShowWarning(warningValue, totalFromEmployees, kpiType)) {
                    warnings.push({
                        kpiName: item?.kpi_id?.kpi_name || '',
                        message: getWarningMessage(warningValue, totalFromEmployees, kpiType),
                    });
                }
            });
        });

        return warnings;
    };

    // Expose function để parent component có thể gọi
    useImperativeHandle(ref, () => ({
        collectFormData,
        validateFormData,
        populateFormData,
        getOverviewData,
        validateWarnings,
    }));

    const handleToggleGroup = (groupId) => {
        setExpandedGroups((prev) => ({
            ...prev,
            [groupId]: !prev[groupId],
        }));
    };

    // Hàm helper để kiểm tra và trả về message warning
    const getWarningMessage = (targetValue, totalValue, kpiType) => {
        const parseValue = (val) => {
            if (!val || val === '') return 0;
            const cleanVal = String(val).replace(/%/g, '').trim();
            const num = parseFloat(cleanVal);
            return Number.isNaN(num) ? 0 : num;
        };

        const targetValueNum = parseValue(targetValue);
        const totalValueNum = parseValue(totalValue);

        if (targetValueNum > 0 && totalValueNum >= 0) {
            // KPI thuận (positive): giá trị càng cao càng tốt
            if (kpiType === 'positive') {
                if (totalValueNum < targetValueNum) {
                    return 'Giá trị hiện tại đang thấp hơn Giá trị giao';
                }
            }
            // KPI nghịch (negative): giá trị càng thấp càng tốt
            else if (kpiType === 'negative') {
                if (totalValueNum > targetValueNum) {
                    return 'Giá trị hiện tại đang cao hơn Giá trị giao';
                }
            }
        }

        return null;
    };

    // Hàm helper để kiểm tra nếu có warning
    const shouldShowWarning = (targetValue, totalValue, kpiType) => {
        return getWarningMessage(targetValue, totalValue, kpiType) !== null;
    };

    // Đồng bộ scroll dọc 2 bảng
    const handleRightScroll = (e) => {
        if (leftTableRef.current) {
            leftTableRef.current.scrollTop = e.target.scrollTop;
        }
    };

    const handleLeftScroll = (e) => {
        if (rightTableRef.current) {
            rightTableRef.current.scrollTop = e.target.scrollTop;
        }
    };

    // Handle resize functionality
    const dragContainerRef = useRef(null);
    const isResizingRef = useRef(false);

    const handleMouseDown = (e) => {
        e.preventDefault();
        e.stopPropagation();
        isResizingRef.current = true;
        document.body.style.cursor = 'col-resize';
        document.body.style.userSelect = 'none';
    };

    useEffect(() => {
        const handleMouseMove = (event) => {
            if (!isResizingRef.current) return;
            const container = dragContainerRef.current;
            if (!container) return;

            const rect = container.getBoundingClientRect();
            const offsetX = event.clientX - rect.left;
            if (offsetX <= 0) return;

            let nextPercent = (offsetX / rect.width) * 100;
            // Giới hạn để tránh quá nhỏ hoặc quá to
            nextPercent = Math.max(30, Math.min(70, nextPercent));
            setLeftWidth(nextPercent);
        };

        const handleMouseUp = () => {
            if (isResizingRef.current) {
                isResizingRef.current = false;
                document.body.style.cursor = '';
                document.body.style.userSelect = '';
            }
        };

        window.addEventListener('mousemove', handleMouseMove);
        window.addEventListener('mouseup', handleMouseUp);

        return () => {
            window.removeEventListener('mousemove', handleMouseMove);
            window.removeEventListener('mouseup', handleMouseUp);
            // Cleanup: đảm bảo reset cursor khi component unmount
            document.body.style.cursor = '';
            document.body.style.userSelect = '';
        };
    }, []);

    // Tính toán maxHeight động cho 2 bảng
    useEffect(() => {
        const calculateMaxHeight = () => {
            const headerPageEl = document.querySelector('.header-page');
            const headerPageHeight = headerPageEl 
                ? headerPageEl.getBoundingClientRect().height
                : 0;
            
            const pageTitleEl = document.querySelector('.page-title');
            const pageTitleHeight = pageTitleEl 
                ? pageTitleEl.getBoundingClientRect().height
                : 0;
            
            const filterAreaEl = document.querySelector('.filter-area');
            const filterAreaHeight = filterAreaEl 
                ? filterAreaEl.getBoundingClientRect().height
                : 0;

            const footerAreaEl = document.querySelector('.footer-area');
            const footerAreaHeight = footerAreaEl
                ? footerAreaEl.getBoundingClientRect().height
                : 0;
            
            const viewportHeightPx = window.innerHeight;
            const totalOffset = headerPageHeight + pageTitleHeight + filterAreaHeight + footerAreaHeight;
            const calculatedMaxHeight = viewportHeightPx - totalOffset - 150;
            setTableMaxHeight(calculatedMaxHeight > 400 ? calculatedMaxHeight : 520);
        };

        const timeoutId = setTimeout(calculateMaxHeight, 0);
        window.addEventListener('resize', calculateMaxHeight);
        
        const headerPageEl = document.querySelector('.header-page');
        const pageTitleEl = document.querySelector('.page-title');
        const filterAreaEl = document.querySelector('.filter-area');
        const footerAreaEl = document.querySelector('.footer-area');
        
        const resizeObserver = new ResizeObserver(() => {
            calculateMaxHeight();
        });
        
        if (headerPageEl) resizeObserver.observe(headerPageEl);
        if (pageTitleEl) resizeObserver.observe(pageTitleEl);
        if (filterAreaEl) resizeObserver.observe(filterAreaEl);
        if (footerAreaEl) resizeObserver.observe(footerAreaEl);
        
        return () => {
            clearTimeout(timeoutId);
            window.removeEventListener('resize', calculateMaxHeight);
            resizeObserver.disconnect();
        };
    }, []);

    return (
        <Box className='ta-page' ref={dragContainerRef}>
            {/* searches for left and right */}
            <Box className='ta-searches-row'>
                <Box className='searches-left' style={{ width: `${leftWidth}%`, flexShrink: 0 }}>
                    <TypographySystem
                        variant='contentMedium'
                        tag='p'
                        style={{ 
                            color: '#677383', 
                            fontSize: '12px',
                            maxWidth: '103px',
                            overflow: 'hidden',
                            textOverflow: 'ellipsis',
                            whiteSpace: 'nowrap',
                        }}
                        title='Mục tiêu / chỉ tiêu'
                    >
                        Mục tiêu / chỉ tiêu
                    </TypographySystem>

                    <Box 
                        width={228}
                        title='Từ khoá tìm kiếm'
                        sx={{
                            overflow: 'hidden',
                            textOverflow: 'ellipsis',
                            whiteSpace: 'nowrap',
                            display: 'block',
                            '& .MuiInputBase-root': {
                            overflow: 'hidden',
                            width: '100%',
                            minWidth: 0,
                            },
                            '& .MuiInputBase-input': {
                            overflow: 'hidden',
                            textOverflow: 'ellipsis',
                            whiteSpace: 'nowrap',
                            width: '100%',
                            minWidth: 0,
                            },
                            '& input': {
                            overflow: 'hidden',
                            textOverflow: 'ellipsis',
                            whiteSpace: 'nowrap',
                            width: '100%',
                            minWidth: 0,
                            }
                        }}
                    >
                        <InputSearchComponent
                            isNoLabel
                            placeholder='Từ khoá tìm kiếm'
                            value={searchKPI}
                            setValue={setSearchKPI}
                            handleOnChange={(value) => setSearchKPI(value)}
                        />
                    </Box>
                </Box>

                {/* Resizer for searches row */}
                <Box
                    onMouseDown={handleMouseDown}
                    style={{
                        width: '1px',
                        cursor: 'col-resize',
                        backgroundColor: '#e3e3e3',
                        flexShrink: 0,
                        alignSelf: 'stretch',
                        position: 'relative',
                        zIndex: 1,
                    }}
                    sx={{
                        '&:hover': {
                            width: '4px',
                            backgroundColor: '#005FAF',
                        },
                        '&::before': {
                            content: '""',
                            position: 'absolute',
                            top: 0,
                            left: '-3px',
                            right: '-3px',
                            bottom: 0,
                            cursor: 'col-resize',
                        },
                    }}
                />

                <Box 
                    className='searches-right'
                    style={{
                        flex: 1,
                        minWidth: 0,
                    }}
                >
                    <TypographySystem
                        variant='contentMedium'
                        tag='p'
                        style={{ 
                            color: '#677383', 
                            fontSize: '12px',
                            maxWidth: '192px',
                            overflow: 'hidden',
                            textOverflow: 'ellipsis',
                            whiteSpace: 'nowrap',
                        }}
                        title='Tìm kiếm nhân sự để giao chỉ tiêu'
                    >
                        Tìm kiếm nhân sự để giao chỉ tiêu
                    </TypographySystem>

                    <Box
                        width={228}
                        title='Tên hoặc email nhân viên'
                        sx={{
                            overflow: 'hidden',
                            textOverflow: 'ellipsis',
                            whiteSpace: 'nowrap',
                            display: 'block',
                            '& .MuiInputBase-root': {
                            overflow: 'hidden',
                            width: '100%',
                            minWidth: 0,
                            },
                            '& .MuiInputBase-input': {
                            overflow: 'hidden',
                            textOverflow: 'ellipsis',
                            whiteSpace: 'nowrap',
                            width: '100%',
                            minWidth: 0,
                            },
                            '& input': {
                            overflow: 'hidden',
                            textOverflow: 'ellipsis',
                            whiteSpace: 'nowrap',
                            width: '100%',
                            minWidth: 0,
                            }
                        }}
                        >
                        <InputSearchComponent
                            isNoLabel
                            placeholder='Tên hoặc email nhân viên'
                            value={searchEmployee}
                            setValue={setSearchEmployee}
                            handleOnChange={(value) => setSearchEmployee(value)}
                        />
                    </Box>
                </Box>
            </Box>

            <Paper elevation={0} className='ta-table-wrap' style={{ display: 'flex', position: 'relative' }}>
                {/* LEFT: mục tiêu */}
                <Box
                    className='ta-left-table-container'
                    ref={leftTableRef}
                    onScroll={handleLeftScroll}
                    style={{ 
                        maxHeight: tableMaxHeight, 
                        overflowY: 'auto',
                        width: `${leftWidth}%`,
                        flexShrink: 0,
                    }}
                >
                    <Table className='ta-table' stickyHeader>
                        <TableHead>
                            <TableRow>
                                <TableCell
                                    className='ta-thead-cell ta-sticky-header'
                                    style={{ width: 420 }}
                                >
                                    <TypographySystem variant='contentMedium' tag='p'>
                                        Chỉ tiêu chuyên môn
                                    </TypographySystem>
                                </TableCell>
                                <TableCell className='ta-thead-cell ta-sticky-header' style={{ width: 80 }}>
                                    <TypographySystem
                                        variant='contentMedium'
                                        tag='p'
                                        style={{ textAlign: 'center' }}
                                    >
                                        Trọng số
                                    </TypographySystem>
                                </TableCell>
                                {/* <TableCell className='ta-thead-cell ta-sticky-header' style={{ width: 80 }}>
                                    <TypographySystem
                                        variant='contentMedium'
                                        tag='p'
                                        style={{ textAlign: 'center' }}
                                    >
                                        Chỉ tiêu
                                    </TypographySystem>
                                </TableCell> */}
                                {shouldShowValueAndUnitColumns && (
                                <TableCell className='ta-thead-cell ta-sticky-header' style={{ width: 80 }}>
                                    <TypographySystem
                                        variant='contentMedium'
                                        tag='p'
                                        style={{ textAlign: 'center' }}
                                    >
                                        Giá trị
                                    </TypographySystem>
                                </TableCell>
                                )}
                                {shouldShowValueAndUnitColumns && (
                                <TableCell className='ta-thead-cell ta-sticky-header' style={{ width: 80 }}>
                                    <TypographySystem
                                        variant='contentMedium'
                                        tag='p'
                                        style={{ textAlign: 'center' }}
                                    >
                                        ĐVT
                                    </TypographySystem>
                                </TableCell>
                                )}
                                {shouldShowTotalValueColumn && (
                                <TableCell className='ta-thead-cell ta-sticky-header' style={{ width: 100 }}>
                                    <TypographySystem
                                        variant='contentMedium'
                                        tag='p'
                                        style={{ textAlign: 'center' }}
                                    >
                                        Tổng giá trị
                                    </TypographySystem>
                                </TableCell>
                                )}
                            </TableRow>
                        </TableHead>

                        <TableBody>
                            {filteredListKPI?.map((group, groupIndex) => {
                                const groupKey = group?.objective_month_item_id ?? `group-${groupIndex}`;
                                const items = Array.isArray(group?.kpi_assign_data) ? group.kpi_assign_data : [];
                                const isExpanded = expandedGroups[groupKey] !== false;

                                return (
                                    <React.Fragment key={groupKey}>
                                        {/* Header group */}
                                        <TableRow>
                                            <TableCell className='ta-section-header-row' colSpan={6}>
                                                <Box display='flex' alignItems='center' style={{ gap: 8 }}>
                                                    <IconButton
                                                        size='small'
                                                        onClick={() => handleToggleGroup(groupKey)}
                                                    >
                                                        {isExpanded ? (
                                                            <ExpandMoreIcon fontSize='small' />
                                                        ) : (
                                                            <ChevronRightIcon fontSize='small' />
                                                        )}
                                                    </IconButton>

                                                    <Box
                                                        style={{
                                                            flex: 1,
                                                            width: 0,
                                                            overflow: 'hidden',
                                                        }}
                                                    >
                                                        <TypographySystem
                                                            variant='contentMedium'
                                                            tag='p'
                                                            style={{
                                                                fontWeight: 600,
                                                                overflow: 'hidden',
                                                                textOverflow: 'ellipsis',
                                                                whiteSpace: 'nowrap',
                                                                width: '100%',
                                                                margin: 0,
                                                            }}
                                                            title={group?.objective_month_item_name ?? ''}
                                                        >
                                                            {group?.objective_month_item_name ?? ''}
                                                        </TypographySystem>
                                                    </Box>
                                                </Box>
                                            </TableCell>
                                        </TableRow>

                                        {/* Các KPI trong group */}
                                        {isExpanded &&
                                            items?.map((item, itemIndex) => {
                                                const itemKey = item?.kpi_id?.id ?? `${groupKey}-${itemIndex}`;
                                                const periods = Array.isArray(item?.period_ids) ? item.period_ids : [];
                                                const hasPeriods = periods.length > 0;
                                                const kpiRowKey = `${groupKey}_${itemKey}`;
                                                const isKpiExpanded = expandedKpiRows[kpiRowKey] !== false;

                                                // Hàm tính tổng từ nhân viên thường (không phải manager - is_manager=true)
                                                const calcTotalFromNonManagers = (periodId) => {
                                                    return employees?.reduce((sum, emp, empIndex) => {
                                                        const empId = emp?.id ?? emp?.code ?? empIndex;
                                                        if (emp?.is_manager) return sum;
                                                        const fname = getAmountFieldName(groupKey, itemKey, periodId, empId);
                                                        const raw = formValues?.[fname] ?? 0;
                                                        const num = raw === '' || raw === null || raw === undefined ? 0 : Number(raw);
                                                        return sum + (Number.isFinite(num) ? num : 0);
                                                    }, 0) ?? 0;
                                                };

                                                const totalFromNonManagers = hasPeriods
                                                    ? periods.reduce((s, p) => s + calcTotalFromNonManagers(p?.id), 0)
                                                    : calcTotalFromNonManagers(null);

                                                const hasNonManagers = employees?.some(emp => !emp?.is_manager);
                                                const allNonManagersHaveZeroAmount = hasNonManagers && totalFromNonManagers === 0;
                                                const totalFromManagers = employees?.reduce((sum, emp) => {
                                                    const empId = emp?.id ?? emp?.code;
                                                    if (!emp?.is_manager) return sum;
                                                    const addForPeriods = (pid) => {
                                                        const fname = getAmountFieldName(groupKey, itemKey, pid, empId);
                                                        const raw = formValues?.[fname] ?? 0;
                                                        return raw === '' || raw === null || raw === undefined ? 0 : (Number(raw) || 0);
                                                    };
                                                    return sum + (hasPeriods ? periods.reduce((a, p) => a + addForPeriods(p?.id), 0) : addForPeriods(null));
                                                }, 0) ?? 0;

                                                const shouldUseManagerValue = !hasNonManagers || allNonManagersHaveZeroAmount;
                                                // KPI có period_ids: Tổng = tổng từ nhân viên thường (is_manager loại trừ)
                                                // KPI không có period_ids: giữ logic cũ (shouldUseManagerValue)
                                                const totalFromEmployees = hasPeriods
                                                    ? totalFromNonManagers
                                                    : (shouldUseManagerValue ? totalFromManagers : totalFromNonManagers);
                                                const totalForWarning = hasPeriods
                                                    ? totalFromNonManagers
                                                    : (shouldUseManagerValue ? totalFromManagers : totalFromNonManagers);
                                                const parentWarningValue = hasPeriods
                                                    ? (periods.reduce((a, p) => a + (Number(p?.amount) || 0), 0))
                                                    : (item?.kpi_id?.amount ?? item?.amount);
                                                const parentDisplayValue = item?.kpi_id?.kpi_type === 'qualitative'
                                                    ? (item?.kpi_id?.amount ?? item?.amount ?? '')
                                                    : periods.reduce((a, p) => a + (Number(p?.amount) || 0), 0);
                                                const parentTotalDisplay = item?.kpi_id?.kpi_type === 'qualitative'
                                                    ? parentDisplayValue
                                                    : totalFromEmployees;

                                                // KPI có period_ids: render parent row + period rows khi expand
                                                if (hasPeriods) {
                                                    return (
                                                        <React.Fragment key={itemKey}>
                                                            {/* Row KPI cha */}
                                                            <TableRow style={{ borderBottom: '1px dashed #e3e3e3' }}>
                                                                <TableCell className='ta-td-cell' style={{ paddingLeft: 36 }}>
                                                                    <Box display='flex' alignItems='center' style={{ gap: 4 }}>
                                                                        <IconButton size='small' onClick={() => handleToggleKpiRow(kpiRowKey)}>
                                                                            {isKpiExpanded ? (
                                                                                <ExpandMoreIcon fontSize='small' />
                                                                            ) : (
                                                                                <ChevronRightIcon fontSize='small' />
                                                                            )}
                                                                        </IconButton>
                                                                        <Box style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', flex: 1 }} title={item?.kpi_id?.kpi_name}>
                                                                            <TypographySystem variant='label' tag='p' style={{ margin: 0 }}>{item?.kpi_id?.kpi_name}</TypographySystem>
                                                                        </Box>
                                                                    </Box>
                                                                </TableCell>
                                                                <TableCell className='ta-td-cell'>
                                                                    <TypographySystem variant='label' tag='p' style={{ textAlign: 'center' }}>
                                                                        {item?.assign_ratio != null ? `${item.assign_ratio}%` : ''}
                                                                    </TypographySystem>
                                                                </TableCell>
                                                                <TableCell className='ta-td-cell'>
                                                                    <TypographySystem variant='label' tag='p' style={{ textAlign: 'center' }}>
                                                                        {parentDisplayValue}
                                                                    </TypographySystem>
                                                                </TableCell>
                                                                <TableCell className='ta-td-cell'>
                                                                    {item?.kpi_id?.kpi_type !== 'qualitative' && (
                                                                        <TypographySystem variant='label' tag='p' style={{ textAlign: 'center' }}>{item?.kpi_id?.kpi_unit?.name}</TypographySystem>
                                                                    )}
                                                                </TableCell>
                                                                <TableCell className='ta-td-cell'>
                                                                    <Box display='flex' alignItems='center' justifyContent='center' style={{ gap: 6 }}>
                                                                        <TypographySystem variant='label' tag='p' style={{ textAlign: 'center' }}>{parentTotalDisplay}</TypographySystem>
                                                                        {item?.kpi_id?.kpi_type !== 'qualitative' && shouldShowWarning(parentWarningValue, totalForWarning, item?.kpi_id?.kpi_type) && (
                                                                            <Box title={getWarningMessage(parentWarningValue, totalForWarning, item?.kpi_id?.kpi_type)} style={{ transform: 'translateY(3px)', cursor: 'pointer' }}>
                                                                                <svg width='18' height='18' viewBox='0 0 18 18' fill='none' xmlns='http://www.w3.org/2000/svg'>
                                                                                    <path d='M4.98703 8.25699C6.73804 5.1524 7.61355 3.6001 9 3.6001C10.3864 3.6001 11.262 5.15239 13.013 8.25699L13.2312 8.64386C14.6863 11.2238 15.4138 12.5137 14.7562 13.4569C14.0987 14.4001 12.4719 14.4001 9.2182 14.4001H8.7818C5.52814 14.4001 3.9013 14.4001 3.24375 13.4569C2.58621 12.5137 3.31375 11.2238 4.76883 8.64386L4.98703 8.25699Z' stroke='#EE0000' strokeWidth='1.5'/>
                                                                                    <path d='M9 6.6001V9.6001' stroke='#EE0000' strokeWidth='1.5' strokeLinecap='round'/>
                                                                                    <ellipse cx='9.00039' cy='11.4' rx='0.6' ry='0.6' fill='#EE0000'/>
                                                                                </svg>
                                                                            </Box>
                                                                        )}
                                                                    </Box>
                                                                </TableCell>
                                                            </TableRow>
                                                            {/* Period rows khi expand */}
                                                            {isKpiExpanded && periods.map((period) => {
                                                                const periodTotal = calcTotalFromNonManagers(period?.id);
                                                                return (
                                                                    <TableRow key={`${itemKey}-p${period?.id}`} style={{ borderBottom: '1px dashed #e3e3e3' }}>
                                                                        <TableCell className='ta-td-cell' style={{ paddingLeft: 56 }}>
                                                                            <TypographySystem variant='label' tag='p'>{period?.description ?? ''}</TypographySystem>
                                                                        </TableCell>
                                                                        <TableCell className='ta-td-cell'><TypographySystem variant='label' tag='p' style={{ textAlign: 'center' }}></TypographySystem></TableCell>
                                                                        <TableCell className='ta-td-cell'>
                                                                            <TypographySystem variant='label' tag='p' style={{ textAlign: 'center' }}>
                                                                                {period?.amount ?? ''}
                                                                            </TypographySystem>
                                                                        </TableCell>
                                                                        <TableCell className='ta-td-cell'>
                                                                            {item?.kpi_id?.kpi_type !== 'qualitative' && (
                                                                                <TypographySystem variant='label' tag='p' style={{ textAlign: 'center' }}>{item?.kpi_id?.kpi_unit?.name}</TypographySystem>
                                                                            )}
                                                                        </TableCell>
                                                                        <TableCell className='ta-td-cell'>
                                                                            <Box display='flex' alignItems='center' justifyContent='center' style={{ gap: 6 }}>
                                                                                <TypographySystem
                                                                                    variant='label'
                                                                                    tag='p'
                                                                                    style={{ textAlign: 'center' }}
                                                                                >
                                                                                    {item?.kpi_id?.kpi_type === 'qualitative' ? (period?.amount ?? '') : periodTotal}
                                                                                </TypographySystem>
                                                                                {item?.kpi_id?.kpi_type !== 'qualitative' && shouldShowWarning(period?.amount, periodTotal, item?.kpi_id?.kpi_type) && (
                                                                                    <Box
                                                                                        title={getWarningMessage(period?.amount, periodTotal, item?.kpi_id?.kpi_type)}
                                                                                        style={{ transform: 'translateY(3px)', cursor: 'pointer' }}
                                                                                    >
                                                                                        <svg width='18' height='18' viewBox='0 0 18 18' fill='none' xmlns='http://www.w3.org/2000/svg'>
                                                                                            <path d='M4.98703 8.25699C6.73804 5.1524 7.61355 3.6001 9 3.6001C10.3864 3.6001 11.262 5.15239 13.013 8.25699L13.2312 8.64386C14.6863 11.2238 15.4138 12.5137 14.7562 13.4569C14.0987 14.4001 12.4719 14.4001 9.2182 14.4001H8.7818C5.52814 14.4001 3.9013 14.4001 3.24375 13.4569C2.58621 12.5137 3.31375 11.2238 4.76883 8.64386L4.98703 8.25699Z' stroke='#EE0000' strokeWidth='1.5' />
                                                                                            <path d='M9 6.6001V9.6001' stroke='#EE0000' strokeWidth='1.5' strokeLinecap='round' />
                                                                                            <ellipse cx='9.00039' cy='11.4' rx='0.6' ry='0.6' fill='#EE0000' />
                                                                                        </svg>
                                                                                    </Box>
                                                                                )}
                                                                            </Box>
                                                                        </TableCell>
                                                                    </TableRow>
                                                                );
                                                            })}
                                                        </React.Fragment>
                                                    );
                                                }

                                                // KPI không có period_ids: giữ behavior cũ
                                                const warningValue = item?.kpi_id?.amount ?? item?.amount;
                                                return (
                                                    <TableRow key={itemKey} style={{ borderBottom: '1px dashed #e3e3e3' }}>
                                                        <TableCell className='ta-td-cell' style={{ paddingLeft: 36 }}>
                                                            <Box style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', width: '100%' }} title={item?.kpi_id?.kpi_name}>
                                                                <TypographySystem variant='label' tag='p' style={{ margin: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', width: '100%' }}>
                                                                    {item?.kpi_id?.kpi_name}
                                                                </TypographySystem>
                                                            </Box>
                                                        </TableCell>
                                                        <TableCell className='ta-td-cell'>
                                                            <TypographySystem variant='label' tag='p' style={{ textAlign: 'center' }}>
                                                                {item?.assign_ratio != null ? `${item.assign_ratio}%` : ''}
                                                            </TypographySystem>
                                                        </TableCell>
                                                        <TableCell className='ta-td-cell'>
                                                            <TypographySystem variant='label' tag='p' style={{ textAlign: 'center' }}>
                                                                {item?.kpi_id?.amount ?? item?.amount}
                                                            </TypographySystem>
                                                        </TableCell>
                                                        <TableCell className='ta-td-cell'>
                                                            {item?.kpi_id?.kpi_type !== 'qualitative' && (
                                                                <TypographySystem variant='label' tag='p' style={{ textAlign: 'center' }}>{item?.kpi_id?.kpi_unit?.name}</TypographySystem>
                                                            )}
                                                        </TableCell>
                                                        <TableCell className='ta-td-cell'>
                                                            {item?.kpi_id?.kpi_type !== 'qualitative' ? (
                                                            <Box
                                                                display='flex'
                                                                alignItems='center'
                                                                justifyContent='center'
                                                                style={{ gap: 6, cursor: 'pointer' }}
                                                                title={getWarningMessage(
                                                                    warningValue,
                                                                    totalFromNonManagers,
                                                                    item?.kpi_id?.kpi_type
                                                                )}
                                                            >
                                                                <TypographySystem
                                                                    variant='label'
                                                                    tag='p'
                                                                    style={{ textAlign: 'center' }}
                                                                >
                                                                    {totalFromEmployees}
                                                                </TypographySystem>

                                                                {shouldShowWarning(
                                                                    warningValue,
                                                                    totalForWarning,
                                                                    item?.kpi_id?.kpi_type
                                                                ) && (
                                                                    <Box
                                                                        title={getWarningMessage(
                                                                            warningValue,
                                                                            totalForWarning,
                                                                            item?.kpi_id?.kpi_type
                                                                        )}
                                                                        style={{ 
                                                                            transform: 'translateY(3px)',
                                                                            cursor: 'pointer',
                                                                        }}
                                                                    >
                                                                        <svg
                                                                            width='18'
                                                                            height='18'
                                                                            viewBox='0 0 18 18'
                                                                            fill='none'
                                                                            xmlns='http://www.w3.org/2000/svg'
                                                                        >
                                                                            <path
                                                                                d={
                                                                                    'M4.98703 8.25699C6.73804 5.1524 '
                                                                                    + '7.61355 3.6001 9 3.6001'
                                                                                    + 'C10.3864 3.6001 11.262 5.15239 '
                                                                                    + '13.013 8.25699L13.2312 8.64386'
                                                                                    + 'C14.6863 11.2238 '
                                                                                    + '15.4138 12.5137 '
                                                                                    + '14.7562 13.4569C14.0987 14.4001 '
                                                                                    + '12.4719 14.4001 9.2182 14.4001'
                                                                                    + 'H8.7818C5.52814 14.4001 '
                                                                                    + '3.9013 14.4001 3.24375 13.4569'
                                                                                    + 'C2.58621 12.5137 '
                                                                                    + '3.31375 11.2238 4.76883 8.64386'
                                                                                    + 'L4.98703 8.25699Z'
                                                                                }
                                                                                stroke='#EE0000'
                                                                                strokeWidth='1.5'
                                                                            />
                                                                            <path
                                                                                d='M9 6.6001V9.6001'
                                                                                stroke='#EE0000'
                                                                                strokeWidth='1.5'
                                                                                strokeLinecap='round'
                                                                            />
                                                                            <ellipse
                                                                                cx='9.00039'
                                                                                cy='11.4'
                                                                                rx='0.6'
                                                                                ry='0.6'
                                                                                fill='#EE0000'
                                                                            />
                                                                        </svg>
                                                                    </Box>
                                                                )}
                                                            </Box>
                                                            ) : (
                                                                <TypographySystem
                                                                    variant='label'
                                                                    tag='p'
                                                                    style={{ textAlign: 'center' }}
                                                                >
                                                                    {warningValue ?? ''}
                                                                </TypographySystem>
                                                            )}
                                                        </TableCell>
                                                    </TableRow>
                                                );
                                            })}
                                    </React.Fragment>
                                );
                            })}

                            {/* Personal target row title */}
                            <TableRow>
                                <TableCell 
                                    colSpan={6} 
                                    style={!isViewMode ? { height: 76 } : {}}
                                >
                                    <TypographySystem variant='contentMedium' tag='p'>
                                        Chỉ tiêu cá nhân
                                    </TypographySystem>

                                    <TypographySystem
                                        variant='contentMedium'
                                        tag='p'
                                        style={{
                                            fontSize: '12px',
                                            fontStyle: 'italic',
                                            color: '#677383',
                                            fontWeight: 400,
                                        }}
                                    >
                                        Tích chọn loại chỉ tiêu mong muốn
                                    </TypographySystem>
                                </TableCell>
                            </TableRow>

                            {/* Định mức công việc chuyên môn */}
                            <TableRow>
                                <TableCell colSpan={6}>
                                    <TypographySystem variant='contentMedium' tag='p'>
                                        Định mức công việc chuyên môn
                                    </TypographySystem>
                                </TableCell>
                            </TableRow>
                        </TableBody>
                    </Table>
                </Box>

                {/* Resizer */}
                <Box
                    ref={resizerRef}
                    onMouseDown={handleMouseDown}
                    style={{
                        width: '1px',
                        cursor: 'col-resize',
                        backgroundColor: '#e3e3e3',
                        flexShrink: 0,
                        position: 'relative',
                        zIndex: 1,
                    }}
                    sx={{
                        '&:hover': {
                            width: '4px',
                            backgroundColor: '#005FAF',
                        },
                        '&::before': {
                            content: '""',
                            position: 'absolute',
                            top: 0,
                            left: '-3px',
                            right: '-3px',
                            bottom: 0,
                            cursor: 'col-resize',
                        },
                    }}
                />

                {/* RIGHT: employees */}
                <Box
                    className='ta-right-table-viewport'
                    ref={rightTableRef}
                    onScroll={handleRightScroll}
                    style={{ 
                        maxHeight: tableMaxHeight,
                        width: `${100 - leftWidth}%`,
                        flex: 1,
                        minWidth: 0,
                        position: 'relative',
                    }}
                >
                    {filteredEmployees?.length === 0 && (
                        <Box style={{ 
                            position: 'absolute',
                            top: '50%',
                            left: '50%',
                            transform: 'translate(-50%, -50%)',
                            zIndex: 10,
                        }}>
                            <TypographySystem variant='contentMedium' tag='p' style={{ color: '#999', fontSize: 18, fontWeight: 500 }}>
                                Không có dữ liệu
                            </TypographySystem>
                        </Box>
                    )}
                    <Table className='ta-table'>
                        <TableHead>
                            <TableRow>
                                {filteredEmployees?.map((emp, empIndex) => {
                                    const empId = emp?.id ?? emp?.code ?? empIndex;
                                    const employeeCode = emp?.code;
                                    const employeeEmail = emp?.work_email;
                                    
                                    let tooltipText = '';
                                    if (employeeEmail && employeeCode) {
                                        tooltipText = `${employeeEmail} - ${employeeCode}`;
                                    } else if (employeeEmail) {
                                        tooltipText = employeeEmail;
                                    }
                                    
                                    return (
                                        <TableCell
                                            key={empId}
                                            className='ta-thead-cell ta-sticky-header'
                                            style={{ minWidth: 180, textAlign: 'center' }}
                                        >
                                            <Box title={tooltipText}>
                                                <TypographySystem
                                                    variant='contentMedium'
                                                    tag='p'
                                                    style={{ textAlign: 'center' }}
                                                >
                                                    {emp?.name}
                                                </TypographySystem>
                                            </Box>

                                            <Box className='ta-small-gray'>
                                                <TypographySystem
                                                    variant='contentMedium'
                                                    tag='p'
                                                    style={{
                                                        textAlign: 'center',
                                                        fontSize: '12px',
                                                        color: '#7C8694',
                                                    }}
                                                >
                                                    {emp?.position?.name}
                                                </TypographySystem>
                                            </Box>
                                        </TableCell>
                                    );
                                })}
                            </TableRow>
                        </TableHead>

                        <TableBody>
                            {filteredListKPI?.map((group, groupIndex) => {
                                    const groupKey = group?.objective_month_item_id ?? `group-${groupIndex}`;
                                    const items = Array.isArray(group?.kpi_assign_data) ? group.kpi_assign_data : [];
                                    const isExpanded = expandedGroups[groupKey] !== false;

                                    return (
                                        <React.Fragment key={`g-right-${groupKey}`}>
                                            {/* spacer/header row cho từng group */}
                                            <TableRow>
                                                {filteredEmployees?.map((emp, empIndex) => {
                                                    const empId = emp?.id ?? emp?.code ?? empIndex;
                                                    return (
                                                        <TableCell
                                                            key={`${groupKey}-${empId}-header`}
                                                            className='ta-section-header-row'
                                                        />
                                                    );
                                                })}
                                            </TableRow>

                                            {/* các dòng chi tiết tương ứng với từng group */}
                                            {isExpanded &&
                                                items?.map((item, itemIndex) => {
                                                    const itemKey = item?.kpi_id?.id ?? `${groupKey}-${itemIndex}`;
                                                    const periods = Array.isArray(item?.period_ids) ? item.period_ids : [];
                                                    const hasPeriods = periods.length > 0;
                                                    const kpiRowKey = `${groupKey}_${itemKey}`;
                                                    const isKpiExpanded = expandedKpiRows[kpiRowKey] !== false;
                                                    const rawValue = item?.kpi_id?.amount ?? '';
                                                    const isZeroValue =
                                                        rawValue !== null &&
                                                        rawValue !== undefined &&
                                                        rawValue !== '' &&
                                                        Number(rawValue) === 0;

                                                    // KPI có period_ids: return theo expanded/collapsed
                                                    if (hasPeriods && isKpiExpanded) {
                                                        return (
                                                            <React.Fragment key={`r-${groupKey}-${itemKey}`}>
                                                                {/* Row KPI cha - tổng theo từng nhân viên (align với row KPI cha bên trái) */}
                                                                <TableRow key={`r-${groupKey}-${itemKey}-parent`}>
                                                                    {filteredEmployees?.map((emp, empIdx) => {
                                                                        const empId = emp?.id ?? emp?.code ?? empIdx;
                                                                        const roleFieldName = `employee_role_${empId}`;
                                                                        const roleValue = formValues?.[roleFieldName];
                                                                        const isManager = roleValue === 'manager' ? true : Boolean(emp?.is_manager);
                                                                        const totalForEmp = isManager
                                                                            ? getManagerTargetValue(item)
                                                                            : periods.reduce((s, p) => {
                                                                                const fn = getAmountFieldName(groupKey, itemKey, p?.id, empId);
                                                                                const v = formValues?.[fn] ?? 0;
                                                                                return s + (Number(v) || 0);
                                                                            }, 0);
                                                                        const displayTotalForEmp = (
                                                                            item?.kpi_id?.kpi_type === 'qualitative' && !isManager
                                                                        )
                                                                            ? ''
                                                                            : totalForEmp;
                                                                        return (
                                                                            <TableCell key={`${groupKey}-${itemKey}-${empId}`} className='ta-td-cell ta-right-kpi-cell' style={{ textAlign: 'center' }}>
                                                                                {renderRightReadonlyValue(displayTotalForEmp)}
                                                                            </TableCell>
                                                                        );
                                                                    })}
                                                                </TableRow>
                                                                {periods.map((period) => (
                                                                    <TableRow key={`r-${groupKey}-${itemKey}-p${period?.id}`}>
                                                                        {(() => {
                                                                            const renderCell = (periodId, isReadonlyTotal = false) => {
                                                                                return filteredEmployees?.map((emp, empIdx) => {
                                                                                    const empId = emp?.id ?? emp?.code ?? empIdx;
                                                                                    const fieldName = getAmountFieldName(groupKey, itemKey, periodId, empId);
                                                                                    const isKpiAssignedFieldName = getIsKpiAssignedFieldName(
                                                                                        groupKey,
                                                                                        itemKey,
                                                                                        periodId,
                                                                                        empId
                                                                                    );
                                                                                    const isKpiAssignedValue = formValues[isKpiAssignedFieldName] || false;
                                                                                    const roleFieldName = `employee_role_${empId}`;
                                                                                    const roleValue = formValues?.[roleFieldName];
                                                                                    const isManager = roleValue === 'manager' ? true : Boolean(emp?.is_manager);
                                                                                    const isManagerFromStart = Boolean(emp?.is_manager);
                                                                                    const isKpiInputDisabled = isDisabled || isManager;
                                                                                    const currentValue = formValues[fieldName];
                                                                                    const hasValue = currentValue != null && currentValue !== '' && currentValue !== undefined && Number(currentValue) !== 0;
                                                                                    const targetValue = periodId != null
                                                                                        ? (periods.find(p => p?.id === periodId)?.amount ?? item?.kpi_id?.amount ?? item?.amount)
                                                                                        : (item?.kpi_id?.amount ?? item?.amount);
                                                                                    const isZeroValueForCell = (targetValue === 0 || targetValue === '' || targetValue == null) || Number(targetValue) === 0;
                                                                                    if (isReadonlyTotal) {
                                                                                        const totalForEmp = isManager
                                                                                            ? getManagerTargetValue(item)
                                                                                            : (
                                                                                                hasPeriods
                                                                                                    ? periods.reduce((s, p) => {
                                                                                                        const fn = getAmountFieldName(groupKey, itemKey, p?.id, empId);
                                                                                                        const v = formValues?.[fn] ?? 0;
                                                                                                        return s + (Number(v) || 0);
                                                                                                    }, 0)
                                                                                                    : (formValues?.[fieldName] ?? 0)
                                                                                            );
                                                                                        return (
                                                                                            <TableCell key={`${groupKey}-${itemKey}-${empId}`} className='ta-td-cell' style={{ textAlign: 'center' }}>
                                                                                                {renderRightReadonlyValue(totalForEmp)}
                                                                                            </TableCell>
                                                                                        );
                                                                                    }
                                                                                    const effectiveIsZero = periodId != null ? isZeroValueForCell : isZeroValue;
                                                                                    return (
                                                                                        <TableCell key={`${groupKey}-${itemKey}-${periodId ?? 'nop'}-${empId}`} className='ta-td-cell' style={{ textAlign: 'center' }}>
                                                                                            {effectiveIsZero ? (isViewMode ? ((isManagerFromStart || isKpiAssignedValue) ? <Box style={{ display: 'flex', justifyContent: 'center', alignItems: 'center' }}><img src={CheckedBangGiaoIcon} alt='Giao chỉ tiêu' style={{ width: 30, height: 30 }} /></Box> : null) : <Controller name={isKpiAssignedFieldName} control={control} defaultValue={false} render={({ field }) => <Checkbox label='Giao chỉ tiêu' showLabel justifyContent='center' disabled={isKpiInputDisabled} restStyle={{padding: 0}} checked={isManagerFromStart ? true : (field.value || false)} onChange={(e) => field.onChange(e.target.checked)} />} />) : item?.kpi_id?.kpi_type === 'qualitative' ? (isViewMode ? ((isManagerFromStart || isKpiAssignedValue) ? <Box style={{ display: 'flex', justifyContent: 'center', alignItems: 'center' }}><img src={CheckedBangGiaoIcon} alt='Giao chỉ tiêu' style={{ width: 30, height: 30 }} /></Box> : null) : <Controller name={isKpiAssignedFieldName} control={control} defaultValue={false} render={({ field }) => <Checkbox label='Giao chỉ tiêu' showLabel justifyContent='center' disabled={isKpiInputDisabled} restStyle={{padding: 0}} checked={isManagerFromStart ? true : (field.value || false)} onChange={(e) => field.onChange(e.target.checked)} />} />) : (isManager ? renderRightReadonlyValue(getManagerTargetValue(item, periodId)) : <NumberField control={control} name={fieldName} center placeholder='Nhập giá trị giao' disabled={isKpiInputDisabled} hideIfViewModeAndZero={isViewMode} />)}
                                                                                        </TableCell>
                                                                                    );
                                                                                });
                                                                            };
                                                                            return renderCell(period?.id, false);
                                                                        })()}
                                                                    </TableRow>
                                                                ))}
                                                            </React.Fragment>
                                                        );
                                                    }
                                                    if (hasPeriods && !isKpiExpanded) {
                                                        return (
                                                            <TableRow key={`r-${groupKey}-${itemKey}`}>
                                                                {(() => {
                                                                    const renderCell = (periodId, isReadonlyTotal) => {
                                                                        return filteredEmployees?.map((emp, empIdx) => {
                                                                            const empId = emp?.id ?? emp?.code ?? empIdx;
                                                                            const roleFieldName = `employee_role_${empId}`;
                                                                            const roleValue = formValues?.[roleFieldName];
                                                                            const isManager = roleValue === 'manager' ? true : Boolean(emp?.is_manager);
                                                                            const totalForEmp = isManager
                                                                                ? getManagerTargetValue(item)
                                                                                : periods.reduce((s, p) => {
                                                                                    const fn = getAmountFieldName(groupKey, itemKey, p?.id, empId);
                                                                                    const v = formValues?.[fn] ?? 0;
                                                                                    return s + (Number(v) || 0);
                                                                                }, 0);
                                                                            const displayTotalForEmp = (
                                                                                item?.kpi_id?.kpi_type === 'qualitative' && !isManager
                                                                            )
                                                                                ? ''
                                                                                : totalForEmp;
                                                                            return (
                                                                                <TableCell key={`${groupKey}-${itemKey}-${empId}`} className='ta-td-cell ta-right-kpi-cell' style={{ textAlign: 'center' }}>
                                                                                    {renderRightReadonlyValue(displayTotalForEmp)}
                                                                                </TableCell>
                                                                            );
                                                                        });
                                                                    };
                                                                    return renderCell(null, true);
                                                                })()}
                                                            </TableRow>
                                                        );
                                                    }

                                                    // KPI không có period_ids: render một row
                                                    return (
                                                        <TableRow key={`r-${groupKey}-${itemKey}`}>
                                                            {filteredEmployees?.map((emp, empIdx) => {
                                                                const empId = emp?.id ?? emp?.code ?? empIdx;
                                                                const fieldName = getAmountFieldName(groupKey, itemKey, null, empId);
                                                                const isKpiAssignedFieldName = getIsKpiAssignedFieldName(
                                                                    groupKey,
                                                                    itemKey,
                                                                    null,
                                                                    empId
                                                                );
                                                                const isKpiAssignedValue = formValues[isKpiAssignedFieldName] || false;
                                                                const roleFieldName = `employee_role_${empId}`;
                                                                const roleValue = formValues?.[roleFieldName];
                                                                const isManager = roleValue === 'manager' ? true : Boolean(emp?.is_manager);
                                                                const isManagerFromStart = isManager;
                                                                const isKpiInputDisabled = isDisabled || isManager;

                                                                const currentValue = formValues[fieldName];
                                                                const hasValue = currentValue != null && currentValue !== '' && currentValue !== undefined && Number(currentValue) !== 0;
                                                                const targetValue = item?.kpi_id?.amount ?? item?.amount;

                                                                return (
                                                                    <TableCell
                                                                        key={`${groupKey}-${itemKey}-${empId}`}
                                                                        className='ta-td-cell ta-right-kpi-cell'
                                                                        style={{ textAlign: 'center' }}
                                                                    >
                                                                        {isZeroValue ? (
                                                                        // View mode: hiển thị icon nếu true
                                                                            isViewMode ? (
                                                                                // Chỉ hiển thị icon nếu là manager từ đầu HOẶC checkbox được check
                                                                                (isManagerFromStart || isKpiAssignedValue) ? (
                                                                                    <Box
                                                                                        style={{
                                                                                            display: 'flex',
                                                                                            justifyContent: 'center',
                                                                                            alignItems: 'center',
                                                                                        }}
                                                                                    >
                                                                                        <img
                                                                                            src={CheckedBangGiaoIcon}
                                                                                            alt='Giao chỉ tiêu'
                                                                                            style={{
                                                                                                width: 30,
                                                                                                height: 30,
                                                                                            }}
                                                                                        />
                                                                                    </Box>
                                                                                ) : null
                                                                            ) : (
                                                                                <Controller
                                                                                    name={isKpiAssignedFieldName}
                                                                                    control={control}
                                                                                    defaultValue={false}
                                                                                    render={({ field }) => {
                                                                                        // Nếu là manager từ đầu, luôn checked và disabled
                                                                                        const checkedValue = isManagerFromStart ? true : (field.value || false);
                                                                                        return (
                                                                                            <Checkbox
                                                                                                label='Giao chỉ tiêu'
                                                                                                showLabel
                                                                                                justifyContent='center'
                                                                                                disabled={isKpiInputDisabled}
                                                                                                restStyle={{padding: 0}}
                                                                                                checked={checkedValue}
                                                                                                onChange={(e) => {
                                                                                                    field.onChange(
                                                                                                        e.target.checked
                                                                                                    );
                                                                                                }}
                                                                                            />
                                                                                        );
                                                                                    }}
                                                                                />
                                                                            )
                                                                        ) : item?.kpi_id?.kpi_type === 'qualitative' ? (
                                                                            // Qualitative: hiển thị checkbox giống như isZeroValue
                                                                            isViewMode ? (
                                                                                // Chỉ hiển thị icon nếu là manager từ đầu HOẶC checkbox được check
                                                                                (isManagerFromStart || isKpiAssignedValue) ? (
                                                                                    <Box
                                                                                        style={{
                                                                                            display: 'flex',
                                                                                            justifyContent: 'center',
                                                                                            alignItems: 'center',
                                                                                        }}
                                                                                    >
                                                                                        <img
                                                                                            src={CheckedBangGiaoIcon}
                                                                                            alt='Giao chỉ tiêu'
                                                                                            style={{
                                                                                                width: 30,
                                                                                                height: 30,
                                                                                            }}
                                                                                        />
                                                                                    </Box>
                                                                                ) : null
                                                                            ) : (
                                                                                <Controller
                                                                                    name={isKpiAssignedFieldName}
                                                                                    control={control}
                                                                                    defaultValue={false}
                                                                                    render={({ field }) => {
                                                                                        // Nếu là manager từ đầu, luôn checked và disabled
                                                                                        const checkedValue = isManagerFromStart ? true : (field.value || false);
                                                                                        return (
                                                                                            <Checkbox
                                                                                                label='Giao chỉ tiêu'
                                                                                                showLabel
                                                                                                justifyContent='center'
                                                                                                disabled={isKpiInputDisabled}
                                                                                                restStyle={{padding: 0}}
                                                                                                checked={checkedValue}
                                                                                                onChange={(e) => {
                                                                                                    field.onChange(
                                                                                                        e.target.checked
                                                                                                    );
                                                                                                }}
                                                                                            />
                                                                                        );
                                                                                    }}
                                                                                />
                                                                            )
                                                                        ) : (
                                                                            // Nếu là manager, hiển thị giá trị hoặc giá trị mục tiêu
                                                                            isManager ? (
                                                                                renderRightReadonlyValue(getManagerTargetValue(item))
                                                                            ) : (
                                                                                <NumberField
                                                                                    control={control}
                                                                                    name={fieldName}
                                                                                    center
                                                                                    placeholder='Nhập giá trị giao'
                                                                                    disabled={isKpiInputDisabled}
                                                                                    hideIfViewModeAndZero={isViewMode}
                                                                                />
                                                                            )
                                                                        )}
                                                                    </TableCell>
                                                                );
                                                            })}
                                                        </TableRow>
                                                    );
                                                })}

                                        </React.Fragment>
                                    );
                                })}

                            {/* footer row với checkbox groups cho từng nhân viên */}
                            <TableRow>
                                {filteredEmployees?.map((emp, empIndex) => {
                                    const empId = emp?.id ?? emp?.code ?? empIndex;
                                    const isManager = Boolean(emp?.is_manager);
                                    const roleFieldName = `employee_role_${empId}`;
                                    const jobNormFieldName = `job_norm_${empId}`;
                                    
                                    return (
                                        <TableCell key={`footer-${empId}`}>
                                            <Box style={{ display: 'flex', justifyContent: 'center', height: '100%' }}>
                                                <Controller
                                                    name={roleFieldName}
                                                    control={control}
                                                    defaultValue={isManager ? 'manager' : 'employee'}
                                                    render={({ field }) => (
                                                        <RadioGroup
                                                            {...field}
                                                            style={{ flexDirection: 'column', alignItems: 'flex-start' }}
                                                            onChange={(e) => {
                                                                const val = e.target.value;
                                                                const prevVal = field.value;
                                                                field.onChange(val);
                                                                
                                                                // Lưu giá trị hiện tại trước khi thay đổi
                                                                const currentValue = getValues(jobNormFieldName);
                                                                
                                                                // Lưu giá trị của role hiện tại vào savedJobNormValues
                                                                setSavedJobNormValues(prev => ({
                                                                    ...prev,
                                                                    [`${empId}_${prevVal}`]: currentValue
                                                                }));
                                                                
                                                                // Kiểm tra xem role mới đã có giá trị đã lưu chưa
                                                                const savedValue = savedJobNormValues[`${empId}_${val}`];
                                                                
                                                                if (savedValue !== undefined && savedValue !== null && savedValue !== '') {
                                                                    // Nếu đã có giá trị đã lưu, khôi phục lại
                                                                    setValue(jobNormFieldName, savedValue);
                                                                } else {
                                                                    // Nếu chưa có, set giá trị mặc định
                                                                    if (val === 'manager') {
                                                                        setValue(jobNormFieldName, 0);
                                                                    } else {
                                                                        setValue(jobNormFieldName, 100);
                                                                    }
                                                                }
                                                            }}
                                                        >
                                                            <FormControlLabel
                                                                value="manager"
                                                                control={<Radio color="primary" size="small" style={{ padding: 4 }} />}
                                                                label={
                                                                    <TypographySystem variant='contentMedium' tag='span'>
                                                                        Quản lý
                                                                    </TypographySystem>
                                                                }
                                                                disabled={isDisabled}
                                                                style={{ margin: 0, marginBottom: 4 }}
                                                            />
                                                            <FormControlLabel
                                                                value="employee"
                                                                control={<Radio color="primary" size="small" style={{ padding: 4 }} />}
                                                                label={
                                                                    <TypographySystem variant='contentMedium' tag='span'>
                                                                        Nhân viên
                                                                    </TypographySystem>
                                                                }
                                                                disabled={isDisabled}
                                                                style={{ margin: 0 }}
                                                            />
                                                        </RadioGroup>
                                                    )}
                                                />
                                            </Box>
                                        </TableCell>
                                    );
                                })}
                            </TableRow>

                            {/* Row định mức công việc chuyên môn */}
                            <TableRow>
                                {filteredEmployees?.map((emp, empIndex) => {
                                    const empId = emp?.id ?? emp?.code ?? empIndex;
                                    const isManager = Boolean(emp?.is_manager);
                                    const defaultValue = isManager ? 0 : 100;
                                    return (
                                        <TableCell key={`norm-${empId}`} style={{padding: '0 10px'}}>
                                            <NumberField
                                                control={control}
                                                name={`job_norm_${empId}`}
                                                center
                                                placeholder='Nhập định mức'
                                                disabled={isDisabled}
                                                defaultValue={defaultValue}
                                                max={100}
                                            />
                                        </TableCell>
                                    );
                                })}
                            </TableRow>
                        </TableBody>
                    </Table>
                </Box>
            </Paper>
        </Box>
    );
});

TableTargetAllocation.displayName = 'TableTargetAllocation';

export default TableTargetAllocation;

