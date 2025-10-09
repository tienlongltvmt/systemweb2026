import React from 'react';
import { Typography, Box } from '@material-ui/core';
import { TruncateText } from '@helpers';
import './truncate-text.css';
import './index.scss';
import { PATH_ROUTE } from '@constants/pathRoute';
import { COMPONENT_TYPE } from '@components/GoalManagement/constant';
import { useHistory } from 'react-router-dom';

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
                <Typography className='textEllips' title={row?.department_id} >{row?.department_id ? row?.department_id : ''}</Typography>
            ),
        },
        {
            id: 'c2',
            title: 'Mã mục tiêu',
            key: 'objective_month_item_code',
            minWidth: 160,
            align: 'center',
            headerStyle: { textAlign: 'center' },
            render: (row) => {
                const history = useHistory();
                const handleChange = () => {
                    const newId = row?.objective_month_item?.id;                    
                    history.push({
                        pathname: `${PATH_ROUTE.createTarget}/${newId}`,
                        state: {
                            componentType: COMPONENT_TYPE.DETAIL,
                        },
                    });
                };
                return (
                    <Typography onClick={handleChange} className='textEllips' title={row?.objective_month_item?.code} style={{ color: '#005FAF' }}>
                        {row?.objective_month_item?.code ?? ''}
                    </Typography>
                );
            },
        },
        {
            id: 'c3',
            title: 'Mục tiêu tháng',
            key: 'objective_month_item_name',
            minWidth: 280,
            align: 'left',
            headerStyle: { textAlign: 'left' },
            render: (row) => (
                <Typography className='textEllips' title={row?.objective_month_item?.name} style={{ color: '#151515', whiteSpace: 'break-spaces' }}>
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
                <Typography className='textEllips' title={row?.request_id?.name} style={{ color: '#151515' }}>{row?.request_id?.name ?? ''}</Typography>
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
                    <Typography className='textEllips' title={row?.kpi_id?.name} style={{ color: '#151515' }}>{row?.kpi_id?.name ?? ''}</Typography>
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
                        className='textEllips' title={concatKpiNames() || ''} 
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