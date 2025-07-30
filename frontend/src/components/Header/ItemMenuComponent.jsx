import React from 'react';
import {
    Toolbar, List, IconButton, ListItem, ListItemText, Typography,
} from '@material-ui/core';
import clsx from 'clsx';
import { Link } from 'react-router-dom';
import useStyle from './styles';
import StyledTreeViewFather from '@helpers/StyledTreeViewFather/index.jsx';
import StyledTreeItem from '@helpers/StyledTreeItem/index.jsx';
import { getDefaultList } from './index';
export const ItemNormal = (props) => {
    const { pathRoute, id, keyField, isActive, textPrimary, iconLight, iconDark, handleSelectPage } = props;
    const classes = useStyle();
    return (
        <Link to={pathRoute}
            className={clsx(classes.buttonText, { [classes.buttonTextLight]: isActive })}
        >
            <ListItem button id={id}
                className={classes.listItemStyles}
                style={{ backgroundColor: isActive ? 'rgba(255, 194, 14, 0.2)' : 'transparent', }}
            // onClick={() => handleSelectPage(keyField)}
            >
                {isActive ? (<img src={iconLight} />)
                    :
                    (<img src={iconDark} />)
                }
                <ListItemText primary={textPrimary} className={classes.ButtonHeader} />
            </ListItem>
        </Link>
    );
};

const checkTreeActvie = (keyField, isSelect) => {
   const defaultList = getDefaultList(keyField);
   return defaultList.includes(isSelect);
}
export const ItemTree = (props) => {
    const { keyField, isSelect, iconLight, iconDark, children, textPrimary, id, checkRole } = props;
    return (
        <StyledTreeViewFather
            nodeId={id}
            icon={checkTreeActvie(keyField, isSelect)}
            key={keyField}
            // onClick={() => handleSelectPage('create')}
            srcLight={iconLight}
            srcDark={iconDark}
            text={textPrimary}
        >
            {
                children.map(item => checkRole(item?.pathName) && (
                    <StyledTreeItem
                        pathName={item?.pathName}
                        primary={item?.primary}
                        lightText={isSelect === item?.key}
                        lastItem={item?.lastItem}
                    />
                ))
            }
        </StyledTreeViewFather>);
};
