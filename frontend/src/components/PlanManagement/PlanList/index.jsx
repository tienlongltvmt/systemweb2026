import React, { useState } from 'react';

import MainLayout from '@commons/MainLayout';
import FilterPlan from './FilterPlan'
import ActionsComponent from './ActionsComponent'
import CustomizedGroupTable from '@commons/CustomizedGroupTable';
import { columns } from './Column';
import getChildrenColumns from './ChildrenColumns';
import CustomizePagination from '@commons/CustomizePagination';

import './index.scss';

export default function PlanList() {
    // Filter
    const [searchParams, setSearchParams] = useState({
        searchText: '',
        planning: null,
        unit: '',
        status: ''
    });

    //Paging
    const [limit, setLimit] = React.useState(20);
    const [page, setPage] = React.useState(1);
    const totalDataTable = React.useState(20) // fake


    // Table
    const cols = React.useMemo(() => columns(handleSearch), []);
    const childrenColumns = React.useMemo(() => getChildrenColumns(), []);

    // Handle thêm mới
    const handAddNew = () => {
        console.log('Thêm mới kế hoạch')
    }

    // Handle export
    const handExportExcell = () => {
        console.log('Export')
    }

    // Handle import
    const handImportExcel = () => {
        console.log('Import excel')
    }

    // Handle filter
    const handleSearch = (searchData) => {
        setSearchParams(searchData);
        console.log('SearchData', searchData);
    }

    return (
        <MainLayout
            showFooter={true}
        >
            <FilterPlan
                handleSearch={handleSearch}
                searchParams={searchParams}
                setSearchParams={setSearchParams}
            />

            <ActionsComponent
                handAddNew={handAddNew}
                handExportExcell={handExportExcell}
                handImportExcel={handImportExcel}
            />

            <CustomizedGroupTable
                defaultCollapse
                // handleClickRow={handleClickRow}
                isHasCheckbox={true}
                // selected={selected}
                // setSelected={setSelected}
                columns={cols}
                childrenColumns={childrenColumns}
                // dataSource={targetList}
                checkboxHeaderAlign={'center'}
                checkboxCellAlign={'center'}
                checkboxHeaderWidth={'56px'}
                checkboxCellWidth={'56px'}
                checkboxHeaderStyle={{ padding: '0' }}
                checkboxCellStyle={{ padding: '0' }}
                height={420}
                styleScrollX={{
                    overflowX: 'auto',
                    overflowY: 'auto',
                    xl: { overflowX: 'hidden' },
                }}
            />

            <CustomizePagination
                limit={limit}
                setLimit={setLimit}
                setPage={setPage}
                page={page}
                total={totalDataTable}
            />
        </MainLayout>
    )
}