import React from 'react';
import { icons } from '@assets/index';
import { convertDateStringToLocal } from '@constants/shared';
import DisplayState from './DisplayState';
import { Box, Tooltip } from '@material-ui/core';
import ButtonIcon from '@commons/Button/ButtonIcon';
import { useDispatch } from 'react-redux';
import { getUserInfoAruze } from '@commons/storage';

export const columns = (clickDeleteButton, performanceList, handleEditReport, handleCreateNewPeriod) => [
    {
        id: 1,
        title: '',
        key: 'action',
        minWidth: 150,
        isClickRow: false,
        render: (row) => {
            const handleEdit = (event) => {
                handleEditReport(event);
            };

            const handleDelete = (event) => {
                clickDeleteButton(event.id);
            };

            const handleClickCreateNewPeriod = (event) => {
                handleCreateNewPeriod(event);
            };

            const isDisabled = row.state === 'draft' ? false : true;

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
                        iconSvg={icons?.iconCircleCreate}
                        titleTooltip='Tạo mới kỳ sau'
                        onClick={() => handleClickCreateNewPeriod(row)}
                    />
                </Box>
            );
        },
    },

    {
        id: 2,
        title: 'Tiêu đề bảng đánh giá',
        key: 'name',
        minWidth: 250,
        isSortable: false,
        render: (row) => {
            return <Box>{row?.name ?? ''}</Box>;
        },
    },

    {
        id: 3,
        title: 'Mã bảng đánh giá',
        key: 'code',
        minWidth: 180,
        isSortable: false,
        render: (row) => {
            return <Box>{row?.code ?? ''}</Box>;
        },
    },

    {
        id: 4,
        title: 'Kỳ báo cáo',
        key: 'report_period_id',
        minWidth: 150,
        align: 'center',
        isSortable: false,
        render: (row) => {
            return <Box>{row?.report_period_id?.description ?? ''}</Box>;
        },
    },

    {
        id: 5,
        title: 'Kỳ kế hoạch',
        key: 'monthly_period_id',
        minWidth: 150,
        align: 'center',
        isSortable: false,
        render: (row) => {
            return <Box>{row?.monthly_period_id?.description ?? ''}</Box>;
        },
    },

    {
        id: 6,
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
        id: 7,
        title: 'Đơn vị',
        key: 'department_id',
        minWidth: 250,
        isSortable: false,
        render: (row) => {
            return (
                <Box>
                    {row?.department_id?.name ?? ''}
                </Box>
            );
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
            return <DisplayState status={row?.state} style={{width: '100%'}}/>;
        },
    },

    {
        id: 9,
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
        id: 10,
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
