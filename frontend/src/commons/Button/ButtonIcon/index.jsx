import React from 'react';
import { icons } from '@assets/index';
import useStyles from './styles';
import { Button, Tooltip } from '@material-ui/core';

const ButtonIcon = (props) => {
    const {
        iconSvg,
        onClick,
        titleTooltip,
        type,
        iconStyles,
        buttonStyles,
        total,
        isDisabled = false, // Neu can style lai
    } = props;
    const classes = useStyles();
    return (
        <Tooltip title={titleTooltip} placement='bottom-end'>
            <Button
                disabled={isDisabled}
                classes={{ root: classes.widthBtn }}
                onClick={onClick}
                style={buttonStyles}
            >
                <img style={iconStyles} src={iconSvg} />
                {total !== undefined && <span className={classes.subElm}>{total}</span>}
            </Button>
        </Tooltip>
    );
};

export default ButtonIcon;
