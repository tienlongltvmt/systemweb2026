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
import { getTargetListAction, getUnitListAction } from '@services/actions/targetList';
import { useDispatch, useSelector } from 'react-redux';
import { getUserInfoAruze } from '@commons/storage';
import { COMPONENT_TYPE } from '../constant';
import { LoadingHelper } from '@helpers/index';

const dataSource = [
    {
        id: 1,
        code_version: 'MT.2025.1002.1002',
        name_version: 'Version 02',
        status: '0',
        create_user: {
            avatar: 'https://szapi-dev.systemzlabs.tech/api/image/user_avatar/1043',
            name: 'SangNQ',
        },
        create_date: '2025-09-10 10:07:54',
        children: [
            {
                id: 100,
                unit: 'CNTT',
                code_employee1: '1.1',
                name_employee1: 'Xây dựng CNNV của EWH và CTTV',
                code_employee2: '1.1.1',
                name_employee2: 'Phối hợp phòng ban xây dựng CNNV Phòng ban',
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
                april: [{ id: 107, title: 'Đào tạo định kỳ Q1' }],
                may: [
                    { id: 108, title: 'Rà soát KPI phòng ban' },
                    { id: 109, title: 'Hoàn thiện hồ sơ thầu' },
                ],
                june: [{ id: 110, title: 'Tổ chức workshop nâng cao' }],
                july: [],
                august: [{ id: 112, title: 'Báo cáo sơ kết 6 tháng' }],
                september: [{ id: 113, title: 'Kiểm thử phiên bản hệ thống' }],
                october: [{ id: 114, title: 'Triển khai tính năng mới' }],
                november: [{ id: 115, title: 'Đánh giá cuối năm' }],
                december: [{ id: 116, title: 'Tổng kết năm và kế hoạch' }],
            },
        ],
    },
    {
        id: 12,
        code_version: 'MT.2025.1002.1002',
        name_version: 'Version 01',
        status: '1',
        create_user: {
            avatar: 'https://szapi-dev.systemzlabs.tech/api/image/user_avatar/1043',
            name: 'SangNQ',
        },
        create_date: '2025-09-10 10:07:54',
        children: [],
    },
    {
        id: 13,
        code_version: 'MT.2025.1002.1002',
        name_version: 'Version 03',
        status: '2',
        create_user: {
            avatar: 'https://szapi-dev.systemzlabs.tech/api/image/user_avatar/1043',
            name: 'SangNQ',
        },
        create_date: '2025-09-10 10:07:54',
        children: [],
    },
    {
        id: 14,
        code_version: 'MT.2025.1002.1002',
        name_version: 'Version 04',
        status: '3',
        create_user: {
            avatar: 'https://szapi-dev.systemzlabs.tech/api/image/user_avatar/1043',
            name: 'SangNQ',
        },
        create_date: '2025-09-10 10:07:54',
        children: [],
    },
    {
        id: 15,
        code_version: 'MT.2025.1002.1002',
        name_version: 'Version 03',
        status: '2',
        create_user: {
            avatar: 'https://szapi-dev.systemzlabs.tech/api/image/user_avatar/1043',
            name: 'SangNQ',
        },
        create_date: '2025-09-10 10:07:54',
        children: [],
    },
    {
        id: 16,
        code_version: 'MT.2025.1002.1002',
        name_version: 'Version 04',
        status: '3',
        create_user: {
            avatar: 'https://szapi-dev.systemzlabs.tech/api/image/user_avatar/1043',
            name: 'SangNQ',
        },
        create_date: '2025-09-10 10:07:54',
        children: [],
    },
    {
        id: 131,
        code_version: 'MT.2025.1002.1002',
        name_version: 'Version 03',
        status: '2',
        create_user: {
            avatar: 'https://szapi-dev.systemzlabs.tech/api/image/user_avatar/1043',
            name: 'SangNQ',
        },
        create_date: '2025-09-10 10:07:54',
        children: [],
    },
    {
        id: 142,
        code_version: 'MT.2025.1002.1002',
        name_version: 'Version 04',
        status: '3',
        create_user: {
            avatar: 'https://szapi-dev.systemzlabs.tech/api/image/user_avatar/1043',
            name: 'SangNQ',
        },
        create_date: '2025-09-10 10:07:54',
        children: [],
    },
    {
        id: 146,
        code_version: 'MT.2025.1002.1002',
        name_version: 'Version 04',
        status: '3',
        create_user: {
            avatar: 'https://szapi-dev.systemzlabs.tech/api/image/user_avatar/1043',
            name: 'SangNQ',
        },
        create_date: '2025-09-10 10:07:54',
        children: [],
    },
];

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
        planningYear: new Date().getFullYear(),
        status: '',
    });

    const totalDataTable = useSelector((state) => state?.targetList?.totalData);
    const targetList = useSelector((state) => state?.targetList?.targetList);
    const loading = useSelector((state) => state?.targetList?.status?.loading);

    console.log('totalDataTable, ', targetList);

    const dispatch = useDispatch();

    const cols = React.useMemo(() => columns(), []);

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
        history.push({
            pathname: PATH_ROUTE.createTarget,
            state: {
                targetIdFromState: id,
                activeFromTargetCode: '',
                componentType: COMPONENT_TYPE.DETAIL,
            },
        });
    };

    const handleSearch = () => {
        const params = {
            login: userInfo.login,
            params: {
                filter_conditions: {
                    keyword: searchParams.searchText,
                    year: searchParams.planningYear,
                    department_id: searchParams.unit?.id || '',
                    state: searchParams.status?.code || '',
                },
                page,
                limit,
            },
        };
        dispatch(getTargetListAction(params));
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
