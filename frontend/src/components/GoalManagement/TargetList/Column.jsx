import React from "react";

import { icons } from '@assets/index';
import { convertDateStringToLocal } from '@constants/shared';

import { Box } from '@material-ui/core';
import ButtonIcon from '@commons/Button/ButtonIcon';

export const columns = (t, options) =>
[
    {
        id: 1,
        title: '',
        key: 'action',
        minWidth: 179,
        isClickRow:false,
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

            return (
                <>
                    <Box 
                        display={'flex'} 
                        alignItems={'center'} 
                        style={{gap: '7px'}}
                    >
                        <ButtonIcon 
                            iconSvg={icons?.iconPen2} 
                            titleTooltip="Sửa bản ghi" 
                            onClick={() => handleEditTarget(row)} 
                        />

                        <ButtonIcon 
                            iconSvg={icons?.iconTrash2} 
                            titleTooltip="Xóa bản ghi" 
                            onClick={() => handleDeleteTarget(row)} 
                        />

                        <ButtonIcon 
                            iconSvg={icons?.iconDuplicate} 
                            titleTooltip="Sao chép" 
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
        isSortable: false,
    },

    {
        id: 4,
        title: 'Trạng thái',
        key: 'status',
        minWidth: 180,
        isSortable: false,
    },

    {
        id: 5,
        title: 'Người tạo',
        key: 'create_user',
        minWidth: 295,
        isSortable: false,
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