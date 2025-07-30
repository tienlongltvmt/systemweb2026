import icons from '@assets/icon';
import ActiveBoxComponent from '@commons/ActiveBoxComponent';
import { Box } from '@material-ui/core';
import React from 'react';
import VisibilityIcon from '@material-ui/icons/Visibility';

const columns = (allowUpdateInfo) => [
    {
        id: 2,
        title: 'Mã hệ thống/ dự án',
        key: 'code',
        minWidth: 200,
    },
    {
        id: 3,
        title: 'Tên hệ thống/ dự án',
        key: 'name',
        minWidth: 200,
    },
    {
        id: 4,
        title: 'Đơn vị chủ sở hữu',
        key: 'unitCode',
        minWidth: 200,
        render: (row) => (
            <>
                {row.unitCode && row.unitName
                    ? `[${row.unitCode}] - ${row.unitName}`
                    : row.unitName}
            </>
        ),
    },
    {
        id: 5,
        title: 'CBNV phụ trách',
        key: 'ownerCode',
        minWidth: 150,
        render: (row) => (
            <>
                {row.ownerCode && row.ownerName
                    ? `[${row.ownerCode}] - ${row.ownerName}`
                    : row.ownerName}
            </>
        ),
    },
    {
        id: 6,
        title: 'Trạng thái',
        key: 'status',
        minWidth: 200,
        render: (row) => {
            return (
                <ActiveBoxComponent
                    style={{ width: 'fit-content', padding: 8 }}
                    active={row?.status === 1 ? true : false}
                    title={row?.status === 1 ? 'Đang hoạt động' : 'Không hoạt động'}
                />
            );
        },
    },
    {
        id: 14,
        title: 'Hành động',
        key: '',
        minWidth: 70,
        sticky: true,
        render: (row, handleClickActionHover) => {
            return (
                <div style={{ gap: 8, display: 'flex', alignItems: 'center' }}>
                    <Box style={{ display: 'flex' }}>
                        <VisibilityIcon
                            onClick={() => handleClickActionHover(row, 'view')}
                            style={{ fontSize: 18, cursor: 'pointer' }}
                        />
                    </Box>
                    {allowUpdateInfo && (
                        <Box style={{ display: 'flex' }}>
                            <img
                                src={icons.iconEditWorkFlow}
                                style={{ marginRight: '8px', cursor: 'pointer' }}
                                onClick={() => handleClickActionHover(row)}
                            />
                        </Box>
                    )}
                </div>
            );
        },
    },
];

export default columns;
