<<<<<<< HEAD
import React, { useState, useEffect } from 'react';
=======
import React, { useState, useEffect, useMemo, useCallback } from 'react';

>>>>>>> d953b299ae1b6c7250bf45fe38d5e440262d7ad6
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
<<<<<<< HEAD
import { getDetailPlanAction, getPlanListAction } from '@services/actions/planList';
import { LoadingHelper } from '@helpers/index';
import './index.scss';
import { COMPONENT_TYPE } from '../constant';
import { useHistory } from 'react-router-dom';

export default function PlanList() {
    const dispatch = useDispatch();
    const userInfo = getUserInfoAruze();
    const history = useHistory();

    // Filter
    const [searchParams, setSearchParams] = useState({
        searchText: '',
        unit: '',
        status: '',
        planning: new Date(),
    });
=======
import { getPlanListAction } from '@services/actions/planList';
import PopupPlanningPeriod from './PopupPlanningPeriod';
import { getUserInfoAruze } from '@commons/storage';

import './index.scss';

export default function PlanList() {
  const dispatch = useDispatch();
  const userInfo = getUserInfoAruze();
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
>>>>>>> d953b299ae1b6c7250bf45fe38d5e440262d7ad6

  // -------- Store selects --------
  const totalDataTable = useSelector((state) => state?.planList?.totalData);
  const planList = useSelector((state) => state?.planList?.planList);
  const loading = useSelector((state) => state?.planList?.status?.loading);

<<<<<<< HEAD
    // Table
    const cols = React.useMemo(() => columns(handleSearch), []);
    const childrenColumns = React.useMemo(() => getChildrenColumns(), []);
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

    // Handle export
    const handExportExcell = () => {
        console.log('Export');
    };

    // Handle import
    const handImportExcel = () => {
        console.log('Import excel');
    };

    // Handle filter
    const handleSearch = () => {
        const d = new Date(searchParams.planning);
        const year = d.getFullYear();
        const month = d.getMonth() + 1;

        const params = {
            login: userInfo.login,
            params: {
                filter_conditions: {
                    keyword: searchParams.searchText,
                    department_ids: searchParams.unit?.id ? [searchParams.unit?.id] : null,
                    year: year,
                    month: month,
                    state_list: searchParams.status?.code
                        ? [String(searchParams.status?.code || '')]
                        : null,
                },
                page,
                limit,
            },
        };

        dispatch(getPlanListAction(params));
    };
=======
  // -------- Helpers --------
  // planning có thể là Date hoặc chuỗi 'MM/YYYY' -> chuẩn hóa {year, month}
  const getYearMonthFromPlanning = (planning) => {
    if (planning instanceof Date && !isNaN(planning)) {
      return { year: planning.getFullYear(), month: planning.getMonth() + 1 };
    }
    const str = String(planning || '').trim();
    if (str.includes('/')) {
      const [m, y] = str.split('/').map((x) => Number(x));
      if (Number.isFinite(m) && Number.isFinite(y)) return { year: y, month: m };
    }
    const now = new Date();
    return { year: now.getFullYear(), month: now.getMonth() + 1 };
  };

  // -------- Search --------
  const handleSearch = useCallback(() => {
    const { year, month } = getYearMonthFromPlanning(searchParams.planning);

    // KHÔNG để login ở cấp 1 → tránh lỗi unexpected keyword 'login'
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

    // Saga planList đang expect action.payload.params
    dispatch(getPlanListAction(req));
  }, [dispatch, searchParams, page, limit]);

  // Cột chính: truyền callback đã memo
  const cols = useMemo(() => columns(handleSearch), [handleSearch]);

  // Cột con: không có deps động
  const childrenColumns = useMemo(() => getChildrenColumns(), []);

  const [selected, setSelected] = useState([]);

  // Handle click row
  const handleClickRow = (row) => {
    console.log('row', row);
  };
>>>>>>> d953b299ae1b6c7250bf45fe38d5e440262d7ad6

  // -------- Actions (add / export / import) --------
  const [openApplyMonth, setOpenApplyMonth] = useState(false);
  const handAddNew = () => setOpenApplyMonth(true);
  const handleClosePopup = () => setOpenApplyMonth(false);
  const handleContinueProcessing = ({ year, month }) => {
    console.log('Selected:', { year, month });
    setOpenApplyMonth(false);
  };

<<<<<<< HEAD
    // Set Breadcrumb
    useEffect(() => {
        // Set breadcrumb for news list page
        dispatch(
            settingCommonAction.setBreadcrumb([
                { label: 'EWH', path: '/home-page' },
                { label: 'Mục tiêu công việc', path: PATH_ROUTE.targetList },
                { label: 'Khai báo', path: PATH_ROUTE.planConfig },
            ])
        );
        return () => {
            dispatch(settingCommonAction.clearBreadcrumb());
        };
    }, []);

    return (
        <MainLayout showFooter={true}>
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
=======
  const handExportExcell = () => {
    console.log('Export');
  };

  const handImportExcel = () => {
    console.log('Import excel');
  };

  // -------- Initial load --------
  useEffect(() => {
    handleSearch();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []); // mount
>>>>>>> d953b299ae1b6c7250bf45fe38d5e440262d7ad6

  // Tải lại khi đổi trang / limit
  useEffect(() => {
    handleSearch();
  }, [page, limit, handleSearch]);

<<<<<<< HEAD
            <CustomizePagination
                limit={limit}
                setLimit={setLimit}
                setPage={setPage}
                page={page}
                total={totalDataTable}
            />
        </MainLayout>
    );
=======
  // -------- Breadcrumb --------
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

  return (
    <MainLayout showFooter>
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
        handleClickRow={handleClickRow}
        isHasCheckbox={false}
        selected={selected}
        setSelected={setSelected}
        columns={cols}
        childrenColumns={childrenColumns}
        dataSource={planList}
        checkboxHeaderAlign="center"
        checkboxCellAlign="center"
        checkboxHeaderWidth="56px"
        checkboxCellWidth="56px"
        checkboxHeaderStyle={{ padding: 0 }}
        checkboxCellStyle={{ padding: 0 }}
        height={420}
        styleScrollX={{
          overflowX: 'auto',
          overflowY: 'auto',
          xl: { overflowX: 'hidden' },
        }}
        loading={loading}
      />

      <CustomizePagination
        limit={limit}
        setLimit={setLimit}
        setPage={setPage}
        page={page}
        total={totalDataTable}
      />

      <PopupPlanningPeriod
        open={openApplyMonth}
        onClose={handleClosePopup}
        onContinue={handleContinueProcessing}
      />
    </MainLayout>
  );
>>>>>>> d953b299ae1b6c7250bf45fe38d5e440262d7ad6
}
