import { Box, Collapse, Grid, LinearProgress } from '@material-ui/core';
import * as React from 'react';
import iconAccountLeft from '@assets/icon/iconAccountLeft.svg';
import iconAccountRight from '@assets/icon/iconAccountRight.svg';
import iconCategory from '@assets/icon/iconCategory.svg';
import iconClock from '@assets/icon/iconClock.svg';
import iconDate from '@assets/icon/iconDate.svg';
import iconDueDate from '@assets/icon/iconDueDate.svg';
import iconEmergency from '@assets/icon/iconEmergency.svg';
import folderIcon from '@assets/icon/iconFolder.svg';
import iconRight from '@assets/icon/iconRight.svg';
import iconTick from '@assets/icon/iconTick.svg';
import iconWarning from '@assets/icon/iconWarning.svg';
import useStyles from './styles';
const ItemProcess = (props) => {
    const classes = useStyles();
    const { dataSample } = props;
    return (
        <Box className={classes.boxItemProcess}>
            <Box style={{ width: '97%' }}>

                <Box className={classes.boxProcessSecond}>
                    <Box className={classes.boxLeftContainer}>
                        <Box className={classes.boxLeft}>
                            <img src={folderIcon} alt="" className={classes.iconFolder} />
                        </Box>
                    </Box>
                    <Box className={classes.boxRight}>
                        <Box className={classes.title}>
                            <Box className={classes.subTitle}>
                                {dataSample?.title}
                            </Box>
                            <Box className={classes.buttonGroup}>
                                <Box className={classes.contentButtonGroup}>
                                    <Box className={classes.titleButton}>
Tiếp nhận
                                    </Box>
                                    <Box>
                                        <img src={iconTick} alt="" className={classes.iconTick} />
                                    </Box>
                                </Box>
                            </Box>
                        </Box>
                        <Box className={classes.description}>
                            <Grid item container>
                                <Grid md={10} xs={12} item >
                                    <Box className={classes.descriptionLeft}>
                                        <Grid item container>
                                            <Grid md={6} item xs={12} >
                                                <Grid item container>
                                                    <Grid md={4} item xs ={6}>
                                                        <Box className={classes.itemDescription}>
                                                            <Box className={classes.iconLeft}>
                                                                <img src={iconAccountRight}
                                                                    alt="" style={{height:'18px'}} />
                                                            </Box>
                                                            <Box className={classes.titleLeft}>
                                                                {dataSample?.send}
                                                            </Box>
                                                        </Box>
                                                    </Grid>
                                                    <Grid md={4} xs ={6} item>
                                                        <Box className={classes.itemDescription}>
                                                            <Box className={classes.iconLeft}>
                                                                <img src={iconAccountLeft} 
                                                                    alt="" style={{height:'18px'}} />
                                                            </Box>
                                                            <Box className={classes.titleLeft}>
                                                                {dataSample?.receive}
                                                            </Box>
                                                        </Box>
                                                    </Grid>
                                                    <Grid md={4} xs ={6} item>
                                                        <Box className={classes.itemDescription}>
                                                            <Box className={classes.iconLeft}>
                                                                <img src={iconDate} 
                                                                    alt="" style={{height:'18px'}} />
                                                            </Box>
                                                            <Box className={classes.titleLeft}>
                                                                {dataSample?.date}
                                                            </Box>
                                                        </Box>
                                                    </Grid>
                                                </Grid>
                                            </Grid>
                                            <Grid md={6} xs ={12} item>
                                                <Box className={classes.itemDescription}>
                                                    <Box style={{width:'20%', display:'flex'}}>
                                                        <Box className={classes.iconLeft}>
                                                            <img src={iconClock} alt="" style={{height:'18px'}} />
                                                        </Box>
                                                        <Box className={classes.titleLeft}>
                                                            {dataSample?.time}
                                                        </Box>
                                                    </Box>
                                                    <Box style={{width:'20%', display:'flex'}}>
                                                        <Box className={classes.iconLeft}>
                                                            <img src={iconCategory} alt="" style={{height:'18px'}} />
                                                        </Box>
                                                        <Box className={classes.titleLeft}>
                                                            {dataSample?.category}
                                                        </Box>
                                                    </Box>
                                                    <Box style={{width:'20%', display:'flex'}}>
                                                        <Box className={classes.iconLeft}>
                                                            <img src={iconDueDate} alt="" style={{height:'18px'}} />
                                                        </Box>
                                                        <Box className={classes.titleLeft}>
                                                            {dataSample?.dueDate}
                                                        </Box>
                                                    </Box>
                                                    <Box style={{width:'20%', display:'flex'}}>
                                                        <Box className={classes.iconLeft}>
                                                            <img src={iconEmergency} alt="" style={{height:'18px'}} />
                                                        </Box>
                                                        <Box className={classes.titleLeft}>
                                                            {dataSample?.emergency}
                                                        </Box>
                                                    </Box>
                                                    <Box style={{width:'20%', display:'flex'}}>
                                                        <Box className={classes.iconLeft}>
                                                            <img src={iconWarning} alt="" style={{height:'18px'}} />
                                                        </Box>
                                                        <Box className={classes.titleLeft}>
                                                            {dataSample?.warning}
                                                        </Box>
                                                    </Box>
                                  
                                                </Box>
                                            </Grid>
                                        </Grid>
                                    </Box>
                                </Grid>
                                <Grid md={2} xs={12} item >
                                    <Box style={{display:'flex', marginTop:'6px'}}> 
                                        <Box style={{width:'60%'}}>
                                            <LinearProgress variant="determinate"
                                                value={Number(dataSample.percent)}
                                                className={classes.colorPrimary}
                                                classes={{
                                                    colorPrimary: classes.colorPrimary,
                                                    barColorPrimary: classes.barColorPrimary
                                                }}
                                            />
                                        </Box>
                                        <Box style={{marginTop:'-7px', marginLeft:'5px'}}>
                                            {`${dataSample?.percent} %`}
                                        </Box>
                                    </Box>
                                </Grid>
                            </Grid>
                        </Box>
                        <Box>
                        </Box>
                    </Box>
                </Box>
            </Box>
            <Box className={classes.boxRightProcess}>
                <Box className={classes.imageArrowRight}>
                    <img src={iconRight} alt="rate" />
                </Box>
            </Box>
        </Box>
    );
};
export default ItemProcess;