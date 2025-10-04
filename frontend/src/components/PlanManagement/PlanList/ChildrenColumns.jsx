import React from 'react';
import { Typography, Box } from '@material-ui/core';
import { TruncateText } from '@helpers';
import './truncate-text.css';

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
            key: 'objective_month_item_code',
            minWidth: 160,
            align: 'center',
            headerStyle: { textAlign: 'center' },
            render: (row) => (
                <Typography style={{ color: '#151515' }}>
                    {row?.objective_month_item?.code ?? ''}
                </Typography>
            ),
        },
        {
            id: 'c3',
            title: 'Mục tiêu tháng',
            key: 'objective_month_item_name',
            minWidth: 280,
            align: 'left',
            headerStyle: { textAlign: 'left' },
            render: (row) => (
                <Typography style={{ color: '#151515', whiteSpace: 'break-spaces' }}>
                    {row?.objective_month_item?.name ?? ''}
                </Typography>
            ),
        },
        {
            id: 'c4',
            title: 'Mã Công việc',
            key: 'request_id_name',
            minWidth: 320,
            align: 'left',
            headerStyle: { textAlign: 'left' },
            render: (row) => (
                <Typography style={{ color: '#151515' }}>{row?.request_id?.name ?? ''}</Typography>
            ),
        },
        {
            id: 'c5',
            title: 'Công việc',
            key: 'request_id_name_request',
            minWidth: 220,
            align: 'left',
            headerStyle: { textAlign: 'left' },
            render: (row) => {
                return <>{row?.request_id?.name_request ?? ''}</>;
            },
        },
        {
            id: 'c6',
            title: 'Thời gian thực hiện',
            key: 'start_date_end_date',
            minWidth: 220,
            align: 'left',
            headerStyle: { textAlign: 'left' },
            render: (row) => {
                return <>{row?.execution_start_date +  !!row?.execution_start_date && !!row?.execution_end_date ? ' - ' : '' +  row?.execution_end_date ?? ''}</>;
            },
        },
        {
            id: 'c7',
            title: 'KPI theo mục tiêu',
            key: 'kpi_id',
            minWidth: 250,
            render: (row) => {
                return (
                    <Box 
                        className="truncate-text-wrapper"
                    >
                        <TruncateText 
                            text={row?.kpi_id?.name ?? ''}
                            maxLength={80}
                            suffix="..."
                            showTooltip={true}
                            tooltipMaxWidth="400px"
                        />
                    </Box>
                )
            },
        },

        {
            id: 'c8',
            title: 'Tiêu chí kết quả',
            key: 'kpi_criteria_id',
            minWidth: 250,
            render: (row) => {
                const concatKpiNames = () => {
                    if (!Array.isArray(row?.kpi_criteria_id)) return '';
                    const names = row.kpi_criteria_id
                        .map((item) => item?.name)
                        .filter(Boolean);
                    return names.join('; ');
                };

                return (
                    <Typography
                        style={{
                            color: '#151515',
                            whiteSpace: 'break-spaces',
                            maxWidth: 250,
                            overflow: 'hidden',
                            textOverflow: 'ellipsis'
                        }}
                    >
                        {concatKpiNames() || ''}
                    </Typography>
                );
            },
        },
    ];
    return cols.map((c) => ({ ...c, maxWidth: c.minWidth }));
};

export default getChildrenColumns;