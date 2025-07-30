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
import { Tooltip } from '@material-ui/core';
import { CollapseComponent, ListWork } from '@helpers/index';
const Row = (props) => {
  const { row, userInfo, handleCloneWork, ChangePageDetail, goToWorkSearch,columns } = props;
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

  return (
    <React.Fragment>
      <TableRow key={row.id} sx={{ '& > *': { borderBottom: 'unset' } }} className={classes.bodyRow}>
        {columns.map((item, index) => {
          return <>{item.render(row, classes, handleToggle, isOpen , handleChange, handleCloneWork,goToWorkSearch, false)}</>;
        })}
      </TableRow>
    </React.Fragment>
  );
};

export default Row;

const styles = {
  iconStyles: {
    width: 10,
    height: 20,
  },
};
