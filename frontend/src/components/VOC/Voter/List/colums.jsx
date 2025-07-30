import { PATH_ROUTE } from '@constants/pathRoute';
import { Box, TableCell, Typography } from '@material-ui/core';
import React from "react";
import { useHistory } from 'react-router';
import { icons } from '@assets/index';
import StateVOC from '@commons/share/StateVOC';

export const columns =
    [
        {
            id: 1,
            title: 'Kỳ đánh giá',
            key: 'period',
            minWidth: 250,
            styleHead: {width: '20%'},
            render: (row) => {
                return (
                    <>
                        {row?.period?.name || ''}
                    </>
                );
            },
        },
        {
            id: 2,
            title: 'Đơn vị',
            key: 'department',
            minWidth: 250,
            styleHead: {width: '60%'},
            render: (row) => {
                return (
                    <>
                        {row?.department?.name || ''}
                    </>
                );
            },
        },
        {
            id: 3,
            title: 'Trạng thái',
            key: 'state',
            minWidth: 250,
            styleHead: {width: '20%'},
            render: (row) => {
                const state = row?.state === 'done' ? 'closed' : 'in_progress';
                const text = row?.state === 'done' ? 'Hoàn thành' : 'Đang cấu hình';
                return (
                    <StateVOC state={state} text={text}></StateVOC>
                );
            },
          },
    ];