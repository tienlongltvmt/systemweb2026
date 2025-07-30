import { PATH_ROUTE } from '@constants/pathRoute';
import { Box, TableCell, Typography } from '@material-ui/core';
import React from 'react';
import { useHistory } from 'react-router';
import { icons } from '@assets/index';
import StateVOC from '@commons/share/StateVOC';

export const columns = [
    {
        id: 1,
        title: 'ma_ky',
        key: 'code',
        minWidth: 250,
    },
    {
        id: 2,
        title: 'ten_ky',
        key: 'name',
        minWidth: 150,
    },
    {
        id: 3,
        title: 'trang_thai',
        key: 'status',
        minWidth: 150,
        render: (row) => {
            const styleStatus = (data) => {
                switch (data) {
                    case 'new':
                        return styleStatusNew;
                    case 'in_progress':
                        return styleStatusDoing;
                    default:
                        return styleStatusDone;
                }
            };
            const styleTextStatus = (data) => {
                switch (data) {
                    case 'new':
                        return styleTextNew;
                    case 'in_progress':
                        return styleTextDoing;
                    default:
                        return styleTextDone;
                }
            };
            const stylePointStatus = (data) => {
                switch (data) {
                    case 'new':
                        return stylePointNew;
                    case 'in_progress':
                        return stylePointDoing;
                    default:
                        return stylePointDone;
                }
            };
            return <StateVOC state={row?.state?.value} text={row?.state?.string}></StateVOC>;
        },
    },
    {
        id: 4,
        title: 'thoi_gian',
        key: 'time',
        minWidth: 150,
        render: (row) => {
            return <>{`${row?.date_from} - ${row?.date_to}`}</>;
        },
    },
    {
        id: 5,
        title: 'hanh_dong',
        key: 'action',
        sticky: true,
        styleHead: { width: 50 },
        minWidth: 50,
        render: (row, handleClickActionHover) => {
            return (
                <>
                    {row?.state?.value === 'new' ? (
                        <img
                            src={icons.iconEditWorkFlow}
                            style={{ marginRight: '8px', cursor: 'pointer' }}
                            onClick={() => handleClickActionHover(row)}
                        />
                    ) : (
                        <></>
                    )}
                </>
            );
        },
    },
];
