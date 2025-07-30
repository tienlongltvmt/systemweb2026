import { getMenu, getUserInfoAruze, getUserMenu, setMenu } from '@commons/storage';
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

function MenuLeft(props) {
    const dispatch = useDispatch();
    const open = useSelector((state) => state.common.statusMenu);
    const classes = useStyles();
    const {
        isHelpOnline = false,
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
                if (item.child && item.child.length > 0) {
                    return (
                        <ItemTreeNew
                            id={index}
                            keyField={item.key}
                            isSelect={itemSelected}
                            // checkRole={checkRole}
                            name={item.name}
                            child={item.child}
                            open={open}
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
                        {...MAP_MENU_OBJECT[item.key]}
                    />
                );
            })
        );
    }, [menuPermissions, open]);
    const onToggleMenu = () => {
        dispatch(actionExpandCollapse({ status: !open }));
    };
    return (
        <Drawer
            variant='permanent'
            className={clsx({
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
                        height={30}
                        width={open ? 103 : 25}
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
                            {userMenuMemo}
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
        </Drawer>
    );
}

export default MenuLeft;
