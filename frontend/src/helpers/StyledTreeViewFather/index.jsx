import React, { useState } from 'react';
import { Box, Button, colors, Tooltip, Typography } from '@material-ui/core';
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
import { useDispatch, useSelector } from "react-redux";
import { actionExpandCollapse } from '@services/actions/common.jsx';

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
        ...other
    } = props;
    const [isOpen, setIsOpen] = useState(false);
    const history = useHistory();
    const location = useLocation();
    const  handleClick = () => {
        setIsOpen(!isOpen);
        dispatch(actionExpandCollapse({status: true}))
    }
    const changeRouter = () => {
        if(other?.keyField === 'NEWS' && location.pathname !== PATH_ROUTE.news){
            history.push(PATH_ROUTE.news)
        }
    }
    const isHelpOnline = location.pathname === PATH_ROUTE.helpOnline
    return (
        <React.Fragment>
                <div className={clsx({
                [classes.linkActive]: icon && !isHelpOnline,
                })}>
            <TreeItem
                nodeId={nodeId}
                onClick={changeRouter}
                label={
                    <>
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
                                    { [classes.listItemCloseActive]: !openMenu && icon && !isHelpOnline},
                                    { [classes.listItemCloseHelp]:isHelpOnline}
                                )}
                                style={{ backgroundColor: icon && !isHelpOnline? '#414042' : 'transparent' }}
                                onClick={
                                   handleClick
                                }
                            >
                                {icon ? (
                                    <div className={clsx(classes.divImgActive,{[classes.divImgActiveHelp]:isHelpOnline})}>
                                        <img src={srcLight} style={{ marginLeft: openMenu ? '-4px' : '',zIndex:10 }}  className={clsx(classes.imgActive,{[classes.imgActiveOpen]:openMenu})}/>
                                    </div>

                                ) : (
                                    <img src={srcDark} style={{ marginLeft: openMenu ? '-4px' : '',zIndex:10 }} />
                                )}
                                {(openMenu || location.pathname === PATH_ROUTE.helpOnline) &&(
                                    <>
                                        <ListItemText
                                            primary={text}
                                            className={
                                                !menuHelp
                                                    ? classes.ButtonHeader
                                                    : classes.ButtonHeaderHelper
                                            }
                                            onClick={onClick}
                                            style={{ color: icon && !isHelpOnline ? '#007FFF' : '' }}
                                        />

                                        {menuHelp && <img src={isOpen ? arrowDown : arrowRight} />}
                                    </>
                                )}
                            </ListItem>
                        </div>
                    </>
                }
                className={classes.treeStyle}
                classes={{
                    root: classes.root,
                    content: classes.content,
                    expanded: classes.expanded,
                    selected: classes.selected,
                    // label: classes.label,
                }}
                {...other}
            />
            </div>
        </React.Fragment>
    );
}
export default React.memo(StyledTreeViewFather);
