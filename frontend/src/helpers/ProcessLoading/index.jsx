import React from 'react';
import { makeStyles, withStyles } from '@material-ui/core/styles';
import {CircularProgress,Fade } from '@material-ui/core';
import useStyles from './styles';
import {colors} from '@constants/colors';
// Inspired by the former Facebook spinners.
const useStylesFacebook = makeStyles((theme) => ({
    root: {
        position: 'relative',
    },
    bottom: {
        color: theme.palette.grey[theme.palette.type === 'light' ? 200 : 700],
    },
    top: {
        color: '#1a90ff',
        animationDuration: '500ms',
        position: 'absolute',
        left: 0,
    },
    circle: {
        strokeLinecap: 'round',
    },
}));

function ProcessLoading(props) {
    const {isLoading} = props;
    const classes = useStylesFacebook();
    return (
        <div className={classes.root}>
            <Fade
                in={isLoading}
                style={{
                    transitionDelay: '0ms',
                }}
                unmountOnExit
            >
                <CircularProgress
                    size={30}
                />
            </Fade>
        </div>
    );
}

export default ProcessLoading;