import { Box, Typography } from '@material-ui/core';
import React from 'react';
import { icons } from '@assets/index';

export const getColumns = () =>
    [
        {
            id: 1,
            title: '',
            key: 'action',
            minWidth: 70,
            isClickRow:false,
            render: (row) => {
                return (
                    <>
                        <img
                            src={icons.iconEditWorkFlow}
                            style={{ marginRight: '8px', cursor: 'pointer' }}
                        />
                    </>
                );
            },
        },
        {
            id: 2,
            title: 'Nhóm KPI',
            key: 'kpi_category_name',
            isClickRow: false,
            minWidth: 85,
        },
        {
            id: 3,
            title: 'Mã KPI',
            key: 'kpi_code',
            minWidth: 190,
        },
        {
            id: 4,
            title: 'Tên KPI',
            key: 'kpi_name',
            minWidth: 70,
        },
        {
            id: 5,
            title: 'Đơn vị tính',
            key: 'kpi_unit_name',
            minWidth: 250,
        },
        {
            id: 6,
            title: 'Hiệu lực',
            key: 'kpi_valid_from',
            minWidth: 150,
            isSortable: true,
            render: (row) => {
                return (
                    <Box style={{ fontSize: 14, fontWeight: 500 }}>
                        {row?.kpi_valid_from && row?.kpi_valid_to ? row?.kpi_valid_from + '-' + row?.kpi_valid_from : row?.kpi_valid_from ? row?.kpi_valid_from : row?.kpi_valid_to ? row?.kpi_valid_to : ''}
                    </Box>
                );
            },
        },
        {
            id: 7,
            title: 'Trạng thái',
            key: 'active',
            minWidth: 150,
            render: (row) => {
                return (
                    <Box style={{ fontSize: 14, fontWeight: 500 }}>
                        {row?.active ? 'Hiệu lực' : 'Không hiệu lực'}
                    </Box>
                );
            },
        },
    ];
