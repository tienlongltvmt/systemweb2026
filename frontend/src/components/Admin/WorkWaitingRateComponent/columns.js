import React from 'react';
import { isOverDate, renderIconLevel, showTypeWork, getUserLoginForUrl } from '@commons/utils';
import { getTokenAzure } from '@commons/storage';
import { TableCell, Typography, Button } from '@material-ui/core';
import {TableCellIcon,TableCellIconNew} from '@helpers/';
import { TableCellDetail } from '@helpers/';
import { colors } from '@constants/colors';
import { convertDateStringToLocal, checkDateOver } from '@constants/shared';
import { useHistory } from 'react-router';
import { PATH_ROUTE } from "@constants/pathRoute";

export const nameColumns = {
  type_menu: 'type_menu',
  name: 'name',
  title: 'title',
  department_process: 'department_process',
  deadline_date: 'deadline_date',
  reality_date: 'reality_date',
  user_name: 'user_name',
  levels: 'levels',
  evaluate: 'evaluate',
};
const ButtonCustom = (props) => {
  const { titleButton, style, onClick, isDisable } = props;

  return (
      <Button disabled={isDisable} onClick={onClick} style={style}>
          {titleButton}
      </Button>
  );
};
export const columsWorkWaitingRate = [
  {
    id: 1,
    key: nameColumns.type_menu,
    numeric: true,
    disablePadding: false,
    minWidth: 40,
    label: 'Loại',
    render: (data) => {
      const { item } = data;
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
    minWidth: 120,
    label: 'Mã công việc',
    render: (data) => {
      const { item } = data;
      const history = useHistory()
      const ChangePageDetail = (requestID) =>{
        if (requestID) {
            return history.push({
              pathname: `${PATH_ROUTE.detailRequestNew}/${requestID}`,
              state: { path_name:PATH_ROUTE.businessAwaitReview },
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
    key: nameColumns.title,
    numeric: true,
    disablePadding: false,
    minWidth: 200,
    label: 'Tiêu đề',
    render: (data) => {
      const { item } = data;
      return (
        <TableCell align="left">
          {item?.name_request || false}
        </TableCell>
      );
    },
  },
  {
    id: 4,
    key: nameColumns.department_process,
    numeric: true,
    disablePadding: false,
    minWidth: 200,
    label: 'Phòng ban xử lý',
    render: (data) => {
      const { item } = data;
      return (
        <TableCell align="left">
           {item?.assign_department?.name || false }
        </TableCell>
      );
    },
  },
  {
    id: 5,
    key: nameColumns.deadline_date,
    numeric: true,
    disablePadding: false,
    minWidth: 120,
    label: 'Deadline',
    render: (data) => {
      const { item } = data;
      return (
        <TableCell align="left">
          <Typography style={{ color: colors?.black }}>
            {item.deadline_date ? convertDateStringToLocal(item.deadline_date) : ''}
          </Typography>
        </TableCell>
      );
    },
  },
  {
    id: 6,
    key: nameColumns.reality_date,
    numeric: true,
    disablePadding: false,
    minWidth: 200,
    label: 'Ngày thực tế hoàn thành',
    render: (data) => {
      const { item } = data;
      const colorOver = checkDateOver(item?.deadline_date,item?.actual_completion_date) < 0 ? {color:'#FF0000'} : {};
      return (
        <TableCell align="left" style={colorOver}>
            {item.actual_completion_date ? convertDateStringToLocal(item.actual_completion_date) : ''}
        </TableCell>
      );
    },
  },
  {
    id: 7,
    key: nameColumns.user_name,
    numeric: true,
    disablePadding: false,
    minWidth: 120,
    label: 'Người thực hiện',
    render: (data) => {
      const { item } = data;
      return (
        <TableCell align="left">
          <TableCellIcon
            isAvatarCell={item.user_id?.name && item.user_id.avatar ? true : false}
            departmentName={item.user_id?.name}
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
    id: 8,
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
    id: 9,
    key: nameColumns.evaluate,
    numeric: true,
    disablePadding: false,
    minWidth: 200,
    label: 'Đánh giá',
    render: (data,handleClickRate) => {
      const { item } = data;
      const styleButtonApi = {
        color: 'rgba(255, 255, 255, 1)',
        backgroundColor: 'rgba(247, 194, 69, 1)',
        border: 'rgba(255, 255, 255, 1)',
        width: '150px'
    };
      return (
        <TableCell >
          {Array.isArray(item?.buttons) && item?.buttons?.length > 0 &&
          <ButtonCustom
              titleButton={item?.buttons[0]?.name}
              style={{
              ...styleButtonApi,
              }}
              onClick={() => handleClickRate(item)}
          />
          }
        </TableCell>
      );
    },
  },
];
