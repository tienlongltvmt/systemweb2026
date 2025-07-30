import { Typography } from '@material-ui/core';
import React from 'react'
export const cols = [
    {
        id: 1,
        title: 'ten_don_vi',
        key: 'department_id',
        minWidth: 250,
        render:(item) => {
            return <Typography style={{fontWeight:'bold'}}>{item?.department_id?.name}</Typography>
        }
    },
    {
        id: 2,
        title: 'diem_trung_binh',
        key: 'average',
        minWidth: 250,
    },
    {
        id: 3,
        title: 'xep_hang',
        key: 'ranking',
        minWidth: 250,
    },
    {
        id: 4,
        title: 'chat_luong',
        key: 'quality',
        minWidth: 250,
    },
    {
        id: 5,
        title: 'toc_do',
        key: 'performance',
        minWidth: 250,
    },
    {
        id: 6,
        title: 'thai_do',
        key: 'attitude',
        minWidth: 125,
    },
    {
        id: 7,
        title: 'diem_trung_binh',
        key: 'comparison_average',
        minWidth: 250,
    },
    {
        id: 9,
        title: 'chat_luong',
        key: 'comparison_quality',
        minWidth: 250,
    },
    {
        id: 10,
        title: 'toc_do',
        key: 'comparison_performance',
        minWidth: 250,
    },
    {
        id: 11,
        title: 'thai_do',
        key: 'comparison_attitude',
        minWidth: 125,
    },
    {
        id: 12,
        title: 'diem_trung_binh',
        key: 'sub_average',
        minWidth: 250,
        render:() => <></>
    },
    {
        id: 14,
        title: 'chat_luong',
        key: 'sub_quality ',
        minWidth: 250,
    },
    {
        id: 15,
        title: 'toc_do',
        key: 'sub_performance',
        minWidth: 250,
    },
    {
        id: 16,
        title: 'thai_do',
        key: 'sub_attitude',
        minWidth: 125,
    },
];
