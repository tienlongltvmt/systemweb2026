import useStyles from './rowStyles';
import React, { useState} from 'react';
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
import {
  showTypeWork,
  renderIconLevel,
  calculateSLA,
  
} from '@commons/utils';
import CircularProgress from '@material-ui/core/CircularProgress';
import BlockIcon from '@material-ui/icons/Block';
import PaginationCustom from '@components/Admin/configuration/PaginationCustom/PaginationCustom';
import { Tooltip } from '@material-ui/core';
import { CollapseComponent, ListWork } from "@helpers/index";





const Row = (props) => {
  const { row, listColumn, userInfo, handleCloneWork,ChangePageDetail } = props;
  const classes = useStyles();
  const [open, setOpen] = React.useState(false);
  const [ids, setIds] = React.useState([]);
  const [listText,setListText] = React.useState([]); 
  const handleToggle = (data) => {
    const idExist = ids.findIndex((item) => item === data.key);
    const cloneIds = [...ids];
    if (idExist !== -1) {
      cloneIds.splice(idExist, 1);
    } else {
      cloneIds.push(data.key);
    }
    setIds(cloneIds);
  };
  const typeWorkObj = showTypeWork(row?.type);
  const isOpen = ids.includes(row.key);
  const handleChange = (id,flag,type,parent)=>{
    ChangePageDetail(id,flag,type,parent)
  }
  const isParent = Array.isArray(row?.children) && row?.children?.length > 0 ? true : false

  return (
    <React.Fragment>
      <TableRow sx={{ '& > *': { borderBottom: 'unset' } }}>
        <TableCell>
          {Array.isArray(row?.children) && row?.children?.length > 0 && (
            <IconButton
              aria-label="expand row"
              size="small"
              onClick={() => handleToggle(row)}
            >
              {isOpen ? (
                <img src={icons.minusSquare} alt="" />
              ) : (
                <img src={icons.plusSquare} alt="" />
              )}
            </IconButton>
          )}
        </TableCell>
        <TableCell className={classes.cellStatus}  onClick={()=>handleChange(row.id,row.flag_approved)} style={{cursor:'pointer'}}>
          <TableCellIcon
            isTypeWorkCell
            contentCell={typeWorkObj?.label}
            iconCell={typeWorkObj?.icon}
          />
        </TableCell>
        <TableCell onClick={()=>handleChange(row.id,row.flag_approved,row?.type,isParent)} style={{cursor:'pointer'}}>
          {row?.short_name ? row?.short_name : ''}
        </TableCell>

        <TableCell onClick={()=>handleChange(row.id,row.flag_approved)} style={{cursor:'pointer'}}>
          {row?.category && row?.category?.name ? row?.category?.name : ''}
        </TableCell>
        <TableCell>
          {typeWorkObj && typeWorkObj?.label ? typeWorkObj?.label : ''}
        </TableCell>
        <TableCell className={classes.cellStatus}>
          {' '}
          <TableCellIcon
            isStatusCell
            contentCell="Trạng thái"
            propsStatus={{...row,
              userLogged: userInfo?.uid,
            }}
          />
        </TableCell>
        <TableCell>{row?.create_date ? row?.create_date : ''}</TableCell>
        <TableCell className={classes.cellDeadLine}>
          {row?.bas_limit_time ? calculateSLA(row?.bas_limit_time) : ''}
        </TableCell>
        {/* <TableCell >
        </TableCell> */}
        <TableCell>
            {row?.assign_department && row?.assign_department?.name
            ? row?.assign_department?.name
            : ''
            }
        </TableCell>
        <TableCell >
          {row?.create_uid && row?.create_uid?.name
            ? row?.create_uid?.name
            : ''}
        </TableCell>
        <TableCell>
        { row?.user &&row?.user?.name ? row?.user?.name : ''}
        </TableCell>
        <TableCell className={classes.cellStatus}>
          <TableCellIcon
            isLevelWorkCell
            iconStyles={styles?.iconStyles}
            listIconCell={renderIconLevel({
              impact_id: row.default_impact,
              urgency_id: row.default_urgency,
            })}
          />
        </TableCell>
        <TableCell  className={classes.cellStatus}>
          <TableCellComponent
            isShowAction
            txtTooltip="Sao chép"
            onClickDetail={() => handleCloneWork(row)}
          />
        </TableCell>
      </TableRow >
      {
        isOpen && <>
        {
          row.children.length > 0 && row.children.map((child)=>{
          const typeWorkChildObj = showTypeWork(child?.type);
            return(
              <TableRow >
                       <TableCell style={{ paddingLeft: 35 }}>
                  {Array.isArray(child.length) &&
                    child?.children?.length > 0 ? (
                      <IconButton
                        aria-label="expand row"
                        size="small"
                        onClick={() => setOpen(!open)}
                      >
                        {open ? (
                          <img src={icons.minusSquare} alt="" />
                        ) : (
                          <img src={icons.plusSquare} alt="" />
                        )}
                      </IconButton>
                    ) : (
                      <Tooltip title="Không có subtask con" placement="top">
                        <div>
                        <IconButton
                          disabled={true}
                          aria-label="expand row"
                          size="small"
                        >
                          <BlockIcon />
                        </IconButton>
                        </div>
                      </Tooltip>
                    )}
                  </TableCell>
                  <TableCell className={classes.cellStatus}>
                    <TableCellIcon
                      isTypeWorkCell
                      contentCell={typeWorkChildObj?.label}
                      iconCell={typeWorkChildObj?.icon}
                    />
                  </TableCell>
                  <TableCell onClick={()=>handleChange(child.id,child.flag_approved,child?.type)} style={{cursor:'pointer'}}>
                    {child?.short_name ? child?.short_name : ''}
                  </TableCell>
                  <TableCell onClick={()=>handleChange(child.id,child.flag_approved,child?.type)} style={{cursor:'pointer'}}>
                    {child?.category && child?.category?.name ? child?.category?.name : ''}
                  </TableCell>
                  <TableCell>
                    {typeWorkChildObj && typeWorkChildObj?.label ? typeWorkChildObj?.label : ''}
                  </TableCell>
                  <TableCell className={classes.cellStatus}>
                    {' '}
                    <TableCellIcon
                      isStatusCell
                      contentCell="Trạng thái"
                      propsStatus={{...child,
                        userLogged: userInfo?.uid,
                      }}
                    />
                  </TableCell>
                  <TableCell>{child?.create_date ? child?.create_date : ''}</TableCell>
                  <TableCell className={classes.cellDeadLine}>
                    {child?.bas_limit_time ? calculateSLA(child?.bas_limit_time) : ''}
                  </TableCell>
                  {/* <TableCell >
                  </TableCell> */}
                  <TableCell>
                      {child?.assign_department && child?.assign_department?.name
                      ? child?.assign_department?.name
                      : ''
                      }
                  </TableCell>
                  <TableCell >
                    {child?.create_uid && child?.create_uid?.name
                      ? child?.create_uid?.name
                      : ''}
                  </TableCell>
                  <TableCell>
                    { child?.user &&child?.user?.name ? child?.user?.name : ''}
                  </TableCell>
                  <TableCell className={classes.cellStatus}>
                    <TableCellIcon
                      isLevelWorkCell
                      iconStyles={styles?.iconStyles}
                      listIconCell={renderIconLevel({
                        impact_id: child.default_impact,
                        urgency_id: child.default_urgency,
                      })}
                    />
                  </TableCell>
                  <TableCell  className={classes.cellStatus}>
                    <TableCellComponent
                      isShowAction
                      txtTooltip="Sao chép"
                      onClickDetail={() => handleCloneWork(row)}
                    />
                  </TableCell>
              </TableRow>
            )
          })
        }
          </>
      }
         
    </React.Fragment>
  );
}

export default Row

const styles = {
  iconStyles: {
    width: 10,
    height: 20,
  },
};