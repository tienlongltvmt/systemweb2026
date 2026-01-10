import React from 'react';
import { TableCell, Typography } from '@material-ui/core';
import { Tooltip } from '@mui/material';
import { convertDateStringToLocal, getAvatarUrl } from '@constants/shared';
import { TableCellIconNew } from '@helpers';
import TableCellIcon from '@helpers/TableCellIcon';
import icons from '@assets/icon';
import { colors } from '@constants/colors';
import { ACTION_TABLE_NEWS, listStatusNews } from '@constants/listMenuNew';

const normalText = {
  color: colors.systemBlack,
  fontSize: 14,
  lineHeight: '150%',
  fontWeight: 400,
};

export const nameColumns = {
  checkbox: 'checkbox',
  codeNews: 'code',
  nameNews: 'name_news',
  groupNews: 'group_news',
  dateCreated: 'date_created',
  userCreated: 'user_created',
  userApproved: 'user_approved',
  dateSubmit: 'date_submit',
  statusNews: 'status_news',
  stateNews: 'state_news',
  countView: 'count_view',
  countLike: 'count_liked',
  countComment: 'count_comment',
  action: 'action',
};
export const columsProject = [
  {
    id: 99,
    key: nameColumns.action,
    numeric: false,
    disablePadding: false,
    minWidth: 181,
    label: '',
    render: (data, handleChangePage) => {
      const { item } = data;
      return (
        <TableCell
          style={{
            cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'left', minHeight: 74
          }}
          align='left'
        >
          <div style={{ display: 'flex', gap: 7 }}>
            <Tooltip
              title={item?.state?.name == 'Đã duyệt' ? 'Đã duyệt' : 'Phê duyệt'}
              placement="top"
              arrow
              slotProps={{
                tooltip: {
                  sx: {
                    backgroundColor: colors.brandTooltip,
                    color: colors.white,
                    fontSize: '12px',
                    fontWeight: 500,
                    borderRadius: '8px',
                    maxWidth: '91px',
                    maxHeight: '29px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    textAlign: 'center',
                  },
                },
                arrow: {
                  sx: {
                    color: colors.brandTooltip,
                    '&::before': {
                      boxShadow: 'none',
                      border: 'none',
                    },
                  },
                }
              }}
            >
              <img
                src={item?.state?.code == 'wait_approve' ? icons.checkedApproveBtn : icons.unCheckedApproveBtn}
                width={32}
                height={32}
                onClick={(e) => {
                  e.stopPropagation();
                  if (item?.state?.code == 'wait_approve') {
                    handleChangePage(item.id, ACTION_TABLE_NEWS.APPROVED);
                  }
                }}
              />
            </Tooltip>
            <Tooltip
              title="Chỉnh sửa"
              arrow
              placement="top"
              slotProps={{
                tooltip: {
                  sx: {
                    backgroundColor: colors.brandTooltip,
                    color: colors.white,
                    fontSize: '12px',
                    fontWeight: 500,
                    borderRadius: '8px',
                    maxWidth: '91px',
                    maxHeight: '29px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    textAlign: 'center',
                  },
                },
                arrow: {
                  sx: {
                    color: colors.brandTooltip,
                    '&::before': {
                      boxShadow: 'none',
                      border: 'none',
                    },
                  },
                }
              }}
            >
              <img
                src={icons.editBtn}
                width={32}
                height={32}
                onClick={(e) => {
                  e.stopPropagation();
                  handleChangePage(item.id, ACTION_TABLE_NEWS.EDIT);
                }}
              />
            </Tooltip>
            <Tooltip
              title="Xóa"
              arrow
              placement="top"
              slotProps={{
                tooltip: {
                  sx: {
                    backgroundColor: colors.brandTooltip,
                    color: colors.white,
                    fontSize: '12px',
                    fontWeight: 500,
                    borderRadius: '8px',
                    maxWidth: '91px',
                    maxHeight: '29px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    textAlign: 'center',
                  },
                },
                arrow: {
                  sx: {
                    color: colors.brandTooltip,
                    '&::before': {
                      boxShadow: 'none',
                      border: 'none',
                    },
                  },
                }
              }}
            >
              <img
                src={item?.state?.code == 'approved' ? icons.disableDeleteBtn : icons.deleteBtn}
                width={32}
                height={32}
                onClick={(e) => {
                  e.stopPropagation();
                  if (item?.state?.code != 'approved') {
                    handleChangePage(item.id, ACTION_TABLE_NEWS.DELETE);
                  }
                }}
              />
            </Tooltip>
            {
              item?.state?.code == 'approved' ?
                <Tooltip
                  title={item.status == listStatusNews.REMOVE_PUBLIC ? 'Công khai' : 'Bỏ công khai'}
                  arrow
                  placement="top"
                  slotProps={{
                    tooltip: {
                      sx: {
                        backgroundColor: colors.brandTooltip,
                        color: colors.white,
                        fontSize: '12px',
                        fontWeight: 500,
                        borderRadius: '8px',
                        maxWidth: '91px',
                        maxHeight: '29px',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        textAlign: 'center',
                      },
                    },
                    arrow: {
                      sx: {
                        color: colors.brandTooltip,
                        '&::before': {
                          boxShadow: 'none',
                          border: 'none',
                        },
                      },
                    }
                  }}
                >
                  <img
                    src={item.status == listStatusNews.REMOVE_PUBLIC ? icons.showBtn : icons.hiddenBtn}
                    width={32}
                    height={32}
                    onClick={(e) => {
                      e.stopPropagation();
                      handleChangePage(item.id, item.status == listStatusNews.REMOVE_PUBLIC
                        ? ACTION_TABLE_NEWS.PUBLIC
                        : ACTION_TABLE_NEWS.UN_PUBLIC
                      )
                    }}
                  />
                </Tooltip>
                :
                <></>
            }
          </div>
        </TableCell>
      );
    },
  },
  {
    id: nameColumns.codeNews,
    key: nameColumns.codeNews,
    numeric: false,
    disablePadding: false,
    minWidth: 175,
    label: 'ma',
    render: (data, handleChangePage) => {
      const { item } = data;
      return (
        <TableCell
          style={{ cursor: 'pointer', color: colors.brandSecondC1000 }}
          align='left'
          onClick={() => handleChangePage(item.id)}
        >
          {item.code}
        </TableCell>
      );
    },
  },
  {
    id: nameColumns.nameNews,
    key: nameColumns.nameNews,
    numeric: true,
    disablePadding: false,
    minWidth: 359,
    label: 'tieu_de',
    render: (data, handleChangePage) => {
      const { item } = data;
      return (
        <TableCell style={{ wordBreak: 'break-word' }} align='left'>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, cursor: 'pointer' }}>
            <img src={item.avatar}  style={{ borderRadius: 8, width: '54px', height: '42px', objectFit: 'cover' }} />
            <p className='text-truncate-2-lines' style={{
              ...normalText,
            }}>{item?.name}</p>
          </div>
        </TableCell>
      );
    },
  },
  {
    id: nameColumns.groupNews,
    key: nameColumns.groupNews,
    numeric: true,
    disablePadding: false,
    minWidth: 170,
    label: 'nhom_tin',
    render: (data) => {
      const { item } = data;
      return <TableCell>
        <span className='text-truncate-2-lines' style={{
          ...normalText,
        }}>
          {item?.kind_of_news?.name || false}
        </span>
      </TableCell>;
    },
  },
  {
    id: nameColumns.dateCreated,
    key: nameColumns.dateCreated,
    numeric: true,
    disablePadding: false,
    minWidth: 170,
    label: 'ngay_tao',
    render: (data) => {
      const { item } = data;
      return (
        <TableCell align='left'>
          <span className='text-truncate-2-lines' style={{
            ...normalText,
          }}>
            {item?.create_date ? convertDateStringToLocal(item?.create_date) : ''}
          </span>
        </TableCell>
      );
    },
  },
  {
    id: 5,
    key: nameColumns.userCreated,
    numeric: true,
    disablePadding: false,
    minWidth: 170,
    label: 'nguoi_tao',
    render: (data) => {
      const { item } = data;
      return (
        <TableCell>
          <TableCellIcon
            isAvatarCell={Boolean(item?.author.avatar)}
            contentCell={item?.author?.name}
            iconCell={item?.author?.avatar ? getAvatarUrl(item?.author) : null}
            email={item?.author?.email}
          />
        </TableCell>
      );
    },
  },
  {
    id: nameColumns.dateSubmit,
    key: nameColumns.dateSubmit,
    numeric: true,
    disablePadding: false,
    minWidth: 170,
    label: 'ngay_dang',
    render: (data) => {
      const { item } = data;
      return (
        <TableCell align='left'>
          <span className='text-truncate-2-lines' style={{
            ...normalText,
          }}>
            {item?.date_submit ? convertDateStringToLocal(item?.date_submit) : ''}
          </span>
        </TableCell>
      );
    },
  },
  {
    id: nameColumns.statusNews,
    key: nameColumns.statusNews,
    numeric: true,
    disablePadding: false,
    minWidth: 134,
    label: 'trang_thai',
    render: (data) => {
      const { item, userInfoAruze } = data;
      return (
        <TableCell align='left'>
          <TableCellIconNew
            isStatusCell
            contentCell={item?.state?.name}
            propsStatus={{ ...item, userLogged: userInfoAruze?.uid }}
          />
        </TableCell>
      );
    },
  },
  {
    id: nameColumns.stateNews,
    key: nameColumns.stateNews,
    numeric: true,
    disablePadding: false,
    minWidth: 188,
    label: 'tinh_trang',
    render: (data) => {
      const { item } = data;
      return (
        <TableCell>
          <Typography
            style={{
              color: item?.status === listStatusNews.REMOVE_PUBLIC
                ? colors.brandMainC600
                : colors.brandMainC1000
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <img
                src={item?.status === listStatusNews.REMOVE_PUBLIC ? icons.iconUnPublic : icons.iconPublic}
                width={24} height={24} />
              <p>
                {item?.status}
              </p>
            </div>
          </Typography>
        </TableCell>
      );
    },
  },
  {
    id: nameColumns.userApproved,
    key: nameColumns.userApproved,
    numeric: true,
    disablePadding: false,
    minWidth: 170,
    label: 'nguoi_phe_duyet',
    render: (data) => {
      const { item } = data;
      return (
        <TableCell>
          <TableCellIcon
            isAvatarCell={Boolean(item?.author_approve?.avatar)}
            contentCell={item?.author_approve?.name}
            iconCell={
              item?.author_approve?.avatar ? getAvatarUrl(item?.author_approve) : null
            }
          />
        </TableCell>
      );
    },
  },
  {
    id: nameColumns.countView,
    key: nameColumns.countView,
    numeric: true,
    disablePadding: false,
    minWidth: 140,
    label: 'luot_xem',
    render: (data) => {
      const { item } = data;
      return <TableCell align='left'>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <img src={icons.viewNews} width={24} height={24} />
          <p>{item?.count_view || 0}</p>
        </div>
      </TableCell>;
    },
  },
  {
    id: nameColumns.countLike,
    key: nameColumns.countLike,
    numeric: true,
    disablePadding: false,
    minWidth: 140,
    label: 'luot_yeu_thich',
    render: (data) => {
      const { item } = data;
      return <TableCell align='left'>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <img src={icons.heartNews} width={24} height={24} />
          <p>{item?.count_liked || 0}</p>
        </div>
      </TableCell>;
    },
  },
  {
    id: nameColumns.countComment,
    key: nameColumns.countComment,
    numeric: true,
    disablePadding: false,
    minWidth: 140,
    label: 'luot_binh_luan',
    render: (data) => {
      const { item } = data;
      return <TableCell align='left'>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <img src={icons.commentNews} width={24} height={24} />
          <p>{item?.count_comment || 0}</p>
        </div>
      </TableCell>;
    },
  },
];
