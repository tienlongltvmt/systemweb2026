import { Typography, Box, Paper, Tooltip, Zoom } from '@material-ui/core';
import React, { forwardRef, useEffect, useImperativeHandle, useState } from 'react';
import useStyles from './stylesTable';
import CustomizePagination from '@commons/CustomizePagination';
import CustomizedTable from '@commons/CustomizedTable';
import { convertDateStringToLocal } from '@constants/shared';
import { commonApi } from '@services/apis/common';
import { getUserInfoAruze } from '@commons/storage';
import { toastFail } from '@commons/utils';
import { useParams } from 'react-router';

const TableHistoryProject = (props, ref) => {
    const classes = useStyles();
    const {} = props;

    const { id } = useParams();
    const userInfo = getUserInfoAruze();
    const [dataSource, setDataSource] = useState([]);
    const [total, setTotal] = useState(0);
    const [loading, setLoading] = useState(false);
    const [limit, setLimit] = React.useState(20);
    const [page, setPage] = React.useState(1);
    const [order, setOrder] = useState(null);
    const [orderBy, setOrderBy] = useState(null);
    const [filterProject, setFilterProject] = useState({
        login: userInfo.login,
        limit: 20,
        page: 1,
        sort: 'create_date desc',
        filter_conditions: {},
        value: {},
    });
    const cols = [
        {
            id: 2,
            title: 'Thời gian',
            key: 'create_date',
            isSortable: true,
            minWidth: 200,
            render: (row) => {
                return <>{row?.action_date ? convertDateStringToLocal(row?.action_date) : ''}</>;
            },
        },
        {
            id: 3,
            title: 'Người thao tác',
            key: 'action_from',
            minWidth: 300,
            render: (row) => {
                return (
                    <Box className={classes.boxAvatar}>
                        <Tooltip
                            title={
                                <Box className={classes?.boxTooltips}>
                                    <Box className={classes?.boxEmail}>
                                        <Typography className={classes?.subTitleTooltips}>{row?.action_from?.email}</Typography>
                                    </Box>
                                </Box>
                            }
                            arrow
                            placement="top-start"
                            TransitionComponent={Zoom}
                        >
                            <div className={classes.avatar}>
                                <img src={row?.action_from?.avatar} alt="" />
                            </div>
                        </Tooltip>
                        <div className={classes.name}>{row?.action_from?.name ?? ''}</div>
                    </Box>
                );
            },
        },
        {
            id: 4,
            title: 'Nội dung',
            key: 'description',
            minWidth: 300,
            render: (row) => {
                return <>{row?.description}</>;
            },
        },
    ];
    // flexible attribute values=
    const getHistoryProject = async (payload) => {
        setLoading(true);
        const data = {
            data: {
                login: payload?.login,
                params: {
                    limit: payload?.limit,
                    page: payload?.page,
                    sort: payload?.sort,
                    filter_conditions: {
                        project_id: +id,
                    },
                },
            },
            key: 'project.history',
            method: 'get_list_history',
        };
        const res = await commonApi(data);

        if (res?.data?.result?.RESULT === 'SUCCESS') {
            setDataSource(res?.data?.result?.DATA?.records);
            setTotal(res?.data?.result?.DATA?.total_record);
            setLoading(false);
        } else {
            toastFail(res?.data?.result?.MESSAGE ?? 'Đã có lỗi xảy ra khi lấy danh sách lịch sử');
            setLoading(false);
        }
    };

    useEffect(() => {
        if (order && orderBy) {
            const payload = {
                ...filterProject,
                sort: `${orderBy} ${order}`,
                page: 1,
                limit: limit,
            };
            if (page === 1) {
                return getHistoryProject(payload);
            }
            setPage(1);
        }
    }, [order, orderBy]);
    // check page , limit
    useEffect(() => {
        if (page && limit) {
            const payload = {
                ...filterProject,
                sort: orderBy && order ? `${orderBy} ${order}` : undefined,
                page: page,
                limit: limit,
            };
            setFilterProject(payload);
            getHistoryProject(payload);
        }
    }, [page, limit]);

    useImperativeHandle(
        ref,
        () => ({
            reloadHistory,
        }),
        []
    );

    const reloadHistory = () => {
        setOrder();
        setOrderBy();
        if (page === 1) {
            const payload = {
                login: userInfo.login,
                limit: limit,
                page: 1,
                sort: 'create_date desc',
                filter_conditions: {},
                value: {},
            };
            return getHistoryProject(payload);
        }
        return setPage(1);
    };
    return (
        <Box sx={{ width: '100%' }} className={classes.rootTable}>
            <CustomizedTable
                dataSource={dataSource}
                columns={cols}
                isLoading={loading}
                order={order}
                orderBy={orderBy}
                setOrderBy={setOrderBy}
                setOrder={setOrder}
                height={loading ? '200px' : 'unset'}
            />
            {!loading && dataSource?.length <= 0 && (
                <div
                    style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        marginTop: 8,
                    }}
                >
                    Không có dữ liệu
                </div>
            )}
            <div style={{ marginTop: 8 }}>
                <CustomizePagination limit={limit} setLimit={setLimit} setPage={setPage} page={page} total={total} />
            </div>
        </Box>
    );
};

export default forwardRef(TableHistoryProject);
