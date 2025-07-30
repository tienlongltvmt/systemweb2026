import React from 'react';
import { icons } from '@assets/index';
import useStyles from './styles';
import {Button, Tooltip} from '@material-ui/core';

const ButtonIcon = (props) => {
    const {iconSvg,buttonStyles,iconStyles,value,onClick, titleTooltip} = props;
    const classes = useStyles();
    return (
        <Tooltip title={titleTooltip}>
            <Button className={classes.container}
                value={value}
                onClick={onClick}
                style={buttonStyles}>
                <img className={classes.iconSvg} style={iconStyles} src={iconSvg}/>
            </Button>
        </Tooltip>
    );
};

export default ButtonIcon;