import React, { useState } from 'react';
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
} from '@mui/material';
import TextFieldDefault from '@commons/TextFieldDefault';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';

export default function DeclareDeliveryTable(props) {
    const {
        formState: {},
        control,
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
                    kpi: 'Số lần xảy ra sự cố mất ATTT cấp độ nghiêm trọng của Tập đoàn trong kỳ. Số lần xảy ra sự cố mất ATTT cấp độ nghiêm trọng của Tập đoàn trong kỳ',
                    weight: 10,
                    target: 5,
                    note: 'Ghi chú là ghi chú',
                },
                {
                    kpi: 'Tỷ lệ downtime ngoài kế hoạch máy chủ EWH trong kỳ',
                    weight: 5,
                    target: '',
                    note: '',
                },
            ],
        },
        {   id: 2,
            group: 'Quản lý Triển khai CNTT',
            items: [],
        },
        {   id: 3,
            group: 'Quản lý Vận hành CNTT',
            items: [],
        },
        {   id: 4,
            group: 'Quản lý Triển khai BNC',
            items: [],
        },
        {   id: 5,
            group: 'Quản lý Vận hành JAV',
            items: [],
        },
    ];

    return (
        <Box className='declare-delivery-table'>
            <Box className='wrap-table'>
                <TableContainer
                    component={Paper}
                    style={{
                        boxShadow: 'none',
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
                    >
                        <TableHead className='table-head'>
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
                                        textAlign: 'center'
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
                                        textAlign: 'center'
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
                                                                stroke-width='1.5'
                                                                stroke-linecap='round'
                                                                stroke-linejoin='round'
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
                                                                stroke-width='1.5'
                                                                stroke-linecap='round'
                                                                stroke-linejoin='round'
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

                                    <TableRow>
                                        <TableCell colSpan={4} sx={{ p: 0, borderBottom: 'none' }}>
                                            <Collapse
                                                in={openGroups[group.group]}
                                                timeout='auto'
                                                unmountOnExit
                                            >
                                                <Box>
                                                    {group.items.map((item, i) => (
                                                        <TableRow key={i}>
                                                            <TableCell
                                                                sx={{
                                                                    borderBottom:
                                                                        '1px dashed #B3CFE7',
                                                                    paddingTop: '12px',
                                                                    paddingBottom: '12px',
                                                                    paddingLeft: '16px',
                                                                    paddingRight: '16px',
                                                                    width: '45%',
                                                                }}
                                                            >
                                                                <Box
                                                                    sx={{
                                                                        display: '-webkit-box',
                                                                        WebkitLineClamp: 2,
                                                                        WebkitBoxOrient: 'vertical',
                                                                        overflow: 'hidden',
                                                                        textOverflow: 'ellipsis',
                                                                        wordBreak: 'break-word',
                                                                    }}
                                                                >
                                                                    {item.kpi}
                                                                </Box>
                                                            </TableCell>
                                                            <TableCell
                                                                sx={{
                                                                    borderBottom:
                                                                        '1px dashed #B3CFE7',
                                                                    width: 220,
                                                                    paddingTop: '12px',
                                                                    paddingBottom: '12px',
                                                                }}
                                                            >
                                                                <TextFieldDefault
                                                                    isNoLabel
                                                                    control={control}
                                                                    name={`weight_${i}`}
                                                                    textDefault={item.weight}
                                                                    placeholder='Nhập trọng số'
                                                                    type='number'
                                                                    center
                                                                />
                                                            </TableCell>
                                                            <TableCell
                                                                sx={{
                                                                    borderBottom:
                                                                        '1px dashed #B3CFE7',
                                                                    width: 220,
                                                                    paddingTop: '12px',
                                                                    paddingBottom: '12px',
                                                                }}
                                                            >
                                                                <TextFieldDefault
                                                                    isNoLabel
                                                                    control={control}
                                                                    name={`target_${i}`}
                                                                    textDefault={item.target}
                                                                    placeholder='Nhập chỉ tiêu giao'
                                                                    type='number'
                                                                    center
                                                                />
                                                            </TableCell>
                                                            <TableCell
                                                                sx={{
                                                                    borderBottom:
                                                                        '1px dashed #B3CFE7',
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
                                                                    name={`note_${i}`}
                                                                    textDefault={item.note}
                                                                    placeholder='Nhập thông tin tham chiếu/Ghi chú'
                                                                />
                                                            </TableCell>
                                                        </TableRow>
                                                    ))}
                                                </Box>
                                            </Collapse>
                                        </TableCell>
                                    </TableRow>
                                </React.Fragment>
                            ))}

                            {/* Tổng */}
                            <TableRow sx={{  }}>
                                <TableCell
                                    sx={{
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
                                        fontWeight: 600,
                                        fontSize: 14,
                                        color: '#151515',
                                        fontFamily: 'Inter',
                                        borderBottom: 'none',
                                        textAlign: 'center'
                                    }}
                                >
                                    15%
                                </TableCell>
                                <TableCell
                                    sx={{
                                        fontWeight: 600,
                                        fontSize: 14,
                                        color: '#151515',
                                        fontFamily: 'Inter',
                                        borderBottom: 'none',
                                        textAlign: 'center'
                                    }}
                                >
                                    5
                                </TableCell>
                                <TableCell sx={{
                                        borderBottom: 'none',
                                    }}></TableCell>
                            </TableRow>
                        </TableBody>
                    </Table>
                </TableContainer>
            </Box>
        </Box>
    );
}
