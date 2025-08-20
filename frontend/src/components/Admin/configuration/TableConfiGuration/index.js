import { TableRow, TableSortLabel } from '@material-ui/core';
import CircularProgress from '@material-ui/core/CircularProgress';
import Box from '@mui/material/Box';
import Checkbox from '@mui/material/Checkbox';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableContainer from '@material-ui/core/TableContainer';
import TableHead from '@mui/material/TableHead';
import React, { useEffect, useState } from 'react';
import useStyles from './styles';
import { visuallyHidden } from '@mui/utils';
import PaginationCustom from '../PaginationCustom/PaginationCustom';
import { CollapseComponent, ListWork, TableComponent } from '@helpers/index';
import { useParams } from 'react-router';
import { useTranslation } from 'react-i18next';
import { colors } from '@constants/colors';

const TableConfiguration = (props) => {
    const {
        isShowPaging = true,
        columns: userColumns,
        dataList,
        disableResizeAll,
        listHideColumns,
        onClickDetail,
        disableDraggable,
        updateMyDataRow,
        useUpdateRow,
        checkListItem,
        isShow,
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
        selected,
        setSelected,
        columns,
        dataTable,
        isLoading,
        nameColumns,
        tableRow,
        handleChangePageList,
        isNotSelectedAll,
        isPaginationFE,
        filterList,
        setFilterListSort,
        filterListSort,
        sortingColumns,
        hiddenCollapse,
        ...rest
    } = props;
    const classes = useStyles();
    const [order, setOrder] = useState('asc');
    const [orderBy, setOrderBy] = useState();
    const [page, setPage] = useState(pagination?.defaultValue || 1);
    const [rowsPerPage, setRowsPerPage] = useState(20);
    const [isShowList, setIsShowList] = useState('standard');
    const [prevPage, setPrevPage] = useState(1);
    const [dataListSelect, setDataListSelect] = useState([]);
    const { id } = useParams();
    const { t } = useTranslation();

    const handleChangeShow = (key) => {
        setIsShowList(key);
    };
    function EnhancedTableHead(props) {
        const { onSelectAllClick, order, orderBy, numSelected, rowCount, onRequestSort } = props;
        const classes = useStyles();
        const createSortHandler = (property) => (event) => {
            onRequestSort(event, property);
        };
        return (
            <TableHead className={classes.TableHead}>
                <TableRow className={classes.TableRowHeader}>
                    {!isNotSelectedAll && hasCheckBox && (
                        <TableCell
                            padding='checkbox'
                            className={classes.TableCellHeader}
                            align='center'
                            style={{ borderBottom: 'none' }}
                        >
                            <Checkbox
                                className={classes.checkBoxSelected}
                                indeterminate={numSelected > 0 && numSelected < rowCount}
                                checked={rowCount > 0 && numSelected === rowCount}
                                onChange={onSelectAllClick}
                                inputProps={{
                                    'aria-label': 'select all desserts',
                                }}
                                sx={{
                                    '& .MuiSvgIcon-root': { 
                                        fontSize: 20,
                                        borderRadius: '6px',
                                        border: '2px solid',
                                        borderColor: (rowCount > 0 && numSelected === rowCount) || (numSelected > 0 && numSelected < rowCount) ? '#1976d2' : '#B3B3B3',
                                        backgroundColor: '#ffffff',
                                        width: '20px',
                                        height: '20px',
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                    },
                                    color: 'transparent',
                                    '&.Mui-checked': {
                                        color: '#1976d2',
                                        '& .MuiSvgIcon-root': {
                                            borderColor: '#1976d2',
                                            backgroundColor: '#ffffff',
                                        },
                                    },
                                    '& .MuiCheckbox-indeterminate': {
                                        color: '#1976d2',
                                        '& .MuiSvgIcon-root': {
                                            borderColor: '#1976d2',
                                            backgroundColor: '#ffffff',
                                        },
                                    },
                                    '&:hover': {
                                        backgroundColor: 'transparent',
                                        '& .MuiSvgIcon-root': {
                                            borderColor: (rowCount > 0 && numSelected === rowCount) || (numSelected > 0 && numSelected < rowCount) ? '#1976d2' : '#666666',
                                        },
                                    },
                                    padding: '4px',
                                }}
                            />
                        </TableCell>
                    )}
                    {Array.isArray(columns) &&
                        columns.length > 0 &&
                        columns.map((headCell) => {
                            return (
                                <TableCell
                                    key={headCell.id}
                                    className={classes.TableCellHeader}
                                    align='left'
                                    padding={headCell.disablePadding ? 'none' : 'normal'}
                                    sortDirection={orderBy === headCell.id ? order : false}
                                    style={{
                                        minWidth: headCell.minWidth ? headCell.minWidth : '',
                                        maxWidth: headCell.maxWidth ? headCell.maxWidth : '',
                                        position: headCell?.stickyColumn ? 'sticky' : 'unset',
                                        right: headCell?.stickyColumn ? '0' : 'unset',
                                        top: headCell?.stickyColumn ? -10 : 'unset',
                                        textAlign: headCell?.textRight ? 'right' : '',
                                    }}
                                >
                                    {sortingColumns && sortingColumns.indexOf(headCell.id) >= 0 ? (
                                        <TableSortLabel
                                            active={orderBy === headCell.id}
                                            direction={orderBy === headCell.id ? order : 'asc'}
                                            onClick={createSortHandler(headCell.id)}
                                        >
                                            {typeof headCell?.label === 'string'
                                                ? t(headCell?.label)
                                                : headCell?.label}
                                            {orderBy === headCell.id ? (
                                                <Box component='span' sx={visuallyHidden}>
                                                    {order === 'desc'
                                                        ? 'sorted descending'
                                                        : 'sorted ascending'}
                                                </Box>
                                            ) : null}
                                        </TableSortLabel>
                                    ) : (
                                        <b>
                                            {typeof headCell?.label === 'string'
                                                ? t(headCell?.label)
                                                : headCell?.label}
                                        </b>
                                    )}
                                </TableCell>
                            );
                        })}
                </TableRow>
            </TableHead>
        );
    }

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

        if (orderBy === nameColumns.funcGroup) {
            let a1 = a?.service_ids?.name.toLowerCase();
            let b1 = b?.service_ids?.name.toLowerCase();
            isSort = compareTwoValue(a1, b1);
        } else if (orderBy === nameColumns.persionCreate) {
            let a1 = a?.create_uid?.name.toLowerCase();
            let b1 = b?.create_uid?.name.toLowerCase();
            isSort = compareTwoValue(a1, b1);
        } else {
            isSort = compareTwoValue(a[orderBy], b[orderBy]);
        }

        return isSort;
    }

    function getComparator(order, orderBy) {
        return order === 'desc'
            ? (a, b) => descendingComparator(a, b, orderBy)
            : (a, b) => -descendingComparator(a, b, orderBy);
    }
    const handleRequestSort = (event, property) => {
        const newOrder = orderBy === property && order === 'asc' ? 'desc' : 'asc';
        setOrder(newOrder);
        setOrderBy(property);
        setFilterListSort({
            ...filterListSort,
            sort: property + ' ' + newOrder,
            page: page,
        });
    };

    React.useEffect(() => {
        if (!id && setSelected) {
            setSelected([]);
            if (page === prevPage) {
                setSelected(dataListSelect);
            }
        }
    }, [page]);

    React.useEffect(() => {
        if (selected && selected.length > 0 && !id) {
            setPrevPage(page);
            setDataListSelect(selected);
        }
    }, [selected]);

    const handleSelectAllClick = (event) => {
        if (event.target.checked) {
            const newSelecteds =
                Array.isArray(dataTable) && dataTable.length > 0 && dataTable.map((n) => n.id);
            setSelected(newSelecteds);
            return;
        }
        setSelected([]);
    };

    const handleClick = (event, name) => {
        const selectedIndex = selected?.indexOf(name);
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

    const isSelected = (name) => selected?.indexOf(name) !== -1;

    return (
        <div>
            {isShow && (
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
            {isShowList === 'standard' ? (
                <Box sx={{ width: '100%' }}>
                    <TableContainer
                        className={classes.tableContainer}
                        classes={{ root: classes.customTableContainer }}
                    >
                        <Table stickyHeader aria-label='sticky table' className={classes.Table}>
                            <EnhancedTableHead
                                numSelected={selected?.length}
                                order={order}
                                orderBy={orderBy}
                                onSelectAllClick={handleSelectAllClick}
                                onRequestSort={handleRequestSort}
                                rowCount={Array.isArray(dataTable) && dataTable.length}
                                columnss={columns}
                            />
                            {!isLoading && (
                                <TableBody className={classes.TableBody}>
                                    {isPaginationFE
                                        ? Array.isArray(dataTable) &&
                                          dataTable.length > 0 &&
                                          dataTable
                                              ?.slice(
                                                  (page - 1) * rowsPerPage,
                                                  (page - 1) * rowsPerPage + rowsPerPage
                                              )
                                              ?.sort(getComparator(order, orderBy))
                                              .map((item, index) => {
                                                  const isItemSelected = isSelected(item.id);
                                                  const labelId = `enhanced-table-checkbox-${index}`;
                                                  return tableRow(
                                                      item,
                                                      isItemSelected,
                                                      labelId,
                                                      handleClick,
                                                      filterList
                                                  );
                                              })
                                        : Array.isArray(dataTable) &&
                                          dataTable.length > 0 &&
                                          dataTable?.map((item, index) => {
                                              const isItemSelected = isSelected(item.id);
                                              const labelId = `enhanced-table-checkbox-${index}`;
                                              return tableRow(
                                                  item,
                                                  isItemSelected,
                                                  labelId,
                                                  handleClick,
                                                  filterList
                                              );
                                          })}
                                </TableBody>
                            )}
                        </Table>
                    </TableContainer>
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
                    ) : (
                        <>
                            {isShowPaging && (
                                <PaginationCustom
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
                        </>
                    )}
                </Box>
            ) : (
                <ListWork
                    dataList={dataTable}
                    limit={rowsPerPage}
                    ChangePageDetail={ChangePageDetail}
                    keyTab={defaultSelectCollapse?.filter_domain_request || 'received'}
                />
            )}
        </div>
    );
};

export default TableConfiguration;
