import React from 'react';
import { withStyles } from '@material-ui/styles';
import { LinearProgress, Typography } from '@material-ui/core';

import { colors } from '@constants/colors';
import useStyles from './styles';

const PercentBarComponent = (props) => {
    const {value,percent=35,barStyle, hiddenPercent} = props;
    const classes = useStyles();
    const {width ,height,colorBar,colorBackground} = barStyle || styles.defaultBar;
    const BorderLinearProgress = withStyles((theme) => ({
        root: {
            height: height ,
            borderRadius: height/2 ,
        },
        colorPrimary: {
            backgroundColor: colorBackground,
        },
        bar: {
            borderRadius: 5,
            backgroundColor: colorBar,
        },
    }))(LinearProgress);
    
    return (
        <div className={classes.container}>
            <div className={classes.barRow}>
                <BorderLinearProgress variant="determinate" value={percent}
                    className={classes.barStyle} 
                />
                {!hiddenPercent &&<Typography className={classes.textPercentRight}>{percent}%</Typography>}
            </div>
        </div>
    );
};
export default PercentBarComponent;

const styles = {
    defaultBar: {
        width: '100%', height: 6,
        borderRadius: 3, colorBackground: colors?.highGray,
        colorBar:colors?.blueActive
    }
};

