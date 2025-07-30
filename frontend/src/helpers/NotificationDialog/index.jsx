import React from 'react';
import { colors } from '@constants/colors';
import { Box, Button, Grid } from '@material-ui/core';
import useStyles from './styles';
import WorkSummary from '../WorkSummary';
import { compose } from 'redux';
import { memo } from 'react';
import arrowUpIcon from '@assets/icon/arrowUpIcon.svg';

function NotificationHelper (props) {
    const classes = useStyles();
    const {content, icon, onClick } = props;
    return (
        <>  
            <Box className={classes.blockNotice}>
                <Box className={classes.iconCustom}>
                    <img src={icon} alt=""/>
                </Box>
                <Box className={classes.contentNotice}>
                    {content}
                </Box>
                <Button
                    type="submit"
                    className={classes.submit}
                >
                    <Box onClick={onClick} className={classes.actionNotice}>
                        Thoát
                    </Box>
                </Button>
                
            </Box>
        </>
    );
}
export default compose(
    memo,
)(NotificationHelper);