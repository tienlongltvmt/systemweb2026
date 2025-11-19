import React, { useEffect, useRef, useState } from 'react';
import { useForm } from 'react-hook-form';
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
} from '@material-ui/core';
import ExpandMoreIcon from '@material-ui/icons/ExpandMore';
import ChevronRightIcon from '@material-ui/icons/ChevronRight';

import InputSearchComponent from '@commons/InputSearchComponent';
import TypographySystem from '@newCommon/Typography';
import Checkbox from '@newCommon/Checkbox';

import NumberField from './NumberField';

export default function TableTargetAllocation({ listKPI = [], employees = [] }) {
    const rightTableRef = useRef(null);
    const leftTableRef = useRef(null);
    const isDisabled = false; // hiện tại chỉ view

    // State expand/collapse theo từng group
    const [expandedGroups, setExpandedGroups] = useState(() => {
        const initialExpanded = {};
        (listKPI || []).forEach((group, index) => {
            const key = group?.objective_month_item_id ?? `group-${index}`;
            initialExpanded[key] = true;
        });
        return initialExpanded;
    });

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
    } = useForm({
        resolver: yupResolver(),
        defaultValues: {},
    });

    const formValues = watch();

    const handleToggleGroup = (groupId) => {
        setExpandedGroups((prev) => ({
            ...prev,
            [groupId]: !prev[groupId],
        }));
    };

    // Hàm helper để kiểm tra nếu Tổng giá trị < Giá trị
    const shouldShowWarning = (giaTri, tongGiaTri) => {
        const parseValue = (val) => {
            if (!val || val === '') return 0;
            const cleanVal = String(val).replace(/%/g, '').trim();
            const num = parseFloat(cleanVal);
            return Number.isNaN(num) ? 0 : num;
        };

        const giaTriNum = parseValue(giaTri);
        const tongGiaTriNum = parseValue(tongGiaTri);

        return giaTriNum > 0 && tongGiaTriNum < giaTriNum;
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

    return (
        <Box className='ta-page'>
            {/* searches for left and right */}
            <Box className='ta-searches-row'>
                <Box className='searches-left'>
                    <TypographySystem
                        variant='contentMedium'
                        tag='p'
                        style={{ color: '#677383', fontSize: '12px' }}
                    >
                        Mục tiêu / chỉ tiêu
                    </TypographySystem>

                    <Box width={228}>
                        <InputSearchComponent isNoLabel placeholder='Từ khoá tìm kiếm' />
                    </Box>
                </Box>

                <Box className='searches-right'>
                    <TypographySystem
                        variant='contentMedium'
                        tag='p'
                        style={{ color: '#677383', fontSize: '12px' }}
                    >
                        Tìm kiếm nhân sự để giao chỉ tiêu
                    </TypographySystem>

                    <Box width={228}>
                        <InputSearchComponent isNoLabel placeholder='Tên hoặc mã nhân viên' />
                    </Box>
                </Box>
            </Box>

            <Paper elevation={0} className='ta-table-wrap'>
                {/* LEFT: mục tiêu */}
                <Box
                    className='ta-left-table-container'
                    ref={leftTableRef}
                    onScroll={handleLeftScroll}
                    style={{ maxHeight: 520, overflowY: 'auto' }}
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
                                <TableCell className='ta-thead-cell ta-sticky-header' style={{ width: 80 }}>
                                    <TypographySystem
                                        variant='contentMedium'
                                        tag='p'
                                        style={{ textAlign: 'center' }}
                                    >
                                        Chỉ tiêu
                                    </TypographySystem>
                                </TableCell>
                                <TableCell className='ta-thead-cell ta-sticky-header' style={{ width: 80 }}>
                                    <TypographySystem
                                        variant='contentMedium'
                                        tag='p'
                                        style={{ textAlign: 'center' }}
                                    >
                                        Giá trị
                                    </TypographySystem>
                                </TableCell>
                                <TableCell className='ta-thead-cell ta-sticky-header' style={{ width: 80 }}>
                                    <TypographySystem
                                        variant='contentMedium'
                                        tag='p'
                                        style={{ textAlign: 'center' }}
                                    >
                                        ĐVT
                                    </TypographySystem>
                                </TableCell>
                                <TableCell className='ta-thead-cell ta-sticky-header' style={{ width: 100 }}>
                                    <TypographySystem
                                        variant='contentMedium'
                                        tag='p'
                                        style={{ textAlign: 'center' }}
                                    >
                                        Tổng giá trị
                                    </TypographySystem>
                                </TableCell>
                            </TableRow>
                        </TableHead>

                        <TableBody>
                            {listKPI?.map((group, groupIndex) => {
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
                                                const totalFromEmployees =
                                                    employees?.reduce((sum, emp, empIndex) => {
                                                        const empId = emp?.id ?? emp?.code ?? empIndex;
                                                        const fieldName = `amount_${groupKey}_${itemKey}_${empId}`;
                                                        const raw = formValues?.[fieldName] ?? 0;
                                                        const numeric =
                                                            raw === '' || raw === null || raw === undefined
                                                                ? 0
                                                                : Number(raw);
                                                        return sum + (Number.isFinite(numeric) ? numeric : 0);
                                                    }, 0) ?? 0;
                                                const warningValue = item?.amount;

                                                return (
                                                    <TableRow key={itemKey}>
                                                        {/* Tên KPI */}
                                                        <TableCell
                                                            className='ta-td-cell'
                                                            style={{ paddingLeft: 36 }}
                                                        >
                                                            <Box
                                                                style={{
                                                                    overflow: 'hidden',
                                                                    textOverflow: 'ellipsis',
                                                                    whiteSpace: 'nowrap',
                                                                    width: '100%',
                                                                }}
                                                                title={item?.kpi_id?.kpi_name}
                                                            >
                                                                <TypographySystem
                                                                    variant='label'
                                                                    tag='p'
                                                                    style={{
                                                                        margin: 0,
                                                                        overflow: 'hidden',
                                                                        textOverflow: 'ellipsis',
                                                                        whiteSpace: 'nowrap',
                                                                        width: '100%',
                                                                    }}
                                                                >
                                                                    {item?.kpi_id?.kpi_name}
                                                                </TypographySystem>
                                                            </Box>
                                                        </TableCell>

                                                        {/* Trọng số */}
                                                        <TableCell className='ta-td-cell'>
                                                            <TypographySystem
                                                                variant='label'
                                                                tag='p'
                                                                style={{ textAlign: 'center' }}
                                                            >
                                                                    {item?.assign_ratio}
                                                            </TypographySystem>
                                                        </TableCell>

                                                        {/* Chỉ tiêu */}
                                                        <TableCell className='ta-td-cell'>
                                                            <TypographySystem
                                                                variant='label'
                                                                tag='p'
                                                                style={{ textAlign: 'center' }}
                                                            >
                                                                {item?.assign_amount}
                                                            </TypographySystem>
                                                        </TableCell>

                                                        {/* Giá trị */}
                                                        <TableCell className='ta-td-cell'>
                                                            <TypographySystem
                                                                variant='label'
                                                                tag='p'
                                                                style={{ textAlign: 'center' }}
                                                            >
                                                                {item?.amount}
                                                            </TypographySystem>
                                                        </TableCell>

                                                        {/* ĐVT */}
                                                        <TableCell className='ta-td-cell'>
                                                            <TypographySystem
                                                                variant='label'
                                                                tag='p'
                                                                style={{ textAlign: 'center' }}
                                                            >
                                                                {item?.kpi_id?.kpi_unit?.name}
                                                            </TypographySystem>
                                                        </TableCell>

                                                        {/* Tổng giá trị + cảnh báo */}
                                                        <TableCell className='ta-td-cell'>
                                                            <Box
                                                                display='flex'
                                                                alignItems='center'
                                                                justifyContent='center'
                                                                style={{ gap: 6 }}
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
                                                                    totalFromEmployees
                                                                ) && (
                                                                    <Box
                                                                        title='Giá trị hiện tại đang thấp hơn Giá trị giao'
                                                                        style={{ transform: 'translateY(3px)' }}
                                                                    >
                                                                        <svg
                                                                            width='18'
                                                                            height='18'
                                                                            viewBox='0 0 18 18'
                                                                            fill='none'
                                                                            xmlns='http://www.w3.org/2000/svg'
                                                                        >
                                                                            <path
                                                                                d='M4.98703 8.25699C6.73804 5.1524 7.61355 3.6001 9 3.6001C10.3864 3.6001 11.262 5.15239 13.013 8.25699L13.2312 8.64386C14.6863 11.2238 15.4138 12.5137 14.7562 13.4569C14.0987 14.4001 12.4719 14.4001 9.2182 14.4001H8.7818C5.52814 14.4001 3.9013 14.4001 3.24375 13.4569C2.58621 12.5137 3.31375 11.2238 4.76883 8.64386L4.98703 8.25699Z'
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
                                                        </TableCell>
                                                    </TableRow>
                                                );
                                            })}
                                    </React.Fragment>
                                );
                            })}

                            {/* Personal target row title */}
                            <TableRow>
                                <TableCell colSpan={6}>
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

                {/* RIGHT: employees */}
                <Box
                    className='ta-right-table-viewport'
                    ref={rightTableRef}
                    onScroll={handleRightScroll}
                    style={{ maxHeight: 520 }}
                >
                    <Table className='ta-table'>
                        <TableHead>
                            <TableRow>
                                {employees?.map((emp, empIndex) => {
                                    const empId = emp?.id ?? emp?.code ?? empIndex;
                                    return (
                                        <TableCell
                                            key={empId}
                                            className='ta-thead-cell ta-sticky-header'
                                            style={{ minWidth: 180, textAlign: 'center' }}
                                        >
                                            <Box>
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
                            {/* group headers + detail rows, khớp với bên trái */}
                            {listKPI?.map((group, groupIndex) => {
                                const groupKey = group?.objective_month_item_id ?? `group-${groupIndex}`;
                                const items = Array.isArray(group?.kpi_assign_data) ? group.kpi_assign_data : [];
                                const isExpanded = expandedGroups[groupKey] !== false;

                                return (
                                    <React.Fragment key={`g-right-${groupKey}`}>
                                        {/* spacer/header row cho từng group */}
                                        <TableRow>
                                            {employees?.map((emp, empIndex) => {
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
                                                const rawValue = item?.amount ?? '';
                                                const isZeroValue =
                                                    rawValue !== null &&
                                                    rawValue !== undefined &&
                                                    rawValue !== '' &&
                                                    Number(rawValue) === 0;

                                                return (
                                                    <TableRow key={`r-${groupKey}-${itemKey}`}>
                                                        {employees?.map((emp, empIndex) => {
                                                            const empId = emp?.id ?? emp?.code ?? empIndex;
                                                            const fieldName = `amount_${groupKey}_${itemKey}_${empId}`;
                                                            return (
                                                                <TableCell
                                                                    key={`${groupKey}-${itemKey}-${empId}`}
                                                                    className='ta-td-cell'
                                                                    style={{ textAlign: 'center' }}
                                                                >
                                                                    {isZeroValue ? (
                                                                        <Checkbox
                                                                            label='Giao chỉ tiêu'
                                                                            showLabel
                                                                            justifyContent='center'
                                                                            disabled={isDisabled}
                                                                            restStyle={{padding: 0}}
                                                                        />
                                                                    ) : (
                                                                        <NumberField
                                                                            control={control}
                                                                            name={fieldName}
                                                                            center
                                                                            placeholder='Nhập giá trị giao'
                                                                            disabled={isDisabled}
                                                                        />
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
                                {employees?.map((emp, empIndex) => {
                                    const empId = emp?.id ?? emp?.code ?? empIndex;
                                    const isManager = Boolean(emp?.is_manager);
                                    return (
                                        <TableCell key={`footer-${empId}`}>
                                            <Box style={{ display: 'flex', justifyContent: 'center', height: '100%' }}>
                                                <Box className='ta-column-footer-box'>
                                                    <Checkbox
                                                        label='Quản lý'
                                                        showLabel
                                                        justifyContent='center'
                                                        disabled={isDisabled}
                                                        restStyle={{padding: 0}}
                                                    />

                                                    {!isManager && (
                                                        <Checkbox
                                                            label='Nhân viên'
                                                            showLabel
                                                            justifyContent='center'
                                                            disabled={isDisabled}
                                                            restStyle={{padding: 0}}
                                                        />
                                                    )}
                                                </Box>
                                            </Box>
                                        </TableCell>
                                    );
                                })}
                            </TableRow>

                            {/* Row định mức công việc chuyên môn */}
                            <TableRow>
                                {employees?.map((emp, empIndex) => {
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
}

