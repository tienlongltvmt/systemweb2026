import { renderIconLevel, showDefaultImpact, showDefaultUrgency } from '@commons/utils';
import { PATH_ROUTE } from '@constants/pathRoute';
import { convertDateStringToLocal } from '@constants/shared';
import TableCellComponent from '@helpers/TableCellComponent';
import TableCellIcon from '@helpers/TableCellIcon';
import { Box, TableCell, Typography, Tooltip } from '@material-ui/core';
import { cloneWork } from '@services/actions/work';
import React from 'react';
import { useDispatch } from 'react-redux';
import { useHistory } from 'react-router';
import { icons } from '@assets/index';
import ButtonIcon from '@commons/Button/ButtonIcon';
import { cloneSchedule } from '@services/actions/scheduleRequest';
import PrioritizedComponent from '@commons/PrioritzedComponent';
import ImpactComponent from '@newCommon/ImpactComponent';
import TruncatedTooltipText from './TruncatedTooltipText';

export const columns = [
    {
        id: 2,
        title: '',
        key: 'copy',
        isClickRow:false,
        minWidth: 56,
        render: (row) => {
            let history = useHistory();
            const dispatch = useDispatch();

            const handleCloneWork = (event) => {
                const schedule_id = event?.id;
                dispatch(cloneSchedule({ schedule_id, type: 'copy' }));
                history.push({
                    pathname: PATH_ROUTE.createBusiness,
                    state: { type: 'schedule' },
                });
            };
            return (
                <ButtonIcon
                    iconSvg={icons?.iconDuplicate}
                    titleTooltip='Sao chép'
                    onClick={() => handleCloneWork(row)}
                />
            );
        },
    },

    // {
    //     id: 3,
    //     title: 'uu_tien',
    //     key: 'is_priority',
    //     isClickRow:false,
    //     minWidth: 116,
    //     render: (row) => {
    //         return (
    //             <PrioritizedComponent keyRequest="request.schedule" method="pin_request_schedule" {...row} />
    //         );
    //     },
    // },

    {
        id: 4,
        title: 'ma_ho_so_cong_viec',
        key: 'code',
        minWidth: 218,
        isSortable: true,
        render: (row) => {
            const history = useHistory();
            const handleChange = (id) => {
                return history.push({
                    pathname: `${PATH_ROUTE.listScheduleRequest}/${id}`,
                });
            };
            return (
                <Box onClick={() => handleChange(row.id)} style={{ cursor: 'pointer', color: '#005FAF', fontSize: 14, fontWeight: 500 }}>
                    {row?.code ? row.code : ''}
                </Box>
            );
        },
    },

    {
        id: 5,
        title: 'tieu_de',
        key: 'request_name',
        minWidth: 280,
        isSortable: false,
        render: (row) => {
            const fullText = row?.request_name || '';
            return (
                <TruncatedTooltipText fullText={fullText} maxLine={3}>
                    <Typography component="span" style={{ wordBreak: 'break-word' }}>
                        {fullText}
                    </Typography>
                </TruncatedTooltipText>
            );
        },
    },

    {
        id: 6,
        title: 'loai_cong_viec',
        key: 'category',
        minWidth: 188,
        type: 'object',
        isSortable: false,
    },

    {
        id: 8,
        title: 'phan_loai_thong_tin',
        key: 'default_impact',
        minWidth: 191,
        render: (row) => {
            const iconStyles = {
                width: 24,
                height: 24,
            };
            const { default_impact = {} } = row;
            const impact_id = default_impact.code || default_impact;

            return (
                <>
                    {/* <TableCellIcon
                            isDefaultImpact
                            iconStyles={iconStyles}
                            listIconCell={[
                                showDefaultImpact(String(impact_id))
                            ]}
                        /> */}
                    <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                        <ImpactComponent type={impact_id} isShowPasswordArea={false} />
                    </Box>
                </>
            );
        },
        isSortable: true,
    },

    {
        id: 7,
        title: 'ngay_tao',
        key: 'create_date',
        minWidth: 177,
        render: (row) => {
            return <>{row?.create_date ? convertDateStringToLocal(row?.create_date) : ''}</>;
        },
        isSortable: true,
    },

    {
        id: 9,
        title: 'so_luong_cong_viec',
        key: 'request_count',
        minWidth: 181,
        isSortable: true,
        hasAction: true,
        render: (row) => {
            const history = useHistory();
            const goToWorkSearch = (id) => {
                const schedule_id = id;
                history.push({
                    pathname: PATH_ROUTE.businessCompleted,
                    search: `?schedule_id=${schedule_id}`,
                });
            };
            return (
                <Box
                    align='right'
                    style={{
                        textAlign: 'center',
                        color: '#005FAF',
                        cursor: 'pointer',
                        fontWeight: '500',
                    }}
                    onClick={() => goToWorkSearch(row.id)}
                >
                    {row?.request_count ? row?.request_count : ''}
                </Box>
            );
        },
    },

    {
        id: 10,
        title: 'phong_ban_xu_ly',
        key: 'department',
        minWidth: 205,
        type: 'object',
        render: (row) => {
            const fullText = row?.department?.name || '';
            return (
                <TruncatedTooltipText fullText={fullText} maxLine={3}>
                    <Typography component="span" style={{ wordBreak: 'break-word' }}>
                        {fullText}
                    </Typography>
                </TruncatedTooltipText>
            );
        },
    },

    {
        id: 11,
        title: 'nguoi_thuc_hien',
        key: 'user',
        minWidth: 205,
        type: 'object',
        isSortable: false,
        render: (row) => {
            const userName = row?.user?.name || '';
            const userAvatar = row?.user?.avatar;
            return (
                <>
                    <Box display={'flex'} alignItems={'center'} style={{ gap: '12px' }}>
                        {userAvatar ? (
                            <img
                                src={userAvatar}
                                width={30}
                                height={30}
                                style={{ borderRadius: '50%', objectFit: 'cover' }}
                                onError={(e) => {
                                    e.target.onerror = null;
                                    e.target.style.display = 'none';
                                }}
                            />
                        ) : (
                            <Box
                                style={{
                                    width: 30,
                                    height: 30,
                                    borderRadius: '50%',
                                    backgroundColor: '#005FAF',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    color: '#FFFFFF',
                                    fontSize: 14,
                                    fontWeight: 600,
                                }}
                            >
                                {userName?.charAt(0)?.toUpperCase() || '?'}
                            </Box>
                        )}
                        <span>{userName}</span>
                    </Box>
                </>
            );
        },
    },

    {
        id: 12,
        title: 'hieu_luc_tu',
        key: 'start_date',
        minWidth: 205,
        render: (row) => {
            return <>{row?.start_date ? convertDateStringToLocal(row?.start_date) : ''}</>;
        },
        isSortable: true,
    },

    {
        id: 13,
        title: 'hieu_luc_den',
        key: 'end_date',
        minWidth: 205,
        render: (row) => {
            return <>{row?.end_date ? convertDateStringToLocal(row?.end_date) : ''}</>;
        },
        isSortable: true,
    },

    {
        id: 14,
        title: 'nguoi_tao',
        key: 'create_user',
        minWidth: 205,
        type: 'object',
        render: (row) => {
            const userName = row?.create_user?.name || '';
            const userAvatar = row?.create_user?.avatar;
            return (
                <>
                    <Box display={'flex'} alignItems={'center'} style={{ gap: '12px' }}>
                        {userAvatar ? (
                            <img
                                src={userAvatar}
                                width={30}
                                height={30}
                                style={{ borderRadius: '50%', objectFit: 'cover' }}
                                onError={(e) => {
                                    e.target.onerror = null;
                                    e.target.style.display = 'none';
                                }}
                            />
                        ) : (
                            <Box
                                style={{
                                    width: 30,
                                    height: 30,
                                    borderRadius: '50%',
                                    backgroundColor: '#005FAF',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    color: '#FFFFFF',
                                    fontSize: 14,
                                    fontWeight: 600,
                                }}
                            >
                                {userName?.charAt(0)?.toUpperCase() || '?'}
                            </Box>
                        )}
                        <span>{userName}</span>
                    </Box>
                </>
            );
        },
    },
];
