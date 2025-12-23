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
    const [expandedFiles, setExpandedFiles] = useState({});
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

    // Fake data for testing progress history
    const fakeProgressHistory = [
        {
            id: 1,
            create_date: '2025-01-14 14:55:00',
            user: {
                name: 'Pham Nam',
                avatar: 'https://i.pravatar.cc/150?img=12'
            },
            request_progress: 10,
            old_request_progress: 0,
            request_desciption: 'Đã hoàn thành phần thiết kế giao diện',
            attachment_files: [
                { name: 'Filethietkemau1.pdf' },
                { name: 'Filethietkemau2.pdf' },
                { name: 'Filethietkemau3.pdf' }
            ],
            is_progress: true
        },
        {
            id: 2,
            create_date: '2025-01-13 10:30:00',
            user: {
                name: 'Nguyen Van A',
                avatar: 'https://i.pravatar.cc/150?img=8'
            },
            request_progress: 50,
            old_request_progress: 10,
            request_desciption: 'Hoàn thành coding backend API',
            attachment_files: [
                { name: 'Backend_API_Doc.pdf' }
            ],
            is_progress: true
        }
    ];

    const getProgressColor = (progress) => {
        if (progress <= 10) return '#EE0000';
        if (progress <= 20) return '#F52901';
        if (progress <= 30) return '#F04301';
        if (progress <= 40) return '#EB5C00';
        if (progress <= 50) return '#B75E26';
        if (progress <= 60) return '#785E55';
        if (progress <= 70) return '#425F7E';
        if (progress <= 80) return '#065FAA';
        if (progress <= 90) return '#007E95';
        return '#00CD66';
    };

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

    const renderProgressHistory = (item) => {
        const progress = item?.request_progress || 0;
        const oldProgress = item?.old_request_progress || 0;
        const progressColor = getProgressColor(progress);
        const circumference = 2 * Math.PI * 28;
        const strokeDashoffset = circumference - (circumference * progress) / 100;
        const files = item?.attachment_files || [];
        const showFiles = expandedFiles[item.id] ? files : files.slice(0, 2);
        const hasMoreFiles = files.length > 2;

        return (
            <div key={item.id} className={classes.historyContainer}>
                <div className={classes.historyContainerTime}>
                    <div className={classes.pointName}></div>
                    <div>{item?.create_date ? convertDateStringToLocal(item?.create_date) : ''}</div>
                </div>
                <div className={classes.progressHistoryContent}>
                    <img src={item?.user?.avatar} style={{ width: 48, height: 48, borderRadius: '50%' }} />
                    <div className={classes.progressHistoryInfo}>
                        <p className={classes.historyContainerInfoNameTitle}>{item?.user?.name}</p>
                        <p className={classes.progressHistoryText}>
                            Cập nhật tiến độ từ {oldProgress}% - {progress}%
                        </p>
                        {item?.request_desciption && (
                            <p className={classes.progressHistoryText}>{item.request_desciption}</p>
                        )}
                        {files.length > 0 && (
                            <div className={classes.progressHistoryFiles}>
                                {showFiles.map((file, idx) => (
                                    <div key={idx} className={classes.progressHistoryFileItem}>
                                        <div />
                                        <p>{file.name}</p>
                                    </div>
                                ))}
                                {hasMoreFiles && !expandedFiles[item.id] && (
                                    <p 
                                        className={classes.progressHistoryViewMore}
                                        onClick={() => setExpandedFiles({ ...expandedFiles, [item.id]: true })}
                                    >
                                        Xem thêm
                                    </p>
                                )}
                            </div>
                        )}
                    </div>
                    <div className={classes.progressCircleSmall}>
                        <svg width="60" height="60" style={{ position: 'absolute' }}>
                            <circle cx="30" cy="30" r="28" fill="none" stroke="#B3CFE7" strokeWidth="2.5" />
                            <circle cx="30" cy="30" r="28" fill="none" stroke={progressColor} strokeWidth="3.75" 
                                strokeDasharray={circumference} strokeDashoffset={strokeDashoffset} 
                                transform="rotate(-90 30 30)" strokeLinecap="round" />
                        </svg>
                        <p className={classes.progressPercentageSmall}>{progress}%</p>
                    </div>
                </div>
            </div>
        );
    };

    const renderNormalHistory = (item) => {
        return (
            <div key={item.id} className={classes.historyContainer}>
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
        );
    };

    return (
        <>
            {/* Hiển thị fake data progress history */}
            {fakeProgressHistory.map(item => renderProgressHistory(item))}
            
            {/* Hiển thị lịch sử thường */}
            {
                dataSource.map(item => {
                    return item.is_progress ? renderProgressHistory(item) : renderNormalHistory(item);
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
