import React from 'react';
import { ListItem, ListItemText } from '@material-ui/core';
import clsx from 'clsx';
import { Link, useHistory, useLocation } from 'react-router-dom';
import useStyle from './styles';
import StyledTreeViewFather from '@helpers/StyledTreeViewFather/index.jsx';
import StyledTreeItem from '@helpers/StyledTreeItem/index.jsx';
import { MAP_MENU_OBJECT } from '@constants/mapMenuNew';
import { icons } from '@assets/index';
import { PATH_ROUTE } from '@constants/pathRoute';
import { useDispatch, useSelector } from 'react-redux';
// import { getDefaultList } from "./index";
export const ItemNormalNew = (props) => {
    const { pathRoute, id, name, iconLight, iconDark, open } = props;

    const classes = useStyle();
    const location = useLocation();
    const history = useHistory();
    const isActive = location.pathname.indexOf(pathRoute) !== -1;

    const handleSwitchLink = () => {

        history.push(pathRoute);
    };

    const isAlbum = false;
    return (
        <div
            className={clsx({
                [classes.linkActive]: isActive,
            })}
        >
            <Link
                to={isAlbum ? '#' : pathRoute}
                className={clsx(classes.buttonText, {
                    [classes.buttonTextLight]: isActive,
                })}
                onClick={handleSwitchLink}
            >
                <ListItem
                    button
                    id={id}
                    className={clsx(
                        classes.listItemStyles,
                        { [classes.listItemCloseActive]: !open && isActive },
                        { [classes.listItemClose]: !open }
                    )}
                    style={{
                        backgroundColor: isActive ? '#414042' : 'transparent',
                    }}
                    // onClick={() => handleSelectPage(keyField)}
                >
                    {isActive ? (
                        <div className={classes.divImgActive}>
                            <img src={iconLight} className={classes.imgActive} />{' '}
                        </div>
                    ) : (
                        <img src={iconDark} className={classes.logoItem} />
                    )}
                    {open && (
                        <ListItemText
                            primary={name}
                            className={clsx(classes.ButtonHeader, {
                                [classes.activeText]: isActive,
                            })}
                            color={isActive ? '#AAB3BE' : '#AAB3BE'}
                        />
                    )}
                </ListItem>
            </Link>
        </div>
    );
};

const checkTreeActvie = (keyField, isSelect) => {
    //   const defaultList = getDefaultList(keyField);
    //   return defaultList.includes(isSelect);
    return true;
};

export const ItemTreeNew = (props) => {
    const { keyField, isSelect, iconLight, iconDark, child, name, id, checkRole } = props;

    const location = useLocation();
    const open = useSelector((state) => state.common.statusMenu);
    const splitPathName = location.pathname?.split('/');
    const listRouteChild = child.map(
        (e) => MAP_MENU_OBJECT[e.key] && MAP_MENU_OBJECT[e.key].pathRoute
    );
    const isActive = listRouteChild.indexOf(location.pathname) !== -1;
    const isNewBlock = location.pathname?.split('/')[1] === PATH_ROUTE.newsBlock?.split('/')[1];
    return (
        <StyledTreeViewFather
            nodeId={id}
            icon={isActive || isNewBlock}
            key={keyField}
            // onClick={() => handleSelectPage('create')}
            srcLight={iconLight || icons.PlusLight}
            srcDark={iconDark || icons.PlusDark}
            text={name}
            openMenu={open}
            keyField={keyField}
        >
            {open &&
                child.map((item, index) => {
                    const pathName =
                        item?.key === 'NEWS_BLOCK'
                            ? `${PATH_ROUTE.newsBlock}/${item?.id}`
                            : MAP_MENU_OBJECT[item.key]
                            ? MAP_MENU_OBJECT[item.key].pathRoute
                            : '#';
                    const isActive =
                        (item?.id &&
                            item?.id === Number(splitPathName[splitPathName?.length - 1])) ||
                        (item?.key === MAP_MENU_OBJECT[item?.key]?.key &&
                            location.pathname === MAP_MENU_OBJECT[item?.key]?.pathRoute)
                            ? true
                            : false;
                    return (
                        <StyledTreeItem
                            isActive={isActive}
                            pathName={pathName}
                            primary={item.name}
                            lightText={isSelect === item.key}
                            lastItem={child.length - 1 === index}
                        />
                    );
                })}
        </StyledTreeViewFather>
    );
};
