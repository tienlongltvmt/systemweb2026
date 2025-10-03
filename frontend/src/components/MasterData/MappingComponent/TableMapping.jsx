import CustomizedTable from "@commons/CustomizedTable";
import React, { useMemo } from 'react';
import { convertDateStringToLocal } from '@constants/shared';
import { PATH_ROUTE } from '@constants/pathRoute';
import icons from "@assets/icon";
import useStyles from './styles';
import { useHistory, useLocation } from 'react-router';
import { Checkbox, Typography } from '@material-ui/core';
import ActiveBoxComponent from '@commons/ActiveBoxComponent';

const TableMapping = props => {
    const {selected, setSelected, dataSource, isHasCheckbox, setOrder, order, setOrderBy, orderBy, filterWork, isLoading} = props;
    const classes = useStyles();
    const history = useHistory();
    const location = useLocation();

    const columns = useMemo(() => {
        return [
            {
                id: 2,
                title: 'Đơn vị',
                key: 'department',
                minWidth: 200,
                render: (row) => {
                    return (
                        <>{row?.department?.name || ''}</>
                    );
                },
            },
            {
                id: 3,
                title: 'Chức năng nhiệm vụ',
                key: 'work_type',
                minWidth: 200,
                render: (row) => {
                    return (
                        <>{row?.request_type?.name || ''}</>
                    );
                },
            },
            {
                id: 4,
                title: 'Loại công việc',
                key: 'work_type',
                minWidth: 150,
                render: (row) => {
                    return (
                        <>{row?.request_category?.name || ''}</>
                    );
                },
            },
            {
                id: 5,
                title: 'Mã giao việc',
                key: 'work_code',
                minWidth: 150,
                render: (row) => {
                    return (
                        <>
                            {row?.assignment_code?.code || ''}
                        </>
                    );
                },
            },
            {
                id: 14,
                title: 'Người thực hiện',
                key: 'user',
                minWidth: 200,
                render: (row) => {
                    return (
                        <>
                            {row?.assignment_code?.employee_name || ''}
                        </>
                    );
                },
            },
            {
                id: 6,
                title: 'Tên thuộc tính',
                key: 'attributes',
                minWidth: 250,
                render: (row) => {
                    return (
                        <>
                            {Array.isArray(row?.attributes) &&
                                row?.attributes?.length > 0 &&
                                row?.attributes.map((attribute) => {
                                return (
                                    <div
                                    style={{
                                        display: 'flex',
                                        flexDirection: 'column',
                                        width: '100%',
                                    }}
                                    >
                                    <p
                                        style={{
                                        fontSize: 14,
                                        fontFamily: 'Noto Sans,sans-serif',
                                        lineHeight: '20px',
                                        margin: 0,
                                        display: 'inline-flex',
                                        maxWidth: '250px',
                                        whiteSpace: 'nowrap',
                                        marginBottom: 12,
                                        }}
                                    >
                                        <Typography style={{ whiteSpace: 'nowrap' }}>
                                        {attribute?.attr_name ? `${attribute?.attr_name}: ` : ''}
                                        </Typography>
                                        <Typography noWrap className={classes.heading}>
                                        {attribute?.attr_value_name
                                            ? attribute?.attr_value_name
                                            : ''}
                                        </Typography>
                                    </p>
                                    </div>
                                );
                            })}
                        </>
                    );
                },
            },
            {
                id: 7,
                title: 'Mã thuộc tính',
                key: 'attribute_ids',
                minWidth: 250,
                render: (row) => {
                    return (
                        <>
                            {Array.isArray(row?.attributes) &&
                                row?.attributes?.length > 0 &&
                                row?.attributes.map((attribute) => {
                                return (
                                    <div
                                    style={{
                                        display: 'flex',
                                        flexDirection: 'column',
                                        width: '100%',
                                    }}
                                    >
                                    <p
                                        style={{
                                        fontSize: 14,
                                        fontFamily: 'Noto Sans,sans-serif',
                                        lineHeight: '20px',
                                        margin: 0,
                                        display: 'inline-flex',
                                        maxWidth: '250px',
                                        whiteSpace: 'nowrap',
                                        marginBottom: 12,
                                        }}
                                    >
                                        <Typography style={{ whiteSpace: 'nowrap' }}>
                                        {attribute?.attr_name ? `${attribute?.attr_name}: ` : ''}&nbsp;
                                        </Typography>
                                        <Typography noWrap className={classes.heading}>
                                        {attribute?.attr_value_code
                                            ? attribute?.attr_value_code
                                            : ''}
                                        </Typography>
                                    </p>
                                    </div>
                                );
                            })}
                        </>
                    );
                },
            },
            {
                id: 8,
                title: 'Admin',
                key: 'admin',
                minWidth: 150,
                render: (row) => {
                    return (
                        <>
                           <Checkbox
                                color="primary"
                                checked={row?.admin}
                                inputProps={{
                                    'aria-label': 'select all desserts',
                                }}
                                sx={{
                                    '& .MuiSvgIcon-root': { fontSize: 24 },
                                    color: '#B3B3B3',
                                    '&.Mui-checked': {
                                    color: '#4F4F4F',
                                    },
                                    '& .MuiCheckbox-indeterminate': {
                                    color: '#4F4F4F !important',
                                    background: '#4F4F4F !important',
                                    },
                                }}
                            />
                        </>
                    );
                },
            },
            {
                id: 9,
                title: 'Ngày hiệu lực',
                key: 'project_id',
                minWidth: 230,
                render: (row) => {
                    const newTimeSplitFrom = row?.active_from ? row?.active_from.split("-") : '';
                    const newTimeSplitTo = row?.active_to ? row?.active_to.split("-") : '';
                
                    const dateActiveForm = Array.isArray(newTimeSplitFrom) && newTimeSplitFrom?.length > 0 ?  `${newTimeSplitFrom[2]}/${newTimeSplitFrom[1]}/${newTimeSplitFrom[0]}`:''
                    const dateActiveTo = Array.isArray(newTimeSplitTo) && newTimeSplitTo?.length > 0 ?  `${newTimeSplitTo[2]}/${newTimeSplitTo[1]}/${newTimeSplitTo[0]}`:''
                    return <>{row?.active_from && row?.active_to
                        ? `${dateActiveForm} ~ ${dateActiveTo}`
                        : dateActiveForm
                        ? dateActiveForm
                        : dateActiveTo
                        ? dateActiveTo
                        : ''}</>;
                },
            },
            {
                id: 10,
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
                id: 11,
                title: 'Người tạo',
                key: 'create_uid',
                minWidth: 170,
                render: (row) => {
                    return <>{row?.create_uid?.name || false}</>;
                },
            },
            {
                id: 12,
                title: 'Ngày tạo',
                key: 'create_date',
                minWidth: 150,
                render: (row) => {
                    return <>{row?.create_date ? convertDateStringToLocal(row?.create_date) : ''}</>;
                },
            },
            {
                id: 13,
                title: 'Hành động',
                key: 'action',
                sticky: true,
                minWidth: 70,
                render: (row) => {
                    return (
                        <>
                                <img
                                    src={icons.iconEditWorkFlow}
                                    style={{ marginRight: '8px', cursor: 'pointer' }}
                                    onClick={() =>
                                        history.push({
                                            pathname: `${PATH_ROUTE.mapping}/${row.id}`,
                                            state: { item:row, filterWork, urlPrev: location.pathname },
                                        })
                                    }
                                />
                            </>
                    );
                },
            },
        ];
    }, [dataSource, filterWork])

    return (
            <CustomizedTable 
                columns={columns}
                dataSource={dataSource}
                isHasCheckbox={isHasCheckbox}
                selected={selected}
                setSelected ={setSelected}
                setOrder={setOrder}
                order={order}
                orderBy={orderBy} 
                setOrderBy={setOrderBy}
                isLoading={isLoading}>  
            </CustomizedTable>
    )
}

export default TableMapping