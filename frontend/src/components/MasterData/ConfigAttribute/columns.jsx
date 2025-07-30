import React from 'react';
import icons from '@assets/icon';
import { Box } from '@material-ui/core';
import { convertDateStringToLocal } from '@constants/shared';
import ActiveBoxComponent from '@commons/ActiveBoxComponent';

const columns = [
            {
                id: 2,
                title: 'Mã thuộc tính',
                key: 'code',
                minWidth: 200,
            },
            {
                id: 3,
                title: 'Tên thuộc tính',
                key: 'name',
                minWidth: 200,
            },
            {
                id: 4,
                title: 'Trạng thái',
                key: 'state',
                minWidth: 150,
                render: (row) => {
                    return (
                                <ActiveBoxComponent 
                                    active={row?.active} 
                                />
                            );
                },
            },
            {
                id: 5,
                title: 'Người tạo',
                key: 'create_uid',
                minWidth: 170,
                render:(row)=>{
                    return <>{row?.create_uid?.name ?? ''}</>
                }
            },
            {
                id: 6,
                title: 'Ngày tạo',
                key: 'create_date',
                minWidth: 150,
                render: (row) => {
                    return <>{row?.create_date ? convertDateStringToLocal(row?.create_date) : ''}</>;
                },
            },
            {
                id: 14,
                title: 'Hành động',
                key: '',
                minWidth: 70,
                sticky: true,
                render: (row,handleClickActionHover) => {
                    return (
                        <>
                            <Box style={{ display: 'flex' }}>
                                <img
                                    src={icons.iconEditWorkFlow}
                                    style={{ marginRight: '8px', cursor: 'pointer' }}
                                    onClick={() => handleClickActionHover(row)}
                                />
                            </Box>
                        </>
                    );
                },
            },
        ];

export default columns