import React, { useMemo, memo, useState, useEffect } from 'react';
import TableCell from '@mui/material/TableCell';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import TableSortLabel from '@mui/material/TableSortLabel';
import Checkbox from '@mui/material/Checkbox';
import useStyles from './styles';
import { Typography } from '@material-ui/core';
import clsx from 'clsx';
import './style.scss';
import { useTranslation } from 'react-i18next';
import icons from '@assets/icon';
import arrowDropUpIcon from '@assets/icon/arrowDropUpIcon.svg';
import arrowDropDownIcon from '@assets/icon/arrowDropDownIcon.svg';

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
        // Customizable props for the checkbox header cell
        checkboxHeaderWidth = '80px',
        checkboxHeaderAlign = '',
        checkboxHeaderStyle = {},
        defaultOrder,
        defaultOrderBy,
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
        } else {
            setDataSourceAll([]);
        }
    }, [dataSource]);

    // Lấy tất cả IDs của page hiện tại
    const currentPageIds = useMemo(() => {
        return dataSourceAll.map((item) => item.id);
    }, [dataSourceAll]);

    // Kiểm tra xem TẤT CẢ items của page hiện tại có được chọn không
    const allCurrentPageIdsSelected = useMemo(() => {
        if (currentPageIds.length === 0) return false;
        return currentPageIds.every((id) => selected.includes(id));
    }, [selected, currentPageIds]);

    // Số items của page hiện tại đã được chọn
    const numSelectedInCurrentPage = useMemo(() => {
        return currentPageIds.filter((id) => selected.includes(id)).length;
    }, [selected, currentPageIds]);

    // Tổng số items có thể chọn trong page hiện tại
    const numRows = useMemo(() => {
        return dataSourceAll.length;
    }, [dataSourceAll]);

    const handleRequestSort = (property) => {
        // TH1: click sang cột khác → sort asc
        if (orderBy !== property) {
            setOrder('asc');
            setOrderBy(property);
            return;
        }

        // TH2: đang ở cột hiện tại
        if (order === 'asc') {
            setOrder('desc');
            return;
        }

        if (order === 'desc') {
            // Nếu đang ở cột mặc định và trạng thái mặc định (desc), chuyển sang asc
            // Ngược lại, reset về mặc định
            if (property === defaultOrderBy && defaultOrder === 'desc') {
                setOrder('asc');
                return;
            }
            // Click lần 3 → trở về mặc định
            setOrder(defaultOrder);
            setOrderBy(defaultOrderBy);
            return;
        }

        // fallback
        setOrder('asc');
        setOrderBy(property);
    };

    // custom sort icon
    const CustomSortIcon = ({ direction }) => {
        let src;
        if (direction === 'asc') src = icons.arrowDropUpIcon;
        else if (direction === 'desc') src = icons.arrowDropDownIcon;
        else src = icons.arrowDropUpIcon;

        return (
            <img
                src={src}
                alt="sortIcon"
                className="custom-sort-icon"
            />
        );
    };

    const handleSelectAllClick = (event) => {
        if (event.target.checked) {
            // Thêm tất cả IDs của page hiện tại vào selected (giữ lại các IDs đã chọn từ page khác)
            const newSelecteds = [...new Set([...selected, ...currentPageIds])];
            setSelected(newSelecteds);
            return;
        }
        // Bỏ chọn tất cả IDs của page hiện tại (giữ lại các IDs đã chọn từ page khác)
        const newSelecteds = selected.filter((id) => !currentPageIds.includes(id));
        setSelected(newSelecteds);
    };
    const isHasChildren = dataSource.some((item) => item?.children?.length > 0);

    // Checkbox checked khi TẤT CẢ items của page hiện tại đều được chọn
    const isAllCurrentPageSelected = allCurrentPageIdsSelected;
    // Checkbox indeterminate khi có một số items của page hiện tại được chọn nhưng không phải tất cả
    const isIndeterminate = numSelectedInCurrentPage > 0 && !allCurrentPageIdsSelected;

    return (
        <TableHead className={clsx(classes.TableHead, 'tableHead')}>
            {customToolBar && customToolBar}
            <TableRow>
                {isHasChildren && <TableCell width="50px">{/* collapse to do */}</TableCell>}
                {isHasCheckbox ? (
                    <TableCell width={checkboxHeaderWidth}
                        align={checkboxHeaderAlign}
                        style={{ ...checkboxHeaderStyle }}>
                        <Checkbox
                            indeterminate={isIndeterminate}
                            checked={isAllCurrentPageSelected}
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
                              isSortable = false,
                              key,
                              sticky,
                          } = item;
                          return (
                              <>
                                  {sticky ? (
                                      <TableCell
                                          width={minWidth}
                                          style={{ ...styleHead, minWidth: minWidth }}
                                      ></TableCell>
                                  ) : (
                                      <TableCell
                                          key={id}
                                          align={align}
                                          sortDirection={sortDirection}
                                          style={{ ...styleHead, minWidth: minWidth }}
                                          width={minWidth}
                                      >
                                          {isSortable ? (
                                              <TableSortLabel
                                                  style={{ 
                                                      width: '100%',
                                                      ...(align === 'center' ? {
                                                          display: 'flex',
                                                          justifyContent: 'center',
                                                          alignItems: 'center'
                                                      } : {})
                                                  }}
                                                  active={orderBy === key && !!order}  // chỉ active khi có sort
                                                  direction={orderBy === key ? order || 'asc' : 'asc'}
                                                  onClick={() => handleRequestSort(key)}
                                                  className={classes.cellTableSort}
                                                  IconComponent={(props) => (
                                                      <CustomSortIcon
                                                          direction={orderBy === key ? order || 'none' : 'none'}
                                                          {...props}
                                                      />
                                                  )}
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
                                          <div
                                              onMouseDown={() => onClickResizeColumn(colIndex)}
                                              ref={columnRefs[colIndex]}
                                              className={'resizeLine'}
                                          />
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
