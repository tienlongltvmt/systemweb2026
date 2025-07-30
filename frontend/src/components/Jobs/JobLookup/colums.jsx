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
import { useDispatch, useSelector } from 'react-redux';
import { useHistory } from 'react-router';
import { icons } from '@assets/index';
import PrioritizedComponent from '../../../commons/PrioritzedComponent';
import StateComponent from '../Detail/StateComponent';

export const TypeTable = {
    tree: 'tree',
    flat: 'flat',
};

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
            title:  'loai',
            key: 'type',
            minWidth: 70,
            render: (row) => {
                const { display_type, type } = row;
                const typeWorkObj = showTypeWork(display_type ? display_type : '');
                return (
                    <div>
                        <TableCellIcon isTypeWorkCell contentCell={typeWorkObj.label} iconCell={typeWorkObj?.icon} />
                    </div>
                );
            },
        },
    {
        id: 3,
        title: 'ma_ho_so_cong_viec',
        key: 'name',
        minWidth: 190,
        isSortable: true,
        render: (row) => {
            return <Box>{row?.name ? row.name : ''}</Box>;
        },
    },
    {
        id: 4,
        title: 'tieu_de',
        key: 'name_request',
        minWidth: 250,
        isSortable: true,
        render: (row) => {
            return (
                <Typography style={{ wordBreak: 'break-word' }}>
                    {row?.name_request ? row.name_request : ''}
                </Typography>
            );
        },
    },
    {
        id: 5,
        title: 'ten_loai_cong_viec',
        key: 'category_id',
        minWidth: 200,
        type: 'object',
    },
    {
        id: 15,
        title: 'phong_ban_yeu_cau',
        key: 'author_department',
        minWidth: 250,
        type: 'object',
    },
    {
        id: 10,
        title: 'deadline',
        key: 'deadline_date',
        isSortable: true,
        minWidth: 150,
        render: (row) => {
            const checkStatus =
                row?.state.code === 'closed' ||
                row?.state.code === 'flag_reject' ||
                row?.state.code === 'flag_cancel'
                    ? false
                    : true;
            return <>{row?.deadline_date ? convertDateStringToLocal(row?.deadline_date) : ''}</>;
        },
    },
    {
        id: 6,
        title: 'phong_ban_thuc_hien',
        key: 'assign_department',
        minWidth: 250,
        type: 'object',
    },
    {
        id: 7,
        title: 'du_an',
        key: 'project_id',
        minWidth: 150,
        render: (row) => {
            return <>{row?.project_id?.name || ''}</>;
        },
    },
    {
        id: 8,
        title: 'trang_thai',
        key: 'state',
        minWidth: 125,
        render: (row) => {
            const userInfo = getUserInfoAruze();
            const isShowStateComponent = [
                'approved_request_request',
                'approved_request_request',
                'refuse_request_request',
                'save_request_request',
                'refuse_after_approved_request_request',
            ].includes(row?.state?.code);
            return (
                <>
                    {isShowStateComponent ? (
                        <StateComponent state={row?.state} />
                    ) : (
                        <img src={icons[row?.state?.code]}></img>
                    )}
                </>
            );
        },
    },
    {
        id: 15,
        title: 'so_cong_viec_da_xu_ly',
        key: 'rate_done_request',
        minWidth: 180,
        render: (row) => {
            return (
                <Box align="center">
                    {row?.request_count ? `${row?.request_done_count}/${row?.request_count}` : ''}
                </Box>
            );
        },
    },
    {
        id: 20,
        title: 'ngay_xu_li',
        key: 'date_modified',
        minWidth: 150,
        render: (row) => {
            return <>{row?.date_modified ? convertDateStringToLocal(row?.date_modified) : ''}</>;
        },
    },
    {
        id: 9,
        title: 'thoi_gian_tao',
        key: 'create_date',
        minWidth: 150,
        isSortable: true,
        render: (row) => {
            return <>{row?.create_date ? convertDateStringToLocal(row?.create_date) : ''}</>;
        },
    },
    {
        id: 11,
        title: 'nguoi_yeu_cau',
        key: 'create_uid',
        minWidth: 150,
        type: 'object',
    },
    {
        id: 12,
        title: 'nguoi_nhan',
        key: 'user_id',
        minWidth: 150,
        render: (row) => {
            return (
                <>
                    <TableCellIcon
                        hiddenTooltip={true}
                        isAvatarCell
                        contentCell={row.user_id.name}
                        iconCell={row.user_id.avatar ? getAvatarUrl(row.user_id) : null}
                    />
                </>
            );
        },
    },
    {
        id: 13,
        title: 'muc_do',
        key: 'level',
        minWidth: 100,
        render: (row) => {
            const iconStyles = {
                width: 10,
                height: 20,
            };
            const { default_impact = {}, default_urgency = {} } = row;
            const impact_id = default_impact.code || default_impact;
            const urgency_id = default_urgency.code || default_urgency;

            return (
                <>
                    <TableCellIcon
                        isLevelWorkCell
                        iconStyles={iconStyles}
                        listIconCell={renderIconLevel({
                            impact_id,
                            urgency_id,
                        })}
                    />
                </>
            );
        },
    },
        {
            id: 14,
            title: '',
            key: 'copy',
            minWidth: 70,
            sticky: true,
            render: (row) => {
                let history = useHistory();
                const dispatch = useDispatch()
                const handleCloneWork = (event) => {
                    const request_id = event?.id;
                    dispatch(cloneWork({ request_id }));
                    const type = _.get(event, 'type', '');
                    const { code = type } = type;
                    code === 'task' && history.push({ pathname: PATH_ROUTE.createBusiness, state: { id: request_id } });
                    code === 'cms' && history.push({ pathname: PATH_ROUTE.newCreateProfile, state: { id: request_id } });
                    code === 'service_desk' && history.push(PATH_ROUTE.createServices);
                };
                return (
                    <>
                        <ButtonIcon iconSvg={icons?.iconDuplicate} titleTooltip="Sao chép" onClick={() => handleCloneWork(row)} />
                    </>

                );
            },
        },
];
