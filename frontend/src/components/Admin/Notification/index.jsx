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
import CheckListField from '@newCommon/CheckListField';
import { commonApi } from '@services/apis/common';
import MainLayout from '@commons/MainLayout';
import * as settingCommonAction from "@services/actions/settingCommon";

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
    const [limit, setLimit] = React.useState(20);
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

    // Breadcrumb
    useEffect(() => {
        let label = "Thông báo";

        dispatch(
            settingCommonAction.setBreadcrumb([
                { label: "EWG", path: "/home-page" },
                { label: label, path: '' },
            ])
        );
        return () => {
            dispatch(settingCommonAction.clearBreadcrumb());
        };
    }, [dispatch]);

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
            } else if (event?.model === 'kpi.report.month.main') {
                history.push({
                    pathname: event?.report_type === 'employee' ? `${PATH_ROUTE.personalReport}` : `${PATH_ROUTE.departmentReport}`,
                    state: {
                        reportId: event?.res_id,
                        reportType: event?.report_type === 'employee' ? 'employee' : 'department',
                        isFromDetail: true
                }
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
        <MainLayout showFooter>
            <Box style={{
                display: 'flex',
                alignItems: 'center',
                gap: 16,
                marginBottom: 24
            }}>
                <Box width={250}>
                    <CheckListField
                        options={listApplication}
                        value={selectedApp}
                        onApply={(vals) => setSelectedApp(vals)}
                        placeholder={'Chọn ứng dụng'}
                        hasSelectAll={false}
                        isLoading={false}
                        label='Ứng dụng'
                        labelProps={{ marginBottom: 12 }}
                    />
                </Box>

                <ButtonContainer
                    onClick={handSearch}
                    styleTitle={{fontWeight: 500, fontSize: '16px', color: '#fff'}}
                    style={{ backgroundColor: '#005FAF',  borderRadius: '50px', padding: '10px 24px', height: 'auto', alignSelf: 'end'}}
                    title='Tìm kiếm'
                />
            </Box>

            <CustomizedTabs
                labels={labels}
                valueTab={valueTab ?? 0}
                setValueTab={setValueTab}
            />

            <Box>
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
                        className={`list-noti ${classes.listNotification}`}
                    >
                        {listNotification &&
                            Array.isArray(listNotification) &&
                            listNotification.length > 0 &&
                            listNotification.map((item, index) => {
                                const dateLocal = convertDateStringToLocal(item?.date);
                                return (
                                    <Box className='noti-elm'>
                                        <Box
                                            className={classes.itemNotification}
                                            onClick={() => ChangePage(item)}
                                        >
                                            <Box
                                                style={{
                                                    display: 'flex',
                                                    justifyContent: 'space-between',
                                                    marginBottom: 8,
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
        </MainLayout>
    );
};

export default NotificationComponent;
