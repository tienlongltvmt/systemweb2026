import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Box, Typography } from '@material-ui/core';

import MainLayout from '@commons/MainLayout';
import FilterArea from './FilterArea';
import Actions from './Actions';
import CustomizedGroupTable from '@commons/CustomizedGroupTable';
import { columns } from './Column';
import CustomizePagination from '@commons/CustomizePagination';

import './index.scss';

export default function ConfigAssignmentRule() {
    const [searchParams, setSearchParams] = useState({
        unit: '',
        cnnv: '',
        workType: '',
        state: '',
        prefix: '',
    });

    const [limit, setLimit] = useState(20);
    const [page, setPage] = useState(1);

    const cols = useMemo(() => columns());
    const [selected, setSelected] = useState([]);

    const handleClickRow = (id) => {
        console.log('row ID', id);
    };

    const dataSource = [
        {
            id: 1,
            state: 'draft',
            department: { name: 'Phòng Kế Toán' },
            request_type: { name: 'Công việc hành chính' },
            request_category: { name: 'Báo cáo tài chính' },
            unit_calculation: { name: 'Báo cáo' },
            level: 'Chuyên viên',
            position: 'Kế toán viên',
            performance_standard: '95%',
            time_standard: '2 giờ',
            assignment_code: { code: 'TASK-001', employee_name: 'Nguyễn Văn A' },
            attributes: { name: 'Độ phức tạp' },
            attributes_value: { name: 'Cao' },
            active_from: '2025-01-05',
            active_to: '2025-12-31',
            create_uid: { name: 'Trần Thị B' },
            create_date: '2025-01-05T09:30:00Z',
        },
    ];

    return (
        <MainLayout showFooter>
            <FilterArea searchParams={searchParams} />

            <Actions />

            <CustomizedGroupTable
                defaultCollapse
                handleClickRow={handleClickRow}
                isHasCheckbox={true}
                selected={selected}
                setSelected={setSelected}
                columns={cols}
                dataSource={dataSource}
                checkboxHeaderAlign='center'
                checkboxCellAlign='center'
                checkboxHeaderWidth='56px'
                checkboxCellWidth='56px'
                checkboxHeaderStyle={{ padding: 0 }}
                checkboxCellStyle={{ padding: 0 }}
                styleScrollX={{
                    overflowX: 'auto',
                    overflowY: 'auto',
                    xl: { overflowX: 'auto' },
                }}
                hideExpandIcon={true}
            />
            <CustomizePagination
                limit={limit}
                setLimit={setLimit}
                setPage={setPage}
                page={page}
                total={20}
            />
        </MainLayout>
    );
}
