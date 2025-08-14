import { getListApplicationDefault, getMenu, getUserInfoAruze, getUserMenu, setMenu } from '@commons/storage';
import React, { useEffect, useMemo, useState } from 'react';

import icons from '@assets/icon';
import iconMenu from '@assets/iconMenu';
import { MAP_MENU_OBJECT } from '@constants/mapMenuNew';
import { Box, Drawer, IconButton, List } from '@material-ui/core';
import CloseIcon from '@material-ui/icons/Close';
import TreeView from '@material-ui/lab/TreeView';
import { actionExpandCollapse } from '@services/actions/common';
import { getContentHelp, getMenuHelp, searchMenuByKeywork } from '@services/apis/helpOnline';
import clsx from 'clsx';
import { useDispatch, useSelector } from 'react-redux';
import InputSearchComponent from './InputSearchComponent';
import { ItemNormalNew, ItemTreeNew } from './ItemMenuComponentNew';
import ItemMenuHelpOnline from './ItemMenuHelpOnline';
import useStyles from './styles.jsx';
import { useTranslation } from 'react-i18next';

function MenuLeft(props) {
  const { t } = useTranslation();
    const dispatch = useDispatch();
    const applicationView = getListApplicationDefault();
    const open = useSelector((state) => state.common.statusMenu);
    const classes = useStyles();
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

    const payload = {
        login: userInfo.login,
    };

    const fetchDataMenu = async () => {
        const data = await getMenuHelp(payload);
        if (data.data.result.RESULT === 'SUCCESS') {
            setDataMenuHelp(data.data.result.DATA);
            // props.setDataMenu(data.data.result.DATA)
        }
    };

    useEffect(() => {
        if (isHelpOnline) {
            fetchDataMenu();
        }
    }, [isHelpOnline]);

    //
    const handleToggle = (event, nodeIds) => {
        setExpanded(nodeIds);
    };

    const handleSelect = (event, nodeIds) => {
        setSelected(nodeIds);
    };
    //
    useEffect(() => {
        setMenu(expanded);
    }, [expanded]);
    //

    const handleGetContent = async (id, title, video_links) => {
        setIsLoading(true);
        const now = new Date();
        localStorage.setItem(
            'content',
            JSON.stringify({ id, title, video_links, expire: now.getTime() + 10000 })
        );
        const payload = {
            login: userInfo.login,
            id: id,
        };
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
        const payload = {
            login: userInfo.login,
            params: {
                keyword: keyWord,
            },
        };

        const data = await searchMenuByKeywork(payload);
        if (data.data.result.RESULT === 'SUCCESS') {
            setDataMenuHelp(data.data.result.DATA);
            setIsSearch(true);
        }
    };

    const menuPermissions = useMemo(() => {
        //to do
        return userMenuState;
    }, [userMenuState]);

    const userMenuMemo = useMemo(() => {
        return (
            menuPermissions?.length > 0 &&
            menuPermissions.map((item, index) => {
              // render child menu in sidebar in new version
                // if (item.child && item.child.length > 0) {
                //     return (
                //         <ItemTreeNew
                //             id={index}
                //             keyField={item.key}
                //             isSelect={itemSelected}
                //             // checkRole={checkRole}
                //             name={item.name}
                //             child={item.child}
                //             open={open}
                //             {...MAP_MENU_OBJECT[item.key]}
                //         />
                //     );
                // }

                return (
                    <ItemNormalNew
                        id={index}
                        isActive={itemSelected === item.key}
                        keyField={item.key}
                        name={item.name}
                        open={open}
                        {...MAP_MENU_OBJECT[item.key]}
                    />
                );
            })
        );
    }, [menuPermissions, open]);

    // function map applicationView to ItemNormalNew
    const mapApplicationToMenuItem = (application) => {
        const { name, code, application_path, default_menu_path, default_menu_key, external, newtab } = application;
        
        // create key for MAP_MENU_OBJECT
        const menuKey = default_menu_key || code?.toUpperCase();
        
        // get information from MAP_MENU_OBJECT if have
        const menuObject = MAP_MENU_OBJECT[menuKey];
        
        // handle path route
        let pathRoute = default_menu_path;
        if (external) {
            // if external link, use application_path
            pathRoute = application_path;
        } else if (menuObject?.pathRoute) {
            // if have in MAP_MENU_OBJECT, use pathRoute from there
            pathRoute = menuObject.pathRoute;
        }
        
        // handle icon based on application code
        let iconLight = icons.ActivityLight; // default icon
        let iconDark = icons.ActivityDark;   // default icon
        
        if (menuObject) {
            iconLight = menuObject.iconLight || iconLight;
            iconDark = menuObject.iconDark || iconDark;
        } else {
            // Map icon based on code if not have in MAP_MENU_OBJECT
            const iconMapping = {
                'news': { light: icons.taskSquareApplication, dark: icons.taskSquareApplication },
                'employeeInfo': { light: icons.employeeInfo, dark: icons.employeeInfo },
                'request': { light: icons.request, dark: icons.request },
                'configmasterdata': 
                { light: icons.applicationConfigMasterData, dark: icons.applicationConfigMasterData },
                'help': { light: icons.settingApplication, dark: icons.settingApplication },
                'timemanagement': { light: icons.timemanagement, dark: icons.timemanagement },
                'hrPortal': { light: icons.hrPortal, dark: icons.hrPortal },
                'voc': { light: icons.applicationVOC, dark: icons.applicationVOC },
                'workflow': { light: icons.workflow, dark: icons.workflow }
            };
            
            const iconConfig = iconMapping[code];
            if (iconConfig) {
                iconLight = iconConfig.light;
                iconDark = iconConfig.dark;
            } else {
                // use default icon for other applications
                iconLight = icons.application;
                iconDark = icons.application;
            }
        }
        
        return {
            id: code,
            key: menuKey,
            name: name,
            pathRoute: pathRoute,
            iconLight: iconLight,
            iconDark: iconDark,
            external: external,
            newtab: newtab
        };
    };

    const applicationMemo = useMemo(() => {
        return (
            applicationView?.length > 0 &&
            applicationView.map((item, index) => {
                const mappedItem = mapApplicationToMenuItem(item);
                return (
                    <ItemNormalNew
                        id={index}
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
    }, [applicationView, open, itemSelected]);
    const onToggleMenu = () => {
        dispatch(actionExpandCollapse({ status: !open }));
    };
    return (
        <Drawer
            variant='permanent'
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
            <div className={clsx(classes?.toolbar, { [classes.closeToolbar]: !open })}>
                <IconButton
                    color='inherit'
                    aria-label='open drawer'
                    edge='start'
                    className={clsx(classes.hideImage, { [classes.closeImage]: !open })}
                    onClick={handleClickLogo}
                >
                    <img
                        src={open ? icons.newLogo : icons.LogoSZGroup}
                        height={open ? 70 : 30}
                        width={open ? 184.23 : 25}
                    />
                </IconButton>
                {open && !isHelpOnline ? (
                    <div>
                        {!isTablet && (
                            <img
                                src={icons.CloseMenuLeft}
                                height={24}
                                width={24}
                                onClick={() => onToggleMenu()}
                            />
                        )}
                        {isTablet && (
                            <CloseIcon
                                height={24}
                                width={24}
                                style={{ color: 'white' }}
                                onClick={() => setIsVisibleDrawer(false)}
                            />
                        )}
                    </div>
                ) : null}
            </div>
            <p className={classes.titleListMenu}>Danh mục</p>
            <TreeView
                className={classes.root}
                expanded={expanded}
                selected={selected}
                onNodeToggle={handleToggle}
                onNodeSelect={handleSelect}
            >
                <List style={{ paddingTop: 0 }}>
                    {isHelpOnline && (
                        <>
                            <Box classes={classes.boxSearch}>
                                <InputSearchComponent
                                    placeholder='Tìm kiếm'
                                    handleSearch={searchMenu}
                                />
                            </Box>
                            {dataMenuHelp &&
                                dataMenuHelp.map((item) => {
                                    return (
                                        <ItemMenuHelpOnline
                                            classes={classes}
                                            item={item}
                                            handleGetContent={handleGetContent}
                                            isActive={props.currentMenu === item.id}
                                            selected={props.currentMenu}
                                            isSearch={isSearch}
                                            setUrlVideo={setUrlVideo}
                                        />
                                    );
                                })}
                        </>
                    )}
                    {!isHelpOnline && (
                        <>
                        <div className={classes.menuLeftMain}>
                            {userMenuMemo}
                        </div>
                            {open || isTablet ? null : (
                                <div
                                    className={classes.divArrowCollapse}
                                    style={{ paddingTop: 8, marginLeft: 4 }}
                                >
                                    <img
                                        src={iconMenu.ICON_RIGHT_ARROW}
                                        height={24}
                                        width={24}
                                        onClick={() => onToggleMenu()}
                                    />
                                </div>
                            )}
                        </>
                    )}
                </List>
            </TreeView>
            <p className={classes.titleListMenuApp}>EWH App</p>
            <div className={classes.menuLeftMain}>
              {applicationMemo}
            </div>
          </div>
            
            {/* Button Download EWH App */}
            <div className={classes.downloadAppButton}>
                <button 
                    className={classes.downloadButton}
                    onClick={() => {
                        // handle download app logic here
                        console.log('Download EWH App');
                    }}
                >
                    <div className={classes.buttonContent}>
                        <img src={icons.downloadEWP} height={18} width={18}/>
                        {open && <span className={classes.downloadButtonText}>{t('tai_app_ewh')}</span>}
                    </div>
                </button>
            </div>
        </Drawer>
    );
}

export default MenuLeft;
