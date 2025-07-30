import React from 'react';
import { withStyles } from '@material-ui/styles';
import { LinearProgress, Typography,Box,Button } from '@material-ui/core';

import { colors } from '@constants/colors';
import { icons } from '@assets/index';
import useStyles from './styles';

const PercentBarComponent = (props) => {
    const {
        state, previousState, nextState,
        value,percent=0,barStyle, hiddenPercent } = props;
    const classes = useStyles();
    const  processing=previousState ? 2 : 1;
    const BorderLinearProgress = withStyles((theme) => ({
        root: {
            height: 32 ,
        },
        colorPrimary: {
            backgroundColor: colors?.lightGray,
        },
        bar: {
            borderRadius: 5,
            backgroundColor: colors?.lightGray,
        },
    }))(LinearProgress);
    
    return (
        <div className={classes.container}>
            <div className={classes.barRow} style={{ position: 'relative' }}>
                <BorderLinearProgress variant="determinate" value={percent}
                    className={classes.barStyle}
                />
                <Box  style={{
                    position: 'absolute',
                    left: '2%',
                    display:'flex',
                }}>
                        
                    <Typography className={classes?.txtPrevious}
                    >{previousState}</Typography>
                    {previousState && <div style={{
                        height:  0.5, width: 22,
                        backgroundColor:  colors?.black,
                        alignSelf: 'center', marginLeft: 12, marginRight: 12,
                    }} />
                    }
                    <Typography className={classes?.txtState} >{state}</Typography>
                    {nextState &&
                    <img style={{
                        height: 8, width: 22, alignSelf:'center',
                        marginLeft: 12, marginRight: 12,
                    }} src={ icons?.arrowProcess} />}
                    <Typography className={classes?.txtNextState}>{nextState}</Typography>
                </Box>
                {/* <p className={classes.textPercentRight}>{percent}%</p> */}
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

