import React from 'react';
import { icons } from '@assets/index';
import { convertDateStringToLocal } from '@constants/shared';
import BoxStatus from '@helpers/BoxStatus';

import { Box, Typography } from '@material-ui/core';
import ButtonIcon from '@commons/Button/ButtonIcon';

export const columns = (handleVersion, handleClickLink) => [
    {
        id: 1,
        title: '',
        key: 'action',
        minWidth: 150,
        isClickRow: false,
        render: (row) => {
            const isDisabled = row.state === 'draft' ? false : true;

            return (
                <Box display={'flex'} alignItems={'center'} style={{ gap: '7px' }}>
                    <ButtonIcon
                        iconSvg={isDisabled ? icons?.editDisable : icons?.iconPen2}
                        titleTooltip='Sửa bản ghi'
                        isDisabled={isDisabled}
                    />

                    <ButtonIcon
                        iconSvg={isDisabled ? icons?.deleteDisable : icons?.iconTrash2}
                        titleTooltip='Xóa bản ghi'
                        isDisabled={isDisabled}
                    />
                </Box>
            );
        },
    },

    {
        id: 2,
        title: 'Đơn vị',
        key: 'department',
        minWidth: 178,
        isSortable: false,
        render: (row) => {
            return <>{row?.department?.name || ''}</>;
        },
    },

    {
        id: 3,
        title: 'CNNV',
        key: 'request_type',
        minWidth: 184,
        isSortable: false,
        render: (row) => {
            return <>{row?.request_type?.name || ''}</>;
        },
    },

    {
        id: 4,
        title: 'Loại công việc',
        key: 'request_category',
        minWidth: 221,
        render: (row) => {
            return <>{row?.request_category?.name || ''}</>;
        },
    },

    {
        id: 5,
        title: 'Đơn vị tính',
        key: 'unit_calculation',
        minWidth: 194,
        align: 'center',
        isSortable: false,
        render: (row) => {
            return <>{row?.unit_calculation?.name || ''}</>;
        },
    },

    {
        id: 6,
        title: 'Cấp bậc chức danh',
        key: 'level',
        minWidth: 181,
        isSortable: false,
    },

    {
        id: 7,
        title: 'Vị trí',
        key: 'position',
        minWidth: 200,
        isSortable: false,
        align: 'center',
    },

    {
        id: 8,
        title: 'Định mức hiệu suất',
        key: 'position',
        minWidth: 125,
        isSortable: false,
        align: 'center',
    },

    {
        id: 8,
        title: 'Định mức thời gian thực hiện',
        key: 'position',
        minWidth: 180,
        isSortable: false,
        align: 'center',
    },

    {
        id: 9,
        title: 'Trạng thái',
        key: 'state',
        minWidth: 217,
        align: 'center',
        render: (row) => {
            return <BoxStatus status={row?.state} />;
        },
    },

    {
        id: 10,
        title: 'Mã giao việc',
        key: 'work_code',
        minWidth: 150,
        render: (row) => {
            return <Typography style={{color: '#005FAF'}}>{row?.assignment_code?.code || ''}</Typography>;
        },
    },

    {
        id: 11,
        title: 'Người thực hiện',
        key: 'user',
        minWidth: 200,
        render: (row) => {
            return <>{row?.assignment_code?.employee_name || ''}</>;
        },
    },

    {
        id: 12,
        title: 'Thuộc tính',
        key: 'attributes',
        minWidth: 217,
        render: (row) => {
            return <>{row?.attributes?.name || ''}</>;
        },
    },

    {
        id: 13,
        title: 'Giá trị thuộc tính',
        key: 'attributes_value',
        minWidth: 217,
        render: (row) => {
            return <>{row?.attributes_value?.name || ''}</>;
        },
    },

    {
        id: 14,
        title: 'Ngày hiệu lực',
        key: 'project_id',
        minWidth: 230,
        render: (row) => {
            const newTimeSplitFrom = row?.active_from ? row?.active_from.split('-') : '';
            const newTimeSplitTo = row?.active_to ? row?.active_to.split('-') : '';

            const dateActiveForm =
                Array.isArray(newTimeSplitFrom) && newTimeSplitFrom?.length > 0
                    ? `${newTimeSplitFrom[2]}/${newTimeSplitFrom[1]}/${newTimeSplitFrom[0]}`
                    : '';
            const dateActiveTo =
                Array.isArray(newTimeSplitTo) && newTimeSplitTo?.length > 0
                    ? `${newTimeSplitTo[2]}/${newTimeSplitTo[1]}/${newTimeSplitTo[0]}`
                    : '';
            return (
                <>
                    {row?.active_from && row?.active_to
                        ? `${dateActiveForm} ~ ${dateActiveTo}`
                        : dateActiveForm
                        ? dateActiveForm
                        : dateActiveTo
                        ? dateActiveTo
                        : ''}
                </>
            );
        },
    },

    {
        id: 15,
        title: 'Người tạo',
        key: 'create_uid',
        minWidth: 170,
        render: (row) => {
            return <>{row?.create_uid?.name || false}</>;
        },
    },
    {
        id: 16,
        title: 'Ngày tạo',
        key: 'create_date',
        minWidth: 150,
        render: (row) => {
            return <>{row?.create_date ? convertDateStringToLocal(row?.create_date) : ''}</>;
        },
    },
];
