// src/components/Header/MenuLeft.jsx
import { getListApplicationDefault, getMenu, getUserInfoAruze, getUserMenu, setMenu } from "@commons/storage";
import React, { useEffect, useMemo, useState, useCallback } from "react";

import icons from "@assets/icon";
import iconMenu from "@assets/iconMenu";
import { MAP_MENU_OBJECT } from "@constants/mapMenuNew";
import { Box, Drawer, IconButton, List } from "@material-ui/core";
import CloseIcon from "@material-ui/icons/Close";
import TreeView from "@material-ui/lab/TreeView";
import { getContentHelp, getMenuHelp, searchMenuByKeywork } from "@services/apis/helpOnline";
import clsx from "clsx";
import { useDispatch, useSelector } from "react-redux";
import InputSearchComponent from "./InputSearchComponent";
import { ItemNormalNew, ItemTreeNew } from "./ItemMenuComponentNew";
import ItemMenuHelpOnline from "./ItemMenuHelpOnline";
import useStyles from "./styles.jsx";
import { useTranslation } from "react-i18next";
import { useLocation } from "react-router-dom";
import { actionExpandCollapse } from "@services/actions/common";
import { matchMenuRoute } from "@commons/utils";

function MenuLeft(props) {
    const { t } = useTranslation();
    const dispatch = useDispatch();
    const applicationView = getListApplicationDefault();
    const open = useSelector((state) => state.common.statusMenu);
    const classes = useStyles();
    const location = useLocation();
    const pathname = location?.pathname || "/";

    const {
        isHelpOnline = true,
        setIsLoading,
        setUrlVideo,
        application,
        handleClickLogo,
        listMenu,
        isVisibleDrawer,
        setIsVisibleDrawer,
        isTablet,
    } = props;

    const [expanded, setExpanded] = React.useState(getMenu());
    const [selected, setSelected] = React.useState([]);
    const [itemSelected, setItemSelected] = useState(null);
    const [dataMenuHelp, setDataMenuHelp] = useState(null);
    const userInfo = getUserInfoAruze();
    const userMenuState = listMenu?.length > 0 ? listMenu : getUserMenu();

    const payload = { login: userInfo.login };

    const fetchDataMenu = async () => {
        const data = await getMenuHelp(payload);
        console.log('data menu',data);
        if (data.data.result.RESULT === "SUCCESS") {
            setDataMenuHelp(data.data.result.DATA);
        }
    };

    useEffect(() => {
        if (isHelpOnline) {
            fetchDataMenu();
        }
    }, [isHelpOnline]);

    const handleToggle = (event, nodeIds) => setExpanded(nodeIds);
    const handleSelect = (event, nodeIds) => setSelected(nodeIds);
    useEffect(() => setMenu(expanded), [expanded]);

    const handleGetContent = async (id, title, video_links) => {
        setIsLoading(true);
        const now = new Date();
        localStorage.setItem("content", JSON.stringify({ id, title, video_links, expire: now.getTime() + 10000 }));
        const payload = { login: userInfo.login, id };
        const data = await getContentHelp(payload);
        if (data.status === 200) {
            props.setContent(data.data);
            setIsLoading(false);
        } else {
            setIsLoading(false);
        }
        props.setTitleMenu(title);
        props.setCurrentMenu(id);
    };

    const [isSearch, setIsSearch] = useState(false);
    const searchMenu = async (keyWord) => {
        if (!keyWord) {
            fetchDataMenu();
            setIsSearch(false);
            return;
        }
        const payload = { login: userInfo.login, params: { keyword: keyWord } };
        const data = await searchMenuByKeywork(payload);
        if (data.data.result.RESULT === "SUCCESS") {
            setDataMenuHelp(data.data.result.DATA);
            setIsSearch(true);
        }
    };

    // =========================
    //  PIN "TRANG CHỦ" RA NGOÀI EWG APP (KHÔNG TẠO MỚI)
    // =========================
    const isHomeApp = useCallback((app) => {
        const key = (app?.default_menu_key || app?.code || "").toUpperCase();
        const path = app?.default_menu_path || app?.application_path || "";
        const name = (app?.name || "").trim().toLowerCase();
        return key === "HOME_PAGE" || path === "/home-page" || name === "Trang chủ";
    }, []);

    const homeApp = useMemo(() => (applicationView || []).find(isHomeApp), [applicationView, isHomeApp]);
    const restApps = useMemo(() => (applicationView || []).filter((a) => !isHomeApp(a)), [applicationView, isHomeApp]);

    const isHomeActive = pathname === "/home-page" || pathname.startsWith("/home-page/");

    // map 1 ứng dụng thành props ItemNormalNew
    const mapApplicationToMenuItem = (application) => {
        const { name, code, application_path, default_menu_path, default_menu_key, external, newtab } = application;

        const menuKey = default_menu_key || code?.toUpperCase();
        const menuObject = MAP_MENU_OBJECT[menuKey];

        let pathRoute = default_menu_path;
        if (external) pathRoute = application_path;
        else if (menuObject?.pathRoute) pathRoute = menuObject.pathRoute;

        let iconLight = icons.ActivityLight;
        let iconDark = icons.ActivityDark;

        if (menuObject) {
            iconLight = menuObject.iconLight || iconLight;
            iconDark = menuObject.iconDark || iconDark;
        } else {
            const iconMapping = {
                news: { light: icons.taskSquareApplication, dark: icons.taskSquareApplication },
                employeeInfo: { light: icons.employeeInfo, dark: icons.employeeInfo },
                request: { light: icons.request, dark: icons.request },
                configmasterdata: { light: icons.applicationConfigMasterData, dark: icons.applicationConfigMasterData },
                help: { light: icons.settingApplication, dark: icons.settingApplication },
                timemanagement: { light: icons.timemanagement, dark: icons.timemanagement },
                hrPortal: { light: icons.hrPortal, dark: icons.hrPortal },
                voc: { light: icons.applicationVOC, dark: icons.applicationVOC },
                workflow: { light: icons.workflow, dark: icons.workflow },
                home: { light: icons.HomeLight || icons.ActivityLight, dark: icons.HomeDark || icons.ActivityDark },
            };
            const iconCfg = iconMapping[code];
            if (iconCfg) {
                iconLight = iconCfg.light;
                iconDark = iconCfg.dark;
            } else {
                iconLight = icons.application;
                iconDark = icons.application;
            }
        }

        return {
            id: code,
            key: menuKey,
            name,
            pathRoute,
            iconLight,
            iconDark,
            external,
            newtab,
        };
    };

    // ========= Danh mục (giữ nguyên phần của bạn) =========
    const menuPermissions = useMemo(() => userMenuState, [userMenuState]);

    // Ref để track xem user có vừa click vào menu không
    const userClickRef = React.useRef(false);
    const lastPathnameRef = React.useRef(location.pathname);

    const [openParentKey, setOpenParentKey] = useState(() => {
        if (!Array.isArray(menuPermissions) || menuPermissions.length === 0) return null;

        const parent = menuPermissions.find(p =>
            Array.isArray(p.child) &&
            p.child.some(c => {
                const childRoute = MAP_MENU_OBJECT[c.key]?.pathRoute;
                return childRoute && matchMenuRoute(location.pathname, childRoute);
            })
        );
        return parent ? parent.key : null;
    });

    // Wrapper function để set openParentKey và track user click
    const handleSetOpenParentKey = React.useCallback((newKey) => {
        userClickRef.current = true;
        setOpenParentKey(newKey);
        // Reset flag sau một khoảng thời gian ngắn
        setTimeout(() => {
            userClickRef.current = false;
        }, 100);
    }, []);

    // Cập nhật openParentKey khi route thay đổi để giữ submenu mở
    // Chỉ tự động mở submenu khi route match và không phải do user click
    useEffect(() => {
        // Nếu pathname không thay đổi, không làm gì
        if (lastPathnameRef.current === location.pathname) {
            return;
        }
        lastPathnameRef.current = location.pathname;

        // Nếu user vừa click, không tự động cập nhật
        if (userClickRef.current) {
            return;
        }

        if (!Array.isArray(menuPermissions) || menuPermissions.length === 0) {
            return;
        }

        const parent = menuPermissions.find(p =>
            Array.isArray(p.child) &&
            p.child.some(c => {
                const childRoute = MAP_MENU_OBJECT[c.key]?.pathRoute;
                return childRoute && matchMenuRoute(location.pathname, childRoute);
            })
        );
        
        if (parent) {
            // Tìm thấy parent phù hợp, tự động mở submenu
            setOpenParentKey(prevKey => {
                if (prevKey !== parent.key) {
                    return parent.key;
                }
                return prevKey;
            });
        }
    }, [location.pathname, menuPermissions]);

    const onDisplayMenuLeft = () => {
        dispatch(actionExpandCollapse({ status: true }));
    };

    const userMenuMemo = useMemo(() => {
        return (
            menuPermissions?.length > 0 &&
            menuPermissions.map((item, index) => {
                if (item.child && item.child.length > 0) {
                    return (
                        <ItemTreeNew
                            id={index}
                            keyField={item.key}
                            isSelect={itemSelected}
                            name={item.name}
                            child={item.child}
                            open={open}
                            openParentKey={openParentKey}
                            setOpenParentKey={handleSetOpenParentKey}
                            {...MAP_MENU_OBJECT[item.key]}
                        />
                    );
                }

                return (
                    <ItemNormalNew
                        id={index}
                        isActive={itemSelected === item.key}
                        keyField={item.key}
                        name={item.name}
                        open={open}
                        openParentKey={openParentKey}
                        setOpenParentKey={handleSetOpenParentKey}
                        {...MAP_MENU_OBJECT[item.key]}
                    />
                );
            })
        );
    }, [menuPermissions, open, itemSelected, openParentKey, handleSetOpenParentKey]);

    // ========= EWG App: render phần còn lại (đÃ LOẠI Trang chủ) =========
    const applicationMemo = useMemo(() => {
        return (
            restApps?.length > 0 &&
            restApps.map((item, index) => {
                const mappedItem = mapApplicationToMenuItem(item);
                return (
                    <ItemNormalNew
                        key={mappedItem.key || index}
                        id={`APP_${index}`}
                        isActive={itemSelected === mappedItem.key}
                        keyField={mappedItem.key}
                        name={mappedItem.name}
                        pathRoute={mappedItem.pathRoute}
                        iconLight={mappedItem.iconLight}
                        iconDark={mappedItem.iconDark}
                        open={open}
                        external={mappedItem.external}
                        newtab={mappedItem.newtab}
                    />
                );
            })
        );
    }, [restApps, open, itemSelected]);

    // Có menu để hiển thị trong "Danh mục" không?
    const hasDanhMuc = useMemo(() => {
        if (isHelpOnline) {
            // Trạng thái Help Online: chỉ hiện khi có dữ liệu
            return Array.isArray(dataMenuHelp) && dataMenuHelp.length > 0;
        }
        // Trạng thái menu thường
        return Array.isArray(menuPermissions) && menuPermissions.length > 0;
    }, [isHelpOnline, dataMenuHelp, menuPermissions]);

    return (
        <Drawer
            variant="permanent"
            className={clsx(classes.drawerMenuLeft, {
                [classes.drawerOpen]: open,
                [classes.drawerClose]: !open,
                [classes.drawerVisible]: isVisibleDrawer && open,
            })}
            classes={{
                paper: clsx({
                    [classes.drawerOpen]: open,
                    [classes.drawerClose]: !open,
                }),
            }}
        >
            <div>
                {/* Logo */}
                {
                    open ? (
                        <div className={clsx(classes?.toolbar, { [classes.closeToolbar]: !open })}>
                            <IconButton
                                color="inherit"
                                aria-label="open drawer"
                                edge="start"
                                className={clsx(classes.hideImage, { [classes.closeImage]: !open })}
                                onClick={handleClickLogo}
                            >
                                <img
                                    src={icons.newLogo}
                                    height={open ? 70 : isTablet ? 49 : 70}
                                    width={open ? 184.23 : isTablet ? 33 : 47}
                                    alt=""
                                />
                            </IconButton>
                        </div>
                    ): (
                        <Box pt={4} pb={7} textAlign={'center'}>
                            <svg 
                                width="24" 
                                height="24" 
                                viewBox="0 0 24 24" 
                                fill="none" 
                                xmlns="http://www.w3.org/2000/svg"
                                style={{
                                    cursor: 'pointer'
                                }}
                                onClick={onDisplayMenuLeft}
                            >
                                <path d="M11.2002 17.5999L16.0002 11.9999L11.2002 6.3999" stroke="white" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
                                <path d="M8 17.5999L12.8 11.9999L8 6.3999" stroke="white" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/>
                            </svg>
                        </Box>
                    )
                }
                

                {/* TRANG CHỦ — ĐẨY RA NGOÀI, NGANG CẤP VỚI TIÊU ĐỀ */}
                <div className={`${classes.menuLeftMain} menuLeftMain`}>
                    {homeApp &&
                        (() => {
                            const hm = mapApplicationToMenuItem(homeApp);
                            return (
                                <ItemNormalNew
                                    id="PIN_HOME" // id khác với các node trong list
                                    keyField={hm.key || "HOME"}
                                    name={hm.name || "Trang chủ"}
                                    open={open}
                                    iconLight={hm.iconLight}
                                    iconDark={hm.iconDark}
                                    external={hm.external}
                                    newtab={hm.newtab}
                                    // đặt pathRoute ở cuối để tránh config ghi đè
                                    pathRoute={hm.pathRoute || "/home-page"}
                                    isActive={isHomeActive}
                                />
                            );
                        })()}
                </div>

                {/* DANH MỤC */}
                {open && hasDanhMuc && <p className={classes.titleListMenu}>Danh mục</p>}
                {hasDanhMuc && (
                    <TreeView
                        className={classes.root}
                        expanded={expanded}
                        selected={selected}
                        onNodeToggle={handleToggle}
                        onNodeSelect={handleSelect}
                    >
                        <List style={{ paddingTop: 0 }}>
                            {isHelpOnline ? (
                                <>
                                    <Box classes={classes.boxSearch}>
                                        <InputSearchComponent placeholder="Tìm kiếm" handleSearch={searchMenu} />
                                    </Box>
                                    {dataMenuHelp &&
                                        dataMenuHelp.map((item) => (
                                            <ItemMenuHelpOnline
                                                key={item?.id}
                                                classes={classes}
                                                item={item}
                                                handleGetContent={handleGetContent}
                                                isActive={props.currentMenu === item.id}
                                                selected={props.currentMenu}
                                                isSearch={isSearch}
                                                setUrlVideo={setUrlVideo}
                                            />
                                        ))}
                                </>
                            ) : (
                                <div className={classes.menuLeftMain}>{userMenuMemo}</div>
                            )}
                        </List>
                    </TreeView>
                )}

                {/* EWG APP */}
                {open ? <p className={classes.titleListMenuApp}>EWG App</p> : <hr style={{ width: 34 }} />}
                <div className={classes.menuLeftMain}>{applicationMemo}</div>
            </div>

            {/* Button Download EWG App */}
            <div className={classes.downloadAppButton}>
                <button
                    className={open ? classes.downloadButton : classes.downloadButtonClose}
                    onClick={() => console.log("Download EWG App")}
                >
                    <div className={classes.buttonContent}>
                        <img src={icons.downloadEWP} height={18} width={18} alt="" />
                        {open && <span className={classes.downloadButtonText}>{t("tai_app_ewh")}</span>}
                    </div>
                </button>
            </div>
        </Drawer>
    );
}

export default MenuLeft;
