import React, { useMemo, memo, useState, useEffect } from 'react';
import TableCell from '@mui/material/TableCell';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import TableSortLabel from '@mui/material/TableSortLabel';
import Checkbox from '@mui/material/Checkbox';
import ExpandMoreIcon from '@material-ui/icons/ExpandMore';
import ExpandLessIcon from '@material-ui/icons/ExpandLess';
import useStyles from './styles';
import { Typography } from '@material-ui/core';
import clsx from 'clsx';
import './style.scss';
import { useTranslation } from 'react-i18next';
import icons from '@assets/icon';

const CustomizedHeaderTable = (props) => {
    const {
        data = [],
        orderBy = '',
        order = '',
        selected = [],
        setSelected,
        setOrder,
        setOrderBy,
        isHasCheckbox,
        dataSource,
        columnRefs,
        onClickResizeColumn,
        customToolBar,
        hideExpandIcon = false,
        disableResize = false,
        // Customizable props for the checkbox header cell
        checkboxHeaderWidth = '80px',
        checkboxHeaderAlign = '',
        checkboxHeaderStyle = {},
        onToggleAll,
        isAllExpanded = false,
    } = props;
    const classes = useStyles();
    const { t } = useTranslation();
    //  list chứa bao gồm cả cha con ... để selected all
    const [dataSourceAll, setDataSourceAll] = useState([]);

    const hasChildren = (child) => {
        return Array.isArray(child) && child?.length > 0;
    };

    var list = [];
    // đệ quy ra list all data phục vụ việc click selected all data
    const handleGetAllListData = (data) => {
        data?.length > 0
            ? data.map((i) => {
                  list.push(i);
                  hasChildren(i.children) && handleGetAllListData(i.children);
              })
            : [];
        setDataSourceAll(list);
    };

    useEffect(() => {
        if (dataSource && dataSource?.length > 0) {
            handleGetAllListData(dataSource);
        }
    }, [dataSource]);
    //  tổng các row đã chọn
    const numSelected = useMemo(() => {
        return selected.length;
    }, [selected]);

    //  các  tổng row có thể chọn trong table bao gồm cả cha và con
    const numRows = useMemo(() => {
        return dataSourceAll.length;
    }, [dataSourceAll]);

    const handleRequestSort = (property) => {
        const isAsc = orderBy === property && order === 'asc';
        setOrder(isAsc ? 'desc' : 'asc');
        setOrderBy(property);
    };

    const handleSelectAllClick = (event) => {
        if (event.target.checked) {
            const newSelecteds = dataSourceAll.map((n) => n.id);
            setSelected(newSelecteds);
            return;
        }
        setSelected([]);
    };
    const isHasChildren = dataSource.some((item) => item?.children?.length > 0);
    return (
        <TableHead className={clsx(classes.TableHead, 'tableHead')}>
            {customToolBar && customToolBar}
            <TableRow>
                {props.showExpandCollapse && !hideExpandIcon && (
                    <TableCell
                        width="50px"
                        onClick={onToggleAll}
                        style={{ cursor: onToggleAll ? 'pointer' : 'default' }}
                    >
                        {isAllExpanded ? <ExpandLessIcon fontSize="24" /> : <ExpandMoreIcon fontSize="24" />}
                    </TableCell>
                )}
                {isHasCheckbox ? (
                    <TableCell width={checkboxHeaderWidth}
                        align={checkboxHeaderAlign}
                        style={{ ...checkboxHeaderStyle }}>
                        <Checkbox
                            indeterminate={numSelected > 0 && numSelected < numRows}
                            checked={numRows > 0 && numSelected === numRows}
                            onChange={handleSelectAllClick}
                            inputProps={{
                                'aria-label': 'select all desserts',
                            }}
                            icon={<span className="cbx" />}
                            checkedIcon={(
                                <span className="cbx cbx--checked">
                                    <img src={icons.checkedPrimary} alt="checkedPrimary"/>
                                </span>
                            )}
                            indeterminateIcon={(
                                <span className="cbx cbx--checked">
                                    <img src={icons.minusPrimary} alt="minusPrimary"/>
                                </span>
                            )}
                        />
                    </TableCell>
                ) : null}
                {Array.isArray(data) && data?.length > 0
                    ? data.map((item, colIndex) => {
                          const {
                              id,
                              align,
                              styleHead,
                              sortDirection,
                              title = '',
                              minWidth,
                              width,
                              isSortable = false,
                              key,
                              sticky,
                          } = item;
                          const cellWidth = width || minWidth;
                          return (
                              <>
                                  {sticky ? (
                                      <TableCell
                                          width={cellWidth}
                                          style={{ ...styleHead, width: cellWidth, minWidth: minWidth }}
                                      ></TableCell>
                                  ) : (
                                      <TableCell
                                          key={id}
                                          align={align}
                                          sortDirection={sortDirection}
                                          style={{ ...styleHead, width: cellWidth, minWidth: minWidth }}
                                          width={cellWidth}
                                      >
                                          {isSortable ? (
                                              <TableSortLabel
                                                  style={{ width: '100%' }}
                                                  active={orderBy === key}
                                                  direction={orderBy === key ? order : 'desc'}
                                                  onClick={() => handleRequestSort(key)}
                                                  className={classes.cellTableSort}
                                              >
                                                  <Typography>
                                                      {typeof title === 'string' ? t(title) : title}
                                                  </Typography>
                                              </TableSortLabel>
                                          ) : typeof title === 'string' ? (
                                              t(title)
                                          ) : (
                                              title
                                          )}
                                          {!disableResize && (
                                              <div
                                                  onMouseDown={() => onClickResizeColumn(colIndex)}
                                                  ref={columnRefs[colIndex]}
                                                  className={'resizeLine'}
                                              />
                                          )}
                                      </TableCell>
                                  )}
                              </>
                          );
                      })
                    : null}
            </TableRow>
        </TableHead>
    );
};

export default memo(CustomizedHeaderTable);
