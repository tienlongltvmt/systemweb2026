import React, { useState } from 'react';
import { Box, Button, Tooltip, Typography } from '@material-ui/core';
import { Link, Redirect, NavLink, useLocation, useHistory } from 'react-router-dom';
import TreeItem from '@material-ui/lab/TreeItem';
import ListItem from '@material-ui/core/ListItem';
import ListItemIcon from '@material-ui/core/ListItemIcon';
import ListItemText from '@material-ui/core/ListItemText';
import clsx from 'clsx';
import useStyles from './styles.jsx';
import arrowDown from '@assets/icon/arrow/arr-down.svg';
import arrowRight from '@assets/icon/arrow/arr-right.svg';
import { PATH_ROUTE } from '@constants/pathRoute.jsx';
import { useDispatch, useSelector } from 'react-redux';
import { actionExpandCollapse } from '@services/actions/common.jsx';
import { colors } from '@constants/colors.jsx';
import Collapse from '@material-ui/core/Collapse';

function StyledTreeViewFather(props) {
    const classes = useStyles();
    const dispatch = useDispatch();
    const {
        nodeId,
        icon,
        key,
        onClick,
        srcLight,
        srcDark,
        text,
        iconHelp,
        menuHelp,
        openMenu,
        isOpen,
        onToggle,
        children,
        keyField,
    } = props;

    const location = useLocation();

    const handleClick = (e) => {
        e.stopPropagation();
        onToggle?.();
        dispatch(actionExpandCollapse({ status: true }));
    };

    const isHelpOnline = location.pathname === PATH_ROUTE.helpOnline;

    return (
        <div
            className={clsx({
                [classes.linkActive]: icon && !isHelpOnline,
            })}
        >
            <div
                className={clsx(classes.buttonText, {
                    [classes.buttonTextLight]: icon && !isHelpOnline,
                })}
            >
                <ListItem
                    button
                    key={key}
                    className={clsx(
                        classes.listItemStyles,
                        { [classes.listItemClose]: !openMenu },
                        { [classes.listItemCloseActive]: !openMenu && icon && !isHelpOnline },
                        { [classes.listItemCloseHelp]: isHelpOnline }
                    )}
                    onClick={handleClick}
                >
                    {icon ? (
                        <div
                            className={clsx(classes.divImgActive, {
                                [classes.divImgActiveHelp]: isHelpOnline,
                            })}
                        >
                            <img
                                src={srcLight}
                                style={{ zIndex: 10 }}
                                className={clsx(classes.imgActive, {
                                    [classes.imgActiveOpen]: openMenu,
                                })}
                            />
                        </div>
                    ) : (
                        <img
                            src={srcDark}
                            style={{ zIndex: 10 }}
                        />
                    )}
                    {(openMenu || location.pathname === PATH_ROUTE.helpOnline) && (
                        <>
                            <ListItemText
                                primary={text}
                                className={!menuHelp ? classes.ButtonHeader : classes.ButtonHeaderHelper}
                                onClick={onClick}
                                style={{
                                    color: icon && !isHelpOnline ? colors.white : colors.brandC1,
                                    paddingLeft: icon && !isHelpOnline ? '3px' : 0,
                                }}
                            />
                            <img src={isOpen ? arrowDown : arrowRight} alt="" />
                        </>
                    )}
                </ListItem>
            </div>

            <Collapse in={isOpen} timeout="auto" unmountOnExit style={{ paddingLeft: 20 }}>
                {children}
            </Collapse>
        </div>
    );

}

export default React.memo(StyledTreeViewFather);
