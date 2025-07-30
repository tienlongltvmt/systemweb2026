//created by vandao 1/04/2022
import { Box } from '@material-ui/core';
import React from 'react';
import DonutChart from './DonutChart';
import PieChartBasic from './PieChartBasic';
import useStyles from './stylesChart';

const GantChartComponent = () => {
    const classes = useStyles();
    return (
        <div className={classes.rootChart}>
            <Box>
                <Box>
                    <PieChartBasic />
                </Box>
                <Box>
                    <DonutChart />
                </Box>
            </Box>
        </div>
    );
};

export default GantChartComponent;
