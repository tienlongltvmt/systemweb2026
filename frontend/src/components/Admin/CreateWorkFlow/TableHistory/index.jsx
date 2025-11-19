import { Box, Paper } from '@material-ui/core';
import React, { useState, useEffect } from 'react';
import useStyles from './stylesTable';
import CustomizePagination from '@commons/CustomizePagination';
import { getUserInfoAruze } from '@commons/storage';
import { commonApi } from '@services/apis/common';
import { toastFail } from '@commons/utils';
import * as _ from 'lodash';
import { convertDateStringToLocal } from '@constants/shared';
import DOMPurify from 'dompurify';
import CustomizedTable from '@commons/CustomizedTable';

const TableHistory = (props) => {
    const classes = useStyles();
    const { id } = props;
    const [dataShow, setDataShow] = useState([]);
    const [totalRecord, setTotalRecord] = useState(0);
    const userInfo = getUserInfoAruze();
    const [limit, setLimit] = useState(20);
    const [page, setPage] = useState(1);
    const [isLoading, setIsLoading] = useState(false);

    const [order, setOrder] = useState(null);
    const [orderBy, setOrderBy] = useState(null);
    // danh sách nhân viên
    useEffect(() => {
        fetchListHistory();
    }, [page, limit]);

    const fetchListHistory = async (payload) => {
        const data = {
            data: {
                login: userInfo.login,
                params: {
                    limit: limit,
                    page: page,
                    sort: payload?.sort ? payload?.sort : orderBy && order ? `${orderBy} ${order}` : undefined,
                    filter_conditions: {
                        kind_line_id: +id,
                    },
                },
            },
            key: 'workflow.history',
            method: 'get_list_wkf_history',
        };
        setIsLoading(true);
        const result = await commonApi(data);

        if (result?.data?.result?.RESULT === 'SUCCESS') {
            setDataShow(result?.data?.result?.DATA?.records ?? []);
            setTotalRecord(result?.data?.result?.DATA?.total_record ?? 0);
            setIsLoading(false);
        } else {
            toastFail(result?.data?.result?.MESSAGE ?? 'Đã có lỗi xảy ra khi lấy lịch sử luồng quy trình');
            setIsLoading(false);
        }
    };

    const cols = [
        {
            id: 1,
            title: 'Thời gian',
            key: 'action_date',
            minWidth: 150,
            isSortable: true,
            render: (row) => {
                return <div>{convertDateStringToLocal(row?.action_date)}</div>;
            },
        },
        {
            id: 2,
            title: 'Người thao tác',
            key: 'user_id',
            minWidth: 150,
            render: (row) => {
                return <div>{row?.user_id?.name}</div>;
            },
        },
        {
            id: 3,
            title: 'Nội dung ý kiến',
            key: 'description',
            minWidth: 400,
            render: (row) => {
                return <div className={classes.divReason} dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(row?.description) }}></div>;
            },
        },
    ];

    useEffect(() => {
        if (order && orderBy) {
            if(page === 1){
            return  fetchListHistory({sort:orderBy && order ?`${orderBy} ${order}` : undefined });
            }
            setPage(1);
        }
    }, [order, orderBy]);
    return (
        <Box sx={{ width: '100%' }} className={classes.rootTable}>
            <Paper sx={{ width: '100%' }}>
                {/* <TableContainer>
                    <Table stickyHeader aria-label="sticky table">
                        <TableHead className={classes.TableHead}>
                            <TableRow>
                                {colunmsAttributeValues.map((column, index) => {
                                    return (
                                        <TableCell
                                            align={column?.align ?? 'left'}
                                            key={`${column}-${index}`}
                                            style={{
                                                minWidth: column.minWidth ? column.minWidth : '',
                                                height: 40,
                                            }}
                                            colSpan={column?.colSpan ?? ''}
                                            width={column.width ? column.width : ''}
                                        >
                                            {<Typography style={{ fontSize: 14 }}>{column.title}</Typography>}
                                        </TableCell>
                                    );
                                })}
                            </TableRow>
                        </TableHead>
                        {!isLoading && (
                            <>
                                {Array.isArray(dataShow) && dataShow?.length > 0 ? (
                                    <TableBody className={classes.bodyRow}>
                                        {dataShow.map((row, index) => {
                                            return (
                                                <>
                                                    <TableRow className={classes.tableRow}>
                                                        <TableCell align="left">{convertDateStringToLocal(row?.action_date)}</TableCell>
                                                        <TableCell align="left">{row?.user_id?.name}</TableCell>
                                                        <TableCell align="left">
                                                            <div
                                                                className={classes.divReason}
                                                                dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(row?.description) }}
                                                            ></div>
                                                        </TableCell>
                                                    </TableRow>
                                                </>
                                            );
                                        })}
                                    </TableBody>
                                ) : (
                                    <></>
                                )}
                            </>
                        )}
                    </Table>
                </TableContainer>
                {!isLoading && dataShow?.length <= 0 && (
                    <Box
                        sx={{
                            display: 'flex',
                            justifyContent: 'center',
                            width: '100%',
                            height: 200,
                            alignItems: 'center',
                        }}
                    >
                        Không có lịch sử Luồng quy trình
                    </Box>
                )}
                {isLoading && (
                    <Box
                        sx={{
                            display: 'flex',
                            justifyContent: 'center',
                            width: '100%',
                            height: 200,
                            alignItems: 'center',
                        }}
                    >
                        <CircularProgress />
                    </Box>
                )} */}
                <CustomizedTable
                    columns={cols}
                    defaultCollapse={false}
                    isLoading={isLoading}
                    dataSource={dataShow}
                    isHasCheckbox={false}
                    order={order}
                    orderBy={orderBy}
                    setOrderBy={setOrderBy}
                    setOrder={setOrder}
                />
                {!isLoading && dataShow?.length <= 0 && (
                    <Box
                        sx={{
                            display: 'flex',
                            justifyContent: 'center',
                            width: '100%',
                            height: 200,
                            alignItems: 'center',
                        }}
                    >
                        Không có lịch sử thao tác
                    </Box>
                )}
                <CustomizePagination limit={limit} setLimit={setLimit} setPage={setPage} page={page} total={totalRecord} />
            </Paper>
        </Box>
    );
};

export default TableHistory;
