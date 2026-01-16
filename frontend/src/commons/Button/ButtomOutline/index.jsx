import React from 'react';
import Button from '@material-ui/core/Button';
import useStyles from './styles';
import { Typography } from '@material-ui/core';


const ButtonOutLine = (props) => {
    const {
        type, title, onClick,
        style, // style lại nếu cần
        className // thêm className prop
    } = props;
    const classes = useStyles();
    return (
        <Button className={`${classes.container} ${className || ''}`}
            onClick={onClick} style={style}
            variant="outlined"
            disableElevation>
                <Typography className={classes.title}>{title}</Typography>
        </Button>
    );
};
export default ButtonOutLine;