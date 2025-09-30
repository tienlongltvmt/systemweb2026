import React from 'react';
import Button from '@material-ui/core/Button';
import useStyles from './styles';
import { Typography } from '@material-ui/core';

const ButtonIconText = (props) => {
    const {
        type,
        title,
        onClick,
        iconSvg,
        disabled,
        iconStyle,
        style,
        styleTitle,
        className, // style lại nếu cần
    } = props;
    const classes = useStyles();
    return (
        <Button
            className={`${classes.container} ${className || ''}`}
            style={style}
            onClick={onClick}
            disabled={disabled}
        >
            <img className={classes.iconSvg} style={iconStyle} src={iconSvg} />
            <Typography className={classes.title} style={styleTitle}>
                {title}
            </Typography>
        </Button>
    );
};
export default ButtonIconText;
