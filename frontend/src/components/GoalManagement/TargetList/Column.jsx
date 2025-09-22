import React from 'react';

import { icons } from '@assets/index';
import { convertDateStringToLocal } from '@constants/shared';
import BoxStatus from '@helpers/BoxStatus';

import { Box } from '@material-ui/core';
import ButtonIcon from '@commons/Button/ButtonIcon';
import { deleteTargetAction, getDetailTargetAction } from '@services/actions/targetList';
import { useDispatch } from 'react-redux';
import { getUserInfoAruze } from '@commons/storage';
import { DELETE_TYPE } from '../constant';

export const columns = (handleSearch) => [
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
                const params = {
                    login: userInfo.login,
                    id,
                };
                dispatch(getDetailTargetAction(params));
            };

            const handleCloneTarget = (event) => {
                getDetailTargetList(event.id);
            };

            const handleEditTarget = (event) => {
                getDetailTargetList(event.id);
            };

            const handleDeleteTarget = (event) => {
                const params = {
                    login: userInfo.login,
                    params: {
                        ids: event.id,
                        model_env: DELETE_TYPE.TARGET_NODE,
                    },
                };
                dispatch(deleteTargetAction({ params, callback: handleSearch }));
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
        key: 'version',
        minWidth: 225,
        isSortable: false,
        render: (row) => {
            const handleChange = (id) => {
                // Coding
            };
            return (
                <Box onClick={() => handleChange(row.id)} style={{ color: '#005FAF' }}>
                    {row?.version ? row.version : ''}
                </Box>
            );
        },
    },

    // {
    //     id: 3,
    //     title: 'Tên version',
    //     key: 'name_version',
    //     minWidth: 193,
    //     align: 'center',
    //     isSortable: false,
    // },

    {
        id: 3,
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
        id: 4,
        title: 'Người tạo',
        key: 'create_uid',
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
                            src={row?.create_uid?.avatar}
                            width={30}
                            height={30}
                            style={{ borderRadius: '50%' }}
                            alt='#'
                        />
                        <span>{row?.create_uid?.name}</span>
                    </Box>
                </>
            );
        },
    },

    {
        id: 5,
        title: 'Ngày tạo',
        key: 'create_date',
        minWidth: 180,
        isSortable: false,
        render: (row) => {
            return <>{row?.create_date ? convertDateStringToLocal(row?.create_date) : ''}</>;
        },
    },
];
