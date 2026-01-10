import React from 'react';
import {Box, Button, colors, Tooltip,Typography} from '@material-ui/core';
import {
    Link,Redirect,NavLink
} from 'react-router-dom';
import TreeItem from '@material-ui/lab/TreeItem';
import ListItem from '@material-ui/core/ListItem';
import ListItemIcon from '@material-ui/core/ListItemIcon';
import ListItemText from '@material-ui/core/ListItemText';
import { useParams,useLocation } from 'react-router-dom';
import * as _ from 'lodash';
import useStyles from './styles.jsx';
import clsx from 'clsx';

function StyledTreeItem(props) {
    const classes = useStyles();
    const { labelText,icon,id, pathName,_blank,nodeId,labelInfo,primary,lastItem,firstItem,lightText,onChange,isActive,...other} = props;
    const idParams = useParams();
    const checkColor =() => {
        if(isActive){
            return 'rgb(255, 194, 20);'
        }
        if (lightText === true) {
            return !_blank ? 'white' : '#FFB300';
        }
        if (idParams.id) {
            if (idParams.id == id) {
                return !_blank ? 'white' : '#FFB300';
            }
        }
    
    };
    const renderItem = !_blank ? (
        <NavLink strict to={pathName} className={clsx(classes.linkButton,{[classes.activeText]:isActive})}>
            {/* <div className={classes.baseline} /> */}
            <TreeItem
                nodeId={nodeId}
                onChange={onChange}
                label={
                    <div className={classes.labelRoot}>
                        <div className={(lastItem && lastItem) ? classes.baseLinePer2 : classes.baseLine}/>
                        <ListItem component="li" button key="2.1" className={classes.listItemChild}>
                            <ListItemText primary="" className={classes.horizontalBorder} />
                            <ListItemText primary={primary}
                                className={classes.itemChildText} 
                                style={{
                                    color:'rgb(255, 194, 20);',
                                    paddingLeft: '5px',
                                }}
                            />
                        </ListItem>
                    </div>
                }
                className={classes.treeStyle}
                classes={{
                    root: classes.root,
                    content: classes.content,
                    expanded: classes.expanded,
                    selected: classes.selected,
                    label: classes.label,
                }}
                {...other}
            /> 
        </NavLink>
    ) : (
        <div className={classes.linkButton}>
            {/* <div className={classes.baseline} /> */}
            <TreeItem
                nodeId={nodeId}
                onChange={onChange}
                label={
                    <div className={classes.labelRoot}>
                        <div className={(lastItem && lastItem) ? classes.baseLinePer2Help : (firstItem && firstItem) ? classes.baseLinePer1Help : classes.baseLine}/>
                        <ListItem component="li" button key="2.1" className={classes.listItemChild2}>
                            <ListItemText primary="" className={classes.horizontalBorderHelp} />
                            <ListItemText primary={primary}
                                className={classes.itemChildText} 
                                style={{
                                    color: checkColor(),
                                    paddingLeft: isActive ? '5px' : 0,
                                }}
                            />
                        </ListItem>
                    </div>
                }
                className={classes.treeStyle}
                classes={{
                    root: classes.root,
                    content: classes.content,
                    expanded: classes.expanded,
                    selected: classes.selected,
                    label: classes.label,
                }}
                {...other}
            /> 
        </div>
    );

    return renderItem;
}
export default React.memo(StyledTreeItem);
