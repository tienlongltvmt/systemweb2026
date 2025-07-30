import React from 'react';
import { colors } from '@constants/colors';
import { Box, Button, Grid, Divider } from '@material-ui/core';
import useStyles from './styles';
import WorkSummary from '../WorkSummary';
import { compose } from 'redux';
import { memo } from 'react';
import BoxHeader from '../BoxHeader';

function SummaryComponent (props) {
    const classes = useStyles();
    const {handleClickOpenDialogReview, titleRight, titleLeft, divider,onClick,
        eleType,fontCustomer, componentChildren,getValueRangeDate} = props;
    return (
        <Box className={classes.blockSummary}>
            <BoxHeader 
                eleType={eleType}
                eleTitle={titleRight}
                eleLeft={titleLeft}
                fontCustomer={fontCustomer}
                onClick={onClick}
                getValueRangeDate={getValueRangeDate}
            />
            {divider && <Divider />}
            {componentChildren}
        </Box>
    );
}
export default compose(
    memo,
)(SummaryComponent);