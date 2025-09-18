import CustomizedTable from '@commons/CustomizedTable';
import CustomizePagination from '@commons/CustomizePagination';
import { getUserInfoAruze } from '@commons/storage';
import React, { useEffect, useState } from 'react';
import { toastFail } from '@commons/utils';
import { commonApi } from '@services/apis/common';
import { CircularProgress, Typography } from '@material-ui/core';
import { convertDateStringToLocal, getAvatarUrl } from '@constants/shared';
import TableCellIcon from '@helpers/TableCellIcon';
import { useParams } from 'react-router';
import useStyles from './styles';

const HistoryComponent = (props) => {
    const userInfo = getUserInfoAruze();
    const classes = useStyles();
    const [loading, setLoading] = useState(false);
    //Table
    const [dataSource, setDataSource] = useState([]);
    //Paging
    const [limit, setLimit] = React.useState(4);
    const [page, setPage] = React.useState(1);
    const [total, setTotal] = React.useState(0);
    //Sort
    const [order, setOrder] = useState();
    const [orderBy, setOrderBy] = useState();

    const [filterWork, setFilterWork] = useState({
        keyword: '',
        page: page,
        limit: limit,
    });

    const { id } = useParams();

    const columns = [
        {
            id: 1,
            title: 'thoi_gian',
            key: 'create_date',
            minWidth: 100,
            isSortable: true,
            render: (row) => {
                return (
                    <Typography style={{ fontSize: 14 }}>
                        {row?.create_date ? convertDateStringToLocal(row?.create_date) : ''}
                    </Typography>
                );
            },
        },
        {
            id: 2,
            title: 'nguoi_xu_ly',
            key: 'user',
            minWidth: 150,
            isSortable: true,
            render: (row) => {
                return (
                    <>
                        <TableCellIcon
                            hiddenTooltip={true}
                            isAvatarCell
                            contentCell={row.user.name}
                            iconCell={row.user.avatar ? getAvatarUrl(row.user) : null}
                        />
                    </>
                );
            },
        },
        {
            id: 3,
            title: 'noi_dung',
            key: 'note',
            minWidth: 250,
            render: (row) => {
                return <Typography style={{ fontSize: 14 }}>{row?.note || false}</Typography>;
            },
        },
    ];

    /////////////// Table//////////////////////////////////////////
    const getRequestHistory = (data) => {
        setLoading(true);
        const payload = {
            data: {
                login: userInfo?.login,
                id: +id,
                params: {
                    ...data,
                },
            },
            key: 'request.request',
            method: 'get_request_history',
        };
        commonApi(payload)
            .then((response) => {
                const { data = {} } = response;
                const { result = {} } = data;
                const { DATA = {}, RESULT = '', STATUS_CODE = '', MESSAGE = '' } = result;
                if (RESULT === 'SUCCESS' && STATUS_CODE === '00') {
                    setDataSource(DATA?.records);
                    setTotal(DATA?.total_records);
                } else {
                    toastFail(MESSAGE ? MESSAGE : 'Đã có lỗi xảy ra khi lấy lịch sử công việc');
                }
            })
            .catch((error) => {
                toastFail(
                    error?.result?.MESSAGE
                        ? error.result.MESSAGE
                        : 'Đã có lỗi xảy ra khi lấy lịch sử công việc'
                );
                console.log(error, '<<<------error');
            })
            .finally(() => {
                setLoading(false);
            });
    };

    useEffect(() => {
        getRequestHistory({ ...filterWork, limit: limit, page: page });
    }, [limit, page]);

    useEffect(() => {
        if (order && orderBy) {
            const payload = {
                ...filterWork,
                sort: `${orderBy} ${order}`,
                page: page,
                limit: limit,
            };
            setFilterWork(payload);
            if (page === 1) {
                return getRequestHistory(payload);
            }
            setPage(1);
        }
    }, [order, orderBy]);
    /////////////////////////////////////////////////////////////////////

    const handleViewMore = () => {
        setLimit(limit + 10);
    };

    return (
        <>
            {
                dataSource.map(item => {
                    return (
                        <div className={classes.historyContainer}>
                            <div className={classes.historyContainerTime}>
                                <div className={classes.pointName}></div>
                                <div>{item?.create_date ? convertDateStringToLocal(item?.create_date) : ''}</div>
                                </div>
                            <div className={classes.historyContainerInfo}>
                                <img src={item?.user?.avatar} alt="" />
                                <div className={classes.historyContainerInfoName}>
                                    <p className={classes.historyContainerInfoNameTitle}>{item?.user?.name}</p>
                                    <p className={classes.historyContainerInfoNameNote}>{item?.note}</p>
                                </div>
                            </div>
                        </div>
                    )
                })
            }
            {
                dataSource.length >= total ? null :
                    loading ?
                        <div className={classes.historyContainerMore}>
                            <CircularProgress /></div>
                        :
                        <p className={classes.historyContainerMore} onClick={handleViewMore}>xem thêm</p>
            }
            {/* <CustomizedTable
                columns={columns}
                dataSource={dataSource}
                setOrder={setOrder}
                order={order}
                setOrderBy={setOrderBy}
                orderBy={orderBy}
                isLoading={loading}
            /> */}
            {/* <CustomizePagination
                limit={limit}
                setLimit={setLimit}
                setPage={setPage}
                page={page}
                total={total}
            /> */}
        </>
    );
};

export default HistoryComponent;
