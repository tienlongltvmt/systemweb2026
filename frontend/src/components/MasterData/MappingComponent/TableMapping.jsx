import CustomizedTable from '@commons/CustomizedTable';
import React, { useMemo } from 'react';
import { convertDateStringToLocal } from '@constants/shared';
import { PATH_ROUTE } from '@constants/pathRoute';
import icons from '@assets/icon';
import useStyles from './styles';
import { useHistory } from 'react-router';
import { Typography } from '@material-ui/core';
import ActiveBoxComponent from '@commons/ActiveBoxComponent';
import { Box } from '@material-ui/core';

const TableMapping = props => {
    const {selected, setSelected, dataSource, isHasCheckbox, setOrder, order, setOrderBy, orderBy, filterWork, isLoading, onHandleDelete} = props;
    const classes = useStyles();
    const history = useHistory();

    const columns = useMemo(() => {
        return [
            {
                id: 1,
                title: '',
                key: 'action',
                isClickRow:false,
                minWidth: 70,
                render: (row) => {
                    return (
                        <Box style={{ display:'flex', justifyContent:'center' }}>
                            <img
                                src={icons.editBtn}
                                style={{ width: 32, height: 32, }}
                                onClick={() =>
                                    history.push({
                                        pathname: `${PATH_ROUTE.createMapping}/${row.id}`,
                                    })
                                }
                            />
                            {/*<img*/}
                            {/*    src={icons.deleteBtn}*/}
                            {/*    style={{ width: 32, height: 32, }}*/}
                            {/*    onClick={() => onHandleDelete(row)}*/}
                            {/*/>*/}
                        </Box>
                    );
                },
            },
            {
                id: 2,
                title: 'Đơn vị',
                key: 'department',
                minWidth: 178,
                render: (row) => {
                    return (
                        <>{row?.department?.name || ''}</>
                    );
                },
            },
            {
                id: 3,
                title: 'CNNV',
                key: 'work_type',
                minWidth: 184,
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
                minWidth: 221,
                render: (row) => {
                    return (
                        <>{row?.request_category?.name || ''}</>
                    );
                },
            },
            {
                id: 5,
                title: 'Đơn vị tính',
                key: 'counter_unit',
                minWidth: 194,
                render: (row) => {
                    return (
                        <>{row?.counter_unit?.name || ''}</>
                    );
                },
            },
            {
                id: 6,
                title: 'Định mức hiệu suất',
                key: 'performance_standard',
                minWidth: 125,
                render: (row) => {
                    return (
                        <>{row?.performance_standard || '0'}</>
                    );
                },
            },
            {
                id: 7,
                title: 'Định mức thời gian thực hiện',
                key: 'sla_normal',
                minWidth: 160,
                render: (row) => {
                    return (
                        <>{row?.sla_normal || '0'}</>
                    );
                },
            },
            {
                id: 8,
                title: 'Trạng thái',
                key: 'state',
                minWidth: 217,
                render: (row) => {
                    return (
                        <ActiveBoxComponent
                            active={row?.active}
                        />
                    );
                },
            },
            {
                id: 9,
                title: 'Mã giao việc',
                key: 'work_code',
                minWidth: 217,
                render: (row) => {
                    return (
                        <Box style={{ color: '#005FAF' }}>
                            {row?.assignment_code?.code || ''}
                        </Box>
                    );
                },
            },
            {
                id: 10,
                title: 'Người thực hiện',
                key: 'user',
                minWidth: 217,
                render: (row) => {
                    return (
                        <>
                            {row?.assignment_code?.employee_name || ''}
                        </>
                    );
                },
            },
            {
                id: 11,
                title: 'Thuộc tính',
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
                                        {attribute?.attr_name ? `${attribute?.attr_name}` : ''}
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
                id: 12,
                title: 'Giá trị thuộc tính',
                key: 'attributes_value',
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
                id: 13,
                title: 'Ngày hiệu lực',
                key: 'active_from',
                minWidth: 230,
                render: (row) => {
                    const newTimeSplitFrom = row?.active_from ? row?.active_from.split('-') : '';
                    const newTimeSplitTo = row?.active_to ? row?.active_to.split('-') : '';

                    const dateActiveForm = Array.isArray(newTimeSplitFrom) && newTimeSplitFrom?.length > 0 ?  `${newTimeSplitFrom[2]}/${newTimeSplitFrom[1]}/${newTimeSplitFrom[0]}`:'';
                    const dateActiveTo = Array.isArray(newTimeSplitTo) && newTimeSplitTo?.length > 0 ?  `${newTimeSplitTo[2]}/${newTimeSplitTo[1]}/${newTimeSplitTo[0]}`:'';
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
                id: 14,
                title: 'Người tạo',
                key: 'create_uid',
                minWidth: 217,
                render: (row) => {
                    return <>{row?.create_uid?.name || false}</>;
                },
            },
            {
                id: 15,
                title: 'Ngày tạo',
                key: 'create_date',
                minWidth: 217,
                render: (row) => {
                    return <>{row?.create_date ? convertDateStringToLocal(row?.create_date) : ''}</>;
                },
            },
        ];
    }, [dataSource, filterWork]);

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
                isLoading={isLoading}
                checkboxHeaderWidth="56px"
                checkboxHeaderAlign="center"
            />
    );
};

export default TableMapping;