import { Box } from '@material-ui/core';
import React from 'react';

export const columns = [
    {
        id: 1,
        title: 'ky_danh_gia',
        key: 'periodAssessment',
        minWidth: 150,
        render: (row) => {
            return <Box>{row?.period_id ? row?.period_id.name : ''}</Box>;
        },
    },
    {
        id: 2,
        title: 'don_vi_danh_gia',
        key: ' name',
        minWidth: 250,
        render: (row) => {
            return (
                <Box>{row?.response_department_id ? row?.response_department_id?.name : ''}</Box>
            );
        },
    },
    {
        id: 3,
        title: 'don_vi_duoc_danh_gia',
        key: ' targetDepartment',
        minWidth: 250,
        render: (row) => {
            return <Box>{row?.target_department_id ? row?.target_department_id?.name : ''}</Box>;
        },
    },
    {
        id: 4,
        title: 'diem_chat_luong',
        key: 'scoreQuality',
        minWidth: 150,
        render: (row) => {
            return <Box align="right">{row?.score_quality ? row?.score_quality : ''}</Box>;
        },
    },
    {
        id: 5,
        title: 'diem_toc_do',
        key: 'scoreSpeed',
        minWidth: 150,
        render: (row) => {
            return <Box align="right">{row?.score_performance ? row?.score_performance : ''}</Box>;
        },
    },
    {
        id: 6,
        title: 'diem_thai_do',
        key: 'scoreAttritude',
        minWidth: 150,
        render: (row) => {
            return <Box align="right">{row?.score_attitude ? row?.score_attitude : ''}</Box>;
        },
    },
];
