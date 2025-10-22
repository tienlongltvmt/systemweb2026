import React, { forwardRef, useEffect, useImperativeHandle, useState, useCallback, useRef } from 'react';
import {
    Box,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    Typography,
    Collapse,
    Paper,
    TableFooter,
} from '@mui/material';
import TextFieldDefault from '@commons/TextFieldDefault';
import { useForm } from 'react-hook-form';
import * as yup from 'yup';
import useDynamicTaskListHeight from '@hook/useDynamicTaskListHeight';
import InputSearchComponent from '@commons/InputSearchComponent';
import { colors } from '@constants/colors';
import { useLocation } from 'react-router-dom';
import { getUserInfoAruze } from '@commons/storage';
import { PATH_ROUTE } from '@constants/pathRoute';
import { getDivisionAssignDataForCreateApi, getDivisionAssignDetailApi } from '@services/apis/kpiListApi';
import { useDispatch, useSelector } from 'react-redux';
import {
    updateDetailAction,
} from '@services/actions/kpiList';

export default forwardRef(function DeclareDeliveryTable(props, ref) {
    const kpiHeaderRef = useRef(null);
    const [kpiColWidth, setKpiColWidth] = useState(0);
    const dispatch = useDispatch();
    const { detailData } = props;

    useEffect(() => {
        const measure = () => {
            if (kpiHeaderRef.current) {
                const rect = kpiHeaderRef.current.getBoundingClientRect();
                setKpiColWidth(rect.width || 0);
            }
        };
        measure();
        window.addEventListener('resize', measure);
        return () => window.removeEventListener('resize', measure);
    }, []);
    const numberSchema = yup
        .number()
        .typeError('Vui lòng nhập số hợp lệ')
        .required('Trường này là bắt buộc')
        .moreThan(0, 'Giá trị phải lớn hơn 0');

    const resolver = useCallback(async (values) => {
        const errors = {};
        const names = Object.keys(values || {});
        for (let i = 0; i < names.length; i += 1) {
            const key = names[i];
            if (key.startsWith('weight_')) {
                try {
                    await numberSchema.validate(values[key]);
                } catch (e) {
                    errors[key] = { type: 'validation', message: e.message };
                }
            }
        }
        return { values, errors };
    }, [numberSchema]);

    const {
        control,
        getValues,
        watch,
        setValue,
        setError,
        clearErrors,
        formState: { errors },
    } = useForm({
        resolver,
        mode: 'onChange',
    });

    const [openGroups, setOpenGroups] = useState({});
    const [data, setData] = useState([]);
    const [departmentsView, setDepartmentsView] = useState([]); // phục vụ render 3 tầng
    const [openDepartments, setOpenDepartments] = useState({});
    const [meta, setMeta] = useState({ year: null, month: null, department_id: null });
    const location = useLocation();

    // Tự động mở tất cả các toggle khi có dữ liệu
    useEffect(() => {
        if (departmentsView.length > 0) {
            const newOpenDepartments = {};
            const newOpenGroups = {};
            
            departmentsView.forEach((dept) => {
                // Mở department
                newOpenDepartments[dept.departmentName] = true;
                
                // Mở tất cả các groups trong department
                dept.groups.forEach((group) => {
                    newOpenGroups[group.group] = true;
                });
            });
            
            setOpenDepartments(newOpenDepartments);
            setOpenGroups(newOpenGroups);
        }
    }, [departmentsView]);


    const toggleGroup = (group) => {
        setOpenGroups((prev) => ({ ...prev, [group]: !prev[group] }));
    };
    const toggleDepartment = (deptName) => {
        setOpenDepartments((prev) => ({ ...prev, [deptName]: !prev[deptName] }));
    };

    useEffect(() => {
        const userInfo = getUserInfoAruze();
        const query = new URLSearchParams(location.search);
        const idParam = query.get('id');
        const hook = query.get('hook');
        const queryYear = Number(query.get('year'));
        const queryMonth = Number(query.get('month'));
        const depIdQuery = Number(idParam);

        const callCreateApi = (year, month, departmentId) => {
            if (!Number.isFinite(year) || !Number.isFinite(month) || !departmentId) return;
            const req = {
                login: userInfo?.login,
                params: {
                    data: {
                        year,
                        department_id: Number(departmentId),
                        month,
                    },
                },
            };
            getDivisionAssignDataForCreateApi(req)
                .then((res) => {
                    const lines = res?.data?.result?.DATA?.lines || [];
                    const mapped = [];
                    const deptView = [];
                    let depId = null;
                    lines.forEach((dept) => {
                        if (!depId) depId = dept?.department_info?.id || null;
                        const groupsForDept = [];
                        (dept?.lines || []).forEach((obj) => {
                            const groupObj = {
                                id: obj?.id,
                                group: `${obj?.code || ''}${obj?.code ? ' - ' : ''}${obj?.name || ''}`.trim(),
                                kpiPlanId: dept?.kpi_plan?.id || null,
                                items: (obj?.children || []).map((child) => ({
                                    id: child?.id, // kpi_id
                                    divisionItemId: null, // not available in create mode
                                    objectiveMonthItemId: obj?.id,
                                    kpi: child?.name,
                                    weight: child?.department_assign_ratio ?? child?.ratio ?? 0,
                                    target: child?.total_assign_amount ?? 0,
                                    note: '',
                                    kpiPlanId: dept?.kpi_plan?.id || null,
                                })),
                            };
                            mapped.push(groupObj);
                            groupsForDept.push(groupObj);
                        });
                        deptView.push({
                            departmentName: dept?.department_info?.name || '',
                            groups: groupsForDept,
                            kpiPlanId: dept?.kpi_plan?.id || null,
                        });
                    });
                    setData(mapped);
                    // set default weight values into form state
                    mapped.forEach((grp) => {
                        (grp.items || []).forEach((it) => {
                            setValue(`weight_${it.objectiveMonthItemId}_${it.id}`, it.weight ?? 0);
                        });
                    });
                    setDepartmentsView(deptView);
                    setMeta({ year, month, department_id: depId || Number(departmentId) || null });
                })
                .catch(() => { });
        };

        // Trường hợp tạo mới (hook=add): luôn lấy department_id từ user đăng nhập hiện tại
        if (hook === 'add' && Number.isFinite(queryYear) && Number.isFinite(queryMonth)) {
            const depForCreate = userInfo?.department_id;
            callCreateApi(queryYear, queryMonth, depForCreate);
            return;
        }

        // Trường hợp sửa/xem/clone: nhận detailData từ props
        if (idParam && (hook === 'edit' || hook === 'detail' || hook === 'copy')) {
            // Chờ detailData được truyền từ component cha
            return;
        }
    }, [location.search]);

    // Xử lý detailData nhận từ props (cho chế độ edit/detail/copy)
    useEffect(() => {
        const query = new URLSearchParams(location.search);
        const hook = query.get('hook');
        const idParam = query.get('id');

        if (!detailData) return;
        if (!idParam) return;
        if (!(hook === 'edit' || hook === 'detail' || hook === 'copy')) return;

        const d = detailData;
        const y = Number(d.year);
        const m = Number(d.month);
        const userInfo = getUserInfoAruze();

        // Ở chế độ detail hoặc edit: dùng dữ liệu detail
        if (hook === 'detail' || hook === 'edit') {
            const items = Array.isArray(d.items) ? d.items : [];
            const deptView = [];
            const mappedFlat = [];
            let depId = null;

            items.forEach((it) => {
                const deptInfo = it?.department_info;
                if (!depId) depId = deptInfo?.id || d?.department_id?.id || userInfo?.department_id;
                const deptName = deptInfo?.name || '';
                const kpiPlanId = deptInfo?.kpi_plan?.id || it?.kpi_plan?.id || null;
                const groupsForDept = [];
                const lines = deptInfo?.lines || [];
                lines.forEach((line) => {
                    const groupObj = {
                        id: line?.id,
                        group: `${line?.code || ''}${line?.code ? ' - ' : ''}${line?.name || ''}`.trim(),
                        kpiPlanId: kpiPlanId,
                        items: (line?.children || []).map((child) => ({
                            id: child?.id, // kpi_id
                            divisionItemId: child?.item_id ?? null, // item_id from detail API
                            objectiveMonthItemId: line?.id, // objective_month_item_id
                            kpi: child?.name,
                            weight: child?.assign_ratio ?? 0,
                            target: child?.assign_amount ?? 0,
                            note: '',
                            kpiPlanId: kpiPlanId,
                        })),
                    };
                    mappedFlat.push(groupObj);
                    groupsForDept.push(groupObj);
                });
                deptView.push({ departmentName: deptName, groups: groupsForDept, kpiPlanId: kpiPlanId });
            });

            setData(mappedFlat);
            // set default weight values into form state (detail mode)
            mappedFlat.forEach((grp) => {
                (grp.items || []).forEach((it) => {
                    setValue(`weight_${it.objectiveMonthItemId}_${it.id}`, it.weight ?? 0);
                });
            });
            setDepartmentsView(deptView);
            setMeta({ year: y, month: m, department_id: depId || null });
            return;
        }

        // Chỉ trong chế độ copy: gọi API create để lấy dữ liệu gốc theo kỳ
        if (hook === 'copy') {
            const depId = d?.department_id?.id || userInfo?.department_id;
            const req = {
                login: userInfo?.login,
                params: {
                    data: {
                        year: y,
                        department_id: Number(depId),
                        month: m,
                    },
                },
            };
            getDivisionAssignDataForCreateApi(req)
                .then((res) => {
                    const lines = res?.data?.result?.DATA?.lines || [];
                    const mapped = [];
                    const deptView = [];
                    let finalDepId = null;
                    lines.forEach((dept) => {
                        if (!finalDepId) finalDepId = dept?.department_info?.id || null;
                        const groupsForDept = [];
                        (dept?.lines || []).forEach((obj) => {
                            const groupObj = {
                                id: obj?.id,
                                group: `${obj?.code || ''}${obj?.code ? ' - ' : ''}${obj?.name || ''}`.trim(),
                                kpiPlanId: dept?.kpi_plan?.id || null,
                                items: (obj?.children || []).map((child) => ({
                                    id: child?.id,
                                    divisionItemId: null,
                                    objectiveMonthItemId: obj?.id,
                                    kpi: child?.name,
                                    weight: child?.department_assign_ratio ?? child?.ratio ?? 0,
                                    target: child?.total_assign_amount ?? 0,
                                    note: '',
                                    kpiPlanId: dept?.kpi_plan?.id || null,
                                })),
                            };
                            mapped.push(groupObj);
                            groupsForDept.push(groupObj);
                        });
                        deptView.push({
                            departmentName: dept?.department_info?.name || '',
                            groups: groupsForDept,
                            kpiPlanId: dept?.kpi_plan?.id || null,
                        });
                    });
                    setData(mapped);
                    mapped.forEach((grp) => {
                        (grp.items || []).forEach((it) => {
                            setValue(`weight_${it.objectiveMonthItemId}_${it.id}`, it.weight ?? 0);
                        });
                    });
                    setDepartmentsView(deptView);
                    setMeta({ year: y, month: m, department_id: finalDepId || Number(depId) || null });
                })
                .catch(() => { });
        }
    }, [detailData, location.search]);

    const queryHook = new URLSearchParams(location.search).get('hook');

    // Expose getData and validation to parent
    useImperativeHandle(ref, () => ({
        getData: () => {
            const values = getValues();
            const rows = [];
            let totalWeight = 0;
            let totalTarget = 0;
            data.forEach((group) => {
                group.items.forEach((item) => {
                    const weightKey = `weight_${item.objectiveMonthItemId}_${item.id}`;
                    const targetKey = `target_${item.id}`;
                    const noteKey = `note_${item.id}`;
                    const weight =
                        values[weightKey] !== undefined && values[weightKey] !== null
                            ? values[weightKey]
                            : item.weight !== undefined && item.weight !== null
                                ? item.weight
                                : '';
                    const target =
                        values[targetKey] !== undefined && values[targetKey] !== null
                            ? values[targetKey]
                            : item.target !== undefined && item.target !== null
                                ? item.target
                                : '';
                    const note =
                        values[noteKey] !== undefined && values[noteKey] !== null
                            ? values[noteKey]
                            : item.note !== undefined && item.note !== null
                                ? item.note
                                : '';
                    const weightNum = parseFloat(weight);
                    const targetNum = parseFloat(target);
                    if (!isNaN(weightNum)) totalWeight += weightNum;
                    if (!isNaN(targetNum)) totalTarget += targetNum;
                    rows.push({
                        groupId: group.id,
                        groupName: group.group,
                        itemId: item.id,
                        divisionItemId: item.divisionItemId ?? null,
                        kpi: item.kpi,
                        objectiveMonthItemId: item.objectiveMonthItemId,
                        kpiPlanId: item.kpiPlanId ?? null,
                        weight,
                        target,
                        note,
                    });
                });
            });
            return { rows, totals: { totalWeight, totalTarget }, meta };
        },
        validateNumbers: () => {
            const values = getValues();
            let hasError = false;
            data.forEach((group) => {
                group.items.forEach((item) => {
                    const weightKey = `weight_${item.objectiveMonthItemId}_${item.id}`;
                    const val = values[weightKey];
                    const num = Number(val);
                    if (!(num > 0)) {
                        setError(weightKey, { type: 'manual', message: 'Giá trị phải lớn hơn 0' });
                        hasError = true;
                    } else {
                        clearErrors(weightKey);
                    }
                });
            });
            return !hasError;
        }
    }));

    // dynamic totals from current form values
    const formValues = watch();

    const computeGroupTotals = useCallback((group) => {
        let sumRatio = 0;
        let sumAmount = 0;
        (group?.items || []).forEach((item) => {
            const w = formValues[`weight_${item.objectiveMonthItemId}_${item.id}`];
            const wNum = w !== undefined && w !== '' ? parseFloat(w) : item.weight ?? 0;
            const tNum = Number(item.target ?? 0);
            if (!isNaN(wNum)) sumRatio += wNum;
            if (!isNaN(tNum)) sumAmount += tNum;
        });
        return { sumRatio, sumAmount };
    }, [formValues]);

    const computeDeptTotals = useCallback((dept) => {
        let sumRatio = 0;
        let sumAmount = 0;
        (dept?.groups || []).forEach((grp) => {
            const totals = computeGroupTotals(grp);
            sumRatio += totals.sumRatio;
            sumAmount += totals.sumAmount;
        });
        return { sumRatio, sumAmount };
    }, [computeGroupTotals]);
    let totalWeight = 0;
    let totalTarget = 0;
    data.forEach((group) => {
        group.items.forEach((item) => {
            const w = formValues[`weight_${item.objectiveMonthItemId}_${item.id}`];
            const t = formValues[`target_${item.id}`];
            const wNum = w !== undefined && w !== '' ? parseFloat(w) : item.weight ?? 0;
            const tNum = t !== undefined && t !== '' ? parseFloat(t) : item.target ?? 0;
            if (!isNaN(wNum)) totalWeight += wNum;
            if (!isNaN(tNum)) totalTarget += tNum;
        });
    });

    const dynamicListHeight = useDynamicTaskListHeight({
        headerHeight: 100, // chiều cao header chung toàn website
        pageTitleHeight: 144, // phần Header page
        searchHeight: 24, // thanh search trong Mainleft
        footerHeight: 101, // khu vực footer (zone-bottom)
        // showFooter: true,
        padding: 50, // tổng padding/margin dọc
        minHeight: 200,
    });

    return (
        <Box className='declare-delivery-table'>
            <Box className='wrap-table'>
                <TableContainer
                    component={Paper}
                    style={{
                        boxShadow: 'none',
                    }}
                    sx={{
                        maxHeight: `${dynamicListHeight}px`,
                        overflow: 'auto',
                    }}
                >
                    <Table
                        size='small'
                        sx={{
                            borderCollapse: 'separate',
                            borderSpacing: '0 6px',
                            tableLayout: 'fixed',
                            width: '100%',
                        }}
                        stickyHeader
                    >
                        {/* colgroup removed; enforce widths via cell styles to affect body */}
                        <TableHead
                            className='table-head'
                            sx={{ position: 'sticky', top: 0, zIndex: 2, background: '#fff' }}
                        >
                            <TableRow>
                                <TableCell ref={kpiHeaderRef} sx={{
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'space-between',
                                    borderBottom: 'none',
                                    paddingTop: '26px',
                                    paddingBottom: '17px',
                                    fontSize: 14,
                                    color: '#151515',
                                    fontFamily: 'Inter',
                                    fontWeight: 500,
                                }}>
                                    <p style={{
                                    }}>KPI theo mục tiêu</p>
                                </TableCell>

                                <TableCell
                                    sx={{
                                        paddingTop: '26px',
                                        borderBottom: 'none',
                                        paddingBottom: '17px',
                                        fontSize: 14,
                                        color: '#151515',
                                        fontFamily: 'Inter',
                                        fontWeight: 500,
                                        width: 220,
                                        textAlign: 'center',
                                        borderLeft: '1px solid #E3E3E3',
                                    }}
                                >
                                    Trọng số (%)
                                </TableCell>

                                <TableCell
                                    sx={{
                                        paddingTop: '26px',
                                        borderBottom: 'none',
                                        paddingBottom: '17px',
                                        fontSize: 14,
                                        color: '#151515',
                                        fontFamily: 'Inter',
                                        fontWeight: 500,
                                        width: 220,
                                        textAlign: 'center',
                                        borderLeft: '1px solid #E3E3E3',
                                    }}
                                >
                                    Chỉ tiêu giao
                                </TableCell>

                                <TableCell
                                    sx={{
                                        paddingTop: '26px',
                                        borderBottom: 'none',
                                        paddingBottom: '17px',
                                        fontSize: 14,
                                        color: '#151515',
                                        fontFamily: 'Inter',
                                        fontWeight: 500,
                                        width: 'auto',
                                        borderLeft: '1px solid #E3E3E3',
                                    }}
                                >
                                    Thông tin tham chiếu / Ghi chú
                                </TableCell>
                            </TableRow>
                        </TableHead>

                        <TableBody>
                            {departmentsView.map((dept, deptIdx) => (
                                <React.Fragment key={`dept-${deptIdx}`}>
                                    {/* Tầng 1: Department header (giống giao diện tầng 2 và có toggle) */}
                                    <TableRow
                                        sx={{
                                            backgroundColor: '#F2F6FA',
                                        }}
                                        className='parent-item'
                                    >
                                        <TableCell
                                            colSpan={4}
                                            sx={{
                                                borderBottom: 'none',
                                                padding: '9.5px 12px',
                                                borderRadius: '12px 0 0 12px',
                                            }}
                                        >
                                            <Box
                                                display='flex'
                                                alignItems='center'
                                            >
                                                <Box
                                                    display='flex'
                                                    alignItems='center'
                                                    style={{ gap: '16px', width: kpiColWidth ? `${kpiColWidth - 10}px` : 'auto' }}
                                                >
                                                    <Box
                                                        size='small'
                                                        onClick={() => toggleDepartment(dept.departmentName)}
                                                        style={{
                                                            cursor: 'pointer',
                                                            transform: 'translateY(3px)',
                                                        }}
                                                    >
                                                        {openDepartments[dept.departmentName] ? (
                                                            <svg
                                                                width='20'
                                                                height='21'
                                                                viewBox='0 0 20 21'
                                                                fill='none'
                                                                xmlns='http://www.w3.org/2000/svg'
                                                            >
                                                                <path
                                                                    d='M14.6666 8.5L9.99992 12.5L5.33325 8.5'
                                                                    stroke='#151515'
                                                                    strokeWidth='1.5'
                                                                    strokeLinecap='round'
                                                                    strokeLinejoin='round'
                                                                />
                                                            </svg>
                                                        ) : (
                                                            <svg
                                                                width='20'
                                                                height='21'
                                                                viewBox='0 0 20 21'
                                                                fill='none'
                                                                xmlns='http://www.w3.org/2000/svg'
                                                            >
                                                                <path
                                                                    d='M8 5.83301L12 10.4997L8 15.1663'
                                                                    stroke='#151515'
                                                                    strokeWidth='1.5'
                                                                    strokeLinecap='round'
                                                                    strokeLinejoin='round'
                                                                />
                                                            </svg>
                                                        )}
                                                    </Box>
                                                    <Typography
                                                        sx={{
                                                            fontFamily: 'Inter',
                                                            fontSize: '14px',
                                                            fontWeight: '600',
                                                            color: '#151515',
                                                        }}
                                                    >
                                                        {dept.departmentName}
                                                    </Typography>
                                                </Box>
                                                {(() => {
                                                    const totals = computeDeptTotals(dept);
                                                    return (
                                                        <>
                                                        {(() => {
                                                            return (
                                                                <>
                                                                    <span style={{width: 230}}></span>
                                                                    <span style={{width: 230}}></span>
                                                                    <span
                                                                    style={{
                                                                      fontSize: 14,
                                                                      fontWeight: 500,
                                                                      color: colors.brandSecondC1000,
                                                                      cursor: 'pointer'
                                                                    }}
                                                                    onMouseEnter={(e) => e.target.style.textDecoration = 'underline'}
                                                                    onMouseLeave={(e) => e.target.style.textDecoration = 'none'}
                                                                    onClick={() => {
                                                                        if (dept.kpiPlanId) {
                                                                            window.open(`${PATH_ROUTE.createPlanConfig}/${dept.kpiPlanId}`, '_blank');
                                                                        }
                                                                    }}
                                                                    >Kế hoạch công việc</span>
                                                                </>
                                                            );
                                                        })()}
                                                        </>
                                                    );
                                                })()}
                                            </Box>
                                        </TableCell>
                                    </TableRow>

                                    {openDepartments[dept.departmentName] && dept.groups.map((group) => (
                                        <React.Fragment key={group.id}>
                                            <TableRow
                                                sx={{
                                                    backgroundColor: '#F2F6FA',
                                                }}
                                                className='parent-item'
                                            >
                                                <TableCell
                                                    colSpan={4}
                                                    sx={{
                                                        borderBottom: 'none',
                                                        padding: '9.5px 12px',
                                                        paddingLeft: '28px',
                                                        borderRadius: '12px 0 0 12px',
                                                    }}
                                                >
                                                    <Box
                                                        display='flex'
                                                        alignItems='center'
                                                    >
                                                        <Box
                                                            display='flex'
                                                            alignItems='center'
                                                            style={{ gap: '16px', width: kpiColWidth ? `${kpiColWidth - 27}px` : 'auto' }}
                                                        >
                                                            <Box
                                                                size='small'
                                                                onClick={() => toggleGroup(group.group)}
                                                                style={{
                                                                    cursor: 'pointer',
                                                                    transform: 'translateY(3px)',
                                                                }}
                                                            >
                                                                {openGroups[group.group] ? (
                                                                    <svg
                                                                        width='20'
                                                                        height='21'
                                                                        viewBox='0 0 20 21'
                                                                        fill='none'
                                                                        xmlns='http://www.w3.org/2000/svg'
                                                                    >
                                                                        <path
                                                                            d='M14.6666 8.5L9.99992 12.5L5.33325 8.5'
                                                                            stroke='#151515'
                                                                            strokeWidth='1.5'
                                                                            strokeLinecap='round'
                                                                            strokeLinejoin='round'
                                                                        />
                                                                    </svg>
                                                                ) : (
                                                                    <svg
                                                                        width='20'
                                                                        height='21'
                                                                        viewBox='0 0 20 21'
                                                                        fill='none'
                                                                        xmlns='http://www.w3.org/2000/svg'
                                                                    >
                                                                        <path
                                                                            d='M8 5.83301L12 10.4997L8 15.1663'
                                                                            stroke='#151515'
                                                                            strokeWidth='1.5'
                                                                            strokeLinecap='round'
                                                                            strokeLinejoin='round'
                                                                        />
                                                                    </svg>
                                                                )}
                                                            </Box>
                                                            <Typography
                                                                sx={{
                                                                    fontFamily: 'Inter',
                                                                    fontSize: '14px',
                                                                    fontWeight: '600',
                                                                    color: '#151515',
                                                                }}
                                                            >
                                                                {group.group}
                                                            </Typography>
                                                        </Box>
                                                        {(() => {
                                                            const totals = computeGroupTotals(group);
                                                            return (
                                                                <>
                                                                    <span style={{
                                                                        width: 220,
                                                                        textAlign: 'center',
                                                                        borderLeft: '1px solid #E3E3E3'
                                                                    }}>{Number(totals.sumRatio) || 0}%</span>
                                                                    <span style={{
                                                                        width: 220,
                                                                        textAlign: 'center',
                                                                        borderLeft: '1px solid #E3E3E3',
                                                                        borderRight: '1px solid #E3E3E3',
                                                                    }}>{Number(totals.sumAmount) || 0}</span>
                                                                </>
                                                            );
                                                        })()}
                                                    </Box>
                                                </TableCell>
                                            </TableRow>

                                            {openGroups[group.group] &&
                                                group.items.map((item) => (
                                                    <TableRow key={item.id}>
                                                        <TableCell
                                                            sx={{
                                                                borderBottom: '1px dashed #B3CFE7',
                                                                paddingTop: '12px',
                                                                paddingBottom: '12px',
                                                                paddingLeft: '16px',
                                                                paddingRight: '16px',
                                                                width: '45%',
                                                            }}
                                                        >
                                                            <Box
                                                                title={item.kpi}
                                                                sx={{
                                                                    display: 'flex',
                                                                    alignItems: 'center',
                                                                    gap: '8px',
                                                                    wordBreak: 'break-word',
                                                                    paddingLeft: '33px',
                                                                    minWidth: 0,
                                                                }}
                                                            >
                                                                <Typography
                                                                    style={{
                                                                        flexShrink: 0,
                                                                        width: '32px',
                                                                        height: '22px',
                                                                        borderRadius: '6px',
                                                                        backgroundColor: '#99BFDF',
                                                                        display: 'flex',
                                                                        alignItems: 'center',
                                                                        justifyContent: 'center',
                                                                        color: '#fff',
                                                                        fontSize: '12px',
                                                                        fontWeight: '500',
                                                                        fontFamily: 'Inter',
                                                                        marginRight: '8px',
                                                                    }}
                                                                >
                                                                    KPI
                                                                </Typography>
                                                                <Typography
                                                                    sx={{
                                                                        display: '-webkit-box',
                                                                        WebkitLineClamp: 3,
                                                                        WebkitBoxOrient: 'vertical',
                                                                        overflow: 'hidden',
                                                                        textOverflow: 'ellipsis',
                                                                        wordBreak: 'break-word',
                                                                        minWidth: 0,
                                                                        fontSize: 14
                                                                    }}
                                                                >
                                                                    {item.kpi}
                                                                </Typography>
                                                            </Box>
                                                        </TableCell>
                                                        <TableCell
                                                            sx={{
                                                                borderBottom: '1px dashed #B3CFE7',
                                                                width: 220,
                                                                paddingTop: '12px',
                                                                paddingBottom: '12px',
                                                                borderLeft: '1px solid #E3E3E3',
                                                            }}
                                                        >
                                                            <TextFieldDefault
                                                                isNoLabel
                                                                control={control}
                                                                name={`weight_${item.objectiveMonthItemId}_${item.id}`}
                                                                textDefault={item.weight}
                                                                placeholder='Nhập trọng số'
                                                                type='number'
                                                                center
                                                                error={errors?.[`weight_${item.objectiveMonthItemId}_${item.id}`] || ''}
                                                                disabled={queryHook === 'detail'}
                                                            />
                                                        </TableCell>
                                                        <TableCell
                                                            sx={{
                                                                borderBottom: '1px dashed #B3CFE7',
                                                                borderLeft: '1px solid #E3E3E3',
                                                                paddingTop: '12px',
                                                                paddingBottom: '12px',
                                                                fontSize: 14,
                                                                fontWeight: 400,
                                                                color: colors.systemBlack,
                                                                textAlign: 'center'
                                                            }}
                                                        >
                                                            {item.target}
                                                        </TableCell>
                                                        <TableCell
                                                            sx={{
                                                                borderBottom: '1px dashed #B3CFE7',
                                                                borderLeft: '1px solid #E3E3E3',
                                                                paddingTop: '12px',
                                                                paddingBottom: '12px',
                                                                paddingLeft: '16px',
                                                                paddingRight: '16px',
                                                                fontSize: 14,
                                                                fontWeight: 500,
                                                                color: colors.brandSecondC1000
                                                            }}
                                                        >
                                                            {/* Xem chi tiết */}
                                                        </TableCell>
                                                    </TableRow>
                                                ))}
                                        </React.Fragment>
                                    ))}
                                </React.Fragment>
                            ))}
                        </TableBody>
                    </Table>
                </TableContainer>
            </Box>
        </Box>
    );
});
