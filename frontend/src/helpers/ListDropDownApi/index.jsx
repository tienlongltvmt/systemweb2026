import React, { useEffect, useState, useRef } from 'react';
import {
    ListItemIcon,
    ListItem,
    List,
    ListItemText,
    IconButton,
    Typography,
    Box,
    Button,
    Divider,
    Tooltip,
} from '@material-ui/core';
import useStyles from './styles';
import NotificaltionHeader from '@assets/icon/NotificationHeader.svg';
import { Badge } from '@material-ui/core';
import NotificationsIcon from '@material-ui/icons/Notifications';
import NotiIcon from '@assets/icon/NotificationHeader.svg';
import { useHistory } from 'react-router';
import { PATH_ROUTE } from '@constants/pathRoute';
import { convertDateStringToLocal, isIOS } from '@constants/shared';
import { convertDateTimeByTimezone, toastFail, toastSuccess } from '@commons/utils';
import CircularProgress from '@material-ui/core/CircularProgress';
import { connect, useDispatch, useSelector, shallowEqual } from 'react-redux';
import {
    getUserInfoAruze,
    getNumberNoti,
    getListNoti,
    setListNoti,
    getTokenFireBase,
    setTokenFireBase,
} from '@commons/storage';
import * as notiActions from '@actions/notification';
import firebase from '../../firebase';
import { toastNoti } from '@commons/utils';
import * as userActions from '@actions/user';
import { pushTokenRocketApi } from '@services/apis/chat';
import icons from '@assets/icon';
import iconMenu from '@assets/iconMenu';
import clsx from 'clsx';
import { keyIcon } from '@components/Header/contants';
import { commonApi } from '@services/apis/common';
import { LoadingHelper } from '..';
import DoneIcon from '@material-ui/icons/Done';
import { set } from 'react-hook-form';
import { use } from 'i18next';

function AddWorkPopover(props) {
    // contants
    const { payloadMessage } = props;
    let changePage = useHistory();
    const dispatch = useDispatch();
    const classes = useStyles();
    const userInfoAzure = getUserInfoAruze();
    // channel broadcast
    const channel = new BroadcastChannel('read_noti');

    // redux
    // const listNotiHead = useSelector((state) => state.notification?.dataList3ItemNoti);
    const dataUnread = useSelector((state) => state.notification?.dataUnread);
    const notiStatus = useSelector((state) => state.notification?.status);
    // state
    const [anchorEl, setAnchorEl] = useState(null);
    const [listNotiHead, setListNotiHead] = useState([]);
    const [isLoading, setIsLoading] = useState(false);
    const [numberNoti, setNumberNoti] = useState(getNumberNoti() || 0);
    const [isLoadingUpdate, setIsLoadingUpdate] = useState(false);

    const handleClick = (event) => {
        setAnchorEl(event.currentTarget);
        getNotification();
    };

    const getNotification = async () => {
        setIsLoading(true);
        const payload = {
            data: {
                login: userInfoAzure.login,
                params: { limit: 3, page: 1, filter_conditions: {} },
            },
            key: 'systemz.notification.service',
            method: 'get_list_notifications',
        };
        const res = await commonApi(payload);

        if (res?.data?.result?.RESULT === 'SUCCESS') {
            setListNotiHead(res?.data?.result?.DATA?.records);
            setIsLoading(false);
        } else {
            toastFail(res?.data?.result?.MESSAGE ?? 'Đã có lỗi xảy ra lấy danh sách thông báo');
            setIsLoading(false);
        }
    };

    const handleClose = () => {
        setAnchorEl(null);
    };

    // Handle click outside to close dropdown
    useEffect(() => {
        const handleClickOutside = (event) => {
            if (open) {
                const dropdown = document.getElementById('notification-dropdown');
                const iconButton = anchorEl;
                // Check if click is not inside the dropdown and not on the icon button
                if (dropdown && !dropdown.contains(event.target) && 
                    iconButton && !iconButton.contains(event.target)) {
                    handleClose();
                }
            }
        };

        if (open) {
            document.addEventListener('mousedown', handleClickOutside);
        }

        return () => {
            document.removeEventListener('mousedown', handleClickOutside);
        };
    }, [open, anchorEl]);
    const handleReadNoti = (value) => {
        handleRedirect(value);
        onReadNoti(value);
    };
    const onReadNoti = async (value) => {
        if (!value.read_status) {
            setIsLoadingUpdate(true);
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
                channel.postMessage(res?.data?.result?.DATA?.count_unread);
                if (res?.data?.result?.DATA?.count_unread === 0) {
                    dispatch(notiActions.actionUpdateNotiUnread(0));
                }
                setIsLoadingUpdate(false);
            } else {
                toastFail(res?.data?.result?.MESSAGE ?? 'Đã có lỗi xảy ra khi đọc thông báo');
                setIsLoadingUpdate(false);
            }
        }
    };
    const handleRedirect = (value) => {
        setAnchorEl(null);
        const listTypeRating = ['rating_noti', 'request_rating_noti', 'invitation'];
        if (value?.link) {
            // changePage.push({
            //     pathname: `/${value?.link}`,
            // });
            window.open(`${process.env.REDIRECT_URL}${`${value?.link}`}`, '_blank');
        } else {
            if (listTypeRating.includes(value?.action_type)) {
                return changePage.push({
                    pathname: `${PATH_ROUTE.detailRequestNew}/${value.res_id}`,
                    state: { path_name: PATH_ROUTE.businessAwaitReview },
                });
            }
            if (value?.action_type === 'change_sla') {
                return changePage.push({
                    pathname: `${PATH_ROUTE.detailRequestNew}/${value.res_id}`,
                    search: '?redirectSummary=true',
                });
            }
            if (value?.model === 'kpi.report.month.main') {
                return changePage.push({
                    pathname: value?.report_type === 'employee' ? `${PATH_ROUTE.personalReport}` : `${PATH_ROUTE.departmentReport}`,
                    state: {
                        reportId: value?.res_id,
                        reportType: value?.report_type === 'employee' ? 'employee' : 'department',
                        isFromDetail: true
                    }
                });
            }
            changePage.push(`${PATH_ROUTE.detailRequestNew}/${value.res_id}`);
        }
    };
    const open = Boolean(anchorEl);

    // notice - hide function temporarily
    // const getToken = async () => {
    //     // const permistion = await Notification.requestPermission();
    //     try {
    //         // if (permistion === 'denied') {
    //         //     setTokenFireBase(null);
    //         // }
    //         if (_.isEmpty(getTokenFireBase())) {
    //             // const token = await messaging.getToken({vapidKey: process.env.FIREBASE_KEY_PAIR});
    //             if (!isIOS) {
    //                 try {
    //                     const messaging = firebase.messaging();
    //                     const token = await messaging.getToken();
    //                     if (token) {
    //                         dispatch(
    //                             userActions.getUserInfoAruze({
    //                                 db: process.env.DB_NAME,
    //                                 device_token: token,
    //                             })
    //                         );
    //                         pushTokenRocketApi({
    //                             type: 'gcm',
    //                             value: token,
    //                             appName: 'com.sz.systemz',
    //                         });
    //                         setTokenFireBase(token);
    //                     }
    //                 } catch (error) {
    //                     console.error(error);
    //                 }
    //             }
    //         }
    //     } catch (error) {
    //         setTokenFireBase(null);
    //     }
    // };
    const handleViewNoti = () => {
        setAnchorEl(null);
        changePage.push(`${PATH_ROUTE.notification}`);
    };

    // React.useEffect(() => {
    //     getToken();
    // }, []);
    React.useEffect(() => {
        const newVal = numberNoti + 1;
        if (payloadMessage && payloadMessage.data) {
            dispatch(notiActions.actionUpdateNotiUnread(newVal));
            const NotiTemp = {};
            const ListTemp = getListNoti() || [];
            NotiTemp.text = payloadMessage.notification.title;
            NotiTemp.actions = payloadMessage.notification.body;
            if (NotiTemp) {
                ListTemp.push(NotiTemp);
                setListNoti(ListTemp);
            }
            toastNoti(payloadMessage);
        }
    }, [payloadMessage]);

    // notice

    useEffect(() => {
        if (notiStatus.isCountNotification) {
            setNumberNoti(dataUnread);
        }
        if (notiStatus.isUpdateNoti) {
            setNumberNoti(dataUnread);
        }
    }, [notiStatus, dataUnread]);

    useEffect(() => {
        channel.onmessage = (msg) => {
            if (!msg?.data) return;
            dispatch(notiActions.actionUpdateNotiUnread(Number(msg?.data)));
        };
        return () => channel.close();
    }, []);

    return (
        <div>
            <LoadingHelper openDialog={isLoadingUpdate} />
            <Box position={'relative'}>
                <IconButton
                    edge='end'
                    aria-label='account of current user'
                    aria-haspopup='true'
                    className={clsx(classes.iconNotificationStyles, {
                        [classes.iconChecked]: anchorEl,
                    })}
                    onClick={handleClick}
                    title={'Thông báo'}
                >
                    <Badge color='error' badgeContent={numberNoti <= 99 ? numberNoti : '99+'}>
                            {/* <NotificationsIcon style={{
                                color:'#007FFF'
                            }}/> */}
                        <img src={iconMenu.ICON_BELL} width={30} height={30} />
                    </Badge>
                </IconButton>
                
                {open && (
                    <Box
                        id="notification-dropdown"
                        position="absolute"
                        top="100%"
                        left="50%"
                        style={{
                            transform: 'translateX(-50%)',
                            marginTop: 10,
                            zIndex: 1300,
                        }}
                        className={classes.containerPopover}
                        bgcolor="white"
                        boxShadow={3}
                    >
                        <Box display={'flex'} justifyContent='space-between' padding={'10px 18px 0px'}>
                            <Typography style={{ fontSize: '20px', fontWeight: 600 }}>Thông báo</Typography>
                            <DotSelection getNotification={getNotification} />
                        </Box>
                        <List className={classes.root}>
                            {/*  */}
                            {!isLoading &&
                                listNotiHead &&
                                Array.isArray(listNotiHead) &&
                                listNotiHead.length > 0 &&
                                listNotiHead.map((value, index) => {
                                    const labelId = `checkbox-list-label-${value}`;
                                    const dateLocal = convertDateStringToLocal(value?.date);
                                    const nameIcon = keyIcon[value?.app_code];

                                    return (
                                        <ListItem
                                            key={index}
                                            role={undefined}
                                            dense
                                            button
                                            onClick={() => handleReadNoti(value)}
                                            className={
                                                value.read_status
                                                    ? classes.listItem
                                                    : classes.listItemUnread
                                            }
                                        >
                                            <Box
                                                display={'flex'}
                                                style={{ marginTop: 10, width: '100%' }}
                                                alignContent='space-between'
                                            >
                                                <div className={classes.divIcon}>
                                                    <img src={icons[nameIcon]} />
                                                </div>
                                                <Box display='flex' flexDirection='column' width='100%'>
                                                    <Box
                                                        style={{
                                                            display: 'flex',
                                                            justifyContent: 'space-between',
                                                        }}
                                                    >
                                                        <Typography
                                                            className={
                                                                value.read_status
                                                                    ? classes.notyTitle
                                                                    : classes.notyTitleUnread
                                                            }
                                                        >
                                                            {value.title}
                                                        </Typography>
                                                        <Box
                                                            className={
                                                                value.read_status
                                                                    ? classes.notyTime
                                                                    : classes.notyTimeUnread
                                                            }
                                                        >
                                                            {dateLocal}
                                                        </Box>
                                                    </Box>
                                                    <Box
                                                        className={
                                                            value.read_status
                                                                ? classes.notyBody
                                                                : classes.notyBodyUnread
                                                        }
                                                    >
                                                        {value.body}&emsp;
                                                    </Box>
                                                </Box>
                                            </Box>
                                        </ListItem>
                                    );
                                })}
                            {!isLoading &&
                                listNotiHead &&
                                Array.isArray(listNotiHead) &&
                                listNotiHead.length == 0 && (
                                    <Box
                                        style={{
                                            display: 'flex',
                                            width: '100%',
                                            justifyContent: 'center',
                                            padding: 30,
                                            minWidth: 300,
                                        }}
                                    >
                                        Không có thông báo
                                    </Box>
                                )}
                            {isLoading && (
                                <Box
                                    style={{
                                        display: 'flex',
                                        width: '100%',
                                        justifyContent: 'center',
                                        padding: 30,
                                        minWidth: 300,
                                    }}
                                >
                                    <CircularProgress />
                                </Box>
                            )}
                            <Divider />
                            <Button className={classes.ButtonNoti} onClick={handleViewNoti}>
                                Xem Tất Cả
                            </Button>
                        </List>
                    </Box>
                )}
            </Box>
        </div>
    );
}
export default AddWorkPopover;

const DotSelection = (props) => {
    const { getNotification } = props;
    const classes = useStyles();
    const history = useHistory();
    const dispatch = useDispatch();
    const refDiv = useRef();
    const [open, setOpen] = useState(false);
    const [isLoading, setIsLoading] = useState(false);

    const handleClick = async () => {
        setOpen(true);
    };

    // const handleSetUpNotification = () => {
    //     history.push(`${PATH_ROUTE.setUpNotification}`);
    // };

    const handleReadAllNoti = async () => {
        setIsLoading(true);
        const response = await commonApi({
            data: {
                params: {
                    mongo_ids: null,
                    all: true,
                },
            },
            key: 'systemz.notification.service',
            method: 'action_mark_notification_as_read',
        });
        if (response?.data?.result?.RESULT === 'SUCCESS') {
            setOpen(null);
            setIsLoading(false);
            getNotification();
            dispatch(notiActions.actionUpdateNotiUnread(0));
        } else {
            toastFail(response?.data?.result?.MESSAGE ?? 'Đọc tất cả thông báo thất bại');
            setIsLoading(false);
        }
        setOpen(null);
    };

    React.useEffect(() => {
        /**
         * Alert if clicked on outside of element
         */
        function handleClickOutside(event) {
            if (refDiv.current && !refDiv.current.contains(event.target)) {
                setOpen(null);
            }
        }
        // Bind the event listener
        document.addEventListener('mousedown', handleClickOutside);
        return () => {
            // Unbind the event listener on clean up
            document.removeEventListener('mousedown', handleClickOutside);
        };
    }, [refDiv]);
    return (
        <div style={{ position: 'relative' }}>
            <LoadingHelper openDialog={isLoading} />
            <img
                src={icons.DotTree}
                width={32}
                height={32}
                style={{ cursor: 'pointer' }}
                onClick={handleClick}
            />
            <div
                className={classes.dropList}
                style={{ visibility: open ? 'unset' : 'hidden' }}
                ref={refDiv}
            >
                <div className={classes.item} onClick={handleReadAllNoti}>
                    <DoneIcon
                        src={icons.settingIcon}
                        width={24}
                        height={24}
                        style={{ cursor: 'pointer' }}
                    />
                    Đánh dấu tất cả là đã đọc
                </div>
                {/*<div className={classes.item} onClick={handleSetUpNotification}>*/}
                {/*    <img*/}
                {/*        src={icons.settingIcon}*/}
                {/*        width={24}*/}
                {/*        height={24}*/}
                {/*        style={{ cursor: 'pointer' }}*/}
                {/*    />*/}
                {/*    Cài đặt thông báo*/}
                {/*</div>*/}
            </div>
        </div>
    );
};
