import ButtonIcon from '@commons/Button/ButtonIcon';
import { getUserInfoAruze } from '@commons/storage';
import { renderIconLevel, showTypeWork } from '@commons/utils';
import { PATH_ROUTE } from '@constants/pathRoute';
import { convertDateStringToLocal, getAvatarUrl } from '@constants/shared';
import TableCellComponent from '@helpers/TableCellComponent';
import TableCellIcon from '@helpers/TableCellIcon';
import TableCellIconNew from '@helpers/TableCellIconNew';
import { Box, Typography } from '@material-ui/core';
import { cloneWork } from "@services/actions/work";
import React from "react";
import { useDispatch } from 'react-redux';
import { useHistory } from 'react-router';
import { icons } from '@assets/index';
import ButtonContainer from '@commons/Button/ButtonContainer';
import PrioritizedComponent from '@commons/PrioritzedComponent';


export const columns =
    [
        {
            id: 20,
            title: 'uu_tien',
            key: 'is_priority',
            isClickRow:false,
            minWidth: 85,
            render: (row) => {
                return (
                    <PrioritizedComponent {...row}/>
                );
            },
        },
        {
            id: 2,
            title: 'loai',
            key: 'request_type',
            minWidth: 70,
            render: (row) => {
                const { request_type } = row;
                const typeWorkObj = showTypeWork(request_type ? request_type : '');
                return (
                    <div>
                        <TableCellIcon isTypeWorkCell contentCell={typeWorkObj.label} iconCell={typeWorkObj?.icon} />
                    </div>
                );
            },
        },
        {
            id: 3,
            title: 'ma_cong_viec',
            key: 'request_number',
            minWidth: 150,
            render: (row) => {
                return (
                    <>
                        {row?.request_number || ''}
                    </>
                );
            },
        },
        {
            id: 4,
            title: 'tieu_de',
            key: 'request_title',
            minWidth: 250,
            render: (row) => {
                return (
                    <>
                        {row?.request_title || ''}
                    </>
                );
            },
        },
        {
            id: 5,
            title: 'ngay_de_xuat',
            key: 'date',
            minWidth: 150,
            render: (row) => {
                return <>{row?.date ? convertDateStringToLocal(row?.date) : ''}</>;
            },
        },
        {
            id: 6,
            title: 'nguoi_de_xuat',
            key: 'user_id',
            minWidth: 150,
            type: 'object',
        },
        {
            id: 7,
            title: 'ly_do_thay_doi',
            key: 'reason',
            minWidth: 250,
            render: (row) => {
                return (
                    <>
                        {row?.reason || ''}
                    </>
                );
            },
        },
        {
            id: 8,
            title: 'sla_cu',
            key: 'sla_old',
            minWidth: 150,
            render: (row) => {
                return (
                    <>
                        {row?.sla_old || ''}
                    </>
                );
            },
        },
        {
            id: 9,
            title: 'deadline_cu',
            key: 'deadline_old',
            minWidth: 150,
            render: (row) => {
                return <>{row?.deadline_old ? convertDateStringToLocal(row?.deadline_old) : ''}</>;
            },
        },
        {
            id: 10,
            title: 'deadline_moi',
            key: 'deadline_new',
            minWidth: 150,
            render: (row) => {
                return <>{row?.deadline_new ? convertDateStringToLocal(row?.deadline_new) : ''}</>;
            },
        },
        {
            id: 11,
            title: 'sla_moi',
            key: 'sla_new',
            minWidth: 150,
            render: (row) => {
                return (
                    <>
                        {row?.sla_new || ''}
                    </>
                );
            },
        },
        {
            id: 12,
            title: 'trang_thai',
            key: 'state',
            minWidth: 150,
            render: (row) => {
                return (
                    <>
                        {row?.state?.code === 'app' && <img src={icons.approved_sla}></img>}
                        {row?.state?.code === 'refuse' && <img src={icons.refuse_sla}></img>}
                        {row?.state?.code === 'offer' && <img src={icons.wait_approve_sla}></img>}
                    </>
                );
            },
        },
        {
            id: 13,
            title: '',
            key: 'approve',
            minWidth: 200,
            sticky: true,
            render: (row, handleClickActionHover) => {
                const styleDone = {
                    color: 'rgb(247, 194, 69)',
                    backgroundColor: 'rgba(255, 255, 255, 1)',
                    border: '1px solid rgb(247, 194, 69)',
                    width: '120px'
                };
                const styleRefuse = {
                    color: 'rgb(235, 87, 87)',
                    fontSize: 14,
                    backgroundColor: 'rgba(255, 255, 255, 1)',
                    border: '1px solid rgb(235, 87, 87)',
                    marginLeft: 10,
                    width: '120px'
                };
                return (
                    row?.state?.code === 'offer' ?
                        <Box display='flex'>
                            <Typography style={{ fontWeight: 500, fontSize: 14, color: '#2068F6', width: 90, cursor: 'pointer'}} onClick={() => handleClickActionHover('action_change_approve_SLA', row)}>Phê duyệt</Typography>
                            <Typography style={{ fontWeight: 500, fontSize: 14, color: '#9E1D00', width: 90, cursor: 'pointer'}} onClick={() => handleClickActionHover('action_change_reject_SLA', row)}>Từ chối</Typography>
                            
                        </Box>
                        : ''
                );
            },
        },
    ];