import { Typography } from '@material-ui/core';
import React from 'react';
import useStyles from './styles';

const StateComponent = ({ state }) => {
    const classes = useStyles();
    return (
        <div
            style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: state?.light_mode?.label_color,
                background: state?.light_mode?.bg_color,
                borderColor: state?.light_mode?.border_color,
                width: 'fit-content',
                padding: '4px 8px 4px 15px',
                borderRadius: 40,
                position: 'relative',
            }}
        >
            <div
                className={classes.stateBefore}
                style={{ background: state?.light_mode?.label_color }}
            ></div>
            <Typography className={classes.textState}>{state?.name || ''}</Typography>
        </div>
    );
};

export default StateComponent;
