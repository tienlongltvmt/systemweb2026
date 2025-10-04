import React from 'react';
import { Typography } from '@material-ui/core';
import './index.scss';

export const getChildrenColumns = (renderMonthCell) => {
    const cols = [
        {
            id: 'c1',
            title: 'Mã mục tiêu',
            key: 'objective_month_id_code',
            minWidth: 148,
            align: 'left',
            headerStyle: { textAlign: 'left' },
            render: (row) => (
                <Typography className='textEllips' title={row?.objective_month_id?.code}>{row?.objective_month_id?.code ?? ''}</Typography>
            ),
        },
        {
            id: 'c2',
            title: 'Mục tiêu tháng',
            key: 'objective_month_id_name',
            minWidth: 160,
            align: 'center',
            headerStyle: { textAlign: 'center' },
            render: (row) => (
                <Typography className='textEllips' title={row?.objective_month_id?.name} >
                    {row?.objective_month_id?.name ?? ''}
                </Typography>
            ),
        },
        {
            id: 'c3',
            title: 'KPI',
            key: 'objective_month_item_name',
            minWidth: 280,
            align: 'left',
            headerStyle: { textAlign: 'left' },
            render: (row) => (
                <Typography className='textEllips' title={row?.kpi_id?.name} >
                    {row?.kpi_id?.name ?? ''}
                </Typography>
            ),
        },
        {
            id: 'c4',
            title: 'Cách đo lường',
            key: 'formula',
            minWidth: 320,
            align: 'left',
            headerStyle: { textAlign: 'left' },
            render: (row) => (
                <Typography className='textEllips' title={row?.formula} >{row?.formula ?? ''}</Typography>
            ),
        },
        {
            id: 'c5',
            title: 'Đơn vị tính',
            key: 'kpi_unit_id_name',
            minWidth: 220,
            align: 'left',
            headerStyle: { textAlign: 'left' },
            render: (row) => {
                return <>{row?.kpi_unit_id?.name ?? ''}</>;
            },
        },
        {
            id: 'c6',
            title: 'Trọng số',
            key: 'assign_ratio',
            minWidth: 220,
            align: 'left',
            headerStyle: { textAlign: 'left' },
            render: (row) => {
                return <>{row?.assign_ratio ?? ''}</>;
            },
        },
        {
            id: 'c7',
            title: 'Mục tiêu giao tháng',
            key: 'target_amount',
            minWidth: 250,
            render: (row) => (
                <Typography className='textEllips' title={row?.assign_amount} >
                    {row?.assign_amount ?? ''}
                </Typography>
            ),
        },

        {
            id: 'c8',
            title: 'Loại KPI',
            key: 'kpi_type',
            minWidth: 250,
            render: (row) => (
                <Typography className='textEllips' title={row?.kpi_type} >
                    {row?.kpi_type ?? ''}
                </Typography>
            ),
        },
        {
            id: 'c8',
            title: 'Thông tin tham chiếu/Ghi chú',
            key: 'note',
            minWidth: 250,
            render: (row) => (
                <Typography className='textEllips' title={row?.note} >
                    {row?.note ?? ''}
                </Typography>
            ),
        },
    ];
    return cols.map((c) => ({ ...c, maxWidth: c.minWidth }));
};

export default getChildrenColumns;
