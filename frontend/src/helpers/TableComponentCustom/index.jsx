import React, { useEffect, useMemo, useState, useRef } from "react";
import {
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  Table,
  Box,
  Grid,
  Divider,
  Checkbox,
  TableContainer,
} from "@material-ui/core";
import MaUTable from "@material-ui/core/Table";
import ArrowDropDownIcon from "@material-ui/icons/ArrowDropDown";
import ArrowDropUpIcon from "@material-ui/icons/ArrowDropUp";
import {
  useTable,
  useBlockLayout,
  useResizeColumns,
  useFlexLayout,
  useSortBy,
  useFilters,
  useGlobalFilter,
  useExpanded,
  useAsyncDebounce,
  useColumnOrder,
} from "react-table";
import { colors } from "@constants/colors";
import { ProcessLoading } from "@helpers/index";
import * as _ from "lodash";
import useStyles from "./styles";
import { images, icons } from "@assets/index";
import { useSelector } from "react-redux";

const EditableCell = ({
  value: initialValue,
  row: { original },
  column: { id },
  updateMyDataRow,
}) => {
  const [value, setValue] = React.useState(initialValue);
  const classes = useStyles();
  const onChange = (e) => {
    setValue(e.target.value);
  };
  const onBlur = () => {
    updateMyDataRow(original, id, value);
  };
  React.useEffect(() => {
    setValue(initialValue);
  }, [initialValue]);

  return (
    <input
      className={classes.inputStyles}
      value={value}
      onChange={onChange}
      onBlur={onBlur}
    />
  );
};

function TableComponentCustom(props) {
  const {
    columns: userColumns,
    dataList,
    handleChangeSort,
    checkListItem: listShowColumn = [],
    disableResizeAll,
    pagination,
    loadingLocal,
    updateMyDataRow,
    useUpdateRow,
    customBackground,
    defaultSelectCollapse,
    hasCheckBox,
    numSelected,
    rowCount,
    listChoose,
    onSelectAllClick,
    onSelectClick
  } = props;
  const isLoading = useSelector((state) => state?.search?.status?.isLoading);
  const isLoadingSla = useSelector(
    (state) => state?.work?.status?.isLoadingSla
  );
  const isLoadingReport = useSelector(
    (state) => state?.report?.status?.isLoading
  );

  const classes = useStyles();
  const defaultColumn = React.useMemo(
    () =>
      useUpdateRow
        ? {
            minWidth: 200,
            width: 200,
            Cell: EditableCell,
          }
        : {
            minWidth: 200,
            width: 200,
          },
    []
  );
  // let isExpanded = {};
  const [data, setData] = useState(dataList);
  useEffect(() => {
    setData(dataList);
  }, [dataList]);

  const {
    getTableProps,
    getTableBodyProps,
    headerGroups,
    rows,
    allColumns,
    prepareRow,
    setColumnOrder,
    setHiddenColumns,
    visibleColumns,
    state: { expanded },
  } = useTable(
    {
      columns: userColumns,
      data,
      defaultColumn,
      reorderData,
      initialState: {
        // expanded:isExpanded
      },
      autoResetHiddenColumns: false,
      updateMyDataRow,
    },
    disableResizeAll ? "" : useResizeColumns,
    disableResizeAll ? "" : useBlockLayout,
    useGlobalFilter,
    useSortBy,
    useColumnOrder,
    useExpanded
  );

  useEffect(() => {
    if (listShowColumn && Array.isArray(listShowColumn)) {
      const newData = allColumns
        .map((o) => o.id)
        .filter(
          (item) => listShowColumn.findIndex((col) => col?.value == item) == -1
        );
      setHiddenColumns(newData);
    }
  }, [listShowColumn]);

  const reorderData = (startIndex, endIndex) => {
    const newData = [...data];
    const [movedRow] = newData.splice(startIndex, 1);
    newData.splice(endIndex, 0, movedRow);
    setData(newData);
  };

  const reorderDataHeader = (startIndex, endIndex) => {
    const newData = allColumns
      .map((o) => o.id)
      .filter((item) => !listShowColumn.includes(item));
    const [movedRow] = newData.splice(startIndex, 1);
    newData.splice(endIndex, 0, movedRow);
    setColumnOrder(newData);
  };

  const checkStickyColumn = (key, column) => {
    switch (key) {
      case "actions":
      case "stt":
      case "name_code":
        return true;

      default:
        return false;
    }
  };

  const checkPositionLeftColumn = (key) => {
    switch (key) {
      case "name_request":
      case "user_name":
      case "create_by_name":
      case "departmentName":
      case "request_text":
      case "author_department":
      case "created_by_user":
      case "partner_department":
      case "s_user_id":
      case "assign_department":
      case "user":
      case "approved_user":
      case "service":
      case "type":
      case "partner":
        return true;

      default:
        return false;
    }
  };

  const checkLoading = () => {
    // if (customBackground) {
    //   return isLoadingSla || isLoadingReport || loadingLocal;
    // } else {
    //   return isLoading;
    // } //comment
    return false;
  };
  //
  return (
    <Grid
      container
      style={{
        display: "flex",
        flexDirections: "column",
        justifyContent: "center",
        alignItems: "center",
      }}
    >
      <TableContainer classes={{ root: classes.customTableContainer }}>
     
        <Table stickyHeader aria-label="sticky table">
          <TableHead>
          
            {headerGroups.map((headerGroup, index) => (
              <TableRow
                key={index}
                {...headerGroup.getHeaderGroupProps()}
                // ref={droppableProvided.innerRef}
                className={classes.TableRowHeader}
              >
                {hasCheckBox &&
                  <TableCell
                        padding="checkbox"
                        className={classes.TableCellHeader}
                  align="center"
                    style={{
                    minWidth: 42,
                    position: "sticky",
                    top: 0
                  }}
                    >
                        <Checkbox
                            className={classes.checkBoxSelected}
                            indeterminate={listChoose.length > 0 && listChoose.length < dataList.lengthss}
                            checked={listChoose.length > 0 && listChoose.length === dataList.length}
                            onChange={onSelectAllClick}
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
                        />
                    </TableCell>}
                {headerGroup.headers.map((column, index) => (
                  <TableCell
                    key={column?.id}
                    align="center"
                    // {...column.getHeaderProps
                    // (column.getSortByToggleProps())
                    // }
                    className={classes.TableCellHeader}
                    style={{
                      minWidth: 42,
                      position: "sticky",
                      top: 0
                    }}
                  >
                    <div
                      style={{
                        display: "flex",
                        alignItems: "center",
                        justifyContent: checkPositionLeftColumn(column?.id)
                          ? "flex-start"
                          : "center",
                      }}
                    >
                      {column.render("Header")}
                      {defaultSelectCollapse?.sort_by !== column?.id &&
                        (column?.id == "name_request" ||
                          column?.id == "state" ||
                          column?.id == "deadline_date" ||
                          column?.id == "bas_limit_time" ||
                          column?.id == "process" ||
                          column?.id == "user_name" ||
                          column?.id == "create_by_name") &&
                        !customBackground && (
                          <img
                            style={{
                              marginLeft: 3,
                              width: 9,
                              height: 10,
                              cursor: "pointer",
                            }}
                            src={icons?.iconSort}
                            onClick={() =>
                              handleChangeSort("sortBy", {
                                flag_sort: "desc",
                                sort_by: column?.id,
                              })
                            }
                          />
                        )}
                      {defaultSelectCollapse?.sort_by === column?.id &&
                      !customBackground ? (
                        defaultSelectCollapse?.flag_sort == "asc" ? (
                          <ArrowDropUpIcon
                            className={classes?.iconArrow}
                            onClick={() =>
                              handleChangeSort("sortBy", {
                                flag_sort: false,
                                sort_by: false,
                              })
                            }
                          />
                        ) : (
                          <ArrowDropDownIcon
                            className={classes?.iconArrow}
                            onClick={() =>
                              handleChangeSort("sortBy", {
                                flag_sort: "asc",
                                sort_by: column?.id,
                              })
                            }
                          />
                        )
                      ) : (
                        <div className={classes.div} />
                      )}
                    </div>
                  </TableCell>
                ))}
              </TableRow>
            ))}
          </TableHead>
          {!checkLoading() && (
            <TableBody {...getTableBodyProps()} className={classes.TableBody}>
              {rows.map((row, index) => {
                prepareRow(row);
                const rowProps = row.getRowProps();
                return (
                  <TableRow
                    key={row.original.id}
                    {...rowProps}
                    role="checkbox"
                    // ref={providedDraggable.innerRef}
                    // isDragging={snapshot.isDragging}
                    className={classes.TableRowData}
                  >
                    {hasCheckBox && (
                      <TableCell
                        padding="checkbox"
                        // className={classes.TableCellHeader}
                        align="center"
                        style={{ borderBottom: "none" }}
                        width={42}
                        component="th"
                      >
                        <Checkbox
                          onChange={(e) => onSelectClick(e, row)}
                          inputProps={{
                            "aria-label": "select all desserts",
                          }}
                          checked={listChoose.includes(row.original.id)}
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
                        />
                      </TableCell>
                    )}
                    {row.cells.map((cell, index) => {
                      return (
                        <TableCell
                          {...cell.getCellProps()}
                          key={index}
                          className={classes.TableCellBody}
                          classes={{ root: classes?.TableCellBody?.root }}
                          style={{
                            position: "sticky",
                            top: 0,
                            backgroundColor: customBackground
                              ? customBackground
                              : colors?.white,
                          }}
                          align={
                            checkPositionLeftColumn(cell?.column?.id)
                              ? "left"
                              : "center"
                          }
                        >
                          {cell.render("Header") === "STT"
                            ? _.toNumber(row.id) +
                              1 +
                              (pagination?.page - 1) * pagination?.limit
                            : cell.render("Cell")}
                        </TableCell>
                      );
                    })}
                  </TableRow>
                );
              })}
            </TableBody>
          )}
        </Table>
        {/* </MaUTable> */}
        </TableContainer>
      <Box
        style={{
          width: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          paddingTop: 20,
        }}
      >
        <ProcessLoading isLoading={checkLoading()} />
      </Box>
      {!checkLoading() &&
        dataList &&
        Array.isArray(dataList) &&
        dataList.length === 0 && (
          <img
            style={{
              width: 84,
              height: 75,
              marginTop: 20,
            }}
            src={images?.noData}
          />
        )} 
    </Grid>
  );
}
export default React.memo(TableComponentCustom);
