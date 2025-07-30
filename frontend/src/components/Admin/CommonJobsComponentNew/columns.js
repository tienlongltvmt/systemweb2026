import React from 'react';
import { isOverDate, renderIconLevel, showTypeWork, calculateSLA, getUserLoginForUrl } from '@commons/utils';
import { getTokenAzure } from '@commons/storage';
import { Checkbox, TableCell, Typography } from '@material-ui/core';
import {TableCellIcon,TableCellIconNew} from '@helpers/';
import { TableCellDetail } from '@helpers/';
import { colors } from '@constants/colors';
import TableCellComponent from '@helpers/TableCellComponent';
import { convertDateStringToLocal } from '@constants/shared';
import { useHistory } from 'react-router';
import { PATH_ROUTE } from "@constants/pathRoute";

export const nameColumns = {
  checkbox: 'checkbox',
  type_menu: 'type',
  name: 'name',
  assign_department_name: 'assign_department_name',
  format: 'format', //tinh chat
  name_request: 'name_request',
  state: 'state',
  create_date: 'create_date',
  deadline_date: 'deadline_date',
  bas_limit_time: 'bas_limit_time', //sla
  process: 'process', //tien do
  crate_by_name: 'create_uid',
  user_name: 'user',
  levels: 'levels',
  actions: 'actions',
};
export const columsConfigurationTopic = [
  {
    id: 1,
    key: nameColumns.type_menu,
    numeric: true,
    disablePadding: false,
    label: 'Loại',
    render: (data) => {
      const { item } = data;
      // const typeWorkObj = showTypeWork(item?.type);
      const typeWorkObj = showTypeWork(item?.type?.code || item?.type);

      return (
        <TableCell align="left">
          <TableCellIcon isTypeWorkCell contentCell={typeWorkObj?.label} iconCell={typeWorkObj?.icon} />
        </TableCell>
      );
    },
  },
  {
    id: 2,
    key: nameColumns.name,
    numeric: true,
    disablePadding: false,
    minWidth: 150,
    label: 'Mã công việc',
    render: (data) => {
      const { item } = data;
      const history = useHistory()
      const ChangePageDetail = (requestID) =>{
        if (requestID) {
            return history.push({
              pathname: `${PATH_ROUTE.detailRequestNew}/${requestID}`,
            });
        }
      }
      return (
        <TableCell align="left">
          <TableCellDetail content={item.name} onClickDetail={() => ChangePageDetail(item?.id)} />
        </TableCell>
      );
    },
  },
  {
    id: 3,
    key: nameColumns.name_request,
    numeric: true,
    disablePadding: false,
    minWidth: 150,
    label: 'Tên công việc',
    render: (data) => {
      const { item } = data;
      return (
        <TableCell align="left">
          <TableCellDetail detailText={item.name} content={item.name_request} onClickDetail={() => ChangePageDetail(item?.id, item?.flag_approved)} />
        </TableCell>
      );
    },
  },
  {
    id: 4,
    key: nameColumns.assign_department_name,
    numeric: true,
    disablePadding: false,
    minWidth: 180,
    label: 'Bộ phận',
    render: (data) => {
      const { item } = data;
      return (
        <TableCell align="left">
            <Typography>{item.assign_department?.name}</Typography>
        </TableCell>
      );
    },
  },
  {
    id: 5,
    key: nameColumns.format,
    numeric: true,
    disablePadding: false,
    minWidth: 150,
    label: 'Tính chất',
    render: (data) => {
      const { item, userInfo } = data;
      return (
        <TableCell align="left">
            <Typography>
                {userInfo?.uid == item?.user_id?.id && 'Nhận việc'}
                {item?.user_id?.id == userInfo?.uid &&
                      item?.user_id?.id == item?.create_uid?.id && ' / '}
                {userInfo?.uid == item?.create_uid?.id && 'Giao việc'}
            </Typography>
        </TableCell>
      );
    },
  },
  {
    id: 6,
    key: nameColumns.state,
    numeric: true,
    disablePadding: false,
    minWidth: 120,
    label: 'Trạng thái',
    render: (data) => {
      const { item, userInfo } = data;
      return (
        <TableCell align="left">
          <TableCellIconNew
            isStatusCell
            contentCell="Trạng thái"
            propsStatus={{
              ...item,
              userLogged: userInfo?.uid,
            }}
          />
        </TableCell>
      );
    },
  },
  {
    id: 7,
    key: nameColumns.create_date,
    numeric: true,
    disablePadding: false,
    minWidth: 120,
    label: 'Thời gian tạo',
    render: (data) => {
      const { item } = data;
      return (
        <TableCell align="left">
          <Typography style={{ color: colors?.black }}>
          {item.create_date ? convertDateStringToLocal(item.create_date) : ''}
          </Typography>
        </TableCell>
      );
    },
  },
  {
    id: 8,
    key: nameColumns.deadline_date,
    numeric: true,
    disablePadding: false,
    minWidth: 120,
    label: 'Deadline',
    render: (data) => {
      const { item } = data;
      return (
        <TableCell align="left">
          <Typography
            style={{
              color: isOverDate(item.deadline_date) ? colors?.red : colors?.black,
            }}
          >
            {item.deadline_date ? convertDateStringToLocal(item.deadline_date) : ''}
          </Typography>
        </TableCell>
      );
    },
  },
  {
    id: 9,
    key: nameColumns.bas_limit_time,
    numeric: true,
    disablePadding: false,
    minWidth: 30,
    label: 'SLA',
    render: (data) => {
      const { item } = data;
      return (
        <TableCell align="left">
          {/* <Typography>{calculateSLA(item.bas_limit_time)}</Typography> */}
          <Typography>{item.bas_limit_time}</Typography>
        </TableCell>
      );
    },
  },
  {
    id: 10,
    key: nameColumns.process,
    numeric: true,
    disablePadding: false,
    minWidth: 120,
    label: 'Tiến độ',
    render: (data) => {
      const { item } = data;
      return (
        <TableCell align="left">
          <Typography style={{ fontSize: 12 }}>{item.process}</Typography>
        </TableCell>
      );
    },
  },
  {
    id: 11,
    key: nameColumns.crate_by_name,
    numeric: true,
    disablePadding: false,
    minWidth: 100,
    label: 'Người gửi',
    render: (data) => {
      const { item } = data;
      return (
        <TableCell align="left">
          <TableCellIcon
            isAvatarCell
            departmentName={item.create_uid?.name}
            email={item.create_uid?.email}
            contentCell={item.create_uid?.name}
            iconCell={item.create_uid.avatar ? `${item.create_uid.avatar}` : null}
            // iconCell={item.user_id.avatar}
        />
        </TableCell>
      );
    },
  },
  {
    id: 12,
    key: nameColumns.user_name,
    numeric: true,
    disablePadding: false,
    minWidth: 100,
    label: 'Người nhận',
    render: (data) => {
      const { item } = data;
      return (
        <TableCell align="left">
          <TableCellIcon
            isAvatarCellwork_email_user
            departmentName={item.user_id?.position?.name}
            email={item.user_id?.email}
            contentCell={item.user_id?.name}
            iconCell={item.user_id.avatar ? `${item.user_id.avatar}` : null}
            // iconCell={item.user_id.avatar}
          />
        </TableCell>
      );
    },
  },
  {
    id: 13,
    key: nameColumns.levels,
    numeric: true,
    disablePadding: false,
    minWidth: 100,
    label: 'Mức độ',
    render: (data) => {
      const { item } = data;
      const iconStyles = {
        width: 10,
        height: 20,
      };
      return (
        <TableCell align="left">
          <TableCellIcon
            isLevelWorkCell
            iconStyles={iconStyles}
            listIconCell={renderIconLevel({
              impact_id: item.default_impact?.code,
              urgency_id: item.default_urgency?.code,
            })}
          />
        </TableCell>
      );
    },
  },
  {
    id: 14,
    key: nameColumns.actions,
    numeric: true,
    disablePadding: false,
    minWidth: 100,
    label: 'Nhân bản',
    render: (data) => {
      const { handleCloneWork } = data;
      return (
        <TableCell >
          <TableCellComponent isShowAction txtTooltip="Sao chép" onClickDetail={() => handleCloneWork(item)} placement="flex-start" />
        </TableCell>
      );
    },
  },
];
