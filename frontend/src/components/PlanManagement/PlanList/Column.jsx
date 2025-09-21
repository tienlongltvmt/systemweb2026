import React from 'react';

import { icons } from '@assets/index';
import { convertDateStringToLocal } from '@constants/shared';
import BoxStatus from '@helpers/BoxStatus';

import { Box } from '@material-ui/core';
import ButtonIcon from '@commons/Button/ButtonIcon';
import { useDispatch } from 'react-redux';
import { getUserInfoAruze } from '@commons/storage';

export const columns = () => [
    {
        id: 1,
        title: '',
        key: 'action',
        minWidth: 179,
        isClickRow: false,
        render: (row) => {
            const dispatch = useDispatch();
            const userInfo = getUserInfoAruze();

            const getDetailTargetList = (id) => {
                console.log('click row:> ', id)
            };

            const handleCloneTarget = (event) => {
                getDetailTargetList(event.id);
            };

            const handleEditTarget = (event) => {
                getDetailTargetList(event.id);
            };

            const handleDeleteTarget = (event) => {
                console.log('Delete')
            };

            const isDisabled = row.state === 'draft' ? false : true;

            return (
                <>
                    <Box display={'flex'} alignItems={'center'} style={{ gap: '7px' }}>
                        <ButtonIcon
                            iconSvg={isDisabled ? icons?.editDisable : icons?.iconPen2}
                            titleTooltip='Sửa bản ghi'
                            onClick={() => handleEditTarget(row)}
                            isDisabled={isDisabled}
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
        key: 'version_code',
        minWidth: 180,
        isSortable: false,
        render: (row) => {
            return (
                <Box style={{ color: '#005FAF' }}>
                    {row?.version ? row.version_code : ''}
                </Box>
            );
        },
    },

    {
        id: 3,
        title: 'Mã tờ trình',
        key: 'submission_code',
        minWidth: 180,
        isSortable: false,
        render: (row) => {
            return (
                <Box style={{ color: '#005FAF' }}>
                    {row?.version ? row.submission_code : ''}
                </Box>
            );
        },
    },

    {
        id: 4,
        title: 'Trạng thái',
        key: 'state',
        minWidth: 180,
        align: 'center',
        isSortable: false,
        render: (row) => {
            const codeStatusToNum = {
                draft: '0',
                pending: '1',
                active: '2',
                expire: '3',
            };
            return <BoxStatus status={codeStatusToNum[row?.state]} />;
        },
    },

    {
        id: 5,
        title: 'Người tạo',
        key: 'create_uid',
        minWidth: 290,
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
                            src={row?.create_uid?.avatar}
                            width={30}
                            height={30}
                            style={{ borderRadius: '50%' }}
                            alt={row?.create_uid?.name}
                        />
                        <span>{row?.create_uid?.name}</span>
                    </Box>
                </>
            );
        },
    },

    {
        id: 6,
        title: 'Ngày tạo',
        key: 'create_date',
        minWidth: 150,
        isSortable: false,
        render: (row) => {
            return <>{row?.create_date ? convertDateStringToLocal(row?.create_date) : ''}</>;
        },
    },
];
