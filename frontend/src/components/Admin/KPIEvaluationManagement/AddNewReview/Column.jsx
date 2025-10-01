import { TextFieldDefault } from '@helpers/index';
import { Box } from '@material-ui/core';
import React from 'react';

export const columns = (control) => [
    {
        id: 3,
        title: 'Mã CBNV',
        key: 'code_cbnv',
        isClickRow: false,
        minWidth: 140,
        render: (row) => {
            return <Box style={{ color: '#005FAF' }}>{row?.version ? row.version : ''}</Box>;
        },
    },

    {
        id: 4,
        title: 'Version mục tiêu',
        key: 'target_version',
        minWidth: 160,
        isSortable: false,
        render: (row) => {
            return (
                <Box style={{ color: '#005FAF' }}>
                    {row?.target_version ? row.target_version : ''}
                </Box>
            );
        },
    },

    {
        id: 5,
        title: 'Mục tiêu tháng',
        key: 'monthly_goal',
        minWidth: 280,
        isSortable: false,
    },

    {
        id: 6,
        title: 'KPI',
        key: 'kpi',
        minWidth: 260,
        isSortable: false,
    },

    {
        id: 7,
        title: 'Mục tiêu giao',
        key: 'assigned_target',
        minWidth: 140,
        isSortable: false,
        align: 'center',
    },

    {
        id: 8,
        title: 'Đơn vị tính',
        key: 'unit_of_calculation',
        minWidth: 140,
        isSortable: false,
        align: 'center',
    },

    {
        id: 9,
        title: 'Trọng số',
        key: 'weight',
        minWidth: 120,
        align: 'center',
        isSortable: false,
    },

    {
        id: 10,
        title: 'Loại KPI',
        key: 'type_of_kpi',
        minWidth: 140,
        isSortable: false,
        align: 'center',
    },

    {
        id: 11,
        title: 'Kết quả đạt được',
        key: 'results_achieved',
        minWidth: 312,
        render: (row) => {
            return (
                <TextFieldDefault
                    title=''
                    isNoLabel
                    control={control}
                    name={`results_achieved_${row.id}`}
                    customTitleStyle={{
                        fontWeight: 500,
                        color: '#151515',
                        fontSize: 14,
                    }}
                    textFieldStyle={{
                        border: '1px solid #E3E3E3',
                        borderRadius: 8,
                        padding: '1px 12px',
                    }}
                    error={''}
                    placeholder='Nhập kết quả'
                />
            );
        },
    },
];
