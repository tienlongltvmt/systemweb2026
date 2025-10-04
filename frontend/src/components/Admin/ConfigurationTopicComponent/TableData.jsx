import * as React from "react";
import PropTypes from "prop-types";
import Box from "@mui/material/Box";
import Table from "@mui/material/Table";
import TableBody from "@mui/material/TableBody";
import TableCell from "@mui/material/TableCell";
import TableContainer from "@mui/material/TableContainer";
import TableHead from "@mui/material/TableHead";
import TablePagination from "@mui/material/TablePagination";
import TableRow from "@mui/material/TableRow";
import { useSelector } from "react-redux";
import useStyles from "./styles";
import Paper from "@mui/material/Paper";
import Checkbox from "@mui/material/Checkbox";
import DeleteIcon from "@material-ui/icons/Delete";
import EditOutlinedIcon from "@material-ui/icons/EditOutlined";
import { visuallyHidden } from "@mui/utils";
import { TableSortLabel } from "@mui/material";
import { CircularProgress } from "@material-ui/core";


const nameIdHeaderCell = {
  name: 'name',
  code: 'code',
  funcGroup: 'funcGroup',
  effect: 'effect',
  active: 'active',
  action: 'action'
}
const headCells = [
  {
    id: nameIdHeaderCell.name,
    numeric: true,
    disablePadding: false,
    label: "Tên chức năng nhiệm vụ",
  },
  {
    id: nameIdHeaderCell.code,
    numeric: false,
    disablePadding: true,
    label: "Mã",
  },
  {
    id: nameIdHeaderCell.funcGroup,
    numeric: true,
    disablePadding: false,
    label: "Nhóm chức năng",
  },
  {
    id: nameIdHeaderCell.effect,
    numeric: true,
    disablePadding: false,
    label: "Hiệu lực",
  },
  {
    id: nameIdHeaderCell.active,
    numeric: true,
    disablePadding: false,
    label: "Trạng thái",
  },
  {
    id: nameIdHeaderCell.action,
    numeric: true,
    disablePadding: false,
    label: "Hành động",
  },
];

function EnhancedTableHead(props) {
  const {
    onSelectAllClick,
    order,
    orderBy,
    numSelected,
    rowCount,
    onRequestSort,
  } = props;
  const createSortHandler = (property) => (event) => {
    onRequestSort(event, property);
  };
  const classes = useStyles();

  return (
    <TableHead>
      <TableRow className={classes.TableRowHeader}>
        <TableCell padding="checkbox" className={classes.TableCellHeader}>
          <Checkbox
            color="primary"
            indeterminate={numSelected > 0 && numSelected < rowCount}
            checked={rowCount > 0 && numSelected === rowCount}
            onChange={onSelectAllClick}
            inputProps={{
              "aria-label": "select all desserts",
            }}
          />
        </TableCell>
        {headCells.map((headCell) => {
          return <TableCell
            key={headCell.id}
            className={classes.TableCellHeader}
            key={headCell.id}
            align="left"
            padding={headCell.disablePadding ? "none" : "normal"}
            sortDirection={orderBy === headCell.id ? order : false}
          >
            <TableSortLabel
              active={orderBy === headCell.id}
              direction={orderBy === headCell.id ? order : 'asc'}
              onClick={createSortHandler(headCell.id)}
            >
              {headCell.label}
              {orderBy === headCell.id ? (
                <Box component="span" sx={visuallyHidden}>
                  {order === 'desc' ? 'sorted descending' : 'sorted ascending'}
                </Box>
              ) : null}
            </TableSortLabel>

          </TableCell>
        }
        )}
      </TableRow>
    </TableHead>
  );
}

EnhancedTableHead.propTypes = {
  numSelected: PropTypes.number.isRequired,
  onRequestSort: PropTypes.func.isRequired,
  onSelectAllClick: PropTypes.func.isRequired,
  order: PropTypes.oneOf(["asc", "desc"]).isRequired,
  orderBy: PropTypes.string.isRequired,
  rowCount: PropTypes.number.isRequired,
};

export default function EnhancedTable() {
  const [order, setOrder] = React.useState("asc");
  const [orderBy, setOrderBy] = React.useState();
  const [selected, setSelected] = React.useState([]);
  const [page, setPage] = React.useState(0);
  const [dense, setDense] = React.useState(false);
  const [rowsPerPage, setRowsPerPage] = React.useState(20);
  const dataConfigurationTopic = useSelector(
    (state) => state?.configTopic?.listConfigurationTopic
  );
  const isLoadingList = useSelector(
    (state) => state?.configTopic?.status?.isLoading
  );
  const classes = useStyles();

  function compareTwoValue(a, b) {
    if (b < a) {
      return -1;
    }
    if (b > a) {
      return 1;
    }
    return 0;
  }
  function descendingComparator(a, b, orderBy) {
    let isSort;

    if (orderBy === nameIdHeaderCell.funcGroup) {
      let a1 = a.service_ids.name;
      let b1 = b.service_ids.name;
      isSort = compareTwoValue(a1, b1);
    } else if (orderBy === nameIdHeaderCell.effect) {
      let a2 = `${a?.from_active}~${a?.to_active}`;
      let b2 = `${b?.from_active}~${b?.to_active}`;
      isSort = compareTwoValue(a2, b2);
    } else {
      isSort = compareTwoValue(a[orderBy], b[orderBy]);
    }

    return isSort;

  }

  function getComparator(order, orderBy) {
    return order === "desc"
      ? (a, b) => descendingComparator(a, b, orderBy)
      : (a, b) => -descendingComparator(a, b, orderBy);
  }
  const handleRequestSort = (event, property) => {
    const isAsc = orderBy === property && order === "asc";
    setOrder(isAsc ? "desc" : "asc");
    setOrderBy(property);
  };


  const handleSelectAllClick = (event) => {
    if (event.target.checked) {
      const newSelecteds =
        Array.isArray(dataConfigurationTopic) &&
        dataConfigurationTopic.length > 0 &&
        dataConfigurationTopic.map((n) => n.id);
      setSelected(newSelecteds);
      return;
    }
    setSelected([]);
  };

  const handleClick = (event, name) => {
    const selectedIndex = selected.indexOf(name);
    let newSelected = [];

    if (selectedIndex === -1) {
      newSelected = newSelected.concat(selected, name);
    } else if (selectedIndex === 0) {
      newSelected = newSelected.concat(selected.slice(1));
    } else if (selectedIndex === selected.length - 1) {
      newSelected = newSelected.concat(selected.slice(0, -1));
    } else if (selectedIndex > 0) {
      newSelected = newSelected.concat(
        selected.slice(0, selectedIndex),
        selected.slice(selectedIndex + 1)
      );
    }

    setSelected(newSelected);
  };

  const handleChangePage = (event, newPage) => {
    setPage(newPage);
  };

  const handleChangeRowsPerPage = (event) => {
    setRowsPerPage(parseInt(event.target.value, 10));
    setPage(0);
  };

  const handleChangeDense = (event) => {
    setDense(event.target.checked);
  };

  const isSelected = (name) => selected.indexOf(name) !== -1;

  // Avoid a layout jump when reaching the last page with empty rows.
  const emptyRows =
    page > 0
      ? Math.max(0, (1 + page) * rowsPerPage - dataConfigurationTopic.length)
      : 0;
  return (
    <Box sx={{ width: "100%" }}>
      {isLoadingList ? <CircularProgress style={{ marginLeft: '50%', marginTop: '2rem' }} /> : <Paper sx={{ width: "100%", mb: 2 }}>
        <TableContainer>
          <Table
            stickyHeader
            aria-label="sticky table"
            className={classes.Table}
          >
            <EnhancedTableHead
              numSelected={selected.length}
              order={order}
              orderBy={orderBy}
              onSelectAllClick={handleSelectAllClick}
              onRequestSort={handleRequestSort}
              rowCount={
                Array.isArray(dataConfigurationTopic) &&
                dataConfigurationTopic.length
              }
            />
            <TableBody className={classes.TableBody}>
              {Array.isArray(dataConfigurationTopic) &&
                dataConfigurationTopic.length > 0 &&
                (rowsPerPage > 0
                  ? dataConfigurationTopic?.sort(getComparator(order, orderBy)).slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage)
                  : dataConfigurationTopic.length
                ).map((item, index) => {
                  const isItemSelected = isSelected(item.id);
                  const labelId = `enhanced-table-checkbox-${index}`;
                  return (
                    <TableRow
                      className={classes.TableRowData}
                      hover
                      onClick={(event) => handleClick(event, item.id)}
                      role="checkbox"
                      aria-checked={isItemSelected}
                      tabIndex={-1}
                      selected={isItemSelected}
                    >
                      <TableCell padding="checkbox">
                        <Checkbox
                          color="primary"
                          checked={isItemSelected}
                          inputProps={{
                            "aria-labelledby": labelId,
                          }}
                        />
                      </TableCell>
                      <TableCell width="20%" align="left" component="th" id={labelId}>{item?.name}</TableCell>
                      <TableCell align="left">{item?.code}</TableCell>
                      <TableCell align="left">{item?.service_ids.name}</TableCell>
                      <TableCell align="left">{item?.from_active}~{item?.to_active}</TableCell>
                      <TableCell align="left">
                        {
                          item?.active == true ? <p className={classes.statusActionValidated}>Hiệu lực</p>
                            : <p className={classes.statusActionExpire}>Hết hiệu lực</p>
                        }
                      </TableCell>
                      <TableCell align="left">
                        <EditOutlinedIcon />

                        <DeleteIcon onClick={() => setIdDelete(item.id)} />
                      </TableCell>
                    </TableRow>
                  );
                })}
              {emptyRows > 0 && (
                <TableRow
                  style={{
                    height: (dense ? 33 : 53) * emptyRows,
                  }}
                >
                  <TableCell colSpan={6} />
                </TableRow>
              )}
            </TableBody>
          </Table>
        </TableContainer>
        <TablePagination
          rowsPerPageOptions={[20, 50, 100]}
          component="div"
          count={dataConfigurationTopic.length || 0}
          rowsPerPage={rowsPerPage}
          page={page}
          onPageChange={handleChangePage}
          onRowsPerPageChange={handleChangeRowsPerPage}
        />
      </Paper>}
    </Box>
  );
}