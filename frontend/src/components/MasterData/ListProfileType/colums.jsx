import { PATH_ROUTE } from '@constants/pathRoute';
import { Box, TableCell, Typography } from '@material-ui/core';
import React from 'react';
import { useHistory } from 'react-router';
import { icons } from '@assets/index';
import { convertDateStringToLocal } from '@constants/shared';
import { colors } from '@constants/colors';
import ActiveBoxComponent from '@commons/ActiveBoxComponent';

export const columns = [
    {
        id: 1,
        title: 'Mã loại hồ sơ',
        key: 'code',
        minWidth: 150,
        render: (row) => {
            return <Box>{row?.code || ''}</Box>;
        },
    },
    {
        id: 2,
        title: 'Tên loại hồ sơ',
        key: 'name',
        minWidth: 250,
        render: (row) => {
            return <Box>{row?.name || ''}</Box>;
        },
    },
    {
        id: 3,
        title: 'Trạng thái hiệu lực',
        key: 'active',
        minWidth: 170,
        render: (row) => {
            return (
                        <ActiveBoxComponent 
                            active={row?.active} 
                        />
                    );
        },
    },
    {
        id: 4,
        title: 'Người tạo',
        key: 'name',
        minWidth: 150,
        render: (row) => {
            return <Box>{row?.create_uid?.name || ''}</Box>;
        },
    },

    {
        id: 5,
        title: 'Ngày tạo',
        key: 'create_date',
        minWidth: 150,
        render: (row) => {
            return <>{row?.create_date ? convertDateStringToLocal(row?.create_date) : ''}</>;
        },
    },
];
