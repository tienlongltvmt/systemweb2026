import React from 'react';
import { Box, Button, Grid, Typography } from '@material-ui/core';
import useStyles from './styles';
import { compose } from 'redux';
import { memo } from 'react';
import CssBaseline from '@material-ui/core/CssBaseline';
import { connect, useDispatch, useSelector, shallowEqual} from 'react-redux';
function BoxColor (props) {
    const {valueRight, valueLeft, fontCustomer, labelDown, valueType } = props;
    const classes = useStyles();
    
    return (
        <>  
            <CssBaseline />
            {valueType === 'Down' &&<Box className={classes.numberRate}>
                <Box className={classes.number} fontSize={fontCustomer || 22}>{valueRight }</Box>
                {/* <Box className={classes.GrowthPercentageDown}>
                    <div className={classes.percentageDown}>-{valueLeft || 0}</div>
                </Box> */}
            </Box>
            }

            {valueType === 'Up' && <Box className={classes.numberRate}>
                <Box className={classes.number} fontSize={fontCustomer || 22}>{valueRight}</Box>
                {/* <Box className={classes.GrowthPercentage}>
                    <div className={classes.percentage}>+{valueLeft || 0}</div>
                </Box> */}
            </Box>}
            {labelDown && <Box className={classes.normalText}>
                {labelDown}
            </Box>}
        </>
    );
}
export default BoxColor;