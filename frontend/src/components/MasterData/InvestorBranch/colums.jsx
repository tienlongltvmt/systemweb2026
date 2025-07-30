import { PATH_ROUTE } from '@constants/pathRoute';
import { Box, TableCell, Typography } from '@material-ui/core';
import React from "react";
import { useHistory } from 'react-router';
import { icons } from '@assets/index';
import { convertDateStringToLocal } from '@constants/shared';

export const columns =
    [
        {
            id: 1,
            title: 'Mã chi nhánh',
            key: 'code',
            minWidth: 250,
        },
        {
            id: 2,
            title: 'Tên chi nhánh',
            key: 'name',
            minWidth: 150,
        },
        {
            id: 3,
            title: 'Chủ đầu tư',
            key: 'investor',
            minWidth: 150,
            render: (row) => {
                return (
                    <Box >
                        {row?.investor?.name ? row?.investor?.name : ''}
                    </Box>
                );
            },
        },
        {
            id: 4,
            title: 'Trạng thái hiệu lực',
            key: 'active',
            minWidth: 150,
            render: (row) => {
                return (
                    <Box >
                        {row?.active ? 'Hiệu lực' : 'Hết hiệu lực'}
                    </Box>
                );
            },
        },
        {
            id: 5,
            title: 'Ngày đồng bộ',
            key: 'last_sync_sap_date',
            minWidth: 150,
            render: (row) => {
                return <>{row?.last_sync_sap_date ? convertDateStringToLocal(row?.last_sync_sap_date) : ''}</>;
            },
        }
    ];

    