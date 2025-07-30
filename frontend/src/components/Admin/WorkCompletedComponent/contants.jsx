import React from 'react';
import IconButton from '@mui/material/IconButton';
import TableCell from '@mui/material/TableCell';
import icons from '@assets/icon';
import { TableCellIcon, TableCellComponent } from '@helpers';
import { showTypeWork, renderIconLevel, getUserLoginForUrl } from '@commons/utils';
import BlockIcon from '@material-ui/icons/Block';
import { Tooltip } from '@material-ui/core';
import { getTokenAzure, getUserInfoAruze } from '@commons/storage';
import {convertTimeStampUTCToLocal, convertDateStringToLocal, getAvatarUrl} from '@constants/shared';
import { Typography } from '@mui/material';

export const mappingData = (status) =>{
  switch (status) {
    case 'Active':
      break;
      case 'De-Active':
        return {
          style: {background:'#dc3545', borderRadius:5, color:'white', marginBottom:5, padding:2, textAlign:'center', fontSize:10},
          label:'Đã nghỉ việc',
          color:'#949494'
        }
      case 'Re-Position':
      return {
        style: {background:'#ffc107', borderRadius:5, color:'white', marginBottom:5, padding:2, textAlign:'center', fontSize:10},
        label: 'Đã thuyên chuyển',
        color:'#007FFF'
      }
    default:
      break;
  }
}

export const columns = [
  {
    id: 1,
    title: '',
    key: 'expand',
    minWidth: 50,
    render: (row, classes, handleToggle, isOpen, handleChange,handleCloneWork, isShowList, isLastChildren ) => {
      return (
        <>{isShowList !== 'flat' ?
            (!isLastChildren ? (
              <TableCell >
                {Array.isArray(row?.children) && row?.children?.length > 0 && (
                  <IconButton aria-label="expand row" size="small" onClick={() => handleToggle(row)}>
                    {isOpen ? <img src={icons.minusSquare} alt="" /> : <img src={icons.plusSquare} alt="" />}
                  </IconButton>
                )}
              </TableCell>
            ) : (
              <TableCell style={{ paddingLeft: 35 }}>
                <Tooltip title="Không có subtask con" placement="top">
                  <div>
                    <IconButton disabled={true} aria-label="expand row" size="small">
                      <BlockIcon />
                    </IconButton>
                  </div>
                </Tooltip>
              </TableCell>
            ))
            : <></>
          }
        
        </>
      );
    },
  },
  {
    id: 2,
    title: 'Loại',
    key: 'type',
    minWidth: 50,
    render: (row, classes, handleToggle, isOpen, handleChange) => {
      const typeWorkObj = showTypeWork(row?.type);
      return (
        <TableCell className={classes.cellStatus}>
          <TableCellIcon isTypeWorkCell contentCell={typeWorkObj?.label} iconCell={typeWorkObj?.icon} />
        </TableCell>
      );
    },
  },
  {
    id: 3,
    title: 'Mã công việc',
    key: 'name',
    minWidth: 100,
    render: (row, classes, handleToggle, isOpen, handleChange) => {
      const isParent = Array.isArray(row?.children) && row?.children?.length > 0 ? true : false;
      return (
        <TableCell onClick={() => handleChange(row.id, row.flag_approved, row?.type, isParent)} style={{ cursor: 'pointer' }}>
          {row?.name ? row.name : ''}
        </TableCell>
      );
    },
  },
  {
    id: 4,
    title: 'Tiêu đề',
    key: 'name_request',
    minWidth: 250,
    render: (row, classes, handleToggle, isOpen, handleChange) => {
      return <TableCell>{row?.name_request ? row?.name_request : ''}</TableCell>;
    },
  },
  {
    id: 5,
    title: 'Tên loại công việc',
    key: 'category',
    minWidth: 200,
    render: (row, classes, handleToggle, isOpen, handleChange) => {
      return <TableCell>{row?.category?.name ? row?.category?.name : ''}</TableCell>;
    },
  },
  {
    id: 6,
    title: 'Phòng ban xử lí',
    key: 'assign_department',
    minWidth: 250,
    render: (row, classes) => {
      return <TableCell>{row?.assign_department && row?.assign_department?.name ? row?.assign_department?.name : ''}</TableCell>;
    },
  },
  {
    id: 7,
    title: 'Trạng thái',
    key: 'state',
    minWidth: 125,
    render: (row, classes, handleToggle, isOpen, handleChange) => {
      const userInfo = getUserInfoAruze();
      return (
        <TableCell className={classes.cellStatus}>
          <TableCellIcon isStatusCell contentCell="Trạng thái" propsStatus={{ ...row, userLogged: userInfo?.uid }} />
        </TableCell>
      );
    },
  },
  {
    id: 8,
    title: 'Thời gian tạo',
    key: 'create_date',
    minWidth: 150,
    render: (row) => {
      return <TableCell>{row?.create_date ? convertDateStringToLocal(row?.create_date) : ''}</TableCell>;
    },
  },
  {
    id: 9,
    title: 'Deadline',
    key: 'deadline_date',
    minWidth: 150,
    render: (row, classes) => {
      return <TableCell className={classes.cellDeadLine}>{row?.deadline_date ? convertDateStringToLocal(row?.deadline_date) : ''}</TableCell>;
    },
  },
  {
    id: 10,
    title: 'Người gửi',
    key: 'create_uid',
    minWidth: 150,
    render: (row) => {
      return <TableCell>{row?.create_uid && row?.create_uid?.name ? row?.create_uid?.name : ''}</TableCell>;
    },
  },
  {
    id: 11,
    title: 'Người nhận',
    key: 'user',
    minWidth: 150,
    render: (row,classes) => {
      return (
        <TableCell>
          <TableCellIcon isAvatarCell contentCell={row.user.name} iconCell={getAvatarUrl(row.user)} />
          <Typography className={classes.statusUser} style={mappingData(row?.user?.active)?.style}>{mappingData(row?.user?.active)?.label}</Typography>
        </TableCell>
      );
    },
  },
  {
    id: 12,
    title: 'Mức độ',
    key: 'level',
    minWidth: 100,
    render: (row, classes) => {
      const iconStyles = {
        width: 10,
        height: 20,
      };
      return (
        <TableCell className={classes.cellStatus}>
          <TableCellIcon
            isLevelWorkCell
            iconStyles={iconStyles}
            listIconCell={renderIconLevel({
              impact_id: row.default_impact,
              urgency_id: row.default_urgency,
            })}
          />
        </TableCell>
      );
    },
  },
  {
    id: 13,
    title: 'Sao chép',
    key: 'copy',
    minWidth: 100,
    render: (row, classes, handleToggle, isOpen, handleChange, handleCloneWork) => {
      return (
        <TableCell>
          <TableCellComponent isShowAction txtTooltip="Sao chép" onClickDetail={() => handleCloneWork(row)} />
        </TableCell>
      );
    },
  },
];