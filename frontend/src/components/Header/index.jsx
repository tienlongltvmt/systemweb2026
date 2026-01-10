import React, { useEffect, useState } from 'react';
import * as chatActions from '@actions/chat';
import * as notificaltionAction from '@actions/notification';
import * as fireBaseAction from '@actions/notiFirebase';
import * as ProjectAction from '@actions/project';
import arrowBack from '@assets/icon/ArrowBack.svg';
import { images } from '@assets/index';
import { useIsAuthenticated, useMsal } from '@azure/msal-react';
import {
    clearSession,
    clearToken,
    getNumberNoti,
    getTokenAzure,
    getUserInfoAruze,
    setNumberNoti,
    setListApplication,
    getListApplication,
    deleteListApplication,
    getListApplicationDefault,
    setListApplicationDefault,
    getUserProfileLogin,
    getListColumnSelectedDefault,
    setListColumnSelectedDefault,
} from '@commons/storage';
import { dataProFife } from '@constants/defaultValue';
import { PATH_ROUTE } from '@constants/pathRoute';
import { AddWorkPopover } from '@helpers';
import ListDropDownApi from '@helpers/ListDropDownApi';
import ListDropDownMessage from '@helpers/ListDropdownMessage/index.jsx';
import { AppBar, Box, IconButton, Toolbar, Tooltip, Typography, useMediaQuery } from '@material-ui/core';
import * as socketAction from '@services/actions/socket';
import * as userAction from '@services/actions/user';
import { initRocketChat, listenMessageRocketChat } from '@services/socket';
import { connect, useDispatch, useSelector } from 'react-redux';
import { withRouter } from 'react-router';
import { useHistory, useLocation } from 'react-router-dom';
import { toast, ToastContainer } from 'react-toastify';
import { bindActionCreators, compose } from 'redux';
import IframeNone from './ChatBoxComponent/iframeNone';
import useStyles from './styles.jsx';
import { TextField } from '@mui/material';
import { icons } from '@assets/index';
import queryString from 'query-string';
import MenuLeft from './MenuLeft';
import firebase from '../../firebase';
import ListApplication from './ListApplication';
import { listKeyRidrect } from './contants';
import { changeDocumentTitle, encodeSpecialChars, getListMenuLeft } from '@constants/shared';
import clsx from 'clsx';
import * as _ from 'lodash';
import { isIOS } from '@constants/shared';
import { actionBackHistory } from '@services/actions/history';
import MenuIcon from '@material-ui/icons/Menu';
import DragIndicatorIcon from '@material-ui/icons/DragIndicator';
import DropdownSearchMobile from './DropdownSearchMobile';
import DropListMultipleLanguage from './DropListMultipleLanguage';
import CallIcon from '@material-ui/icons/Call';
import {
    listConfiguration,
    listCreateKey,
    listJobs,
    listProject,
    listProjectKey,
} from '@constants/listMenuNew';
import Breadcrumb from './breadcrumb';
import * as settingCommonAction from '@services/actions/settingCommon';
import { actionExpandCollapse } from '@services/actions/common';
export const getDefaultList = (type) => {
    switch (type) {
        case 'create':
            return listCreateKey;
        case 'report':
            return listProjectKey;
        case 'configuration':
            return listConfiguration;
        case 'jobs':
            return listJobs;
        case 'group_project':
            return listProject;
        default:
            break;
    }
};

function Header(props) {
    const dispatch = useDispatch();

    const wrapperRef = React.useRef(null);
    const dataListSocket = useSelector((state) => state.socket.dataListSocket.list);
    const ROCKET_CHAT_INFO = JSON.parse(localStorage.getItem('ROCKET_TOKEN')) || '';
    const newMessages = useSelector((state) => state?.socket?.dataListSocket.list);
    const statusUser = useSelector((state) => state.user.status);
    const listApplicationUser = useSelector((state) => state.user.dataListApplication);
    const breadcrumbItems = useSelector((state) => state.settingCommon.breadcrumb.items);
    const isShowIconBack = useSelector((state) => state.settingCommon.isShowIconBack);
    let location = useLocation();
    // console.log('location', location);
    let history = useHistory();
    let params = queryString.parse(location.search);
    useEffect(() => {
        initRocketChat(listenMessageRocketChat(dispatch, true, newMessages));
    }, [ROCKET_CHAT_INFO]);

    useEffect(() => {
        listenMessageRocketChat(dispatch, true, newMessages);
    }, [JSON.stringify(dataListSocket)]);

    toast.clearWaitingQueue();

    const classes = useStyles();

    const {
        getUserActionCreators,
        dataInfoAruze,
        getNotificaltionCreators,
        chatActionCreators,
        isListNotificaltion,
        dataListNoti,
        dataMenu,
        isHelpOnline = false,
        setIsLoading,
        setUrlVideo,
    } = props;
    const { instance } = useMsal();
    // list Menu
    const [listMenu, setListMenu] = React.useState(null);
    const [payloadMessage, setPayloadMessage] = React.useState({});
    const [menuActive, setMenuActive] = React.useState({
        code: '',
    });
    const [isVisibleDrawer, setIsVisibleDrawer] = useState(false);
    const [windowSize, setWindowSize] = useState([window.innerWidth, window.innerHeight]);
    const isTablet = windowSize[0] < 900 ? true : false;
    const [isOpenHeader, setIsOpenHeader] = useState(false);
    const isAuthenticated = useIsAuthenticated();
    const userInfoAzure = getUserInfoAruze();
    const dataUserInfo = getUserProfileLogin();
    const open = useSelector((state) => state.common.statusMenu);
    function handleDeleteToken(accessToken) {
        const { deleteTokenAzure } = getUserActionCreators;
        deleteTokenAzure({ access_token: accessToken });
    }
    //  check reponsive
    useEffect(() => {
        const handleWindowResize = () => {
            setWindowSize([window.innerWidth, window.innerHeight]);
        };

        window.addEventListener('resize', handleWindowResize);

        return () => {
            window.removeEventListener('resize', handleWindowResize);
        };
    });

    React.useEffect(() => {
        if (!isIOS) {
            try {
                const messaging = firebase.messaging();
                messaging.onMessage((payload) => {
                    payload && setPayloadMessage(payload);
                });
            } catch (error) {
                console.log('error', error);
            }
        }
    }, []);
    const channel = new BroadcastChannel('notifications');

    useEffect(() => {
        channel.onmessage = (msg) => {
            const newVal = getNumberNoti() + 1;
            dispatch(notificaltionAction.actionUpdateNotiUnread(newVal));
        };
        return () => channel.close();
    }, []);

    // useEffect(() => {
    //     dispatch(actionExpandCollapse({ status: !isTablet }));
    // }, [isTablet]);

    useEffect(() => {
        const listPage = ['detail', 'news-detail'];
        const spitPathRoute = location.pathname?.split('/');
        if (!listPage.includes(spitPathRoute[2])) {
            changeDocumentTitle('EWG');
        }
    }, [location?.pathname]);

    const handleChangeArrowBack = (event) => {
        const listPageSaveStatePrev = [
            'create-workflow',
            'config-assignment-code',
            'config-request-type',
            'config-assignment-rule',
            'view-news',
            'user-contacts',
            'detail',
            'search-news',
        ];
        const listUrlPrev = [
            '/request/config-workflow',
            '/request/config-assignment-code',
            '/request/config-request-type',
            '/post',
            '/request/config-assignment-rule',
            '/user-contacts',
            '/request/lookup',
            '/search-news',
        ];
        const spitPathRoute = location.pathname?.split('/'); // /list/123 -> [0, list, 123]
        if (event) {
            if (
                listPageSaveStatePrev.includes(spitPathRoute[2]) &&
                listUrlPrev.includes(location?.state?.urlPrev)
            ) {
                const state =
                    location?.state?.filterWork ||
                    location?.state?.filterListWorkFlow ||
                    location?.state?.filterListWork;
                const checkSaveView = location?.state?.checkSaveFilter;
                history.push({
                    pathname: location?.state?.urlPrev,
                    state: {
                        ...state,
                        checkSaveView: checkSaveView,
                    },
                });
            } else {
                if (location?.state?.news_id) {
                    return history.push(location?.state?.urlPrev);
                }
                history.goBack();
            }
        }
        dispatch(actionBackHistory());
    };

    const onCloseMenu = () => {
        dispatch(actionExpandCollapse({ status: false }));
    };

    const handleChangePageHeader = (event) => {
        if (event === 'information') {
            history.push(PATH_ROUTE.informationAccount);
        }
        if (event === 'changePassWord') {
            history.push(PATH_ROUTE.changePassword);
        }
        if (event === 'selectPosition') {
            history.push(PATH_ROUTE.selectPosition);
        }

        if (event === 'logout') {
            const { logOutUser, cleanReducer } = getUserActionCreators;
            const { logoutRocket } = chatActionCreators;
            const xAccessToken = getTokenAzure() ? getTokenAzure() : '';
            handleDeleteToken(xAccessToken);
            logoutRocket({});
            try {
                // logOutUser(ParamSend);
                cleanReducer();
                history.push(PATH_ROUTE.default);
                clearToken();
                clearSession();
                deleteListApplication();
                window.location.reload();
            } catch (e) {
                console.error(e);
            }
        }
    };
    useEffect(() => {
        window.onpopstate = () => {
            dispatch(actionBackHistory());
        };
    });

    const [word, setWord] = useState('');
    const [isSearchError, setIsSearchError] = useState(false);
    const handleChangeSearch = (e) => {
        const inputValue = e.target.value;

        // Ngăn chặn hoàn toàn nếu vượt quá 255 ký tự
        if (inputValue.length > 255) {
            return; // Không cập nhật value
        }

        setWord(inputValue);
        // Reset error state when user types
        if (isSearchError) {
            setIsSearchError(false);
        }
    };

    const handleClickSearch = () => {
        // Trim whitespace and check if empty or only spaces
        const trimmedWord = encodeSpecialChars(word?.trim());
        if (!trimmedWord) {
            setIsSearchError(true);
            return; // Don't search if empty or only spaces
        }

        setIsSearchError(false);
        history.push({
            pathname: PATH_ROUTE.searchNews,
            search: '?keyword=' + trimmedWord,
        });
        setWord('');
    };

    const handleCheckPath = (p) => {
        switch (p) {
            case 'album-15years':
                return 'news';
            case 'news-post':
                return 'news';
            case 'contact':
                return 'contact';
            case 'chat':
                return 'news';
            case 'home-page':
                return 'homePage';
            default:
                return p;
        }
    };
    const hanlderCheckCodeMenu = (path = []) => {
        const ListApplication = getListApplicationDefault();
        if (ListApplication?.length > 0 && path?.length > 0) {
            const code = handleCheckPath(path[1]);
            const dataActive = ListApplication.find((i) => i.code === code);
            return dataActive;
        }
    };
    useEffect(() => {
        if (location.pathname) {
            const splitPathName = location?.pathname.split('/');
            const newCode = hanlderCheckCodeMenu(splitPathName);
            const currentCode = getListApplication()?.code;
            if (splitPathName[1] === 'notification' || splitPathName[1] === 'information-account') {
                setMenuActive(getListApplication());
                setListApplication(getListApplication());
                return;
            }
            if (newCode?.code !== currentCode) {
                fetchGetMenu(newCode?.code);
            }

            setMenuActive(newCode);
            setListApplication(newCode);
        }
    }, [location.pathname]);

    const handleClickLogo = () => {
        const activeApplication =
            getListApplicationDefault()?.length > 0
                ? getListApplicationDefault()?.find((i) => i.default)
                : '';
        history.push(activeApplication?.default_menu_path);
    };
    const isRouteNews =
        location.pathname?.split('/')[1] === 'news' ||
            location.pathname?.split('/')[1] === 'album-15years'
            ? true
            : false;

    const fetchGetMenu = async (application = '') => {
        const data = await getListMenuLeft(application);
        setListMenu(data);
    };

    const handlePressKey = (event) => {
        if (event.key === 'Enter') {
            return handleClickSearch();
        }
        return null;
    };

    const handlePaste = (event) => {
        const pastedText = event.clipboardData.getData('text');
        const currentValue = event.target.value;
        const selectionStart = event.target.selectionStart;
        const selectionEnd = event.target.selectionEnd;

        // Tính toán giá trị mới sau khi paste
        const newValue = currentValue.substring(0, selectionStart) +
            pastedText +
            currentValue.substring(selectionEnd);

        // Ngăn chặn paste nếu vượt quá 10 ký tự
        if (newValue.length > 255) {
            event.preventDefault();
            event.stopPropagation();
            return false;
        }
    };

    const handleInput = (event) => {
        const inputValue = event.target.value;

        // Ngăn chặn mọi thay đổi nếu vượt quá 10 ký tự
        if (inputValue.length > 255) {
            // Cắt bớt về 10 ký tự
            const truncatedValue = inputValue.substring(0, 255);
            setWord(truncatedValue);
        }
    };

    const onShowMenuLeft = () => {
        setIsVisibleDrawer(true);
    };
    const isIpadPortrait = useMediaQuery('(min-width:768px) and (max-width:1080px) and (orientation: portrait)');
    const isIpadLandscape = useMediaQuery('(min-width:768px) and (max-width:1080px) and (orientation: landscape)');
    const isIpad = isIpadPortrait || isIpadLandscape;

    const [padding, setPadding] = React.useState({});
    React.useEffect(() => {
        switch (location.pathname) {
            case '/home-page':
                setPadding({ padding: isIpad ? '0px 24px' : '0px 80px' });
                break;
            case '/news':
                setPadding({ padding: isIpad ? '0px 24px' : '0px 80px 0 80px' });
                break;
            case '/request/new-cms':
                setPadding({ padding: isIpad ? '0px 24px' : '0px 55px' });
                break;
            default:
                setPadding({});
        }
    }, [location.pathname, isIpad]);

    return (
        <React.Fragment>
            {location.pathname !== '/sgen' && (
                <AppBar
                    position='fixed'
                    className={clsx(classes.appBarShift, { [classes.closeAppbar]: !open })}
                >
                    <Toolbar
                        className={clsx(classes.toolbarContainer,'header-page', { [classes.openAppbar]: open })}
                        style={padding}
                    >
                        {isHelpOnline && (
                            <h2>
                                {' '}
                                {props.titleMenu
                                    ? props.titleMenu
                                    : dataMenu && dataMenu[0]?.name}{' '}
                            </h2>
                        )}
                        {!isHelpOnline && (
                            <>
                                <div className={`${classes.headingSearch} aaaaaa`}>
                                    <div className={classes.boxHeader}>
                                        {isShowIconBack ? (
                                            <IconButton
                                                color='inherit'
                                                aria-label='open drawer'
                                                edge='start'
                                                onClick={handleChangeArrowBack}
                                                className={classes.arrowBack}
                                            >
                                                <img src={arrowBack} />
                                            </IconButton>
                                        ) : (
                                            open && (
                                                <svg
                                                    width="24"
                                                    height="24"
                                                    viewBox="0 0 24 24"
                                                    fill="none"
                                                    xmlns="http://www.w3.org/2000/svg"
                                                    onClick={onCloseMenu}
                                                    style={{
                                                        cursor: 'pointer'
                                                    }}
                                                >
                                                    <path d="M12.7998 17.5999L7.9998 11.9999L12.7998 6.3999" stroke="#151515" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                                                    <path d="M16 17.5999L11.2 11.9999L16 6.3999" stroke="#151515" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                                                </svg>
                                            )
                                        )}
                                        <Breadcrumb items={breadcrumbItems} />
                                    </div>
                                </div>
                                <>
                                    <div className={`${classes.iconHeader} noti-and-acc`}>
                                        <>
                                            {' '}
                                            {isRouteNews && (
                                                <TextField
                                                    placeholder='Tìm kiếm'
                                                    autoComplete="off"
                                                    InputProps={{
                                                        maxLength: 255,
                                                        endAdornment: (
                                                            <img
                                                                position='start'
                                                                src={icons.search}
                                                                alt=''
                                                                onClick={handleClickSearch}
                                                            />
                                                        ),
                                                    }}
                                                    className={`${classes.searchBtn} ${isSearchError ? classes.searchBtnError : ''}`}
                                                    onChange={handleChangeSearch}
                                                    onKeyPress={handlePressKey}
                                                    onPaste={handlePaste}
                                                    onInput={handleInput}
                                                    value={word}
                                                />
                                            )}
                                            <ListMenuIconHeader
                                                payloadMessage={payloadMessage}
                                                setMenuActive={setMenuActive}
                                                menuActive={menuActive}
                                                dataListNoti={dataListNoti}
                                                isListNotificaltion={isListNotificaltion}
                                            />
                                            <div className={`box-profile ${classes.boxProfile}`}>
                                                <img
                                                    src={
                                                        dataUserInfo?.avatar_url
                                                            ? `${dataUserInfo?.avatar_url}`
                                                            : images?.avatarDefault
                                                    }
                                                    width={44}
                                                    height={44}
                                                    style={{ borderRadius: '50%' }}
                                                />
                                                <div className={classes.boxProfileHeader}>
                                                    <div>
                                                        <Typography
                                                            className={classes.textAccountName}
                                                        >
                                                            {userInfoAzure?.name || ''}
                                                        </Typography>
                                                        <Typography
                                                            className={classes.textAccountIcon}
                                                            title={userInfoAzure?.department_name || ''}
                                                        >
                                                            {userInfoAzure?.department_name || ''}
                                                        </Typography>
                                                    </div>
                                                    <AddWorkPopover
                                                        dataOptions={dataProFife}
                                                        showButtonDown
                                                        handleChangePage={handleChangePageHeader}
                                                    // number={number}
                                                    />
                                                </div>
                                            </div>
                                        </>
                                    </div>
                                </>
                            </>
                        )}
                    </Toolbar>
                </AppBar>
            )}
            {location.pathname !== '/sgen' && (
                <MenuLeft
                    isHelpOnline={isHelpOnline}
                    setIsLoading={setIsLoading}
                    setUrlVideo={setUrlVideo}
                    application={menuActive}
                    handleClickLogo={handleClickLogo}
                    listMenu={listMenu}
                    isVisibleDrawer={isVisibleDrawer}
                    setIsVisibleDrawer={setIsVisibleDrawer}
                    isTablet={isTablet}
                    {...props}
                />
            )}

            <IframeNone />
        </React.Fragment>
    );
}
const mapStateToProps = (state) => ({
    dataInfoAruze: state.user.dataInfoAruze,
    dataListNoti: state.notification.dataListNoti,
    dataListProject: state.project.dataListProject,
    dataSocket: state.socket.dataListSocket,
});
const mapDispatchToProps = (dispatch) => ({
    getUserActionCreators: bindActionCreators(userAction, dispatch),
    getFireBaseCreators: bindActionCreators(fireBaseAction, dispatch),
    getNotificaltionCreators: bindActionCreators(notificaltionAction, dispatch),
    getProjectCreators: bindActionCreators(ProjectAction, dispatch),
    getSocketCreators: bindActionCreators(socketAction, dispatch),
    chatActionCreators: bindActionCreators(chatActions, dispatch),
    settingCommonActionCreators: bindActionCreators(settingCommonAction, dispatch),
});

const withConnect = connect(mapStateToProps, mapDispatchToProps);

export default compose(withRouter, withConnect)(Header);

const ListMenuIconHeader = (props) => {
    const classes = useStyles();
    const { payloadMessage, setMenuActive, menuActive, dataListNoti, isListNotificaltion } = props;
    const dataListSocket = useSelector((state) => state.socket.dataListSocket.list);
    const dataNumberNotiSocket = useSelector((state) => state.socket.dataListSocket.count);

    return (
        <>
            {/* <ListApplication setMenuActive={setMenuActive} menuActive={menuActive} />
            <ListDropDownMessage
                listMessage={dataListSocket}
                numberMessage={dataNumberNotiSocket}
                payloadMessage={payloadMessage}
            /> */}
            {/* <ToastContainer limit={1} /> */}

            <ListDropDownApi
                dataOptions={dataListNoti?.list_notification}
                isListNotificaltion={isListNotificaltion}
                number={getNumberNoti() || 0}
                payloadMessage={payloadMessage}
            />
            {/* <DropListMultipleLanguage /> */}
        </>
    );
};

const SupportHotLine = () => {
    const classes = useStyles();
    return (
        <div className={`info-drawer ${classes.infoDrawer}`}>
            <div
                className={classes.mail}
                onClick={() => window.open('mailto:gopy@systemzlabs.tech')}
            >
                <svg
                    width='16'
                    height='16'
                    viewBox='0 0 16 16'
                    fill='#ffc10c'
                    xmlns='http://www.w3.org/2000/svg'
                >
                    <path
                        d='M13.3333 3.33334H2.66667C2.29848 3.33334 2 3.63182 2 4.00001V12C2 12.3682 2.29848 12.6667 2.66667 12.6667H13.3333C13.7015 12.6667 14 12.3682 14 12V4.00001C14 3.63182 13.7015 3.33334 13.3333 3.33334Z'
                        stroke='white'
                        stroke-linecap='round'
                        stroke-linejoin='round'
                    />
                    <path
                        d='M2 4L8.17143 8.66667L14 4'
                        stroke='white'
                        stroke-linecap='round'
                        stroke-linejoin='round'
                    />
                </svg>

                <Typography className={classes.textLink}>gopy@systemzlabs.tech</Typography>
            </div>
            /
            <div
                className={classes.mail}
                onClick={() => window.open('mailto:gopy@systemzlabs.tech')}
            >
                <CallIcon color='#ffc10c' />
                <Typography className={classes.phone}>0912.345.678</Typography>
            </div>
        </div>
    );
};
