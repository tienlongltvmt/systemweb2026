import { convertDateStringToLocal } from '@constants/shared';
import { Box } from '@material-ui/core';
import React from 'react';
import { icons } from '@assets/index';
import ButtonIcon from '@commons/Button/ButtonIcon';
import BoxStatus from '@helpers/BoxStatus';

export const columns = () => [
    {
        id: 2,
        title: '',
        key: 'actions',
        sticky: true,
        minWidth: 180,
        render: (row) => {
            const isDisabled = row.state === 'draft' ? false : true;
            return (
                <Box display={'flex'} alignItems={'center'} style={{ gap: '7px' }}>
                    <ButtonIcon
                        iconSvg={isDisabled ? icons?.editDisable : icons?.iconPen2}
                        titleTooltip="Sửa bản ghi"
                        isDisabled={isDisabled}
                    />

                    <ButtonIcon
                        iconSvg={isDisabled ? icons?.deleteDisable : icons?.iconTrash2}
                        titleTooltip="Xóa bản ghi"
                        isDisabled={isDisabled}
                    />

                    <ButtonIcon
                        iconSvg={icons?.iconDuplicate}
                        titleTooltip="Sao chép"
                    />

                    <ButtonIcon
                        iconSvg={icons?.ExportExcelV2}
                        titleTooltip="Xuất Excel"
                    />
                </Box>
            );
        },
    },

    {
        id: 3,
        title: 'Version',
        key: 'version',
        isClickRow:false,
        minWidth: 160,
        render: (row) => {
            return (
                <Box style={{ color: '#005FAF' }}>
                    {row?.version ? row.version : ''}
                </Box>
            );
        },
    },

    {
        id: 4,
        title: 'Version mục tiêu',
        key: 'target_version',
        minWidth: 180,
        isSortable: false,
        render: (row) => {
            return (
                <Box style={{ color: '#005FAF' }}>
                    {row?.target_version ? row.target_version : ''}
                </Box>
            );
        },
    },

    {
        id: 5,
        title: 'Loại đánh giá',
        key: 'type_of_review',
        minWidth: 180,
        isSortable: false,
    },

    {
        id: 6,
        title: 'Đơn vị',
        key: 'unit',
        minWidth: 188,
        isSortable: false,
    },

    {
        id: 7,
        title: 'Kỳ đánh giá',
        key: 'assessment_period',
        minWidth: 140,
        isSortable: false,
    },

    {
        id: 8,
        title: 'Thời gian đánh giá',
        key: 'evaluation_time',
        minWidth: 220,
        render: (row) => {
            return <>{row?.evaluation_time ? convertDateStringToLocal(row?.evaluation_time) : ''}</>;
        },
        isSortable: false,
    },


    {
        id: 9,
        title: 'Trạng thái',
        key: 'state',
        minWidth: 180,
        type: 'object',
        isSortable: false,
        align: 'center',
         render: (row) => {
            return <BoxStatus status={row?.state} />;
        },
    },

    {
        id: 10,
        title: 'Người tạo',
        key: 'create_uid',
        minWidth: 180,
        align: 'center',
        isSortable: false,
        render: (row) => {
            return (
                <Box display={'flex'} alignItems={'center'} justifyContent={'center'} style={{ gap: '12px' }}>
                    <span>{row?.create_uid?.email ?? ''}</span>
                </Box>
            );
        },
    },

    {
        id: 11,
        title: 'Ngày tạo',
        key: 'create_date',
        minWidth: 150,
        isSortable: false,
        render: (row) => {
            return <>{row?.create_date ? convertDateStringToLocal(row?.create_date) : ''}</>;
        },
    },
];
