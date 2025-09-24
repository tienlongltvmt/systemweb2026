import React, { useState, useEffect, useMemo, useCallback } from 'react';

import MainLayout from '@commons/MainLayout';
import FilterKpi from './FilterKpi';
import ActionsComponent from './ActionsComponent';
import CustomizedGroupTable from '@commons/CustomizedGroupTable';
import { columns } from './Column';
import getChildrenColumns from './ChildrenColumns';
import CustomizePagination from '@commons/CustomizePagination';
import { getUserInfoAruze } from '@commons/storage';
import { useDispatch, useSelector } from 'react-redux';
import * as settingCommonAction from '@services/actions/settingCommon';
import { PATH_ROUTE } from '@constants/pathRoute';
import { getKpiListAction } from '@services/actions/kpiList';
import PopupPlanningPeriod from './PopupPlanningPeriod';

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

  // -------- Store selects --------
  const totalDataTable = useSelector((state) => state?.kpiList?.totalData);
  const kpiList = useSelector((state) => state?.kpiList?.kpiList);
  const loading = useSelector((state) => state?.kpiList?.status?.loading);

  // -------- Helpers --------
  // planning có thể là Date hoặc chuỗi 'MM/YYYY' -> chuẩn hóa ra {year, month}
  const getYearMonthFromPlanning = (planning) => {
    if (planning instanceof Date && !isNaN(planning)) {
      return { year: planning.getFullYear(), month: planning.getMonth() + 1 };
    }
    const str = String(planning || '').trim();
    if (str.includes('/')) {
      const [m, y] = str.split('/').map((x) => Number(x));
      if (Number.isFinite(m) && Number.isFinite(y)) return { year: y, month: m };
    }
    // fallback: lấy theo thời điểm hiện tại
    const now = new Date();
    return { year: now.getFullYear(), month: now.getMonth() + 1 };
  };

  // -------- Search --------
  const handleSearch = useCallback(() => {
    const { year, month } = getYearMonthFromPlanning(searchParams.planning);

    const req = {
      login: userInfo.login,
      params: {
        filter_conditions: {
          keyword: searchParams.searchText || '',
          department_ids: searchParams.unit?.id ? [searchParams.unit.id] : null,
          year,
          month,
          state_list: searchParams.status?.code
            ? [String(searchParams.status.code)]
            : null,
        },
        page,
        limit,
      },
    };

    // LƯU Ý: saga đang đọc action.payload.params → phải bọc như dưới
    dispatch(getKpiListAction(req));
  }, [dispatch, userInfo.login, searchParams, page, limit]);

  // Tạo cột: truyền callback đã memo
  const cols = useMemo(() => columns(handleSearch), [handleSearch]);

  // Cột con giữ nguyên (không phụ thuộc gì)
  const childrenColumns = useMemo(() => getChildrenColumns(), []);

  const [selected, setSelected] = useState([]);

  // Handle click row
  const handleClickRow = (row) => {
    console.log('row', row);
  };

  // -------- Actions (add / export / import) --------
  const [openApplyMonth, setOpenApplyMonth] = useState(false);
  const handAddNew = () => setOpenApplyMonth(true);
  const handleClosePopup = () => setOpenApplyMonth(false);
  const handleContinueProcessing = ({ year, month }) => {
    console.log('Selected:', { year, month });
    setOpenApplyMonth(false);
  };

  const handExportExcell = () => {
    console.log('Export');
  };

  const handImportExcel = () => {
    console.log('Import excel');
  };

  // -------- Initial load --------
  useEffect(() => {
    handleSearch();
  }, []); // mount

  // Tải lại khi đổi trang / limit
  useEffect(() => {
    handleSearch();
  }, [page, limit]); // eslint-disable-line react-hooks/exhaustive-deps

  // -------- Breadcrumb --------
  useEffect(() => {
    dispatch(
      settingCommonAction.setBreadcrumb([
        { label: 'EWH', path: '/home-page' },
        { label: 'Bảng giao KPI', path: PATH_ROUTE.kpiBoardManagement },
      ])
    );
    return () => {
      dispatch(settingCommonAction.clearBreadcrumb());
    };
  }, [dispatch]);

  return (
    <MainLayout showFooter>
      <FilterKpi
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
        dataSource={kpiList}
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
}
