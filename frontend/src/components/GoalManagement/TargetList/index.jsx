import React, { useEffect, useState } from 'react';
import { Box, Typography } from '@material-ui/core';
import { useHistory } from 'react-router-dom';
import FilterTargetList from './FilterTargetList';
import ActionTargetList from './ActionTargetList';
import CustomizedGroupTable from '@commons/CustomizedGroupTable';
import { columns } from './Column';
import getChildrenColumns from './ChildrenColumns';
import CustomizePagination from '@commons/CustomizePagination';
import MainLayout from '@commons/MainLayout';
import { PATH_ROUTE } from '@constants/pathRoute';

import './index.scss';
import {
    getDetailTargetAction,
    getTargetListAction,
    getUnitListAction,
} from '@services/actions/targetList';
import { useDispatch, useSelector } from 'react-redux';
import { getUserInfoAruze } from '@commons/storage';
import { COMPONENT_TYPE } from '../constant';
import { LoadingHelper } from '@helpers/index';

export default function TargetList() {
    const history = useHistory();
    const userInfo = getUserInfoAruze();

    //Paging
    const [limit, setLimit] = React.useState(20);
    const [page, setPage] = React.useState(1);

    const [selected, setSelected] = useState([]);

    const [searchParams, setSearchParams] = useState({
        searchText: '',
        unit: '',
        planningYear: new Date(new Date().getFullYear(), 0, 1),
        status: '',
    });

    const totalDataTable = useSelector((state) => state?.targetList?.totalData);
    const targetList = useSelector((state) => state?.targetList?.targetList);
    const loading = useSelector((state) => state?.targetList?.status?.loading);

    const dispatch = useDispatch();

    const handleSearch = () => {
        const params = {
            login: userInfo.login,
            params: {
                filter_conditions: {
                    keyword: searchParams.searchText,
                    year: searchParams.planningYear.getFullYear(),
                    department_ids: searchParams.unit?.id
                        ? [String(searchParams.unit?.id || '')]
                        : null,
                    state_list: searchParams.status?.code
                        ? [String(searchParams.status?.code || '')]
                        : null,
                },
                page,
                limit,
            },
        };
        dispatch(getTargetListAction(params));
    };

    const cols = React.useMemo(() => columns(handleSearch), []);

    useEffect(() => {
        handleSearch();
    }, []);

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

    const childrenColumns = React.useMemo(() => getChildrenColumns(renderMonthCell), []);

    const handAddNew = () => {
        history.push({
            pathname: PATH_ROUTE.createTarget,
            state: {
                targetIdFromState: '',
                activeFromTargetCode: '',
                componentType: COMPONENT_TYPE.CREATE,
            },
        });
    };

    const handExportExcell = () => {
        console.log('handExportExcell');
    };

    const handImportExcel = () => {
        console.log('handImportExcel');
    };

    const handleClickRow = (id) => {
        const params = {
            login: userInfo.login,
            id,
        };
        dispatch(getDetailTargetAction(params));

        history.push({
            pathname: PATH_ROUTE.createTarget,
            state: {
                targetIdFromState: id,
                activeFromTargetCode: '',
                componentType: COMPONENT_TYPE.DETAIL,
            },
        });
    };

    return (
        <MainLayout showFooter={true}>
            <LoadingHelper openDialog={loading} />
            <FilterTargetList
                handleSearch={handleSearch}
                searchParams={searchParams}
                setSearchParams={setSearchParams}
            />

            <ActionTargetList
                title='Danh sách mục tiêu'
                handAddNew={handAddNew}
                handExportExcell={handExportExcell}
                handImportExcel={handImportExcel}
            />

            <CustomizedGroupTable
                defaultCollapse
                handleClickRow={handleClickRow}
                isHasCheckbox={true}
                selected={selected}
                setSelected={setSelected}
                columns={cols}
                childrenColumns={childrenColumns}
                dataSource={targetList}
                checkboxHeaderAlign={'center'}
                checkboxCellAlign={'center'}
                checkboxHeaderWidth={'56px'}
                checkboxCellWidth={'56px'}
                checkboxHeaderStyle={{ padding: '0' }}
                checkboxCellStyle={{ padding: '0' }}
                height={420}
            />

            <CustomizePagination
                limit={limit}
                setLimit={setLimit}
                setPage={setPage}
                page={page}
                total={totalDataTable}
            />
        </MainLayout>
    );
}
