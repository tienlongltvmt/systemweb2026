import React, { useState, useEffect } from 'react';
import useStyles from './styles';
import { Box, Grid, Typography } from '@material-ui/core';
import { useHistory } from 'react-router';
import { toastFail } from '@commons/utils';
import { PATH_ROUTE } from '@constants/pathRoute';
import { useDispatch } from 'react-redux';
import { getListApplicationDefault, getUserInfoAruze, setNumberNoti } from '@commons/storage';
import { convertDateStringToLocal } from '@constants/shared';
import CircularProgress from '@material-ui/core/CircularProgress';
import * as notiActions from '@actions/notification';
import CustomizePagination from '@commons/CustomizePagination';
import ButtonContainer from '@commons/Button/ButtonContainer';
import { yupResolver } from '@hookform/resolvers/yup';
import { useForm } from 'react-hook-form';
import CustomizedTabs from '@commons/Tabs';
import AutoSelect from '@commons/AutoSelect';
import { commonApi } from '@services/apis/common';

const NotificationComponent = (props) => {
    const {
        formState: { errors },
        handleSubmit,
        control,
    } = useForm({
        resolver: yupResolver({}),
    });
    const labels = ['Tất cả', 'Chưa đọc'];
    const dispatch = useDispatch();
    const userInfoAzure = getUserInfoAruze();
    const classes = useStyles();
    const history = useHistory();
    const [valueTab, setValueTab] = useState(undefined);
    const [filterNoti, setFilterNoti] = React.useState({
        login: getUserInfoAruze()?.name,
        page: 1,
        limit: 10,
        filter_conditions: {},
    });
    const [selectedApp, setSelectedApp] = useState([]);
    const listApplication = getListApplicationDefault()?.map((val, index) => {
        return {
            id: index,
            value: val?.code,
            label: val?.name,
        };
    });

    const [listNotification, setListNotification] = useState([]);
    const [totalRecorddataListNoti, setTotalRecorddataListNoti] = useState(0);
    const [isLoadingListNotification, setIsLoadingListNotification] = useState(false);
    const [limit, setLimit] = React.useState(10);
    const [page, setPage] = React.useState(1);

    const params = {
        login: getUserInfoAruze()?.name,
        params: {
            page: page,
            limit: limit,
            filter_conditions: {
                unread: valueTab === 1 ? true : undefined,
                application:
                    selectedApp?.length > 0 ? selectedApp.map((val) => val.value) : undefined,
            },
        },
    };

    const getData = () => {
        setIsLoadingListNotification(true);
        const payload = {
            data: params,
            key: 'systemz.notification.service',
            method: 'get_list_notifications',
        };
        commonApi(payload)
            .then((res) => {
                if (res?.data?.result?.RESULT === 'SUCCESS') {
                    setListNotification(res?.data?.result?.DATA?.records || []);
                    setTotalRecorddataListNoti(res?.data?.result?.DATA?.total_records);
                } else {
                    toastFail(
                        res?.data?.result?.MESSAGE ?? 'Đã có lỗi xảy ra khi lấy danh sách thông báo'
                    );
                }
            })
            .finally(() => setIsLoadingListNotification(false));
    };
    React.useEffect(() => {
        getData();
    }, [page, limit]);

    React.useEffect(() => {
        if (valueTab || valueTab === 0) {
            if (page === 1) {
                getData();
            } else {
                setPage(1);
            }
        }
    }, [valueTab]);

    const handSearch = () => {
        if (page !== 1) setPage(1);
        else {
            getData();
        }
    };

    const ChangePage = (event) => {
        const listTypeRating = ['rating_noti', 'request_rating_noti', 'invitation'];
        if (event?.link) {
            window.open(`${process.env.REDIRECT_URL}${`${event?.link}`}`, '_blank');
        } else {
            if (listTypeRating.includes(event?.action_type)) {
                history.push({
                    pathname: `${PATH_ROUTE.detailRequestNew}/${event.res_id}`,
                    state: { path_name: PATH_ROUTE.businessAwaitReview },
                });
            } else if (event?.action_type === 'change_sla') {
                history.push({
                    pathname: `${PATH_ROUTE.detailRequestNew}/${event.res_id}`,
                    search: `?redirectSummary=true`,
                });
            } else {
                history.push({ pathname: `${PATH_ROUTE.detailRequestNew}/${event.res_id}` });
            }
        }
        onReadNoti(event);
    };

    const onReadNoti = async (value) => {
        if (!value.read_status) {
            const payload = {
                data: {
                    login: userInfoAzure.login,
                    params: { notification_id: value?._id },
                },
                key: 'systemz.notification.service',
                method: 'read_notification',
            };
            const res = await commonApi(payload);
            if (res?.data?.result?.RESULT === 'SUCCESS') {
                const channel = new BroadcastChannel('read_noti');
                channel.postMessage(res?.data?.result?.DATA?.count_unread);
                if (res?.data?.result?.DATA?.count_unread === 0) {
                    dispatch(notiActions.actionUpdateNotiUnread(0));
                }
            } else {
                toastFail(res?.data?.result?.MESSAGE ?? 'Đã có lỗi xảy ra khi đọc thông báo');
            }
        }
    };

    return (
        <Box bgcolor='#FFFFFF' style={{ width: '100%', marginTop: 65 }}>
            <Box className={classes.titlePage} ml={1}>
                Thông báo
            </Box>
            <Grid container className={classes.container}>
                <Box width={220}>
                    <div style={{ display: 'flex', flexDirection: 'column', width: '100%' }}>
                        <Typography style={{ fontSize: 14, color: '#343434', fontWeight: 400 }}>
                            Ứng dụng
                        </Typography>
                        <AutoSelect
                            dataOption={listApplication}
                            listSelected={selectedApp}
                            setListSelected={setSelectedApp}
                            placeholder='Chọn ứng dụng'
                            handleChangeSearch={(content) => {}}
                        />
                    </div>
                    {/* <SelectFieldSearch
                            name='app'
                            error=''
                            control={control}
                            label='Ứng dụng'
                            placeholder='Chọn ứng dụng'
                            value={setSelectedApp}
                            setValue={selectedApp}
                            dataOption={[]}
                        /> */}
                </Box>
                <Box style={{ paddingTop: '20px' }}>
                    <ButtonContainer
                        onClick={handSearch}
                        style={{
                            backgroundColor: 'rgb(247, 194, 69)',
                            width: 150,
                            color: 'rgb(255, 255, 255)',
                            fontWeight: 500,
                            fontSize: '14px',
                        }}
                        title='Tìm kiếm'
                    ></ButtonContainer>
                </Box>
            </Grid>
            <Box bgcolor='#FFFFFF' mb={1} ml={1}>
                <CustomizedTabs
                    labels={labels}
                    valueTab={valueTab ?? 0}
                    setValueTab={setValueTab}
                />
            </Box>
            <Box
                overflow='auto'
                height={
                    listNotification &&
                    Array.isArray(listNotification) &&
                    listNotification.length > 0
                        ? 'calc(100vh - 166px - 130px)'
                        : 'calc(100vh - 166px - 65px)'
                }
            >
                {isLoadingListNotification ? (
                    <div
                        style={{
                            height: 'calc(100vh - 166px - 65px)',
                            width: '100%',
                            display: 'flex',
                            justifyContent: 'center',
                            alignItems: 'center',
                        }}
                    >
                        <CircularProgress />
                    </div>
                ) : (
                    <Box
                        style={{
                            overflow: 'auto',
                            display: 'flex',
                            flexWrap: 'wrap',
                            width: '100%',
                        }}
                    >
                        {listNotification &&
                            Array.isArray(listNotification) &&
                            listNotification.length > 0 &&
                            listNotification.map((item, index) => {
                                const dateLocal = convertDateStringToLocal(item?.date);
                                return (
                                    <Box p={1} width='50%'>
                                        <Box
                                            className={classes.itemNotification}
                                            onClick={() => ChangePage(item)}
                                        >
                                            <Box
                                                style={{
                                                    display: 'flex',
                                                    justifyContent: 'space-between',
                                                    paddingLeft: 20,
                                                    paddingRight: 20,
                                                }}
                                            >
                                                <Box
                                                    className={
                                                        item.read_status
                                                            ? classes.notyTitle
                                                            : classes.notyTitleUnread
                                                    }
                                                >
                                                    {item.title}
                                                </Box>
                                                <Box
                                                    className={
                                                        item.read_status
                                                            ? classes.notyTime
                                                            : classes.notyTimeUnread
                                                    }
                                                >
                                                    {dateLocal}
                                                </Box>
                                            </Box>
                                            <Box
                                                className={
                                                    item.read_status
                                                        ? classes.notyBody
                                                        : classes.notyBodyUnread
                                                }
                                            >
                                                {item.body}&emsp;
                                            </Box>
                                        </Box>
                                    </Box>
                                );
                            })}
                        {listNotification &&
                            Array.isArray(listNotification) &&
                            listNotification.length === 0 && (
                                <Box className={classes.noNotification} ml={1}>
                                    Chưa có thông báo mới!
                                </Box>
                            )}
                    </Box>
                )}
            </Box>
            {listNotification && Array.isArray(listNotification) && listNotification.length > 0 && (
                <Box height='65px' py={1}>
                    <CustomizePagination
                        limit={limit}
                        setLimit={setLimit}
                        setPage={setPage}
                        page={page}
                        total={totalRecorddataListNoti}
                    />
                </Box>
            )}
        </Box>
    );
};

export default NotificationComponent;
