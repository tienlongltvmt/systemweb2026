import React from "react";
import { convertDateStringToLocal } from "@constants/shared";
import icons from "@assets/icon";
import { PATH_ROUTE } from "@constants/pathRoute";

export const columns =
    [
        {
            id: 2,
            title: 'Nhóm chức năng',
            key: 'service_id',
            minWidth: 200,
            render: (row) => {
                const code = row?.service_id?.code ? `[${row?.service_id?.code}]-` : '';
                const name = row?.service_id?.name ? row?.service_id?.name : '';
                return <>{code + name}</>;
            },
        },
        {
            id: 3,
            title: 'Chức năng nhiệm vụ',
            key: 'request_type_id',
            minWidth: 250,
            render: (row) => {
                const code = row?.request_type_id?.code ? `[${row?.request_type_id?.code}]-` : '';
                const name = row?.request_type_id?.name ? row?.request_type_id?.name : '';
                return <>{code + name}</>;
            },
        },
        {
            id: 4,
            title: 'Loại công việc',
            key: 'request_category_id',
            minWidth: 200,
            render: (row) => {
                const code = row?.request_category_id?.code ? `[${row?.request_category_id?.code}]-` : '';
                const name = row?.request_category_id?.name ? row?.request_category_id?.name : '';
                return <>{code + name}</>;
            },
        },
        {
            id: 5,
            title: 'Đơn vị thẩm định',
            key: 'department_id',
            minWidth: 250,
            render: (row) => {
                const code = row?.department_id?.code ? `[${row?.department_id?.code}]-` : '';
                const name = row?.department_id?.name ? row?.department_id?.name : '';
                return <>{code + name}</>;
            },
        },
        {
            id: 6,
            title: 'Người tạo',
            key: 'create_uid',
            minWidth: 150,
            type: 'object',
        },
        {
            id: 7,
            title: 'Ngày tạo',
            key: 'create_date',
            minWidth: 150,
            render: (row) => {
                return <>{row?.create_date ? convertDateStringToLocal(row?.create_date) : ''}</>;
            },
        },
        {
            id: 8,
            title: '',
            key: 'edit',
            sticky: true,
            minWidth: 10,
            render: (row, handleClickActionHover) => {
                return (
                    <img
                        src={icons.iconEditWorkFlow}
                        style={{ marginRight: '8px', cursor: 'pointer' }}
                        onClick={() => handleClickActionHover(row)}
                    />
                );
            },
        },
    ];