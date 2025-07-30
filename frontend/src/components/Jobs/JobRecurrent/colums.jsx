import { renderIconLevel } from '@commons/utils';
import { PATH_ROUTE } from '@constants/pathRoute';
import { convertDateStringToLocal } from '@constants/shared';
import TableCellComponent from '@helpers/TableCellComponent';
import TableCellIcon from '@helpers/TableCellIcon';
import { Box, TableCell } from '@material-ui/core';
import { cloneWork } from "@services/actions/work";
import React from "react";
import { useDispatch } from 'react-redux';
import { useHistory } from 'react-router';
import { icons } from '@assets/index';
import ButtonIcon from '@commons/Button/ButtonIcon';
import { cloneSchedule } from '@services/actions/scheduleRequest';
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
                    <PrioritizedComponent keyRequest="request.schedule" method="pin_request_schedule" {...row} />
                );
            },
        },
        {
            id: 2,
            title: 'ma_cong_viec',
            key: 'code',
            minWidth: 150,
            isSortable: true,
            render: (row) => {
                const history = useHistory();
                const handleChange = id => {
                    return history.push({
                        pathname: `${PATH_ROUTE.listScheduleRequest}/${id}`
                    });
                }
                return (
                    <Box onClick={() => handleChange(row.id)} style={{ cursor: 'pointer' }}>
                        {row?.code ? row.code : ''}
                    </Box>
                );
            },
        },
        {
            id: 3,
            title: 'tieu_de',
            key: 'request_name',
            minWidth: 350,
            isSortable: true
        },
        {
            id: 4,
            title: 'ten_loai_cong_viec',
            key: 'category',
            minWidth: 250,
            type: 'object',
            isSortable: false
        },
        {
            id: 5,
            title: 'phong_ban_xu_ly',
            key: 'department',
            minWidth: 200,
            type: 'object',
            isSortable: false
        },
        {
            id: 6,
            title: 'so_luong_cong_viec',
            key: 'request_count',
            minWidth: 185,
            isSortable: true,
            hasAction: true,
            render: (row) => {
                const history = useHistory();
                const goToWorkSearch= id => {
                    const schedule_id = id
                    history.push({
                        pathname: PATH_ROUTE.businessCompleted,
                        search: `?schedule_id=${schedule_id}`
                    })
                }
                return <Box align='right' style={{ textDecoration: 'underline', color: '#0000EE', cursor: 'pointer' }} onClick={() => goToWorkSearch(row.id)}>{row?.request_count ? row?.request_count : ''}</Box>;
            },
        },
        {
            id: 7,
            title: 'thoi_gian_tao',
            key: 'create_date',
            minWidth: 150,
            render: (row) => {
                return <>{row?.create_date ? convertDateStringToLocal(row?.create_date) : ''}</>;
            },
            isSortable: true
        },
        {
            id: 8,
            title: 'nguoi_tao',
            key: 'create_user',
            minWidth: 150,
            type: 'object',
            isSortable: false
        },
        {
            id: 9,
            title: 'nguoi_nhan',
            key: 'user',
            minWidth: 150,
            type: 'object',
            isSortable: false
        },
        {
            id: 10,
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
            isSortable: false
        },
        {
            id: 11,
            title: '',
            key: 'copy',
            sticky: true,
            minWidth: 70,
            render: (row) => {

                let history = useHistory();
                const dispatch = useDispatch()


                const handleCloneWork = (event) => {
                    const schedule_id = event?.id;
                    dispatch(cloneSchedule({ schedule_id, type: 'copy' }))
                    history.push({
                        pathname: PATH_ROUTE.createBusiness,
                        state: { type: 'schedule' }
                    });
                };
                return (
                    <ButtonIcon iconSvg={icons?.iconDuplicate} titleTooltip="Sao chép" onClick={() => handleCloneWork(row)} />
                );
            },
        },
    ];