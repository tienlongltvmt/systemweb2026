import React, { useState } from "react";
import { Box } from "@material-ui/core";
import { colors } from "@constants/colors";
import useStyles from "./styles";
import { useSelector } from "react-redux";

import {
  CollapseComponent,
  TableComponent,
  PaginationComponent,
  ListWork,
} from "@helpers/index";

const TableContainer = (props) => {
  const [isShowList, setIsShowList] = useState("standard");
  const {
    columns: userColumns,
    dataList,
    disableResizeAll,
    listHideColumns,
    onClickDetail,
    disableDraggable,
    pagination,
    updateMyDataRow,
    useUpdateRow,
    handleChangePage,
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
    listAction ,
    ...rest
  } = props;
  const classes = useStyles();
  const isLoading = useSelector((state) => state?.search?.status?.isLoading);
  const isLoadingReport = useSelector(
    (state) => state?.report?.status?.isLoading
  );

  const handleChangeShow = (key) => {
    setIsShowList(key);
  };
  const isShowPaginate = Boolean(
    dataList && Array.isArray(dataList) && dataList.length > 0
  );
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
            listAction={listAction }
          />
        </div>
      )}
      <Box>
        {isShowList === "standard" ? (
          <TableComponent
            checkListItem={checkListItem}
            handleChangeSort={handleChangeFilterWork}
            pagination={pagination}
            {...props}
          />
        ) : (
          <ListWork
            dataList={dataList}
            limit={pagination?.limit}
            ChangePageDetail={ChangePageDetail}
            keyTab={defaultSelectCollapse?.filter_domain_request || "received"}
          />
        )}
      </Box>
      {!isLoadingReport && !isLoading && !hiddenPaginate && (
        <PaginationComponent
          isShowPaginate={isShowPaginate}
          addWorkOptions={addWorkOptions}
          handleChangePage={handleChangePage}
          showActionsPaginate={showActionsPaginate}
          showExportActions={showExportActions}
          pagination={pagination}
          handleChangePagination={handleChangeFilterWork}
          showOverDue={showOverDue}
          childrenExport={childrenExport}
        />
      )}
    </div>
  );
};

export default TableContainer;
