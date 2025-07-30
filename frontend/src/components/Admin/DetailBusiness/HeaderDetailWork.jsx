import React from 'react';

import { Box, Grid, Typography, Button } from '@material-ui/core';
import PerCentBarCustom from './PercentBarComponent';
import { icons } from '@assets/index';
import { colors } from '@constants/colors';
import Truncate from 'react-truncate';
import useStyles from './styles';
import InformationDetail from './InformationDetail';

const HeaderDetailWork = (props) => {
    const {processWork,dataDetailWork} = props;
    const classes = useStyles();
    return (
        <Box className={classes?.containerHeader}>
            <PerCentBarCustom 
                state={processWork?.state}
                previousState={processWork?.previous_state}
                nextState={processWork?.next_state}
                percent={processWork?.process}/>
            <InformationDetail
                dataDetailWork={dataDetailWork}
            />
        </Box>
    );    
};
export default HeaderDetailWork;