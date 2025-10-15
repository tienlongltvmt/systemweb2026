import React, { forwardRef, useImperativeHandle, useState } from 'react';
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
import { yupResolver } from '@hookform/resolvers/yup';
import useDynamicTaskListHeight from '@hook/useDynamicTaskListHeight';

export default forwardRef(function DeclareDeliveryTable(props, ref) {
    const {
        formState: {},
        control,
        getValues,
        watch,
    } = useForm({
        resolver: yupResolver(),
    });

    const [openGroups, setOpenGroups] = useState({});

    const toggleGroup = (group) => {
        setOpenGroups((prev) => ({ ...prev, [group]: !prev[group] }));
    };

    const data = [
        {
            id: 1,
            group: 'MT.2025.001 - GoLive hệ sinh thái SUPPER APP EWH',
            items: [
                {
                    id: 11,
                    kpi: 'Số lần xảy ra sự cố mất ATTT cấp độ nghiêm trọng của Tập đoàn trong kỳ.',
                    weight: 0,
                    target: 0,
                    note: 'Ghi chú là ghi chú',
                },
                {
                    id: 111,
                    kpi: 'Tỷ lệ downtime ngoài kế hoạch máy chủ EWH trong kỳ',
                    weight: 0,
                    target: 0,
                    note: '',
                },
            ],
        },
        { id: 2, group: 'Quản lý Triển khai CNTT', items: [] },
        { id: 3, group: 'Quản lý Vận hành CNTT', items: [] },
        { id: 4, group: 'Quản lý Triển khai BNC', items: [] },
        { id: 5, group: 'Quản lý Vận hành JAV', items: [] },
        { id: 6, group: 'Quản lý Triển khai KHJD', items: [] },
        { id: 7, group: 'Quản lý Vận hành LDK', items: [] },
        { id: 8, group: 'Quản lý Triển khai LDKD', items: [] },
        { id: 9, group: 'Quản lý Vận hành JFJD', items: [] },
    ];

    // Expose getData to parent
    useImperativeHandle(ref, () => ({
        getData: () => {
            const values = getValues();
            const rows = [];
            let totalWeight = 0;
            let totalTarget = 0;
            data.forEach((group) => {
                group.items.forEach((item) => {
                    const weightKey = `weight_${item.id}`;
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
                        kpi: item.kpi,
                        weight,
                        target,
                        note,
                    });
                });
            });
            return { rows, totals: { totalWeight, totalTarget } };
        },
    }));

    // dynamic totals from current form values
    const formValues = watch();
    let totalWeight = 0;
    let totalTarget = 0;
    data.forEach((group) => {
        group.items.forEach((item) => {
            const w = formValues[`weight_${item.id}`];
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
                                <TableCell
                                    sx={{
                                        paddingTop: '26px',
                                        borderBottom: 'none',
                                        paddingBottom: '17px',
                                        fontSize: 14,
                                        color: '#151515',
                                        fontFamily: 'Inter',
                                        fontWeight: 500,
                                        width: '45%',
                                    }}
                                >
                                    KPI theo mục tiêu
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
                                    }}
                                >
                                    Thông tin tham chiếu / Ghi chú
                                </TableCell>
                            </TableRow>
                        </TableHead>

                        <TableBody>
                            {data.map((group) => (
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
                                                borderRadius: '12px 0 0 12px',
                                            }}
                                        >
                                            <Box
                                                display='flex'
                                                alignItems='center'
                                                style={{ gap: '16px' }}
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
                                                    }}
                                                >
                                                    <TextFieldDefault
                                                        isNoLabel
                                                        control={control}
                                                        name={`weight_${item.id}`}
                                                        textDefault={item.weight}
                                                        placeholder='Nhập trọng số'
                                                        type='number'
                                                        center
                                                    />
                                                </TableCell>
                                                <TableCell
                                                    sx={{
                                                        borderBottom: '1px dashed #B3CFE7',
                                                        width: 220,
                                                        paddingTop: '12px',
                                                        paddingBottom: '12px',
                                                    }}
                                                >
                                                    <TextFieldDefault
                                                        isNoLabel
                                                        control={control}
                                                        name={`target_${item.id}`}
                                                        textDefault={item.target}
                                                        placeholder='Nhập chỉ tiêu giao'
                                                        type='number'
                                                        center
                                                    />
                                                </TableCell>
                                                <TableCell
                                                    sx={{
                                                        borderBottom: '1px dashed #B3CFE7',
                                                        paddingTop: '12px',
                                                        paddingBottom: '12px',
                                                        paddingLeft: '16px',
                                                        paddingRight: '16px',
                                                        width: 'auto',
                                                    }}
                                                >
                                                    <TextFieldDefault
                                                        isNoLabel
                                                        control={control}
                                                        name={`note_${item.id}`}
                                                        textDefault={item.note}
                                                        placeholder='Nhập thông tin tham chiếu/Ghi chú'
                                                    />
                                                </TableCell>
                                            </TableRow>
                                        ))}
                                </React.Fragment>
                            ))}
                        </TableBody>
                        <TableFooter>
                            <TableRow>
                                <TableCell
                                    sx={{
                                        position: 'sticky',
                                        bottom: 0,
                                        zIndex: 1,
                                        background: '#fff',
                                        fontWeight: 600,
                                        fontSize: 14,
                                        color: '#151515',
                                        fontFamily: 'Inter',
                                        borderBottom: 'none',
                                    }}
                                >
                                    Tổng
                                </TableCell>
                                <TableCell
                                    sx={{
                                        position: 'sticky',
                                        bottom: 0,
                                        zIndex: 1,
                                        background: '#fff',
                                        fontWeight: 600,
                                        fontSize: 16,
                                        color: '#151515',
                                        fontFamily: 'Inter',
                                        borderBottom: 'none',
                                        textAlign: 'center',
                                    }}
                                >
                                    {`${totalWeight}%`}
                                </TableCell>
                                <TableCell
                                    sx={{
                                        position: 'sticky',
                                        bottom: 0,
                                        zIndex: 1,
                                        background: '#fff',
                                        fontWeight: 600,
                                        fontSize: 16,
                                        color: '#151515',
                                        fontFamily: 'Inter',
                                        borderBottom: 'none',
                                        textAlign: 'center',
                                    }}
                                >
                                    {totalTarget}
                                </TableCell>
                                <TableCell
                                    sx={{
                                        position: 'sticky',
                                        bottom: 0,
                                        zIndex: 1,
                                        background: '#fff',
                                        borderBottom: 'none',
                                    }}
                                />
                            </TableRow>
                        </TableFooter>
                    </Table>
                </TableContainer>
            </Box>
        </Box>
    );
});
