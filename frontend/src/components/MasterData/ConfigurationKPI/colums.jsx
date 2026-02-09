import { Box } from '@material-ui/core';
import React from 'react';
import { icons } from '@assets/index';
import dayjs from 'dayjs';

export const getColumns = (onEdit) =>
    [
        {
            id: 1,
            title: '',
            key: 'action',
            minWidth: 40,
            isClickRow:false,
            render: (row) => {
                return (
                    <Box style={{ display:'flex', justifyContent:'center' }}>
                        <img
                            src={icons.editBtn}
                            style={{ width: 32, height: 32, }}
                            onClick={() => onEdit(row)}
                        />
                    </Box>
                );
            },
        },
        {
            id: 2,
            title: 'Nhóm KPI',
            key: 'kpi_category_name',
            isClickRow: true,
            minWidth: 150,
            render: (row) => {
                return (
                    <Box style={{ fontSize: 14, fontWeight: 400, wordWrap: 'break-word', }}>
                        {row?.kpi_category?.name}
                    </Box>
                );
            },
        },
        {
            id: 3,
            title: 'Mã KPI',
            key: 'kpi_code',
            isClickRow: true,
            minWidth: 155,
            render: (row) => {
                return (
                    <Box style={{ fontSize: 14, fontWeight: 500, color: '#005FAF', wordWrap: 'break-word', }}>
                        {row?.kpi_code}
                    </Box>
                );
            },
        },
        {
            id: 4,
            title: 'Tên KPI',
            key: 'kpi_name',
            isClickRow: true,
            minWidth: 345,
            render: (row) => {
                return (
                    <Box style={{ fontSize: 14, fontWeight: 400, wordWrap: 'break-word', }}>
                        {row?.kpi_name}
                    </Box>
                );
            },
        },
        {
            id: 5,
            title: 'Đơn vị tính',
            key: 'kpi_unit_name',
            isClickRow: true,
            minWidth: 130,
            styleHead: { textAlign:'center' },
            render: (row) => {
                return (
                    <Box style={{ fontSize: 14, fontWeight: 400, textAlign:'center' }}>
                        {row?.kpi_unit?.name}
                    </Box>
                );
            },
        },

        {
            id: 6,
            title: 'Cách đo lường',
            key: 'formula',
            isClickRow: true,
            minWidth: 130,
            styleHead: { textAlign:'center' },
            render: (row) => {
                return (
                    <Box style={{ fontSize: 14, fontWeight: 400, textAlign:'center' }}>
                        {row?.formula}
                    </Box>
                );
            },
        },

        {
            id: 7,
            title: 'Loại KPI',
            key: 'kpi_type',
            isClickRow: true,
            minWidth: 130,
            styleHead: { textAlign:'center' },
            render: (row) => {
                const kpiTypeLabel = {
                    qualitative: 'Định tính',
                    positive: 'Thuận',
                    negative: 'Nghịch',
                };
                return (
                    <Box style={{ fontSize: 14, fontWeight: 400, textAlign:'center' }}>
                        {kpiTypeLabel[row?.kpi_type] || ''}
                    </Box>
                );
            },
        },

        {
            id: 8,
            title: 'Tần suất',
            key: 'frequency',
            isClickRow: true,
            minWidth: 130,
            styleHead: { textAlign:'center' },
            render: (row) => {
                return (
                    <Box style={{ fontSize: 14, fontWeight: 400, textAlign:'center' }}>
                        {row?.frequency}
                    </Box>
                );
            },
        },

        {
            id: 9,
            title: 'Tỉ trọng mẫu',
            key: 'ratio',
            isClickRow: true,
            minWidth: 130,
            styleHead: { textAlign:'center' },
            render: (row) => {
                return (
                    <Box style={{ fontSize: 14, fontWeight: 400, textAlign:'center' }}>
                        {row?.ratio}
                    </Box>
                );
            },
        },
        {
            id: 10,
            title: 'Hiệu lực',
            key: 'valid_from',
            isClickRow: true,
            minWidth: 300,
            render: (row) => {
                const formatDate = (date) =>
                    date ? dayjs(date).format('DD/MM/YYYY') : '';

                const isActive = row?.active;
                const fromDate = formatDate(row?.valid_from);
                const toDate = formatDate(row?.valid_to);

                const value = !isActive
                    ? [fromDate, toDate].filter(Boolean).join(' - ')
                    : (fromDate ? `${fromDate} - ` : '');

                return (
                    <Box sx={{ fontSize: 14, fontWeight: 400 }}>
                        {value}
                    </Box>
                );
            },
        },
        {
            id: 11,
            title: 'Trạng thái',
            key: 'active',
            isClickRow: true,
            minWidth: 180,
            styleHead: { textAlign:'center' },
            render: (row) => {
                const isActive = row?.active;

                return (
                    <Box style={{ textAlign:'center' }}>
                        <Box
                            sx={{
                                display: 'inline-block',
                                padding: '12px 6px',
                                borderRadius: 8,
                                fontSize: 14,
                                fontWeight: 400,
                                color: isActive ? '#00882D' : '#EE0000',
                                backgroundColor: isActive ? '#E0F5EB' : '#FFEDED',
                                textAlign: 'center',
                                minWidth: '100px',
                            }}
                        >
                            {isActive ? 'Hiệu lực' : 'Hết hiệu lực'}
                        </Box>
                    </Box>

                );
            },
        },
        {
            id: 12,
            title: 'Người tạo',
            key: 'create_uid',
            minWidth: 250,
            align: 'left',
            isSortable: false,
            render: (row) => {
                const tooltipTitle = row?.create_uid?.id 
                    ? `${row.create_uid.id} - ${row.create_uid.email || ''} - ${row.create_uid.department || ''}` 
                    : '';
                
                return (
                    <Box
                        display={'flex'}
                        alignItems={'center'}
                        justifyContent={'left'}
                        style={{ gap: '12px' }}
                        title={tooltipTitle}
                    >
                        <img
                            src={row?.create_uid?.avatar}
                            width={30}
                            height={30}
                            style={{ borderRadius: '50%' }}
                            alt='#'
                        />
                        <span>{row?.create_uid?.name}</span>
                    </Box>
                );
            },
        },
        {
            id: 13,
            title: 'Ngày tạo',
            key: 'create_date',
            isClickRow: true,
            minWidth: 150,
            styleHead: { textAlign:'center' },
            render: (row) => {
                const formattedDate = row?.create_date
                    ? dayjs(row.create_date).format('DD/MM/YYYY HH:mm')
                    : '';
                return (
                    <Box style={{ fontSize: 14, fontWeight: 400, textAlign:'center' }}>
                        {formattedDate}
                    </Box>
                );
            },
        },
    ];
