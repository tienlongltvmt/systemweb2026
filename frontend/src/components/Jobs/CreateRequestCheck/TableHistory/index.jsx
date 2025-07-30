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
import { useParams } from 'react-router';

const TableHistory = (props) => {
    const classes = useStyles();
    const {  } = props;
    const { id } = useParams();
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
                        tracking_id:+id,
                    },
                },
            },
            key: 'tracking.profile.history',
            method: 'get_list_tracking_history',
        };
        setIsLoading(true);
        const result = await commonApi(data);

        if (result?.data?.result?.RESULT === 'SUCCESS') {
            setDataShow(result?.data?.result?.DATA?.records ?? []);
            setTotalRecord(result?.data?.result?.DATA?.total_record ?? 0);
            setIsLoading(false);
        } else {
            toastFail(result?.data?.result?.MESSAGE ?? 'Đã có lỗi xảy ra khi lấy lịch sử kiểm tra hồ sơ');
            setIsLoading(false);
        }
    };

    const cols = [
        {
            id: 1,
            title: 'Thời gian',
            key: 'create_date',
            minWidth: 150,
            isSortable: true,
            render: (row) => {
                return <div>{ row?.create_date ? convertDateStringToLocal(row?.create_date) : ''}</div>;
            },
        },
        {
            id: 2,
            title: 'Người thao tác',
            key: 'create_uid',
            minWidth: 150,
            render: (row) => {
                return <div>{row?.create_uid?.name}</div>;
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
                    height="unset"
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
