import React from 'react';
import { Typography, Box } from '@material-ui/core';
import { TruncateText } from '@helpers';
import './index.scss';
import './truncate-text.css';

// Factory to build children columns. Pass a renderMonthCell function from caller
export const getChildrenColumns = (renderMonthCell, handleClickRow) => {
    const cols = [
        {
            id: 'c1',
            title: 'Đơn vị',
            key: 'department_id',
            minWidth: 127,
            align: 'center',
            headerStyle: { textAlign: 'center' },
            render: (row) => (
                <Typography className='textEllips' title={row?.department_id} >{row?.department_id ? row?.department_id : ''}</Typography>
            ),
        },
        {
            id: 'c2',
            title: 'Mã CNNV _ LV1',
            key: 'parent_type_id',
            minWidth: 151,
            align: 'center',
            headerStyle: { textAlign: 'center' },
            render: (row) => (
                <Typography className='textEllips' title={row?.parent_type_id?.code} style={{ color: '#005FAF' }}>
                    {row?.parent_type_id?.code ?? ''}
                </Typography>
            ),
        },
        {
            id: 'c3',
            title: 'Tên CNNV _ LV1',
            key: 'name_employee1',
            minWidth: 295,
            align: 'center',
            headerStyle: { textAlign: 'center' },
            render: (row) => (
                <Typography className='textEllips' title={row?.parent_type_id?.name} style={{ color: '#005FAF' }}>
                    {row?.parent_type_id?.name ?? ''}
                </Typography>
            ),
        },
        {
            id: 'c4',
            title: 'Mã CNNV _ LV2',
            key: 'type_id',
            minWidth: 150,
            align: 'center',
            headerStyle: { textAlign: 'center' },
            render: (row) => (
                <Typography className='textEllips' title={row?.type_id?.code} style={{ color: '#005FAF' }}>{row?.type_id?.code ?? ''}</Typography>
            ),
        },
        {
            id: 'c5',
            title: 'Tên CNNV _ LV2',
            key: 'type_id',
            minWidth: 320,
            align: 'center',
            headerStyle: { textAlign: 'center' },
            render: (row) => (
                <Typography className='textEllips' title={row?.type_id?.name} style={{ color: '#005FAF' }}>{row?.type_id?.name ?? ''}</Typography>
            ),
        },
        {
            id: 'c6',
            title: 'Mã mục tiêu',
            key: 'year_objective_code',
            isClickRow: false,
            minWidth: 167,
            align: 'center',
            headerStyle: { textAlign: 'center' },
            render: (row) => {
                return (
                    <Typography
                        style={{ color: '#005FAF' }}
                        onClick={() => handleClickRow(row?.id)}
                        className='textEllips' title={row?.year_objective_code}
                    >
                        {row?.year_objective_code ? row?.year_objective_code : ''}
                    </Typography>
                );
            },
        },
        {
            id: 'c7',
            title: 'Mục tiêu/Kết quả công việc (Năm)',
            key: 'year_objective_name',
            minWidth: 332,
            render: (row) => {
                return (
                    <Typography className='textEllips' title={row?.year_objective_name} style={{ color: '#151515' }}>{row?.year_objective_name ?? ''}</Typography>
                )
            },
        },
        {
            id: 'c8',
            title: 'Tháng 1',
            key: 'january',
            minWidth: 293,
            render: (row) => renderMonthCell(row.january),
        },
        {
            id: 'c9',
            title: 'Tháng 2',
            key: 'february',
            minWidth: 293,
            render: (row) => renderMonthCell(row.february),
        },
        {
            id: 'c10',
            title: 'Tháng 3',
            key: 'march',
            minWidth: 293,
            render: (row) => renderMonthCell(row.march),
        },
        {
            id: 'c11',
            title: 'Tháng 4',
            key: 'april',
            minWidth: 293,
            render: (row) => renderMonthCell(row.april),
        },
        {
            id: 'c12',
            title: 'Tháng 5',
            key: 'may',
            minWidth: 293,
            render: (row) => renderMonthCell(row.may),
        },
        {
            id: 'c13',
            title: 'Tháng 6',
            key: 'june',
            minWidth: 293,
            render: (row) => renderMonthCell(row.june),
        },
        {
            id: 'c14',
            title: 'Tháng 7',
            key: 'july',
            minWidth: 293,
            render: (row) => renderMonthCell(row.july),
        },
        {
            id: 'c15',
            title: 'Tháng 8',
            key: 'august',
            minWidth: 293,
            render: (row) => renderMonthCell(row.august),
        },
        {
            id: 'c16',
            title: 'Tháng 9',
            key: 'september',
            minWidth: 293,
            render: (row) => renderMonthCell(row.september),
        },
        {
            id: 'c17',
            title: 'Tháng 10',
            key: 'october',
            minWidth: 293,
            render: (row) => renderMonthCell(row.october),
        },
        {
            id: 'c18',
            title: 'Tháng 11',
            key: 'november',
            minWidth: 293,
            render: (row) => renderMonthCell(row.november),
        },
        {
            id: 'c19',
            title: 'Tháng 12',
            key: 'december',
            minWidth: 293,
            render: (row) => renderMonthCell(row.december),
        },
    ];
    return cols.map((c) => ({ ...c, maxWidth: c.minWidth }));
};

export default getChildrenColumns;