import { PATH_ROUTE } from '@constants/pathRoute';
import { Box, TableCell, Typography } from '@material-ui/core';
import React from "react";
import { useHistory } from 'react-router';
import { icons } from '@assets/index';
import { convertDateStringToLocal } from '@constants/shared';
import ActiveBoxComponent from "@commons/ActiveBoxComponent";

export const columns =
    [
        {
            id: 1,
            title: 'Người phụ trách',
            key: 'name',
            minWidth: 250,
            render: (row) => {
                return (
                    <Box >
                        {row?.user?.name || ''}
                    </Box>
                );
            },
        },
        {
            id: 2,
            title: 'Trạng thái hiệu lực',
            key: 'active',
            minWidth: 150,
            render: (row) => {
                return (
                    <ActiveBoxComponent active={row?.active}/>
                );
            },
        },
        {
            id: 3,
            title: 'Ngày tạo',
            key: 'create_date',
            minWidth: 150,
            render: (row) => {
                return <>{row?.create_date ? convertDateStringToLocal(row?.create_date) : ''}</>;
            },
        }
    ];

    