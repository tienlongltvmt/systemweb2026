import React from 'react';
import IconButton from '@mui/material/IconButton';
import TableCell from '@mui/material/TableCell';
import icons from '@assets/icon';
import { TableCellIcon, TableCellComponent,TableCellIconNew } from '@helpers';
import { showTypeWork, renderIconLevel, getUserLoginForUrl,convertDatetimeToDateMinutes } from '@commons/utils';
import BlockIcon from '@material-ui/icons/Block';
import { Tooltip } from '@material-ui/core';
import { getTokenAzure, getUserInfoAruze } from '@commons/storage';
import {convertTimeStampUTCToLocal, convertDateStringToLocal, checkDeadlineOver} from '@constants/shared';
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
      const { type  = {}} = row;
      const  {code , name } = type;
      const typeWorkObj =  showTypeWork(_.isObject(type)? code: type);
      return (
        <TableCell className={classes.cellStatus}>
          <TableCellIcon isTypeWorkCell contentCell={name || type} iconCell={typeWorkObj?.icon} />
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
    key: 'category_id',
    minWidth: 200,
    render: (row, classes, handleToggle, isOpen, handleChange) => {
      return <TableCell>{row?.category_id?.name ? row?.category_id?.name : ''}</TableCell>;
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
    title: 'Dự án',
    key: 'project_id',
    minWidth: 150,
    render: (row,classes) => {
      return (
        <TableCell>
          {row?.project_id?.name || ''}
        </TableCell>
      );
    },
  },
  {
    id: 8,
    title: 'Trạng thái',
    key: 'state',
    minWidth: 125,
    render: (row, classes, handleToggle, isOpen, handleChange) => {
      const userInfo = getUserInfoAruze();
      return (
        <TableCell className={classes.cellStatus}>
          <TableCellIconNew isStatusCell contentCell="Trạng thái" propsStatus={{ ...row, userLogged: userInfo?.uid }} />
        </TableCell>
      );
    },
  },
  {
    id: 9,
    title: 'Thời gian tạo',
    key: 'create_date',
    minWidth: 150,
    render: (row) => {
      return <TableCell>{row?.create_date ? convertDateStringToLocal(row?.create_date) : ''}</TableCell>;
    },
  },
  {
    id: 10,
    title: 'Deadline',
    key: 'deadline_date',
    minWidth: 150,
    render: (row, classes) => {
      const checkStatus = (row?.state.code === 'closed' || row?.state.code === 'flag_reject' || row?.state.code === 'flag_cancel') ? false : true;
      const colorOver = (row?.deadline_date && checkDeadlineOver(row?.deadline_date) < 0 && checkStatus === true) ? {color:'#FF0000'} : {}
      return <TableCell className={classes.cellDeadLine} style={colorOver}>{row?.deadline_date ? convertDateStringToLocal(row?.deadline_date) : ''}</TableCell>;
    },
  },
  {
    id: 11,
    title: 'Người gửi',
    key: 'create_uid',
    minWidth: 150,
    render: (row) => {
      return <TableCell>{row?.create_uid && row?.create_uid?.name ? row?.create_uid?.name : ''}</TableCell>;
    },
  },
  {
    id: 12,
    title: 'Người nhận',
    key: 'user_id',
    minWidth: 150,
    render: (row,classes) => {
      const { user_id = { }} = row;
      const { avatar = '',name = ''} = user_id
      return (
        <TableCell>
          {
            avatar && name ? 
            <>
              <TableCellIcon isAvatarCell contentCell={row.user_id.name} iconCell={row.user_id.avatar ? `${row.user_id.avatar}` : null} />
              <Typography className={classes.statusUser} style={mappingData(row?.user?.active)?.style}>{mappingData(row?.user?.active)?.label}</Typography>
            </>
            :null
          }
        </TableCell>
      );
    },
  },
  {
    id: 13,
    title: 'Mức độ',
    key: 'level',
    minWidth: 100,
    render: (row, classes) => {
      const iconStyles = {
        width: 10,
        height: 20,
      };
      const {default_impact = {},default_urgency ={}} = row;
      const impact_id = default_impact.code || default_impact;
      const urgency_id = default_urgency.code || default_urgency;

      return (
        <TableCell className={classes.cellStatus}>
          <TableCellIcon
            isLevelWorkCell
            iconStyles={iconStyles}
            listIconCell={renderIconLevel({
              impact_id,
              urgency_id,
            })}
          />
        </TableCell>
      );
    },
  },
  {
    id: 14,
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