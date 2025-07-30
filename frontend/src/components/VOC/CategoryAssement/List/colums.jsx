import { Box, Typography } from '@material-ui/core';
import React from 'react';

export const columns = [
    {
        id: 2,
        title: 'ten_lop',
        key: 'name',
        minWidth: 250,
        render: (row) => {
            return <Box>{row?.name ? row?.name : ''}</Box>;
        },
    },
    {
        id: 1,
        title: 'loai_lop_danh_gia',
        key: 'category_type',
        minWidth: 200,
        render: (row) => {
            return <Box>{row?.category_type ? row?.category_type?.name : ''}</Box>;
        },
    },
    {
        id: 3,
        title: 'ky_danh_gia',
        key: 'period_id',
        minWidth: 250,
        render: (row) => {
            const showNameCode = (item) => {
                return item?.code && item?.name ? `[${item.code}] - ${item.name}` : item?.name;
            };
            return <Box>{row?.period_id ? showNameCode(row?.period_id) : ''}</Box>;
        },
    },
    {
        id: 4,
        title: 'cap_don_vi',
        key: 'org_level',
        minWidth: 150,
        render: (row) => {
            return <Box>{row?.org_level}</Box>;
        },
    },
    {
        id: 4,
        title: 'don_vi',
        key: 'org_department_ids',
        minWidth: 250,
        render: (row) => {
            const showNameCode = (item) => {
                return item?.code && item?.name ? `[${item.code}]-${item.name}` : item?.name;
            };

            const showDepartmentNamCode = (data = []) => {
                if (data.length > 0) {
                    return data.map((item) => showNameCode(item)).join(', ');
                }
                return '';
            };
            return (
                <Box>
                    {row?.org_department_ids ? showDepartmentNamCode(row?.org_department_ids) : ''}
                </Box>
            );
        },
    },
    {
        id: 5,
        title: 'so_thang_hoat_dong',
        key: 'active_month',
        minWidth: 200,
        render: (row) => {
            return <Box>{row?.active_month}</Box>;
        },
    },
];
