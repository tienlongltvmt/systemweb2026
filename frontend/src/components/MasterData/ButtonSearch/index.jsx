import { Button, Typography } from '@material-ui/core';
import React from 'react';
import useStyles from './styles';

export default function ButtonSearch(props) {
    const { onClick, title, icon, prefix, suffix, style ,type} = props;
    const classes = useStyles();
    return (
        <Button
            className={classes.buttonContainer}
            type={type ? type : 'button'}
            style={style}
            onClick={onClick}
        >
            {prefix && <img className={classes.iconPrefix} src={icon} />}
            <Typography className={classes.title}>
                {title}
            </Typography>
            {suffix && <img className={classes.iconSufffix} src={icon} />}
        </Button>
    );
}
