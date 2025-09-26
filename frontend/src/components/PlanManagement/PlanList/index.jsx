import React, { useState, useEffect, useMemo, useCallback, useRef } from 'react';
import MainLayout from '@commons/MainLayout';
import FilterPlan from './FilterPlan';
import ActionsComponent from './ActionsComponent';
import CustomizedGroupTable from '@commons/CustomizedGroupTable';
import { columns } from './Column';
import getChildrenColumns from './ChildrenColumns';
import CustomizePagination from '@commons/CustomizePagination';
import { useDispatch, useSelector } from 'react-redux';
import * as settingCommonAction from '@services/actions/settingCommon';
import { PATH_ROUTE } from '@constants/pathRoute';
import {
    deletePlanAction,
    getDetailPlanAction,
    getPlanListAction,
} from '@services/actions/planList';
import { LoadingHelper } from '@helpers/index';
import './index.scss';
import { COMPONENT_TYPE } from '../constant';
import { useHistory } from 'react-router-dom';
import { getUserInfoAruze } from '@commons/storage';
import useToggle from '@newCommon/useToggle';
import { icons } from '@assets/index';
import CommonDialog from '@newCommon/Dialog';
import { Box, Typography } from '@material-ui/core';
import { getYearMonthFromPlanning } from '../helper';
import useDynamicTableHeight from '@hook/useDynamicTableHeight';

export default function PlanList() {
    const dispatch = useDispatch();
    const userInfo = getUserInfoAruze();
    const history = useHistory();

    // -------- Filter --------
    const [searchParams, setSearchParams] = useState({
        searchText: '',
        unit: '',
        status: '',
        planning: new Date(), // Date hiện tại
    });

    // -------- Paging --------
    const [limit, setLimit] = useState(20);
    const [page, setPage] = useState(1);

    // -------- Store selects --------

    // Table
    const childrenColumns = useMemo(() => getChildrenColumns(), []);
    const [selected, setSelected] = useState([]);

    const totalDataTable = useSelector((state) => state?.planList?.totalData);
    const planList = useSelector((state) => state?.planList?.planList);
    const isLoadingCreate = useSelector((state) => state?.planList?.status?.isLoadingCreate);
    const isLoadingDetail = useSelector((state) => state?.planList?.status?.isLoadingDetail);
    const isLoadingClone = useSelector((state) => state?.planList?.status?.isLoadingClone);
    const isLoadingSearch = useSelector((state) => state?.planList?.status?.isLoading);

    const getRootElement = (data, id) => {
        return data.find((item) => item.id === id) || null;
    };

    // Handle click row
    const handleClickRow = (id) => {
        const params = {
            login: userInfo.login,
            id,
        };

        const callback = () => {
            history.push({
                pathname: `${PATH_ROUTE.createPlanConfig}/${id}`,
                state: {
                    componentType: COMPONENT_TYPE.VIEW_DETAIL,
                    rootElement: getRootElement(planList, id),
                },
            });
        };

        dispatch(getDetailPlanAction({ params, callback }));
    };

    const handleClickEdit = (id) => {
        const params = {
            login: userInfo.login,
            id,
        };

        const callback = () => {
            history.push({
                pathname: `${PATH_ROUTE.createPlanConfig}/${id}`,
                state: {
                    componentType: COMPONENT_TYPE.EDIT,
                    rootElement: getRootElement(planList, id),
                },
            });
        };

        dispatch(getDetailPlanAction({ params, callback }));
    };

    // -------- Search --------
    const handleSearch = useCallback(() => {
        const { year, month } = getYearMonthFromPlanning(searchParams.planning);
        const req = {
            login: userInfo.login,
            params: {
                filter_conditions: {
                    keyword: searchParams.searchText || '',
                    department_ids: searchParams?.unit?.id ? [searchParams.unit.id] : null,
                    year,
                    month,
                    state_list: searchParams?.status?.code
                        ? [String(searchParams.status.code)]
                        : null,
                },
                page,
                limit,
            },
        };

        dispatch(getPlanListAction(req));
    }, [page, limit, searchParams]);

    const [openDeletePlanModal, setOpenDeletePlanModal] = useToggle();
    const [itemIdToDelete, setItemIdToDelete] = useState('');

    const handleConfirmDeletePlan = () => {
        const params = {
            login: userInfo.login,
            params: {
                plan_id: itemIdToDelete,
            },
        };

        const callback = () => {
            handleSearch();
            setOpenDeletePlanModal();
        };
        dispatch(deletePlanAction({ params, callback }));
    };

    const clickDeleteButton = (selectedId) => {
        setItemIdToDelete(selectedId);
        setOpenDeletePlanModal();
    };
    const cols = useMemo(() => columns(clickDeleteButton, handleClickEdit), []);

    const handExportExcell = () => {
        console.log('Export');
    };

    const handImportExcel = () => {
        console.log('Import excel');
    };

    useEffect(() => {
        handleSearch();
    }, [page, limit]);

    useEffect(() => {
        dispatch(
            settingCommonAction.setBreadcrumb([
                { label: 'EWH', path: '/home-page' },
                { label: 'Kế hoạch công việc', path: PATH_ROUTE.planConfig },
            ])
        );
        return () => {
            dispatch(settingCommonAction.clearBreadcrumb());
        };
    }, [dispatch]);

    const footerRef = useRef(null);

    // Sử dụng custom hook để tính toán chiều cao linh động cho table
    const dynamicTableHeight = useDynamicTableHeight({
        headerHeight: 100, // Chiều cao header của MainLayout
        filterHeight: 130, // Chiều cao của Filter
        actionHeight: 60, // Chiều cao của Action
        paginationHeight: 52, // Chiều cao của CustomizePagination
        footerHeight: 100, // Fallback height nếu không đo được
        showFooter: true, // MainLayout có showFooter={true}
        footerRef: footerRef, // Ref để đo chiều cao footer thực tế
        //padding: 40,          // Padding tổng cộng (tăng để đảm bảo footer hiển thị)
        minHeight: 200, // Chiều cao tối thiểu
        // maxHeight: null,     // Không giới hạn chiều cao tối đa
    });

    console.log('isLoadingSearch, ', isLoadingSearch);
    console.log('isLoadingCreate, ', isLoadingCreate);
    console.log('isLoadingDetail, ', isLoadingDetail);
    console.log('isLoadingClone, ', isLoadingClone);

    return (
        <MainLayout showFooter footerRef={footerRef}>
            <LoadingHelper
                openDialog={isLoadingSearch || isLoadingCreate || isLoadingDetail || isLoadingClone}
            />
            <FilterPlan
                handleSearch={handleSearch}
                searchParams={searchParams}
                setSearchParams={setSearchParams}
            />

            <ActionsComponent
                handExportExcell={handExportExcell}
                handImportExcel={handImportExcel}
            />

            <CustomizedGroupTable
                defaultCollapse
                handleClickRow={handleClickRow}
                isHasCheckbox={false}
                selected={selected}
                setSelected={setSelected}
                columns={cols}
                childrenColumns={childrenColumns}
                dataSource={planList}
                checkboxHeaderAlign='center'
                checkboxCellAlign='center'
                checkboxHeaderWidth='56px'
                checkboxCellWidth='56px'
                checkboxHeaderStyle={{ padding: 0 }}
                checkboxCellStyle={{ padding: 0 }}
                height={dynamicTableHeight}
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

            <CommonDialog
                open={openDeletePlanModal}
                onClose={setOpenDeletePlanModal}
                nameDialog=''
                title='Thông báo'
                icon={icons?.bigNoti}
                maxWidth='xs'
                paddingTitle='16px 16px 0 16px'
                contentPadding='0'
                actionsPadding='0 24px 20px 24px'
                titleStyle={{
                    margin: '20px 0 10px 0',
                }}
                primaryButton={{
                    text: 'Xoá',
                    variant: 'contained',
                    onClick: handleConfirmDeletePlan,
                    width: '128px',
                }}
                secondaryButton={{
                    text: 'Không',
                    variant: 'outlined',
                    onClick: setOpenDeletePlanModal,
                    width: '128px',
                }}
            >
                <Box style={{ textAlign: 'center' }}>
                    <Typography
                        style={{
                            color: '#151515',
                            fontSize: '16px',
                            fontWeight: 400,
                            marginBottom: '16px',
                        }}
                    >
                        Bạn có muốn xóa mục tiêu này không?
                    </Typography>
                </Box>
            </CommonDialog>
        </MainLayout>
    );
}
