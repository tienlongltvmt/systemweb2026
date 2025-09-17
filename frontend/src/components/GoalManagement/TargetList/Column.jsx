import React from 'react';

import { icons } from '@assets/index';
import { convertDateStringToLocal } from '@constants/shared';
import BoxStatus from '@helpers/BoxStatus';

import { Box } from '@material-ui/core';
import ButtonIcon from '@commons/Button/ButtonIcon';

export const columns = (t, options) => [
    {
        id: 1,
        title: '',
        key: 'action',
        minWidth: 179,
        isClickRow: false,
        render: (row) => {
            const handleCloneTarget = (event) => {
                // Coding
            };

            const handleEditTarget = (event) => {
                // Coding
            };

            const handleDeleteTarget = (event) => {
                // Coding
            };

            console.log('row, ', row);
            // status === '0'
            const isDisabled = row.status === '0' ? false : true;

            return (
                <>
                    <Box display={'flex'} alignItems={'center'} style={{ gap: '7px' }}>
                        <ButtonIcon
                            iconSvg={isDisabled ? icons?.editDisable : icons?.iconPen2}
                            titleTooltip='Sửa bản ghi'
                            onClick={() => handleEditTarget(row)}
                            // isDisabled={isDisabled}
                        />

                        <ButtonIcon
                            iconSvg={isDisabled ? icons?.deleteDisable : icons?.iconTrash2}
                            titleTooltip='Xóa bản ghi'
                            onClick={() => handleDeleteTarget(row)}
                            isDisabled={isDisabled}
                        />

                        <ButtonIcon
                            iconSvg={icons?.iconDuplicate}
                            titleTooltip='Sao chép'
                            onClick={() => handleCloneTarget(row)}
                        />
                    </Box>
                </>
            );
        },
    },

    {
        id: 2,
        title: 'Mã version',
        key: 'code_version',
        minWidth: 225,
        isSortable: false,
        render: (row) => {
            const handleChange = (id) => {
                // Coding
            };
            return (
                <Box onClick={() => handleChange(row.id)} style={{ color: '#005FAF' }}>
                    {row?.code_version ? row.code_version : ''}
                </Box>
            );
        },
    },

    {
        id: 3,
        title: 'Tên version',
        key: 'name_version',
        minWidth: 193,
        align: 'center',
        isSortable: false,
    },

    {
        id: 4,
        title: 'Trạng thái',
        key: 'status',
        minWidth: 180,
        align: 'center',
        isSortable: false,
        render: (row) => {
            return <BoxStatus status={row?.status} />;
        },
    },

    {
        id: 5,
        title: 'Người tạo',
        key: 'create_user',
        minWidth: 295,
        align: 'center',
        isSortable: false,
        render: (row) => {
            return (
                <>
                    <Box
                        display={'flex'}
                        alignItems={'center'}
                        justifyContent={'center'}
                        style={{ gap: '12px' }}
                    >
                        <img
                            src={row?.create_user?.avatar}
                            width={30}
                            height={30}
                            style={{ borderRadius: '50%' }}
                            alt='#'
                        />
                        <span>{row?.create_user?.name}</span>
                    </Box>
                </>
            );
        },
    },

    {
        id: 6,
        title: 'Ngày tạo',
        key: 'create_date',
        minWidth: 295,
        isSortable: false,
        render: (row) => {
            return <>{row?.create_date ? convertDateStringToLocal(row?.create_date) : ''}</>;
        },
    },
];
