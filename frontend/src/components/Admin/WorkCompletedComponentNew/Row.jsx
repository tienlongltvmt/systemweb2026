import React, { useState } from 'react';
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
import { showTypeWork, renderIconLevel } from '@commons/utils';
import CircularProgress from '@material-ui/core/CircularProgress';
import BlockIcon from '@material-ui/icons/Block';
import PaginationCustom from '@components/Admin/configuration/PaginationCustom/PaginationCustom';
import { Tooltip, Checkbox } from '@material-ui/core';
import { CollapseComponent, ListWork } from '@helpers/index';
const Row = (props) => {
  const { row, userInfo, handleCloneWork, ChangePageDetail, columns, selected, setSelected,isShowList,isItemSelected } = props;
  const classes = useStyles();
  const [open, setOpen] = React.useState(false);
  const [ids, setIds] = React.useState([]);
  const handleToggle = (data) => {
    const idExist = ids.findIndex((item) => item === data.id);
    const cloneIds = [...ids];
    if (idExist !== -1) {
      cloneIds.splice(idExist, 1);
    } else {
      cloneIds.push(data.id);
    }
    setIds(cloneIds);
  };
  const typeWorkObj = showTypeWork(row?.type);
  const defaultOpen = true;
  const isOpen = ids?.length > 0 ? ids.includes(row.key) : defaultOpen;
  const handleChange = (id, flag, type, parent) => {
    ChangePageDetail(id, flag, type, parent);
  };


  const handleClick = (event, id, children, user_id = [], started, waiting_done,refuse_done,closed,flag_active,flag_reject,flag_cancel,name) => {
    const selectedIndex = selected.map(e=>e.id)?.indexOf(id);
    let newSelected = [];

    if (selectedIndex === -1) {
        newSelected = newSelected.concat(selected, {id, children, user_id, started, waiting_done,refuse_done,closed,flag_active,flag_reject,flag_cancel,name });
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

  const tableRow = (item) => {
    return (
      <TableRow
        className={(item.children.length || (item.children.length === 0 && !item.parent_id?.id)) ? classes.bodyRow : ''}
        hover
        onClick={(event) => handleClick(event, item.id, item.child_ids || [], item.user?.id, item.started, item.waiting_done,item.refuse_done,item.closed,item.flag_active,item.flag_reject,item.flag_cancel, item.name)}
        role="checkbox"
        aria-checked={isItemSelected}
        tabIndex={-1}
        selected={isItemSelected}
      >
        <TableCell padding="checkbox">
          <div style={{ display: 'flex' }}>
            {/* <img src={nextIcon} alt={item.id} /> */}
            <Checkbox
              color="primary"
              checked={isItemSelected}
              inputProps={{
                'aria-label': 'select all desserts',
              }}
              sx={{
                '& .MuiSvgIcon-root': { fontSize: 24 },
                color: '#B3B3B3',
                '&.Mui-checked': {
                  color: '#4F4F4F',
                },
                '& .MuiCheckbox-indeterminate': {
                  color: '#4F4F4F !important',
                  background: '#4F4F4F !important',
                },
              }}
            />
          </div>
        </TableCell>
        {columns.map((item, index) => {
          return <>{item.render(row, classes, handleToggle, isOpen, handleChange, handleCloneWork,isShowList, false)}</>;
        })}
      </TableRow>
    );
  };

  return (
    <>
      {
        isShowList === 'flat' ?
        tableRow(row)
        :
        <React.Fragment>
          <TableRow key={row.id} sx={{ '& > *': { borderBottom: 'unset' } }} className={classes.bodyRow}>
            {columns.map((item, index) => {
              return <>{item.render(row, classes, handleToggle, isOpen, handleChange, handleCloneWork, false)}</>;
            })}
          </TableRow>
          {isOpen && (
            <>
              <RowChild
                data={row?.children}
                parent_name_request={row?.name_request}
                setOpen={setOpen}
                userInfo={userInfo}
                handleCloneWork={handleCloneWork}
                handleChange={handleChange}
                classes={classes}
                columns={columns}
                handleToggle={handleToggle}
                isShowList={isShowList}
              />
            </>
          )}
        </React.Fragment>
      }
    </>
  );
};

export default Row;

const styles = {
  iconStyles: {
    width: 10,
    height: 20,
  },
};

const RowChild = (props) => {
  const {
    data,
    parent_name_request,
    setOpen,
    userInfo,
    handleCloneWork,
    ChangePageDetail,
    classes,
    level = 0,
    handleChange,
    columns,
    handleToggle,
    isShowList
  } = props;
  const hasChildren = (child) => {
    return Array.isArray(child) && child?.length > 0;
  };
  const Child = React.useMemo(() => {
    const result =
      data?.length > 0 &&
      data?.map((child) => {
        const isLastChildren = child?.children?.length === 0 ? true : false;
        return (
          <>
            {isLastChildren && (
            <TableRow key={level}>
              <>
                {columns &&
                  columns?.length > 0 &&
                  columns.map((item, index) => {
                    return <>{item.render(child, classes, false, handleToggle, handleChange, handleCloneWork,isShowList, isLastChildren)}</>;
                  })}
              </>
            </TableRow>
            )}
            {hasChildren(child?.children) && (
              <RowChild
                data={child?.children}
                parent_name_request={parent_name_request}
                setOpen={setOpen}
                userInfo={userInfo}
                handleCloneWork={handleCloneWork}
                handleChange={handleChange}
                classes={classes}
                level={level + 1}
                columns={columns}
                handleToggle={handleToggle}
                isShowList={isShowList}
              />
            )}
          </>
        );
      });
    return result;
  }, [data, columns]);

  return Child;
};
