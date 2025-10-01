import React from 'react';
import { Typography } from '@material-ui/core';

export const getChildrenColumns = (renderMonthCell) => {
    const cols = [
        {
            id: 'c1',
            title: 'Mã CBNV',
            key: 'employee_code',
            minWidth: 148,     
            render: (row) => (
                <Typography>{row.employee_code ? row.employee_code : ''}</Typography>
            ),
        },
        {
            id: 'c2',
            title: 'Mã mục tiêu',
            key: 'objective_month_item_code',
            minWidth: 175,
            render: (row) => (
                <Typography style={{ color: '#005FAF' }}>
                    {row.objective_month_item_code ? row.objective_month_item_code : ''}
                </Typography>
            ),
        },
        {
            id: 'c3',
            title: 'Mục tiêu tháng',
            key: 'objective_month_item_name',
            minWidth: 320,
            render: (row) => (
                <Typography style={{ color: '#151515', whiteSpace: 'break-spaces' }}>
                    {row.objective_month_item ? row.objective_month_item : ''}
                </Typography>
            ),
        },
        {
            id: 'c4',
            title: 'KPI',
            key: 'request_kpi',
            minWidth: 320,
            render: (row) => (
                <Typography style={{ color: '#151515' }}>{row.request_id.name ? row.request_id.name : ''}</Typography>
            ),
        },
        {
            id: 'c5',
            title: 'Mục tiêu giao',
            key: 'assigned_target',
            minWidth: 160,
           align: 'center',
           headerStyle: { textAlign: 'center' },
        },
        {
            id: 'c6',
            title: 'Đơn vị tính',
            key: 'unit_of_calculation',
            minWidth: 160,
            align: 'center',
            headerStyle: { textAlign: 'center' },
        },
        {
            id: 'c7',
            title: 'Trọng số',
            key: 'weight',
            minWidth: 120,
            align: 'center',
            headerStyle: { textAlign: 'center' },
        },

        {
            id: 'c8',
            title: 'Loại KPI',
            key: 'type_of_kpi',
            minWidth: 180,
            align: 'center',
            headerStyle: { textAlign: 'center' },
        },

        {
            id: 'c9',
            title: 'Kết quả đạt được',
            key: 'results_achieved',
            minWidth: 400,
        },

        // {
        //     id: 'c10',
        //     title: 'Thực tế hoàn thành',
        //     key: 'actual_results',
        //     minWidth: 400,
        // },
    ];
    return cols.map((c) => ({ ...c, maxWidth: c.minWidth }));
};

export default getChildrenColumns;
