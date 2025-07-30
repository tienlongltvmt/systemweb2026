import React, { useEffect, useState } from 'react';
import Box from '@mui/material/Box';
import IconButton from '@mui/material/IconButton';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableContainer from '@mui/material/TableContainer';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import icons from '@assets/icon';
import { TableCellIcon, TableCellComponent } from '@helpers';
import useStyles from './styles';
import {
  showTypeWork,
  renderIconLevel,

} from '@commons/utils';
import CircularProgress from '@material-ui/core/CircularProgress';
import BlockIcon from '@material-ui/icons/Block';
import PaginationCustom from '@components/Admin/configuration/PaginationCustom/PaginationCustom';
// import { Tooltip } from '@material-ui/core';
import { CollapseComponent, ListWork, ListWorkSchedule } from "@helpers/index";
import ArrowDropDownIcon from '@material-ui/icons/ArrowDropDown';
import ArrowDropUpIcon from '@material-ui/icons/ArrowDropUp';
import { Checkbox } from '@material-ui/core';

export default function CollapsibleTable(props) {
  const classes = useStyles();
  const {
    isLoading,
    data,
    listColumn,
    userInfo,
    handleCloneWork,
    handleChangePageList,
    pagination,
    ChangePageDetail,
    hiddenActionSearch,
    hiddenFilter,
    checkListItem,
    handleChooseOptions,
    isShow,
    addWorkOptions,
    optionsFilterWork,
    handleChangeFilterWork,
    handleChooseVisibleFilter,
    listOptionsFilter,
    dataStaff,
    defaultSelectCollapse,
    handleSearchData,
    isShowGroupBy,
    isShowIconFilter,
    hasAction,
    columns,
    handleShowData,
    isListWorkSchedule,
    isSorting,
    handleChangeSort,
    sortingColumns,
    dataExport,
    filterWork,
    isExportExcel,
    isReassigned,
    flatDisplay,
    selected,
    setSelected,
    onSelectAllClick,
    setCheckView,
  } = props;

  const [page, setPage] = useState(1);
  const [rowsPerPage, setRowsPerPage] = useState(20);
  const [isShowList, setIsShowList] = useState("standard");

  const handleChangePage = (event, newPage) => {
    setPage(newPage);
    handleChangePageList('page', newPage);
  };

  const handleChangeRowsPerPage = (event) => {
    setRowsPerPage(parseInt(event.target.value), 20);
    handleChangePageList('perPage', event.target.value);
    setPage(1);
  };

  React.useEffect(() => {
    if (pagination && page && rowsPerPage) {
      handleTotalPage();
    }
  }, [rowsPerPage, pagination, page]);
  const handleTotalPage = () => {
    let newTotalPage = Math.floor(pagination?.totalRecord / rowsPerPage);
    if (Math.floor(pagination?.totalRecord % rowsPerPage) > 0) {
      newTotalPage += 1;
    }
    return newTotalPage !== 0 ? newTotalPage : 1;
  };
  const handleChangeShow = (key) => {
    setIsShowList(key);
    setCheckView && setCheckView(key);
  };
  
  const handleSelectAllClick = (event) => {
    if (event.target.checked) {
        const newSelecteds =
            Array.isArray(data) &&
            data.length > 0 &&
            data.map((n) => {
              return {
                id:n.id,
                children:n.child_ids,
                user_id: n.user?.id, 
                started:n.started, 
                waiting_done:n.waiting_done,
                refuse_done:n.refuse_done,
                closed:n.closed,
                flag_active:n.flag_active,
                flag_reject:n.flag_reject,
                flag_cancel:n.flag_cancel,
                name:n.name, 
              }
            });
        setSelected(newSelecteds);
        return;
    }
    setSelected([]);
};

  const listShow = listColumn.filter((item) => item.key !== 'expand')

  const isSelected = (name) => (flatDisplay ? selected.map(e=>e.id) : selected)?.indexOf(name) !== -1;

  return (
    <>
      {isShow && (
        <div className={classes?.collapseActions}>
          <CollapseComponent
            hiddenActionSearch={hiddenActionSearch}
            hiddenFilter={hiddenFilter}
            isShowList={isShowList}
            setIsShowList={setIsShowList}
            handleChangePage={handleChangePage}
            dataOptions={listShow}
            checkListItem={checkListItem}
            handleChooseOptions={handleChooseOptions}
            hiddenCollapse={!isShow}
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
            isSorting={isSorting}
            handleChangeShow ={handleChangeShow }
            dataExport={dataExport}
            filterWork={filterWork}
            isExportExcel={isExportExcel}
            isReassigned={isReassigned}
            flatDisplay={flatDisplay}
            selected={selected}
            setSelected={setSelected}
            setCheckView={setCheckView}
          />
        </div>
      )}
      {isShowList === "standard" || isShowList === 'flat' ? (
        <Box sx={{ width: '100%' }} className={classes.boxRoot}>
          <TableContainer
            className={classes.tableContainer}
            classes={{ root: classes.customTableContainer }}
          >
            <Table stickyHeader aria-label="sticky table" className={classes.Table}>
              <TableHead className={classes.TableHead}>
                <TableRow className={classes.TableRowHeader}>
                  {columns.map((item, index) => {
                    return (
                      <TableCell
                        key={index}
                        width={item?.width}
                        style={{ minWidth: item?.minWidth, maxWidth: item?.maxWidth }}
                      >
                        {isShowList === 'flat' && index === 0 &&
                          <Checkbox
                            // className={classes.checkBoxSelected}
                            indeterminate={selected.length > 0 && selected.length < data.length}
                            checked={Array.isArray(data) &&
                              data.length && data.length === selected.length}
                            onChange={handleSelectAllClick}
                            inputProps={{
                                "aria-label": "select all desserts",
                            }}
                            sx={{
                                "& .MuiSvgIcon-root": { fontSize: 24 },
                                color: "#B3B3B3",
                                "&.Mui-checked": {
                                    color: "#4F4F4F",
                                },
                                "& .MuiCheckbox-indeterminate": {
                                    color: "#4F4F4F !important",
                                    background: "#4F4F4F !important",
                                },
                            }}
                          />}
                        {isSorting === true ?
                        <div style={{
                          display: 'flex', alignItems: 'center'}}>
                            {item.title}
                          {defaultSelectCollapse?.sort_by !== item?.id
                            && sortingColumns && sortingColumns.indexOf(item.id) >= 0 &&
                            <img style={{
                              marginLeft: 3,
                              width: 9, height: 10, cursor: 'pointer'
                            }} src={icons?.iconSort}
                              onClick={
                                () => handleChangeSort({ ...defaultSelectCollapse ,sort_by: item.id, flag_sort: 'desc', sort: item.id + ' desc'})}
                            />
                           } 
                          {defaultSelectCollapse?.sort_by === item?.id
                            ? defaultSelectCollapse?.flag_sort == 'asc'
                              ? <ArrowDropUpIcon
                                className={classes?.iconArrow}
                                onClick={
                                  () => handleChangeSort({...defaultSelectCollapse,flag_sort: "", sort_by: "", sort: "create_date desc" })}
                              />
                              : <ArrowDropDownIcon
                                className={classes?.iconArrow}
                                onClick={
                                  () => handleChangeSort({...defaultSelectCollapse ,sort_by: item.id, flag_sort: 'asc', sort: item.id + ' asc'})}
                              />
                            : <div className={classes.div} />}
                        </div> : item.title}
                      </TableCell>
                    );
                  })}
                </TableRow>
              </TableHead>
              <TableBody className={classes.TableBody}>
                {!isLoading && (
                  <>
                    {data.map((row,index) => {
                      const isItemSelected = isSelected(row.id);
                      const labelId = `enhanced-table-checkbox-${index}`;
                      return (
                        handleShowData ? handleShowData({ row, listColumn, userInfo, handleCloneWork, ChangePageDetail, isShowList,isItemSelected }) : null
                      )
                    }
                      // <Row
                      //   key={row.key}
                      //   row={row}
                      //   listColumn={listColumn}
                      //   userInfo={userInfo}
                      //   handleCloneWork={handleCloneWork}
                      //   ChangePageDetail={ChangePageDetail}
                      // />
                    )}
                  </>
                )}
              </TableBody>
            </Table>
            {isLoading === true ? (
              <Box
                sx={{
                  display: 'flex',
                  justifyContent: 'center',
                  width: '100%',
                  height: 200,
                  alignItems: 'center',
                }}
              >
                <CircularProgress />
              </Box>
            ) 
            : (<PaginationCustom
                  handleChangePage={handleChangePage}
                  totalRecord={pagination?.totalRecord}
                  handleChangeRowsPerPage={handleChangeRowsPerPage}
                  page={page}
                  rowsPerPage={rowsPerPage}
                  count={handleTotalPage()}
                  defaultValue={pagination?.defaultValue}
                  selected={pagination?.selected}
                />
            )}
          </TableContainer>
        </Box>
      ) : (
        isListWorkSchedule === true ?
          (
            <ListWorkSchedule
              dataList={data}
              limit={rowsPerPage}
              ChangePageDetail={ChangePageDetail}
              keyTab={defaultSelectCollapse?.filter_domain_request || "received"} />
          ) : (
            <ListWork
              dataList={data}
              limit={rowsPerPage}
              ChangePageDetail={ChangePageDetail}
              keyTab={defaultSelectCollapse?.filter_domain_request || "received"} />
          )
      )}

    </>
  );
}

const styles = {
  iconStyles: {
    width: 10,
    height: 20,
  },
};