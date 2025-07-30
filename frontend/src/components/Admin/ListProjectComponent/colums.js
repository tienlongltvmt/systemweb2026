import React from 'react';
import { Checkbox, TableCell, Typography } from '@material-ui/core';
import {convertDateStringToLocal} from '@constants/shared';
import { TableCellComponent, TableCellIconNew } from '@helpers';
import TableCellIcon from '@helpers/TableCellIcon';

export const nameColumns = {
  checkbox: 'checkbox',
  codeProject: 'code_project',
  nameProject: 'name_project',
  levelProject: 'level_project',
  typeProject: 'type_project',
  department: 'department',
  manager: 'manager',
  projectManagement: 'project_management',
  status: 'status',
  userCreated: 'user_created',
  dateCreated: 'date_created',
  dateStartExpected: 'date_start_expected',
  dateEndExpected: 'date_end_expected',
  dateStartReality: 'date_start_reality',
  dateEndReality: 'date_end_reality',
  copy: 'copy',
};
export const columsProject = [
  {
    id: 1,
    key: nameColumns.codeProject,
    numeric: false,
    disablePadding: false,
    minWidth: 100,
    label: 'Mã dự án',
    render: (data, handleChangePage) => {
      const { item } = data;
      return (
        <TableCell style={{ cursor: 'pointer' }} align="left" onClick={() => handleChangePage(item.id)}>{item.code}</TableCell>
      );
    },
  },
  {
    id: 2,
    key: nameColumns.nameProject,
    numeric: true,
    disablePadding: false,
    minWidth: 200,
    label: 'Tên dự án',
    render: (data, handleChangePage) => {
      const { item } = data;
      return (
        <TableCell style={{ cursor: 'pointer' }} align="left" onClick={() => handleChangePage(item.id)}>{item?.name}</TableCell>
        );
      }
  },
  {
    id: 3,
    key: nameColumns.levelProject,
    numeric: true,
    disablePadding: false,
    minWidth: 170,
    label: 'Cấp dự án',
    render: (data) => {
      const { item } = data;
      return (
        <TableCell align="left">
          <span> {item?.project_level?.name}</span>
        </TableCell>
      );
    },
  },
  {
    id: 4,
    key: nameColumns.typeProject,
    numeric: true,
    disablePadding: false,
    minWidth: 200,
    label: 'Loại dự án',
    render: (data) => {
      const { item } = data;
      return (
        <TableCell align="left">
          <span> {item?.project_type_id?.name}</span>
        </TableCell>
      );
    },
  },
  {
    id: 5,
    key: nameColumns.department,
    numeric: true,
    disablePadding: false,
    minWidth: 200,
    label: 'Phòng ban',
    render: (data) => {
      const { item } = data;
      return (
        <TableCell align="left">
          {item?.department_id?.name}
        </TableCell>
      );
    },
  },
  {
    id: 6,
    key: nameColumns.manager,
    numeric: true,
    disablePadding: false,
    minWidth: 150,
    label: 'Giám đốc',
    render: (data) => {
      const { item } = data;
      return (
        <TableCell align="left">
          {item?.director_id?.name}
        </TableCell>
      );
    },
  },
  {
    id: 7,
    key: nameColumns.projectManagement,
    numeric: true,
    disablePadding: false,
    minWidth: 150,
    label: 'Quản lý',
    render: (data) => {
      const { item } = data;
      return (
        <TableCell align="left">{item?.manager_id?.name}</TableCell>
      );
    },
  },
  {
    id: 8,
    key: nameColumns.status,
    numeric: true,
    disablePadding: false,
    minWidth: 170,
    label: 'Trạng thái',
    render: (data) => {
      const { item, userInfoAruze } = data;
      return (
        <TableCell align="left">
          {/* <TableCellIcon
            isStatusCell
            contentCell="Trạng thái"
            propsStatus={{
              ...item,
              userLogged: userInfoAruze?.uid,
              status: item?.state?.code,
              [item?.state?.code]: true,
            }}
          /> */}
          <TableCellIconNew isStatusCell contentCell="Trạng thái" propsStatus={{ ...item, userLogged: userInfoAruze?.uid }} />
        </TableCell>
      );
    },
  },
  {
    id: 9,
    key: nameColumns.dateStartReality,
    numeric: true,
    disablePadding: false,
    minWidth: 200,
    label: 'Ngày bắt đầu thực tế',
    render: (data) => {
      const { item } = data;
      return (
        <TableCell align="left">
          <span>{item?.actual_start_date ? convertDateStringToLocal(item?.actual_start_date) : ''}</span>
        </TableCell>
      );
    },
  },
  {
    id: 10,
    key: nameColumns.dateEndReality,
    numeric: true,
    disablePadding: false,
    minWidth: 200,
    label: 'Ngày kết thúc thực tế',
    render: (data) => {
      const { item } = data;
      return (
        <TableCell align="left">
        <span>{item?.actual_end_date ? convertDateStringToLocal(item?.actual_end_date) : ''}</span>
      </TableCell>
      );
    },
  },
  {
    id: 11,
    key: nameColumns.userCreated,
    numeric: true,
    disablePadding: false,
    minWidth: 150,
    label: 'Người tạo',
    render: (data) => {
      const { item } = data;
      return (
        <TableCell align="left">
          <span>{item?.create_uid ? item.create_uid?.name : ''}</span>
        </TableCell>
      );
    },
  },
  {
    id: 12,
    key: nameColumns.dateCreated,
    numeric: true,
    disablePadding: false,
    minWidth: 200,
    label: 'Ngày tạo',
    render: (data) => {
      const { item } = data;
      return (
        <TableCell align="left">
          <span>{item?.create_date ? convertDateStringToLocal(item?.create_date) : ''}</span>
        </TableCell>
      );
    },
  },
  {
    id: 13,
    key: nameColumns.dateStartExpected,
    numeric: true,
    disablePadding: false,
    minWidth: 200,
    label: 'Ngày bắt đầu dự kiến',
    render: (data) => {
      const { item } = data;
      return (
        <TableCell align="left">
        <span>{item?.estimate_start_date ? convertDateStringToLocal(item?.estimate_start_date) : ''}</span>
      </TableCell>
      );
    },
  },
  {
    id: 14,
    key: nameColumns.dateEndExpected,
    numeric: true,
    disablePadding: false,
    minWidth: 200,
    label: 'Ngày kết thúc dự kiến',
    render: (data) => {
      const { item } = data;
      return (
        <TableCell align="left">
        <span>{item?.estimate_end_date ? convertDateStringToLocal(item?.estimate_end_date) : ''}</span>
      </TableCell>
      );
    },
  },
  {
    id: 15,
    key: nameColumns.copy,
    numeric: true,
    disablePadding: false,
    minWidth: 100,
    label: 'Sao chép',
    render: (data) => {
      const { item, handleCloneWork } = data;
      return (
        <TableCell>
          <TableCellComponent isShowAction txtTooltip="Sao chép" onClickDetail={() => handleCloneWork(item)} placement="flex-start"/>
        </TableCell>
      );
    },
  },
];
