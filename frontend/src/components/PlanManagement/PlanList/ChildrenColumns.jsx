import React from 'react';
import { Typography } from '@material-ui/core';

export const getChildrenColumns = (renderMonthCell) => {
    const cols = [
        {
            id: 'c1',
            title: 'Đơn vị',
            key: 'department_id',
            minWidth: 148,
            align: 'left',
            headerStyle: { textAlign: 'left' },
            render: (row) => (
                <Typography>{row?.department_id ? row?.department_id : ''}</Typography>
            ),
        },
        {
            id: 'c2',
            title: 'Mã mục tiêu',
            key: 'month_objective_code',
            minWidth: 160,
            align: 'center',
            headerStyle: { textAlign: 'center' },
            render: (row) => (
                <Typography style={{ color: '#151515' }}>
                    {row?.month_objective_code ?? ''}
                </Typography>
            ),
        },
        {
            id: 'c3',
            title: 'Mục tiêu tháng',
            key: 'monthly_goal',
            minWidth: 280,
            align: 'left',
            headerStyle: { textAlign: 'left' },
            render: (row) => (
                <Typography style={{ color: '#151515', whiteSpace: 'break-spaces' }}>
                    {row?.monthly_goal ?? ''}
                </Typography>
            ),
        },
        {
            id: 'c4',
            title: 'Công việc',
            key: 'work',
            minWidth: 320,
            align: 'left',
            headerStyle: { textAlign: 'left' },
            render: (row) => (
                <Typography style={{ color: '#151515' }}>{row?.work ?? ''}</Typography>
            ),
        },
        {
            id: 'c5',
            title: 'Hiệu lực',
            key: 'effect',
            minWidth: 220,
            align: 'left',
            headerStyle: { textAlign: 'left' },
            render: (row) => {
                return <>{row?.effect ? convertDateStringToLocal(row?.effect) : ''}</>;
            },
        },
        {
            id: 'c6',
            title: 'KPI theo mục tiêu',
            key: 'year_objective_name',
            minWidth: 250,
            render: (row) => (
                <Typography style={{ color: '#151515', whiteSpace: 'break-spaces' }}>
                    {row?.year_objective_name ?? ''}
                </Typography>
            ),
        },

        {
            id: 'c7',
            title: 'Kết quả',
            key: 'result',
            minWidth: 332,
        },
    ];
    return cols.map((c) => ({ ...c, maxWidth: c.minWidth }));
};

export default getChildrenColumns;
