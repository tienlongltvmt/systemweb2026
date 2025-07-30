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
import ButtonIcon from '@commons/Button/ButtonIcon';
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
            key: 'type',
            minWidth: 70,
            isSortable: true,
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
            title: 'ma_cong_viec',
            key: 'name',
            minWidth: 150,
            render: (row) => {
                return (
                    <Box style={{ cursor: 'pointer' }}>
                        {row?.name ? row.name : ''}
                    </Box>
                );
            },
        },
        {
            id: 4,
            title: 'ten_cong_viec',
            key: 'name_request',
            minWidth: 150,
        },
        {
            id: 5,
            title: 'bo_phan',
            key: 'assign_department',
            minWidth: 250,
            type: 'object'
        },
        // {
        //     id: 6,
        //     title: 'Tính chất',
        //     key: 'project_id',
        //     minWidth: 150,
        //     render: (row) => {
        //         return (
        //             <>
        //                 {'Giao việc'}
        //             </>
        //         );
        //     },
        // },
        {
            id: 7,
            title: 'trang_thai',
            key: 'state',
            minWidth: 125,
            render: (row) => {
                const userInfo = getUserInfoAruze();
                return (
                    <>
                        <img src={icons[row?.state?.code]}></img>
                    </>
                );
            },
        },
        {
            id: 8,
            title: 'thoi_gian_tao',
            key: 'create_date',
            minWidth: 150,
            render: (row) => {
                return <Typography style={{fontSize: 14}}>{row?.create_date ? convertDateStringToLocal(row?.create_date) : ''}</Typography>;
            },
        },
        {
            id: 9,
            title: 'deadline',
            key: 'deadline_date',
            minWidth: 150,
            render: (row) => {
                const checkStatus = (row?.state.code === 'closed' || row?.state.code === 'flag_reject' || row?.state.code === 'flag_cancel') ? false : true;
                return <Typography style={{fontSize: 14}}>{row?.deadline_date ? convertDateStringToLocal(row?.deadline_date) : ''}</Typography>;
            },
        },
        // {
        //     id: 10,
        //     title: 'SLA Tiến độ',
        //     key: 'sla',
        //     minWidth: 150,
        //     render: (row) => {
        //         return (
        //             <>
                        
        //             </>
        //         );
        //     },
        // },
        {
            id: 11,
            title: 'nguoi_gui',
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
                        <TableCellIcon hiddenTooltip={true} isAvatarCell contentCell={row.user_id.name} iconCell={row.user_id.avatar ? getAvatarUrl(row.user_id) : null} />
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
            title: 'Nhân bản',
            key: 'copy',
            sticky: true,
            minWidth: 70,
            render: (row) => {
                let history = useHistory();
                const dispatch = useDispatch()
                const handleCloneWork =(event)=>{
                    const request_id = event?.id;
                    dispatch(cloneWork({request_id}));
                    const type = _.get(event, 'type', '');
                    const {code = type} = type;
                    code === 'task' && history.push({pathname:PATH_ROUTE.createBusiness,state:{id:request_id}});
                    code === 'cms' && history.push({pathname:PATH_ROUTE.newCreateProfile,state:{id:request_id}});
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