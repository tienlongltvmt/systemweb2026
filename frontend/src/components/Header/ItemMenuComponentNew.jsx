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
import { colors } from '@constants/colors';
// import { getDefaultList } from "./index";
import { matchMenuRoute } from '@commons/utils';

export const ItemNormalNew = (props) => {
    const { pathRoute, id, name, iconLight, iconDark, open, external, newtab, openParentKey, setOpenParentKey } = props;

    const classes = useStyle();
    const location = useLocation();
    const history = useHistory();
    const isActive = matchMenuRoute(location.pathname, pathRoute);
    const handleSwitchLink = () => {
        if (setOpenParentKey && openParentKey && !pathRoute?.includes(openParentKey)) {
            setOpenParentKey(null);
        }
        if (external) {
            // if external link, open in new tab or current tab
            if (newtab) {
                window.open(pathRoute, '_blank');
            } else {
                window.location.href = pathRoute;
            }
        } else {
            history.push(pathRoute);
        }
    };

    const isAlbum = false;
    return (
        <div className='item-normal-menu'>
            {external ? (
                // use a tag for external links
                <a
                    href={pathRoute}
                    target={newtab ? '_blank' : '_self'}
                    rel={newtab ? 'noopener noreferrer' : ''}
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
                                color={isActive ? colors.white : colors.brandC1}
                            />
                        )}
                    </ListItem>
                </a>
            ) : (
                // use Link for internal routes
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
                                color={colors.white}
                            />
                        )}
                    </ListItem>
                </Link>
            )}
        </div>
    );
};

const checkTreeActvie = (keyField, isSelect) => {
    //   const defaultList = getDefaultList(keyField);
    //   return defaultList.includes(isSelect);
    return true;
};

export const ItemTreeNew = (props) => {
    const { keyField, isSelect, iconLight, iconDark, child, name, id, openParentKey, setOpenParentKey } = props;

    const location = useLocation();
    const open = useSelector((state) => state.common.statusMenu);
    const splitPathName = location.pathname?.split('/');
    const listRouteChild = child.map(
        (e) => MAP_MENU_OBJECT[e.key] && MAP_MENU_OBJECT[e.key].pathRoute
    );
    const isActive = listRouteChild.some(
        (route) => route && matchMenuRoute(location.pathname, route)
    );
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
            isOpen={openParentKey === keyField}
            onToggle={() => {
                // Toggle: nếu đang mở thì đóng, nếu đang đóng thì mở
                if (openParentKey === keyField) {
                    setOpenParentKey(null);
                } else {
                    setOpenParentKey(keyField);
                }
            }}
        >
            {open &&
                child.map((item, index) => {
                    const pathName =
                        item?.key === 'NEWS_BLOCK'
                            ? `${PATH_ROUTE.newsBlock}/${item?.id}`
                            : MAP_MENU_OBJECT[item.key]
                            ? MAP_MENU_OBJECT[item.key].pathRoute
                            : '#';
                    const isActive = matchMenuRoute(location.pathname, pathName);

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
