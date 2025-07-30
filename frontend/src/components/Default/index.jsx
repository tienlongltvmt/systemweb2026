import React from 'react';
import {Box} from '@material-ui/core';
import withWidth from '@material-ui/core/withWidth';
import useStyles from './styles';
function DefaultComponent (props) {
    const { children } = props;
    const classes = useStyles();
    return (
        <div className={classes.blockContent}>
            <Box
                display="flex"
                flexDirection="column"
                alignItems="center"
                className={classes.blockChildren}
            >
                {children}
            </Box>
        </div>
    );
}
export default withWidth()(DefaultComponent);
