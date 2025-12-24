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
import ChevronRightIcon from '@material-ui/icons/ChevronRight';
import clsx from 'clsx';
import { CircularProgress, Typography, withStyles, TableHead } from '@material-ui/core';
import { PageContentContext } from '@commons/PageComponent';
import './style.scss';
import icons from '@assets/icon';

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
        // fix bug icon hover đè lên header
        zIndex: 1,
    },
}))(TableCell);

const DEFAULT_MIN_WIDTH_CELL = 70;
const DEFAULT_MAX_WIDTH_CELL = 800;

const CustomizedGroupTable = (props) => {
    const {
        dataSource = [],
        columns = [],
        order,
        setOrder,
        orderBy = '',
        setOrderBy,
        selected = [],
        setSelected,
        isHasCheckbox = false,
        isLoading = false,
        showIsEven = false, // nếu có sẽ là chế độ đan xen màu
        height, // set height cho table
        defaultCollapse = false, // mặc định là sẽ không collapse
        showExpandCollapse = true,
        hideExpandIcon = false, // ẩn hoàn toàn icon expand/collapse
        childrenColumns = [],
        showChildrenHeader = true, // hiển thị header cho bảng con
        // Callback
        handleClickActionHover, // Sử dụng trong màn danh sách công việc chờ đánh giá, chỗ khác không cần truyền
        handleClickRow, // call back khi click vào 1 row,
        // Customizable props for body checkbox cells
        checkboxCellWidth = '80px',
        checkboxCellAlign = '',
        checkboxCellStyle = {},
        styleScrollX,
        ...rest
    } = props;
    const classes = useStyles({ styleScrollX });
    const [listOpenDefault, setListOpenDefault] = React.useState([]);
    const [showActionId, setShowActionId] = useState(-1);
    const contentPage = useContext(PageContentContext);
    const heightTabel = height || contentPage?.height;



    // Inherit header checkbox props by default if body-specific ones are not provided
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

    // Tính tổng minWidth của các cột children để đảm bảo có thể scroll ngang
    const totalChildrenMinWidth = useMemo(() => {
        if (!Array.isArray(childrenColumns) || childrenColumns.length === 0) return 0;
        try {
            return childrenColumns.reduce((sum, col) => {
                const min = typeof col?.minWidth === 'number' ? col.minWidth : DEFAULT_MIN_WIDTH_CELL;
                return sum + min;
            }, 0);
        } catch (e) {
            return 0;
        }
    }, [childrenColumns]);

    const totalParentMinWidth = useMemo(() => {
        if (!Array.isArray(columns) || columns.length === 0) return 0;
        return columns.reduce((sum, col) => {
            const min = typeof col?.minWidth === 'number' ? col.minWidth : DEFAULT_MIN_WIDTH_CELL;
            return sum + min;
        }, 0);
    }, [columns]);

    // Include widths for optional expand and checkbox columns to ensure correct overflow behavior
    const expandColWidth = useMemo(() => {
        return showExpandCollapse && !hideExpandIcon ? 56 : 0; // default icon cell width
    }, [showExpandCollapse, hideExpandIcon]);

    const headerExtraWidth = useMemo(() => {
        const checkboxWidthNumber = typeof effectiveCheckboxWidth === 'string'
            ? parseInt(effectiveCheckboxWidth)
            : Number(effectiveCheckboxWidth || 0);
        return (isHasCheckbox ? checkboxWidthNumber : 0) + expandColWidth;
    }, [effectiveCheckboxWidth, isHasCheckbox, expandColWidth]);

    // Có ít nhất một dòng đang mở và có children
    const anyOpenChildren = useMemo(() => {
        if (!Array.isArray(dataSource) || dataSource.length === 0) return false;
        return dataSource.some(
            (row) => Array.isArray(row.children) && row.children.length > 0 && listOpenDefault.includes(row.id)
        );
    }, [dataSource, listOpenDefault]);

    // Danh sách id của các dòng cấp 1 có children
    const parentIdsWithChildren = useMemo(() => {
        if (!Array.isArray(dataSource)) return [];
        return dataSource
            .filter((row) => Array.isArray(row.children) && row.children.length > 0)
            .map((row) => row.id);
    }, [dataSource]);

    const isAllExpanded = useMemo(() => {
        if (parentIdsWithChildren.length === 0) return false;
        return parentIdsWithChildren.every((id) => listOpenDefault.includes(id));
    }, [parentIdsWithChildren, listOpenDefault]);

    const handleToggleAll = () => {
        if (isAllExpanded) {
            setListOpenDefault([]);
        } else {
            setListOpenDefault(parentIdsWithChildren);
        }
    };

    //Resize table
    useEffect(() => {
        if (refTable && refTable.current) {
            // loadColumnInfoLocalStorage();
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
        //saveColumnInfoLocalStorage();
        setCursorDocument(false);
    };

    const onClickResizeColumn = (index) => {
        isResizing.current = index;
        setCursorDocument(true);
    };
    //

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

    const fullColSpan = (showExpandCollapse && !hideExpandIcon ? 1 : 0) + (isHasCheckbox ? 1 : 0) + columns.length;

    return (
        <Box sx={{ width: '100%' }} className={classes.rootTable} ref={refTable}>
            <TableContainer 
                component={Paper} 
                style={{ 
                    height: !isLoading && heightTabel,
                }}
            >
                <Table
                    className={'table'}
                    sx={{ minWidth: Math.max(totalParentMinWidth, 750) }}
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
                        isHasCheckbox={isHasCheckbox}
                        dataSource={dataSource}
                        columnRefs={columnRefs}
                        onClickResizeColumn={onClickResizeColumn}
                        showExpandCollapse={showExpandCollapse}
                        hideExpandIcon={hideExpandIcon}
                        onToggleAll={handleToggleAll}
                        isAllExpanded={isAllExpanded}
                        disableResize={props.disableResize}
                    />
                    {!isLoading && Array.isArray(dataSource) && dataSource.length > 0 && (
                        <TableBody className={classes.TableBody}>
                            {dataSource.map((row, index) => {
                                    const { id, children = [], request_id } = row; //request_id dùng để redirect detail trong tab phê duyệt SLA thống kê chung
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
                                        <>
                                            <TableRow
                                                onMouseEnter={() => {
                                                    setShowActionId(id);
                                                }}
                                                onMouseLeave={() => setShowActionId(-1)}
                                                hover
                                                role="checkbox"
                                                key={id}
                                                className={clsx(classes.tableRow, {
                                                    [classes.selectedRow]: isSelected,
                                                    [classes.evenRow]: showIsEven && !isEven,
                                                }, isOpen ? 'open' : '')}
                                            >
                                                {showExpandCollapse && !hideExpandIcon && (
                                                    <TableCell>
                                                        {isChildren ? (
                                                            isOpen ? (
                                                                <ExpandLessIcon
                                                                    fontSize="24"
                                                                    onClick={() => handleToggle(row)}
                                                                    style={{ cursor: 'pointer' }}
                                                                />
                                                            ) : (
                                                                <ExpandMoreIcon
                                                                    fontSize="24"
                                                                    onClick={() => handleToggle(row)}
                                                                    style={{ cursor: 'pointer' }}
                                                                />
                                                            )
                                                        ) : (
                                                            <ExpandMoreIcon
                                                                fontSize="24"
                                                                style={{ cursor: 'default', opacity: 0.3 }}
                                                            />
                                                        )}
                                                    </TableCell>
                                                )}
                                                {isHasCheckbox ? (
                                                    <TableCell width={effectiveCheckboxWidth}
                                                        align={effectiveCheckboxAlign}
                                                        style={effectiveCheckboxStyle}>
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
                                                        <>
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
                                                                    style={{ 
                                                                        cursor: 'pointer',
                                                                        width: i.width || i.minWidth,
                                                                        minWidth: i.minWidth,
                                                                        maxWidth: i.maxWidth || i.minWidth
                                                                    }}
                                                                    onClick={() =>
                                                                        isClickRow &&
                                                                        handleClickRow &&
                                                                        !hasAction
                                                                            ? handleClickRow(
                                                                                  id,
                                                                                  request_id,
                                                                                  row
                                                                              )
                                                                            : console.log(
                                                                                  'click row'
                                                                              )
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
                                                                            {handleShowData(
                                                                                row[key],
                                                                                type
                                                                            )}
                                                                        </Typography>
                                                                    )}
                                                                </TableCell>
                                                            )}
                                                        </>
                                                    );
                                                })}
                                            </TableRow>
                                            {isChildren && isOpen ? (
                                                // Header của children
                                                <TableRow className={clsx(classes.tableRowChild)} >
                                                    <TableCell colSpan={fullColSpan} style={{ padding: 0 }}>
                                                        <div style={{ overflowX: 'auto', overflowY: 'auto' }}>
                                                            <Table size="small" sx={{ minWidth: Math.max(totalChildrenMinWidth, 750) }}>
                                                                {showChildrenHeader && (
                                                                    <TableHead>
                                                                        <TableRow style={{ background: '#F2F6FA' }}>
                                                                            {/* Thêm 2 cột trống đầu tiên để căn thẳng với header cha:
                                                                                - Cột expand/collapse
                                                                                - Cột checkbox (nếu có)
                                                                            */}
                                                                            {/* {showExpandCollapse && !hideExpandIcon && ( */}
                                                                                <TableCell
                                                                                    style={{
                                                                                        background: 'inherit',
                                                                                        minWidth: 62,
                                                                                        width: 62,
                                                                                    }}
                                                                                />
                                                                            {/* )} */}
                                                                            {/* {isHasCheckbox && ( */}
                                                                                <TableCell
                                                                                    style={{
                                                                                        background: 'inherit',
                                                                                        minWidth: typeof effectiveCheckboxWidth === 'string'
                                                                                            ? parseInt(effectiveCheckboxWidth)
                                                                                            : Number(effectiveCheckboxWidth || 80),
                                                                                        width: effectiveCheckboxWidth,
                                                                                    }}
                                                                                />
                                                                            {/* )} */}
                                                                            {childrenColumns.map((col) => (
                                                                                <TableCell
                                                                                    key={`child_header_${col.key}`}
                                                                                    style={{
                                                                                        background: 'inherit',
                                                                                        color: '#fff',
                                                                                        ...(col.headerStyle || {}),
                                                                                        minWidth: col.minWidth,
                                                                                        maxWidth: col.maxWidth || col.minWidth,
                                                                                        width: col.width || col.minWidth,
                                                                                        whiteSpace: 'nowrap',
                                                                                        overflow: 'hidden',
                                                                                        textOverflow: 'ellipsis',
                                                                                    }}
                                                                                    className={col.headerClassName}
                                                                                >
                                                                                    <Typography
                                                                                        style={{
                                                                                            fontSize: 14,
                                                                                            fontWeight: 600,
                                                                                            color: '#151515',
                                                                                            ...(col.headerTextStyle || {}),
                                                                                            whiteSpace: 'nowrap',
                                                                                            overflow: 'hidden',
                                                                                            textOverflow: 'ellipsis',
                                                                                        }}
                                                                                    >
                                                                                        {col.title}
                                                                                    </Typography>
                                                                                </TableCell>
                                                                            ))}
                                                                        </TableRow>
                                                                    </TableHead>
                                                                )}
                                                                <TableBody>
                                                                    {children.map((child, idxChild) => (
                                                                        <TableRow key={child.id || idxChild}>
                                                                            {/* Thêm 2 cột trống để canh thẳng với cột expand và checkbox của bảng cha */}
                                                                            {/* {showExpandCollapse && !hideExpandIcon && ( */}
                                                                                <TableCell
                                                                                    style={{
                                                                                        background: 'inherit',
                                                                                        minWidth: 62,
                                                                                        width: 62,
                                                                                    }}
                                                                                />
                                                                            {/* )} */}
                                                                            {/* {isHasCheckbox && ( */}
                                                                                <TableCell
                                                                                    style={{
                                                                                        background: 'inherit',
                                                                                        minWidth: typeof effectiveCheckboxWidth === 'string'
                                                                                            ? parseInt(effectiveCheckboxWidth)
                                                                                            : Number(effectiveCheckboxWidth || 80),
                                                                                        width: effectiveCheckboxWidth,
                                                                                    }}
                                                                                />
                                                                            {/* )} */}
                                                                            {childrenColumns.map((i) => {
                                                                                const { key, type, align, hasAction, isClickRow = true } = i;
                                                                                return (
                                                                                    <TableCell
                                                                                        align={align}
                                                                                        style={{
                                                                                            cursor: 'pointer',
                                                                                            ...(i.cellStyle || {}),
                                                                                            minWidth: i.minWidth,
                                                                                            maxWidth: i.maxWidth || i.minWidth,
                                                                                            width: i.width || i.minWidth,
                                                                                            whiteSpace: 'nowrap',
                                                                                            overflow: 'hidden',
                                                                                            textOverflow: 'ellipsis',
                                                                                        }}
                                                                                        className={i.cellClassName}
                                                                                        onClick={() =>
                                                                                            isClickRow &&
                                                                                            handleClickRow &&
                                                                                            !hasAction
                                                                                                ? handleClickRow(child.id, child.request_id)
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
                                                                                                    ...(i.cellTextStyle || {}),
                                                                                                    whiteSpace: 'normal',
                                                                                                    color: '#000',
                                                                                                    overflow: 'hidden',
                                                                                                    textOverflow: 'ellipsis',
                                                                                                    display: '-webkit-box',
                                                                                                    WebkitLineClamp: 3,
                                                                                                    WebkitBoxOrient: 'vertical',        
                                                                                                }}
                                                                                                title={handleShowData(child[key], type)}
                                                                                            >
                                                                                                {handleShowData(child[key], type)}
                                                                                            </Typography>
                                                                                        )}
                                                                                    </TableCell>
                                                                                );
                                                                            })}
                                                                        </TableRow>
                                                                    ))}
                                                                </TableBody>
                                                            </Table>
                                                        </div>
                                                    </TableCell>
                                                </TableRow>
                                            ) : null}
                                        </>
                                    );
                                })}
                        </TableBody>
                    )}
                </Table>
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
            {!isLoading && (!Array.isArray(dataSource) || dataSource.length === 0) && (
                <Box
                    sx={{
                        display: 'flex',
                        flexDirection: 'column',
                        justifyContent: 'center',
                        alignItems: 'center',
                        width: '100%',
                        height: heightTabel,
                        padding: '150px 16px',
                    }}
                >
                    <img src={icons.emptyData} alt="#" style={{ width: 64, height: 64, marginBottom: 8 }}/>
                    <Typography 
                        style={{ 
                            fontSize: 14, 
                            color: '#666',
                        }}
                    >
                        Không có dữ liệu
                    </Typography>
                </Box>
            )}
        </Box>
    );
};

export default memo(CustomizedGroupTable);