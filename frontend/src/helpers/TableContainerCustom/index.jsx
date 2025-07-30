import { CollapseComponent, ListWork, TableComponent } from "@helpers/index";
import TableComponentCustom from "@helpers/TableComponentCustom";
import { Box } from "@material-ui/core";
import React, { useEffect, useState } from "react";
import PaginationCustom from "./PaginationCustom/PaginationCustom";
import useStyles from "./styles";

const TableContainerCustom = (props) => {
  const [isShowList, setIsShowList] = useState("standard");
  const {
    columns: userColumns,
    dataList,
    disableResizeAll,
    listHideColumns,
    onClickDetail,
    disableDraggable,
    updateMyDataRow,
    useUpdateRow,
    checkListItem,
    hiddenCollapse,
    handleChooseOptions,
    listColumn,
    optionsFilterWork,
    handleChooseVisibleFilter,
    hiddenActionSearch,
    showActionsPaginate,
    hiddenFilter,
    hiddenPaginate,
    addWorkOptions,
    showExportActions,
    handleChangeFilterWork,
    listOptionsFilter,
    dataStaff,
    defaultSelectCollapse,
    hiddenCollapseContainer,
    ChangePageDetail,
    customBackground,
    showOverDue,
    handleSearchData,
    childrenExport,
    isShowGroupBy,
    isShowIconFilter,
    hasAction,
    listAction,
    totalRecord,
    pagination,
    hasCheckBox,
    onSelectAllClick,
    onSelectClick,
    listChoose,
    ...rest
  } = props;
  const classes = useStyles();
  const [page, setPage] = useState(1);
  const [rowsPerPage, setRowsPerPage] = useState(20);
  const isLoading = false;
  // useSelector((state) => state?.search?.status?.isLoading);
  const isLoadingReport = false;
  //   useSelector(
  //   (state) => state?.report?.status?.isLoading
  // );

  const handleChangeShow = (key) => {
    setIsShowList(key);
  };
  const isShowPaginate = Boolean(
    dataList && Array.isArray(dataList) && dataList.length > 0
  );
  const handleTotalPage = () => {
    let newTotalPage = Math.floor(pagination?.totalRecord / rowsPerPage);
    if (Math.floor(pagination?.totalRecord % rowsPerPage) > 0) {
      newTotalPage += 1;
    }
    return newTotalPage !== 0 ? newTotalPage : 1;
  };
  useEffect(() => {
    if (pagination && page && rowsPerPage) {
      handleTotalPage();
    }
  }, [rowsPerPage, pagination, page]);

  const handleChangePage = (e, page) => {
    handleChangeFilterWork("page", page);
    setPage(page);
  };
  const handleChangeRowsPerPage = (value) => {
    setRowsPerPage(values);
  };

  return (
    <div className={classes.container}>
      {!hiddenCollapseContainer && (
        <div className={classes?.collapseActions}>
          <CollapseComponent
            hiddenActionSearch={hiddenActionSearch}
            hiddenFilter={hiddenFilter}
            isShowList={isShowList}
            handleChangePage={handleChangePage}
            dataOptions={listColumn}
            checkListItem={checkListItem}
            handleChooseOptions={handleChooseOptions}
            hiddenCollapse={hiddenCollapse}
            handleChangeShow={handleChangeShow}
            addWorkOptions={addWorkOptions}
            dataOptionFilter={optionsFilterWork}
            handleChangeFilterWork={handleChangeFilterWork}
            handleChooseVisibleFilter={handleChooseVisibleFilter}
            listOptionsFilter={listOptionsFilter}
            dataStaff={dataStaff}
            defaultSelectCollapse={defaultSelectCollapse}
            handleSearchData={handleSearchData}
            isShowGroupBy={isShowGroupBy}
            isShowIconFilter={isShowIconFilter}
            hasAction={hasAction}
            listAction={listAction}
          />
        </div>
      )}
      <Box>
        {isShowList === "standard" ? (
          <TableComponentCustom
            checkListItem={checkListItem}
            handleChangeSort={handleChangeFilterWork}
            pagination={pagination}
            hasCheckBox={hasCheckBox}
            listChoose={listChoose}
            onSelectClick={onSelectClick}
            onSelectAllClick={onSelectAllClick}
            {...props}
          />
        ) : (
          <ListWork
            dataList={dataList}
            limit={rowsPerPage}
            ChangePageDetail={ChangePageDetail}
            keyTab={defaultSelectCollapse?.filter_domain_request || "received"}
          />
        )}
      </Box>
      {!isLoadingReport && !isLoading && !hiddenPaginate && (
        <PaginationCustom
          handleChangePage={handleChangePage}
          totalRecord={pagination?.totalRecord}
          handleChangeRowsPerPage={handleChangeRowsPerPage}
          page={page}
          rowsPerPage={rowsPerPage}
          count={handleTotalPage()}
          defaultValue={pagination?.defaultValue}
          selected={pagination?.selected}
          listOptionRowPerPage={[20, 50]}
        />
      )}
    </div>
  );
};

export default TableContainerCustom;
