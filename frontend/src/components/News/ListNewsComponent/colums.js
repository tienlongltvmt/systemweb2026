import React from 'react';
import { TableCell, Typography } from '@material-ui/core';
import { convertDateStringToLocal, getAvatarUrl } from '@constants/shared';
import { TableCellIconNew } from '@helpers';
import TableCellIcon from '@helpers/TableCellIcon';
import icons from '@assets/icon';
import { colors } from '@constants/colors';

export const nameColumns = {
    checkbox: 'checkbox',
    codeNews: 'code_news',
    nameNews: 'name_news',
    groupNews: 'group_news',
    dateCreated: 'date_created',
    userCreated: 'user_created',
    userApproved: 'user_approved',
    dateSubmit: 'date_submit',
    statusNews: 'status_news',
    stateNews: 'state_news',
    countView: 'count_view',
    countLike: 'count_like',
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
        minHeight: 68,
        render: (data, handleChangePage) => {
            const { item } = data;
            return (
                <TableCell
                    style={{ cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
                    align='left'
                    onClick={() => handleChangePage(item.id)}
                >
                    <div style={{ display: 'flex', gap: 7 }}>
                      <img src={icons.checkedApproveBtn} width={32} height={32} />
                      <img src={icons.editBtn} width={32} height={32} />
                      <img src={icons.deleteBtn} width={32} height={32} />
                      <img src={icons.showBtn} width={32} height={32} />
                    </div>
                </TableCell>
            );
        },
    },
    {
        id: 1,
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
        id: 2,
        key: nameColumns.nameNews,
        numeric: true,
        disablePadding: false,
        minWidth: 250,
        label: 'tieu_de',
        render: (data, handleChangePage) => {
            const { item } = data;
            return (
                <TableCell style={{ wordBreak: 'break-word' }} align='left'>
                    {item?.name}
                </TableCell>
            );
        },
    },
    {
        id: 3,
        key: nameColumns.groupNews,
        numeric: true,
        disablePadding: false,
        minWidth: 200,
        label: 'nhom_tin',
        render: (data) => {
            const { item } = data;
            return <TableCell>{item?.kind_of_news?.name || false}</TableCell>;
        },
    },
    {
        id: 4,
        key: nameColumns.dateCreated,
        numeric: true,
        disablePadding: false,
        minWidth: 200,
        label: 'ngay_tao',
        render: (data) => {
            const { item } = data;
            return (
                <TableCell align='left'>
                    <span>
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
        minWidth: 250,
        label: 'nguoi_tao',
        render: (data) => {
            const { item } = data;
            return (
                <TableCell>
                    <TableCellIcon
                        isAvatarCell={Boolean(item?.author.avatar)}
                        contentCell={item?.author?.email}
                        iconCell={item?.author?.avatar ? getAvatarUrl(item?.author) : null}
                    />
                </TableCell>
            );
        },
    },
    {
        id: 6,
        key: nameColumns.dateSubmit,
        numeric: true,
        disablePadding: false,
        minWidth: 200,
        label: 'ngay_dang',
        render: (data) => {
            const { item } = data;
            return (
                <TableCell align='left'>
                    <span>
                        {item?.date_submit ? convertDateStringToLocal(item?.date_submit) : ''}
                    </span>
                </TableCell>
            );
        },
    },
    {
        id: 7,
        key: nameColumns.statusNews,
        numeric: true,
        disablePadding: false,
        minWidth: 170,
        label: 'trang_thai',
        render: (data) => {
            const { item, userInfoAruze } = data;
            return (
                <TableCell align='left'>
                    <TableCellIconNew
                        isStatusCell
                        contentCell={'trang_thai'}
                        propsStatus={{ ...item, userLogged: userInfoAruze?.uid }}
                    />
                </TableCell>
            );
        },
    },
    {
        id: 8,
        key: nameColumns.stateNews,
        numeric: true,
        disablePadding: false,
        minWidth: 100,
        label: 'tinh_trang',
        render: (data) => {
            const { item } = data;
            return (
                <TableCell>
                    <Typography
                        style={{ color: item?.status === 'Bỏ công khai' ? '#FD4848' : '#27AE60' }}
                    >
                        {item?.status}
                    </Typography>
                </TableCell>
            );
        },
    },
    {
        id: 9,
        key: nameColumns.userApproved,
        numeric: true,
        disablePadding: false,
        minWidth: 250,
        label: 'nguoi_phe_duyet',
        render: (data) => {
            const { item } = data;
            return (
                <TableCell>
                    <TableCellIcon
                        isAvatarCell={Boolean(item?.author_approve?.avatar)}
                        contentCell={item?.author_approve?.email}
                        iconCell={
                            item?.author_approve?.avatar ? getAvatarUrl(item?.author_approve) : null
                        }
                    />
                </TableCell>
            );
        },
    },
    {
        id: 10,
        key: nameColumns.countView,
        numeric: true,
        disablePadding: false,
        minWidth: 120,
        label: 'luot_xem',
        textRight: true,
        render: (data) => {
            const { item } = data;
            return <TableCell align='right'>{item?.count_view}</TableCell>;
        },
    },
    {
        id: 11,
        key: nameColumns.countLike,
        numeric: true,
        disablePadding: false,
        minWidth: 120,
        label: 'luot_yeu_thich',
        textRight: true,
        render: (data) => {
            const { item } = data;
            return <TableCell align='right'>{item?.count_liked}</TableCell>;
        },
    },
    {
        id: 12,
        key: nameColumns.countComment,
        numeric: true,
        disablePadding: false,
        minWidth: 120,
        label: 'luot_binh_luan',
        textRight: true,
        render: (data) => {
            const { item } = data;
            return <TableCell align='right'>{item?.count_comment}</TableCell>;
        },
    },
];
