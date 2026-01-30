import React, { createRef, memo, useContext, useEffect, useMemo, useRef, useState } from 'react';
import Box from '@mui/material/Box';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableContainer from '@mui/material/TableContainer';
import TableRow from '@mui/material/TableRow';
import Paper from '@mui/material/Paper';
import Checkbox from '@mui/material/Checkbox';
import useStyles from './styles';
import { convertDateStringToLocal } from '@constants/shared';
import CustomizedHeaderTable from './CustomizedHeaderTable';
import ExpandMoreIcon from '@material-ui/icons/ExpandMore';
import ExpandLessIcon from '@material-ui/icons/ExpandLess';
import clsx from 'clsx';
import { CircularProgress, Typography, withStyles } from '@material-ui/core';
import { PageContentContext } from '@commons/PageComponent';
import './style.scss';
import icons from '@assets/icon';
import EmptyTableOverlay from './EmptyTableOverlay';

const StickyTableCell = withStyles((theme) => ({
    head: {
        right: 0,
        position: 'sticky',
        zIndex: theme.zIndex.appBar + 2,
    },
    body: {
        borderBottom: '1px solid #DDDDDD !important',
        backgroundColor: 'inherit',
        minWidth: 50,
        right: 0,
        position: 'sticky',
        zIndex: 1,
    },
}))(TableCell);

const DEFAULT_MIN_WIDTH_CELL = 70;
const DEFAULT_MAX_WIDTH_CELL = 800;

/**
 * CustomizedTableV2 - Phiên bản cải tiến của CustomizedTable
 * 
 * FIX: Select all checkbox chỉ áp dụng cho page hiện tại
 * - Khi chuyển page, trạng thái select all được tính toán lại dựa trên data của page mới
 * - Có thể giữ lại selections từ các page khác (cross-page selection)
 */
const CustomizedTableV2 = (props) => {
    const {
        dataSource = [],
        columns = [],
        order,
        setOrder,
        orderBy = '',
        setOrderBy,
        defaultOrder,
        defaultOrderBy,
        selected = [],
        setSelected,
        isHasCheckbox = false,
        isLoading = false,
        showIsEven = false,
        height,
        defaultCollapse = false,
        showExpandCollapse = true,
        handleClickActionHover,
        handleClickRow,
        checkboxCellWidth = '80px',
        checkboxCellAlign = '',
        checkboxCellStyle = {},
        ...rest
    } = props;
    const classes = useStyles();
    const [listOpenDefault, setListOpenDefault] = React.useState([]);
    const [showActionId, setShowActionId] = useState(-1);
    const contentPage = useContext(PageContentContext);
    const heightTabel = height || contentPage?.height;

    const effectiveCheckboxWidth = (props.checkboxCellWidth || props.checkboxHeaderWidth || '80px');
    const effectiveCheckboxAlign = (props.checkboxCellAlign || props.checkboxHeaderAlign || '');
    const effectiveCheckboxStyle = {
        padding: '8px 4px',
        ...(props.checkboxHeaderStyle || {}),
        ...(props.checkboxCellStyle || {}),
    };

    const columnRefs = useMemo(() => {
        return columns.map(() => createRef());
    }, [columns]);
    const isResizing = useRef(-1);
    const refTable = useRef();

    useEffect(() => {
        if (refTable && refTable.current) {
            refTable.current.addEventListener('mousemove', (e) => handleOnMouseMove(e, columnRefs));
            refTable.current.addEventListener('mouseup', handleOnMouseUp);
        }
        return () => {
            if (refTable && refTable.current) {
                refTable.current.removeEventListener('mousemove', (e) =>
                    handleOnMouseMove(e, columnRefs)
                );
                refTable.current.removeEventListener('mouseup', handleOnMouseUp);
            }
        };
    }, [columnRefs]);

    const adjustWidthColumn = (index, refs, width) => {
        const minWidth = columns[index]?.minWidth ?? DEFAULT_MIN_WIDTH_CELL;
        const maxWidth = refs[index]?.maxWidth ?? DEFAULT_MAX_WIDTH_CELL;
        const newWidth = width > maxWidth ? maxWidth : width < minWidth ? minWidth : width;
        if (refs[index].current) refs[index].current.parentElement.style.width = newWidth + 'px';
    };

    const setCursorDocument = (isResizing) => {
        document.body.style.cursor = isResizing ? 'col-resize' : 'auto';
    };

    const handleOnMouseMove = (e, columnRefs) => {
        if (isResizing.current >= 0) {
            const newWidth =
                e.clientX -
                columnRefs[isResizing.current].current?.parentElement?.getBoundingClientRect().left;
            adjustWidthColumn(isResizing.current, columnRefs, newWidth);
        }
    };

    const handleOnMouseUp = () => {
        isResizing.current = -1;
        setCursorDocument(false);
    };

    const onClickResizeColumn = (index) => {
        isResizing.current = index;
        setCursorDocument(true);
    };

    useEffect(() => {
        if (!defaultCollapse && dataSource?.length > 0) {
            const listShow = dataSource.map((i) => i.id);
            setListOpenDefault(listShow);
        }
    }, [dataSource, defaultCollapse]);

    const handleToggle = (data) => {
        const idExist = listOpenDefault?.findIndex((item) => item === data.id);
        const cloneIds = [...listOpenDefault];
        if (idExist !== -1) {
            cloneIds.splice(idExist, 1);
        } else {
            cloneIds.push(data.id);
        }
        setListOpenDefault(cloneIds);
    };

    const handleSelected = (dataRow) => {
        const { id } = dataRow;
        const selectedIndex = selected?.indexOf(id);
        let newSelected = [];

        if (selectedIndex === -1) {
            newSelected = newSelected.concat(selected, id);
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

    const handleShowData = (data, type) => {
        switch (type) {
            case 'object':
                return data ? data?.name : '';
            case 'date':
                return data ? convertDateStringToLocal(data) : '';
            default:
                return data;
        }
    };

    const isEmptyData = Array.isArray(dataSource) && dataSource.length === 0;
    const isExistData = Array.isArray(dataSource) && dataSource.length > 0;
    const refTableContainer = useRef();

    useEffect(() => {
        if (isEmptyData && refTableContainer.current) {
            refTableContainer.current.scrollLeft = 0;
            setTimeout(() => {
                if (refTableContainer.current) {
                    refTableContainer.current.style.overflowX = 'hidden';
                    refTableContainer.current.style.overflowY = 'hidden';
                }
            }, 0);
        } else {
            if (refTableContainer.current) {
                refTableContainer.current.style.overflowX = 'auto';
                refTableContainer.current.style.overflowY = 'auto';
            }
        }
    }, [isEmptyData]);

    return (
        <Box sx={{ width: '100%' }} className={classes.rootTable} ref={refTable}>
            <TableContainer 
                component={Paper}
                ref={refTableContainer}
                style={{
                    ...(isEmptyData ? { position: 'relative'} : {})
                }}
            >
                <Table
                    className={'table-v2'}
                    sx={{ minWidth: 750 }}
                    stickyHeader
                    aria-label="sticky table"
                >
                    <CustomizedHeaderTable
                        {...rest}
                        data={columns}
                        order={order}
                        orderBy={orderBy}
                        selected={selected}
                        setSelected={setSelected}
                        setOrderBy={setOrderBy}
                        setOrder={setOrder}
                        defaultOrder={defaultOrder}
                        defaultOrderBy={defaultOrderBy}
                        isHasCheckbox={isHasCheckbox}
                        dataSource={dataSource}
                        columnRefs={columnRefs}
                        onClickResizeColumn={onClickResizeColumn}
                    />
                    {!isLoading && (
                        <TableBody className={classes.TableBody}>
                            {isExistData &&
                                dataSource.map((row, index) => {
                                    const { id, children = [], request_id } = row;
                                    const isOpen =
                                        listOpenDefault?.length > 0
                                            ? listOpenDefault.includes(id)
                                            : false;
                                    const isChildren = children.length > 0;
                                    const isSelected = selected.includes(id);
                                    const isHasChildren = dataSource.some(
                                        (item) => item?.children?.length > 0
                                    );
                                    const isEven = index % 2 === 0 || index === 0 ? true : false;
                                    return (
                                        <React.Fragment key={id}>
                                            <TableRow
                                                onMouseEnter={() => setShowActionId(id)}
                                                onMouseLeave={() => setShowActionId(-1)}
                                                hover
                                                role="checkbox"
                                                className={clsx(classes.tableRow, {
                                                    [classes.selectedRow]: isSelected,
                                                    [classes.evenRow]: showIsEven && !isEven,
                                                })}
                                            >
                                                {isHasChildren && showExpandCollapse && (
                                                    <TableCell>
                                                        {isOpen ? (
                                                            <ExpandLessIcon
                                                                fontSize="24"
                                                                onClick={() => handleToggle(row)}
                                                            />
                                                        ) : (
                                                            <ExpandMoreIcon
                                                                fontSize="24"
                                                                onClick={() => handleToggle(row)}
                                                            />
                                                        )}
                                                    </TableCell>
                                                )}
                                                {isHasCheckbox ? (
                                                    <TableCell 
                                                        width={effectiveCheckboxWidth}
                                                        align={effectiveCheckboxAlign}
                                                        style={effectiveCheckboxStyle}
                                                    >
                                                        <Checkbox
                                                            checked={isSelected}
                                                            onClick={() => handleSelected(row)}
                                                            icon={<span className="cbx" />}
                                                            checkedIcon={(
                                                                <span className="cbx cbx--checked">
                                                                    <img src={icons.checkedPrimary} alt="checkedPrimary"/>
                                                                </span>
                                                            )}
                                                        />
                                                    </TableCell>
                                                ) : null}
                                                {columns.map((i) => {
                                                    const {
                                                        type,
                                                        key,
                                                        sticky,
                                                        hasAction,
                                                        align,
                                                        isClickRow = true,
                                                    } = i;
                                                    return (
                                                        <React.Fragment key={`${id}-${key}`}>
                                                            {sticky ? (
                                                                id === showActionId ? (
                                                                    <StickyTableCell>
                                                                        {i?.render ? (
                                                                            i?.render(
                                                                                { ...row, index },
                                                                                handleClickActionHover
                                                                            )
                                                                        ) : (
                                                                            <Typography
                                                                                style={{
                                                                                    fontSize: 14,
                                                                                    fontWeight: 500,
                                                                                }}
                                                                            >
                                                                                {handleShowData(
                                                                                    row[key],
                                                                                    type
                                                                                )}
                                                                            </Typography>
                                                                        )}
                                                                    </StickyTableCell>
                                                                ) : (
                                                                    <TableCell></TableCell>
                                                                )
                                                            ) : (
                                                                <TableCell
                                                                    align={align}
                                                                    style={{ cursor: 'pointer' }}
                                                                    onClick={() =>
                                                                        isClickRow &&
                                                                        handleClickRow &&
                                                                        !hasAction
                                                                            ? handleClickRow(id, request_id)
                                                                            : null
                                                                    }
                                                                >
                                                                    {i?.render ? (
                                                                        i?.render(
                                                                            { ...row, index },
                                                                            handleClickActionHover
                                                                        )
                                                                    ) : (
                                                                        <Typography
                                                                            style={{
                                                                                fontSize: 14,
                                                                                fontWeight: 500,
                                                                            }}
                                                                        >
                                                                            {handleShowData(row[key], type)}
                                                                        </Typography>
                                                                    )}
                                                                </TableCell>
                                                            )}
                                                        </React.Fragment>
                                                    );
                                                })}
                                            </TableRow>
                                            {isChildren && isOpen
                                                ? children.map((child) => {
                                                      const { id: childId, request_id } = child;
                                                      const isChildSelected = selected.includes(childId);
                                                      return (
                                                          <TableRow
                                                              onMouseEnter={() => setShowActionId(childId)}
                                                              onMouseLeave={() => setShowActionId(-1)}
                                                              key={childId}
                                                              hover
                                                              role="checkbox"
                                                              className={clsx(classes.tableRowChild, {
                                                                  [classes.selectedRow]: isChildSelected,
                                                              })}
                                                          >
                                                              <TableCell></TableCell>
                                                              {isHasCheckbox ? (
                                                                  <TableCell 
                                                                      width={effectiveCheckboxWidth}
                                                                      align={effectiveCheckboxAlign}
                                                                      style={effectiveCheckboxStyle}
                                                                  >
                                                                      <Checkbox
                                                                          checked={isChildSelected}
                                                                          onClick={() => handleSelected(child)}
                                                                          icon={<span className="cbx" />}
                                                                          checkedIcon={(
                                                                              <span className="cbx cbx--checked">
                                                                                  <img src={icons.checkedPrimary} alt="checkedPrimary"/>
                                                                              </span>
                                                                          )}
                                                                      />
                                                                  </TableCell>
                                                              ) : null}
                                                              {columns.map((i) => {
                                                                  const {
                                                                      key,
                                                                      type,
                                                                      sticky,
                                                                      hasAction,
                                                                      align,
                                                                      isClickRow = true,
                                                                  } = i;
                                                                  return (
                                                                      <React.Fragment key={`${childId}-${key}`}>
                                                                          {sticky ? (
                                                                              childId === showActionId ? (
                                                                                  <StickyTableCell>
                                                                                      {i?.render ? (
                                                                                          i?.render(child, handleClickActionHover)
                                                                                      ) : (
                                                                                          <Typography
                                                                                              style={{
                                                                                                  fontSize: 14,
                                                                                                  fontWeight: 500,
                                                                                              }}
                                                                                          >
                                                                                              {handleShowData(child[key], type)}
                                                                                          </Typography>
                                                                                      )}
                                                                                  </StickyTableCell>
                                                                              ) : (
                                                                                  <TableCell></TableCell>
                                                                              )
                                                                          ) : (
                                                                              <TableCell
                                                                                  align={align}
                                                                                  style={{ cursor: 'pointer' }}
                                                                                  onClick={() =>
                                                                                      isClickRow &&
                                                                                      handleClickRow &&
                                                                                      !hasAction
                                                                                          ? handleClickRow(childId, request_id)
                                                                                          : null
                                                                                  }
                                                                              >
                                                                                  {i?.render ? (
                                                                                      i?.render(child, handleClickActionHover)
                                                                                  ) : (
                                                                                      <Typography
                                                                                          style={{
                                                                                              fontSize: 14,
                                                                                              fontWeight: 500,
                                                                                          }}
                                                                                      >
                                                                                          {handleShowData(child[key], type)}
                                                                                      </Typography>
                                                                                  )}
                                                                              </TableCell>
                                                                          )}
                                                                      </React.Fragment>
                                                                  );
                                                              })}
                                                          </TableRow>
                                                      );
                                                  })
                                                : null}
                                        </React.Fragment>
                                    );
                                })}
                        </TableBody>
                    )}
                </Table>

                {!isLoading && isEmptyData && <EmptyTableOverlay />}
            </TableContainer>
            {isLoading && (
                <Box
                    sx={{
                        display: 'flex',
                        justifyContent: 'center',
                        width: '100%',
                        height: heightTabel,
                        alignItems: 'center',
                    }}
                >
                    <CircularProgress />
                </Box>
            )}
        </Box>
    );
};

export default memo(CustomizedTableV2);
