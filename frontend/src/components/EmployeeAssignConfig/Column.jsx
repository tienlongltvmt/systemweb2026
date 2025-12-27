import React from 'react';

import { icons } from '@assets/index';
import { convertDateStringToLocal } from '@constants/shared';
import BoxStatus from '@helpers/BoxStatus';

import { Box, Tooltip } from '@material-ui/core';
import ButtonIcon from '@commons/Button/ButtonIcon';

export const columns = (
    clickDeleteButton,
    handleClickEdit,
    handleClickUpgrade,
    handleClickCreateNewPeriod,
    employeeAssignList
) => [
    {
        id: 1,
        title: '',
        key: 'action',
        minWidth: 150,
        isClickRow: false,
        render: (row) => {
            const handleEdit = (event) => {
                handleClickEdit(event.id);
            };

            const handleDelete = (event) => {
                clickDeleteButton(event.id);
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

                    <ButtonIcon
                        iconSvg={icons?.iconCircleCreate}
                        titleTooltip='Tạo mới kỳ sau'
                        onClick={() => handleCreateNewPeriod(row)}
                    />
                </Box>
            );
        },
    },

    {
        id: 2,
        title: 'Tiêu đề bảng phân bổ',
        key: 'name',
        minWidth: 225,
        isSortable: false,
        render: (row) => {
            return (
                <Box>
                    {row?.name ?? ''}
                </Box>
            );
        },
    },

    {
        id: 3,
        title: 'Mã bảng phân bổ',
        key: 'code',
        minWidth: 180,
        isSortable: false,
        render: (row) => {
            // const yearlyCode = row?.yearly_period_id?.code || '';
            // const monthlyCode = row?.monthly_period_id?.code || '';
            // const lastTwoDigits = monthlyCode.slice(-2);
            // const displayCode = yearlyCode && lastTwoDigits ? `CT.${yearlyCode}.${lastTwoDigits}` : row?.code;
            // return <Box>{displayCode}</Box>;
            return <Box>{row?.code}</Box>;
        },
    },

    {
        id: 4,
        title: 'Mã phiên bản',
        key: 'version',
        minWidth: 180,
        isSortable: false,
        render: (row) => {
            // const yearlyCode = row?.yearly_period_id?.code || '';
            // const monthlyCode = row?.monthly_period_id?.code || '';
            // const lastTwoDigits = monthlyCode.slice(-2);
            // const versionPrefix = yearlyCode && lastTwoDigits ? `CT.${yearlyCode}.${lastTwoDigits}` : '';
            // const versionParts = row?.version?.split('.') || [];
            // const versionNumber = versionParts[versionParts.length - 1] || '01';
            // const displayVersion = versionPrefix ? `${versionPrefix}.${versionNumber}` : row?.version;
            // return <Box style={{ color: '#005FAF' }}>{displayVersion}</Box>;
            return <Box style={{ color: '#005FAF' }}>{row?.version}</Box>;
        },
    },

    {
        id: 5,
        title: 'Kỳ năm',
        key: 'yearly_period',
        minWidth: 180,
        isSortable: false,
        render: (row) => {
            return <Box>{row?.yearly_period_id?.description ?? ''}</Box>;
        },
    },

    {
        id: 6,
        title: 'Kỳ kế hoạch',
        key: 'monthly_period',
        minWidth: 180,
        isSortable: false,
        render: (row) => {
            return <Box>{row?.monthly_period_id?.description ?? ''}</Box>;
        },
    },

    {
        id: 7,
        title: 'Đơn vị',
        key: 'department',
        minWidth: 200,
        isSortable: false,
        render: (row) => {
            return <Box>{row?.department_id?.name ?? ''}</Box>;
        },
    },

    {
        id: 8,
        title: 'Trạng thái',
        key: 'state',
        minWidth: 160,
        align: 'center',
        isSortable: false,
        render: (row) => {
            return <BoxStatus status={row?.state} style={{width: '100%'}} />;
        },
    },

    {
        id: 9,
        title: 'Người tạo',
        key: 'create_uid',
        minWidth: 290,
        align: 'center',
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
                        justifyContent={'center'}
                        style={{ gap: '12px' }}
                    >
                        <span>{row?.create_uid?.name ?? ''}</span>
                    </Box>
                </Tooltip>
            );
        },
    },

    {
        id: 10,
        title: 'Ngày tạo',
        key: 'create_date',
        minWidth: 150,
        isSortable: false,
        render: (row) => {
            return <>{row?.create_date ? convertDateStringToLocal(row?.create_date, 'DD/MM/YYYY HH:mm') : ''}</>;
        },
    },
];

