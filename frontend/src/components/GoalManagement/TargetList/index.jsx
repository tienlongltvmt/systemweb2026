import React, { useEffect, useState } from 'react';
import { Box, Grid, Typography } from '@material-ui/core';
import FilterTargetList from './FilterTargetList';
import ActionTargetList from './ActionTargetList';
import CustomizedGroupTable from '@commons/CustomizedGroupTable';
import { columns } from './Column';
import CustomizePagination from '@commons/CustomizePagination';
import Footer from '@components/Footer';

import './index.scss';

const dataSource = [
    {
        id: 1,
        code_version: 'MT.2025.1002.1002',
        name_version: 'Version 02',
        status: '0',
        create_user: 'LanDTL',
        create_date: '2025-09-10 10:07:54',
        children: [
            {
                id: 100,
                unit: 'CNTT',
                code_employee1: '1.1',
                name_employee1: 'Xây dựng CNNV của EWH và CTTV',
                code_employee2: '1.1.1',
                name_employee2:
                    'Phối hợp phòng ban xây dựng CNNV Phòng ban',
                target_code: 'HCNS.25.001',
                annual_okrs: 'Chức năng nhiệm vụ được tư vấn hoàn thiện',
                january: [
                    {
                        id: 101,
                        title: 'Chức năng nhiệm vụ được tư vấn hoàn thiện',
                    },
                    {
                        id: 102,
                        title: 'Hồ sơ mời thầu SUPPER APP',
                    },
                    {
                        id: 1013,
                        title: 'Chức năng nhiệm vụ được tư vấn hoàn thiện',
                    },
                    {
                        id: 1032,
                        title: 'Hồ sơ mời thầu SUPPER APP',
                    },
                ],
                february: [
                    {
                        id: 103,
                        title: 'Chức năng nhiệm vụ được tư vấn hoàn thiện',
                    },
                    {
                        id: 104,
                        title: 'Hồ sơ mời thầu SUPPER APP',
                    },
                ],
                march: [
                    { id: 105, title: 'Hoàn thiện quy chế lương thưởng' },
                    { id: 106, title: 'Triển khai dự án nội bộ' },
                ],
                april: [
                    { id: 107, title: 'Đào tạo định kỳ Q1' },
                ],
                may: [
                    { id: 108, title: 'Rà soát KPI phòng ban' },
                    { id: 109, title: 'Hoàn thiện hồ sơ thầu' },
                ],
                june: [
                    { id: 110, title: 'Tổ chức workshop nâng cao' },
                ],
                july: [
                    { id: 111, title: 'Cập nhật quy trình ISO' },
                ],
                august: [
                    { id: 112, title: 'Báo cáo sơ kết 6 tháng' },
                ],
                september: [
                    { id: 113, title: 'Kiểm thử phiên bản hệ thống' },
                ],
                october: [
                    { id: 114, title: 'Triển khai tính năng mới' },
                ],
                november: [
                    { id: 115, title: 'Đánh giá cuối năm' },
                ],
                december: [
                    { id: 116, title: 'Tổng kết năm và kế hoạch' },
                ],
            },
        ],
    },
    {
        id: 12,
        code_version: 'MT.2025.1002.1002',
        name_version: 'Version 01',
        status: '0',
        create_user: 'LanDTL',
        create_date: '2025-09-10 10:07:54',
        children: [
        ],
    },
];


export default function TargetList() {
    //Paging
    const [limit, setLimit] = React.useState(20);
    const [page, setPage] = React.useState(1);
    const [total, setTotal] = React.useState(0);

    const cols = React.useMemo(() => columns(), []);

    const renderMonthCell = (items = []) => {
        if (!Array.isArray(items) || items.length === 0) return <></>;
        return (
            <Box display={'flex'} flexDirection={'column'} className='month-cell'>
                {items.map((it) => (
                    <Typography key={it.id}>{it.title}</Typography>
                ))}
            </Box>
        );
    };

    const childrenColumns = React.useMemo(() => {
        const cols = [
            { id: 'c1', title: 'Đơn vị', key: 'unit', minWidth: 127 },
            { id: 'c2', title: 'Mã CNNV _ LV1', key: 'code_employee1', minWidth: 151, render: (row) =>(
                <Typography style={{color: '#005FAF'}}>{row?.code_employee1 ? row?.code_employee1 : ''}</Typography>
            )},
            { id: 'c3', title: 'Tên CNNV _ LV1', key: 'name_employee1', minWidth: 295 },
            { id: 'c4', title: 'Mã CNNV _ LV2', key: 'code_employee2', minWidth: 150, render: (row) => (
                <Typography style={{color: '#005FAF'}}>{row?.code_employee2 ? row?.code_employee2 : ''}</Typography>
            ) },
            { id: 'c5', title: 'Tên CNNV _ LV2', key: 'name_employee2', minWidth: 320 },
            { id: 'c6', title: 'Mã mục tiêu', key: 'target_code', minWidth: 167, render: (row) => (
                <Typography style={{color: '#005FAF'}}>{row?.target_code ? row?.target_code : ''}</Typography>
            ) },
            { id: 'c7', title: 'Mục tiêu/Kết quả công việc (Năm)', key: 'annual_okrs', minWidth: 332 },
            { id: 'c8', title: 'Tháng 1', key: 'january', minWidth: 293, render: (row) => renderMonthCell(row.january) },
            { id: 'c9', title: 'Tháng 2', key: 'february', minWidth: 293, render: (row) => renderMonthCell(row.february) },
            { id: 'c10', title: 'Tháng 3', key: 'march', minWidth: 293, render: (row) => renderMonthCell(row.march) },
            { id: 'c11', title: 'Tháng 4', key: 'april', minWidth: 293, render: (row) => renderMonthCell(row.april) },
            { id: 'c12', title: 'Tháng 5', key: 'may', minWidth: 293, render: (row) => renderMonthCell(row.may) },
            { id: 'c13', title: 'Tháng 6', key: 'june', minWidth: 293, render: (row) => renderMonthCell(row.june) },
            { id: 'c14', title: 'Tháng 7', key: 'july', minWidth: 293, render: (row) => renderMonthCell(row.july) },
            { id: 'c15', title: 'Tháng 8', key: 'august', minWidth: 293, render: (row) => renderMonthCell(row.august) },
            { id: 'c16', title: 'Tháng 9', key: 'september', minWidth: 293, render: (row) => renderMonthCell(row.september) },
            { id: 'c17', title: 'Tháng 10', key: 'october', minWidth: 293, render: (row) => renderMonthCell(row.october) },
            { id: 'c18', title: 'Tháng 11', key: 'november', minWidth: 293, render: (row) => renderMonthCell(row.november) },
            { id: 'c19', title: 'Tháng 12', key: 'december', minWidth: 293, render: (row) => renderMonthCell(row.december) },
        ];
        return cols.map(c => ({ ...c, maxWidth: c.minWidth }));
    }, []);

    const handSearch = () => {
        console.log('search từ khóa tìm kiếm');
    };

    const handAddNew = () => {
        console.log('handAddNew');
    };

    const handExportExcell = () => {
        console.log('handExportExcell');
    };

    const handImportExcel = () => {
        console.log('handImportExcel');
    };

    return (
        <Box className='goal-management'>
            <Box className='target-list'>
                <form
                    autoComplete='off'
                    role='presentation'
                    onKeyPress={(e) => {
                        if (e.key === 'Enter') e.preventDefault();
                    }}
                >
                    <FilterTargetList handSearch={handSearch} />

                    <ActionTargetList
                        title='Danh sách mục tiêu'
                        handAddNew={handAddNew}
                        handExportExcell={handExportExcell}
                        handImportExcel={handImportExcel}
                    />

                    <CustomizedGroupTable 
                        defaultCollapse 
                        columns={cols} 
                        childrenColumns={childrenColumns}
                        dataSource={dataSource} 
                    />

                    <CustomizePagination
                        limit={limit}
                        setLimit={setLimit}
                        setPage={setPage}
                        page={page}
                        total={total}
                    />

                </form>
            </Box>

            <Box style={{borderBottomLeftRadius: 24, padding: '0 60px'}}>
                <Footer />
            </Box>
        </Box>
    );
}
