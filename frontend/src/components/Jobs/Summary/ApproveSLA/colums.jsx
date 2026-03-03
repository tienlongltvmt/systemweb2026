import { showTypeWork } from '@commons/utils';
import { convertDateStringToLocal, getAvatarUrl } from '@constants/shared';
import TableCellIcon from '@helpers/TableCellIcon';
import { Box, Tooltip } from '@material-ui/core';
import React from 'react';
import { icons } from '@assets/index';
import PrioritizedComponent from '@commons/PrioritzedComponent';
import ButtonIcon from '@commons/Button/ButtonIcon';

// Format thời gian SLA để phần phút luôn có 2 chữ số
const formatSlaTime = (slaValue) => {
    if (!slaValue || typeof slaValue !== 'string') return slaValue || '';
    
    // Kiểm tra format chứa 'h' (ví dụ: 2h5, 6h0, 1h20)
    if (slaValue.includes('h')) {
        const parts = slaValue.split('h');
        if (parts.length === 2) {
            const hours = parts[0];
            const minutes = parts[1].padStart(2, '0'); // Thêm số 0 đằng trước nếu chỉ có 1 chữ số
            return `${hours}h${minutes}`;
        }
    }
    
    return slaValue;
};

export const columns =
    [
        {
            id: 1,
            title: '',
            key: 'approve',
            minWidth: 90,
            isClickRow:false,
            render: (row, handleClickActionHover) => {
                return (
                    row?.state?.code === 'offer' ?
                        <Box display='flex' gap={5}>
                            <ButtonIcon iconSvg={icons?.closeCirclePrimary} titleTooltip="Từ chối" onClick={() => handleClickActionHover('action_change_reject_SLA', row)} />
                            <ButtonIcon iconSvg={icons?.checkedCirclePrimary} titleTooltip="Phê duyệt" onClick={() => handleClickActionHover('action_change_approve_SLA', row)} />
                        </Box>
                        : ''
                );
            },
        },
        {
            id: 2,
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
            id: 3,
            title: 'Hình thức',
            key: 'request_type',
            minWidth: 60,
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
            title: 'Mã tờ trình',
            key: 'request_number',
            minWidth: 193,
            render: (row) => {
                return (
                    <Box style={{ color: '#005FAF', fontSize: 14, fontWeight: 500 }}>
                        {row?.request_number || ''}
                    </Box>
                );
            },
        },
        {
            id: 4,
            title: 'tieu_de',
            key: 'request_title',
            minWidth: 315,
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
            title: 'Người đề xuất',
            key: 'user_id',
            minWidth: 185,
            type: 'object',
        },
        {
            id: 7,
            title: 'trang_thai',
            key: 'state',
            minWidth: 160,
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
        // {
        //     id: 8,
        //     title: 'Lí do',
        //     key: 'reason',
        //     minWidth: 250,
        //     render: (row) => {
        //         const reason = row?.reason || '';
        //         return (
        //             <Tooltip title={reason} placement="top">
        //                 <Box style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
        //                     {reason}
        //                 </Box>
        //             </Tooltip>
        //         );
        //     },
        // },
        {
            id: 9,
            title: 'deadline_cu',
            key: 'deadline_old',
            minWidth: 178,
            render: (row) => {
                return <>{row?.deadline_old ? convertDateStringToLocal(row?.deadline_old) : ''}</>;
            },
        },
        {
            id: 10,
            title: 'deadline_moi',
            key: 'deadline_new',
            minWidth: 178,
            render: (row) => {
                return <>{row?.deadline_new ? convertDateStringToLocal(row?.deadline_new) : ''}</>;
            },
        },
        {
            id: 11,
            title: 'Định mức thời hạn cũ',
            key: 'sla_old',
            minWidth: 150,
            render: (row) => {
                return (
                    <>
                        {formatSlaTime(row?.sla_old)}
                    </>
                );
            },
        },
        {
            id: 12,
            title: 'Định mức thời hạn mới',
            key: 'sla_new',
            minWidth: 150,
            render: (row) => {
                return (
                    <>
                        {formatSlaTime(row?.sla_new)}
                    </>
                );
            },
        },
    ];