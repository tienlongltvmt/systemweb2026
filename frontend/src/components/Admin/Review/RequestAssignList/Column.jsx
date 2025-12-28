import React from 'react';
import { icons } from '@assets/index';
import { convertDateStringToLocal } from '@constants/shared';
import BoxStatus from '@helpers/BoxStatus';
import { Box, Tooltip } from '@material-ui/core';
import ButtonIcon from '@commons/Button/ButtonIcon';

export const columns = (
    requestAssignList,
    handleClickEdit,
    handleClickDelete,
    handleClickUpgrade,
    handleClickCreateNewPeriod
) => [
    {
        id: 1,
        title: '',
        key: 'action',
        minWidth: 150,
        isClickRow: false,
        render: (row) => {
            const handleEdit = (event) => {
                handleClickEdit(event);
            };

            const handleDelete = (event) => {
                handleClickDelete(event.id);
            };

            const handleUpgrade = (event) => {
                handleClickUpgrade(event);
            };

            const handleCreateNewPeriod = (event) => {
                handleClickCreateNewPeriod(event);
            };

            const isDisabled = row.state === 'draft' ? false : true;
            const isUpgradeDisabled = row.state === 'draft' || row.state === 'wait';

            return (
                <Box display={'flex'} alignItems={'center'} style={{ gap: '7px' }}>
                    <ButtonIcon
                        iconSvg={isDisabled ? icons?.editDisable : icons?.iconPen2}
                        titleTooltip='Sửa bản ghi'
                        onClick={() => handleEdit(row)}
                        isDisabled={isDisabled}
                    />

                    <ButtonIcon
                        iconSvg={isDisabled ? icons?.deleteDisable : icons?.iconTrash2}
                        titleTooltip='Xóa bản ghi'
                        onClick={() => handleDelete(row)}
                        isDisabled={isDisabled}
                    />

                    <ButtonIcon
                        iconSvg={isUpgradeDisabled ? icons?.iconDuplicateDisabled : icons?.iconDuplicate}
                        titleTooltip='Nâng cấp bản ghi'
                        onClick={() => handleUpgrade(row)}
                        isDisabled={isUpgradeDisabled}
                    />

                    {/* <ButtonIcon
                        iconSvg={icons?.iconCircleCreate}
                        titleTooltip='Tạo mới kỳ sau'
                        onClick={() => handleCreateNewPeriod(row)}
                    /> */}
                </Box>
            );
        },
    },

    {
        id: 2,
        title: 'Tiêu đề bảng giao việc',
        key: 'name',
        minWidth: 250,
        isSortable: false,
        render: (row) => {
            return <Box>{row?.name ?? ''}</Box>;
        },
    },

    {
        id: 3,
        title: 'Mã bảng giao việc',
        key: 'code',
        minWidth: 180,
        isSortable: false,
        render: (row) => {
            return <Box>{row?.code ?? ''}</Box>;
        },
    },

    {
        id: 5,
        title: 'Mã phiên bản',
        key: 'version',
        minWidth: 180,
        isSortable: false,
        render: (row) => {
            return (
                <Box
                    style={{
                        color: '#005FAF',
                        fontWeight: 500,
                    }}
                >
                    {row?.version ? row.version : ''}
                </Box>
            );
        },
    },

    {
        id: 7,
        title: 'Kỳ năm',
        key: 'yearly_period_id',
        minWidth: 120,
        align: 'center',
        isSortable: false,
        render: (row) => {
            return <Box>{row?.yearly_period_id?.description ?? ''}</Box>;
        },
    },

    {
        id: 16,
        title: 'Kỳ kế hoạch',
        key: 'monthly_period_id',
        minWidth: 120,
        align: 'center',
        isSortable: false,
        render: (row) => {
            return <Box>{row?.monthly_period_id?.description ?? ''}</Box>;
        },
    },

    {
        id: 6,
        title: 'Đơn vị',
        key: 'department_id',
        minWidth: 250,
        isSortable: false,
        render: (row) => {
            return (
                <Box>
                    {row?.department_id?.code
                        ? `[${row.department_id.code}] - ${row.department_id.name}`
                        : ''}
                </Box>
            );
        },
    },

    {
        id: 4,
        title: 'Trạng thái',
        key: 'state',
        minWidth: 160,
        align: 'center',
        isSortable: false,
        render: (row) => {
            return <BoxStatus status={row?.state} style={{width: '100%'}}/>;
        },
    },

    {
        id: 8,
        title: 'Người tạo',
        key: 'create_uid',
        minWidth: 250,
        align: 'left',
        isSortable: false,
        render: (row) => {
            const tooltipTitle = row?.create_uid?.id 
                ? `${row.create_uid.id} - ${row.create_uid.email || ''} - ${row.create_uid.department || ''}` 
                : '';
            
            return (
                <Tooltip title={tooltipTitle} arrow placement="top">
                    <Box
                        display={'flex'}
                        alignItems={'center'}
                        justifyContent={'left'}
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
                </Tooltip>
            );
        },
    },

    {
        id: 9,
        title: 'Ngày tạo',
        key: 'create_date',
        minWidth: 180,
        isSortable: false,
        render: (row) => {
            return (
                <>
                    {row?.create_date
                        ? convertDateStringToLocal(row?.create_date, 'DD/MM/YYYY HH:mm')
                        : ''}
                </>
            );
        },
    },
];
