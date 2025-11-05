import { getDeadlineStatus, showIconImpact, showTypeWork } from '@commons/utils';
import { PATH_ROUTE } from '@constants/pathRoute';
import { checkDateOver, convertDateStringToLocal, getAvatarUrl } from '@constants/shared';
import TableCellIcon from '@helpers/TableCellIcon';
import { Box, Typography } from '@material-ui/core';
import React from 'react';
import { useHistory } from 'react-router';
import { icons } from '@assets/index';
import ButtonIcon from '@commons/Button/ButtonIcon';
import PrioritizedComponent from '@commons/PrioritzedComponent';
import TruncatedTooltipText from '@components/Jobs/JobLookup/TruncatedTooltipText';
import * as _ from 'lodash';

export const columns =
    [
        // {
        //     id: 1,
        //     title: '',
        //     key: 'rate',
        //     minWidth: 56,
        //     isClickRow:false,
        //     render: (data, handleClickActionHover) => {
        //         const { buttons } = data;
        //         return (
        //             < >
        //                 {Array.isArray(buttons) && buttons?.length > 0 &&
        //                     <ButtonIcon buttonStyles={{zIndex: 0}} iconSvg={icons?.smileCircle} titleTooltip={buttons[0]?.name} onClick={() => handleClickActionHover(data)} />
        //                 }
        //             </>
        //         );
        //     },
        // },
        // {
        //     id: 2,
        //     title: 'uu_tien',
        //     key: 'is_priority',
        //     isClickRow:false,
        //     minWidth: 85,
        //     render: (row) => {
        //         return (
        //             <PrioritizedComponent {...row}/>
        //         );
        //     },
        // },
        {
            id: 3,
            title: 'loai',
            key: 'type',
            minWidth: 70,
            render: (row) => {
                const { type = {} } = row;
                const { code, name } = type;
                const typeWorkObj = showTypeWork(_.isObject(type) ? code : type);
                return (
                    <div>
                        <TableCellIcon isTypeWorkCell contentCell={name || type} iconCell={typeWorkObj?.icon} />
                    </div>
                );
            },
        },
        {
            id: 4,
            title: 'Mã tờ trình/Công việc',
            key: 'name',
            minWidth: 200,
            render: (row) => {
                return (
                    <Box style={{ color: '#005FAF', fontSize: 14, fontWeight: 500 }}>
                        {row?.name ? row.name : ''}
                    </Box>
                );
            },
        },
        {
            id: 5,
            title: 'tieu_de',
            key: 'name_request',
            minWidth: 250,
            // isSortable: true,
            render: (row) => {
                const deadlineText = getDeadlineStatus(row?.deadline_date, false);
                const nameRequest = row?.name_request || '';
                const fullText = `${deadlineText}${nameRequest}`;

                return (
                    <TruncatedTooltipText fullText={fullText} maxLine={3}>
                        <Typography component="span" style={{ color: '#EE0000' }}>
                            {deadlineText}
                        </Typography>
                        <Typography component="span" style={{ color: '#151515' }}>
                            {nameRequest}
                        </Typography>
                    </TruncatedTooltipText>
                );
            },
        },
        {
            id: 6,
            title: 'phan_loai_thong_tin',
            key: 'default_impact',
            minWidth: 200,
            // isSortable: true,
            render: (row) => {
                const objImpact = showIconImpact(row?.default_impact?.code);
                return (
                    <>
                        <img src={icons[objImpact?.icon]}></img>
                    </>
                );
            },
        },
        {
            id: 7,
            title: 'don_vi_thuc_hien',
            key: 'assign_department',
            minWidth: 250,
            type: 'object',
        },
        {
            id: 8,
            title: 'nguoi_thuc_hien',
            key: 'user_id',
            minWidth: 250,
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
            id: 9,
            title: 'deadline',
            key: 'deadline_date',
            minWidth: 150,
            // isSortable: true,
            render: (row) => {
                return (
                    <Box style={{ fontSize: 14, fontWeight: 500 }}>
                        {row?.deadline_date ? convertDateStringToLocal(row?.deadline_date) : ''}
                    </Box>
                );
            },
        },
        {
            id: 10,
            title: 'ngay_thuc_te_hoan_thanh',
            key: 'reality_date',
            minWidth: 300,
            render: (row) => {
                const colorOver = checkDateOver(row?.deadline_date,row?.actual_completion_date) < 0 ? {color:'#EE0000', fontSize: 14} : {fontSize: 14};
                return (
                  <Typography align="left" style={colorOver}>
                      {row?.actual_completion_date ? convertDateStringToLocal(row?.actual_completion_date) : ''}
                  </Typography>
                );
            },
        },
    ];