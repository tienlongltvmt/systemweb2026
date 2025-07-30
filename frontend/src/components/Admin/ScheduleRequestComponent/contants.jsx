import React from 'react';
import TableCell from '@mui/material/TableCell';
import { TableCellIcon, TableCellComponent } from '@helpers';
import { renderIconLevel, convertDatetimeToDateMinutes } from '@commons/utils';
import { PATH_ROUTE } from '@constants/pathRoute';
import { TableCellDetail } from '@helpers/';
import {Link} from 'react-router-dom';
const styles = {
  iconStyles: {
    width: 10,
    height: 20,
  },
};
export const nameColumns = {
    code: 'code',
    request_name: 'name',
    type: 'category_id',
    department_process:'department_id',
    number_work:'request_count',
    create_dated:'create_date',
    create_user:'create_uid',
    received_user: 'user_id',
    urgency: 'default_urgency',
    copy: 'copy',
  };
export const columns = [
  {
    id:nameColumns.code,
    id_number: 1,
    title:"Mã công việc",
    key:'workcode',
    minWidth:150,
    render: (row, classes, handleToggle, isOpen, handleChange, handleCloneWorkSchedule) => {
      return (
        <TableCell align="left">
          <TableCellDetail 
          content={row?.code ? row.code : ''} 
          onClickDetail={() => handleChange(row?.id)} />
        </TableCell>
       
      );
    },
  },
  {
    id:nameColumns.type,
    id_number: 2,
    title: 'Tiêu đề',
    key: 'title',
    minWidth:200,
    render: (row) => {
      return (
        <TableCell>{row?.request_name ? row?.request_name : ''}</TableCell>
      );
    },
  },
  {
    id:nameColumns.request_name,
    id_number: 3,
    title:"Tên loại công việc",
    key:'namecode',
    minWidth: 250,
    render: (row) => {
      return <TableCell>{row?.category?.name ? row?.category?.name : ''}</TableCell>;
    },
  },
  {
    id:nameColumns.department_process,
    id_number: 4,
    title:"Phòng ban xử lí",
    key:'deparment',
    minWidth:220,
    render: (row) => {
      return <TableCell>{row?.department?.name ? row?.department?.name : ''}</TableCell>;
    },
  },
  {
    id:nameColumns.number_work,
    id_number: 5,
    title:"Số lượng công việc",
    key:'state',
    minWidth:170,
    render: (row, classes, handleToggle, isOpen, handleChange, handleCloneWorkSchedule,goToWorkSearch) => {
      return <TableCell align='right' style={{textDecoration:'underline', color:'#0000EE', cursor:'pointer'}} onClick={()=>goToWorkSearch(row.id)}>{row?.work_amount ? row?.work_amount : ''}</TableCell>;
    },
  },
  {
    id:nameColumns.create_dated,
    id_number: 6,
    title:"Thời gian tạo",
    key:'date',
    minWidth:200,
    render: (row) => {
      return <TableCell>{row?.create_date ? convertDatetimeToDateMinutes(row?.create_date) : ''}</TableCell>
    },
  },
  {
    id:nameColumns.create_user,
    id_number: 7,
    title:"Người tạo",
    key:'userAssgin',
    minWidth:150,
    render: (row) => {
      return  <TableCell>{row?.create_user?.name ? row?.create_user?.name : ''}</TableCell>;
    },
  },
  {
    id:nameColumns.received_user,
    id_number: 8,
    title:"Người nhận",
    key:'userAuthor',
    minWidth:150,
    render: (row) => {
      return <TableCell>{row?.user?.name ? row?.user?.name : ''}</TableCell>;
    },
  },
  {
    id:nameColumns.urgency,
    id_number: 9,
    title:"Mức độ",
    key:'level',
    minWidth:100,
    render: (row,classes) => {
      return (
      <TableCell className={classes.cellStatus}>
      <TableCellIcon
        isLevelWorkCell
        iconStyles={styles?.iconStyles}
        listIconCell={renderIconLevel({
          impact_id: row.default_impact,
          urgency_id: row.default_urgency,
        })}
      />
    </TableCell>);
    },
  },
  {
    id: nameColumns.copy,
    id_number: 10,
    title: 'Sao chép',
    key: 'copy',
    minWidth: 100,
    render: (row, classes, handleToggle, isOpen, handleChange, handleCloneWorkSchedule) => {
      return (
        <TableCell>
          <TableCellComponent isShowAction txtTooltip="Sao chép" onClickDetail={() => handleCloneWorkSchedule(row)} />
        </TableCell>
      );
    },
  },
];