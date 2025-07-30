import * as React from 'react';
import { useHistory } from 'react-router-dom';
import useStyles from './styles';
import {PATH_ROUTE} from '@constants/pathRoute';
import iconDate from '@assets/icon/iconDate.svg';
import iconCategory from '@assets/icon/iconCategory.svg';
import iconDueDate from '@assets/icon/iconDueDate.svg';
import iconEmergency from '@assets/icon/iconEmergency.svg';
import iconWarning from '@assets/icon/iconWarning.svg';
import folderIcon from '@assets/icon/iconFolder.svg';
import iconTick from '@assets/icon/iconTick.svg';
import iconAccountRight from '@assets/icon/iconAccountRight.svg';
import iconAccountLeft from '@assets/icon/iconAccountLeft.svg';
import iconClock from '@assets/icon/iconClock.svg';
import iconRight from '@assets/icon/iconRight.svg';

import { Box, Collapse, Divider, Grid, LinearProgress, Typography } from '@material-ui/core';
const ItemProcess = (props) => {
    const classes = useStyles();
    const { dataSample } = props;
    const history = useHistory();

    const handleClickDetailProcessSecond = (item)=>{
        history.push(PATH_ROUTE.detailProcessSecond);
    };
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
                                <Grid md={9} xs={12} item>
                                    <Box className={classes.descriptionLeft}>
                                        <Grid item container>
                                            <Box className={classes.listItem}>
                                                <Grid container>
                                                    <Grid md={4} xs={6} item>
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
                                                    <Grid md={4} xs={6} item>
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
                                                    <Grid md={4} xs={6} item>
                                                        <Box className={classes.itemDescription}>
                                                            <Box className={classes.iconLeft}>
                                                                <img src={iconDate} alt="" style={{height:'18px'}} />
                                                            </Box>
                                                            <Box className={classes.titleLeft}>
                                                                {dataSample?.date}
                                                            </Box>
                                                        </Box>
                                                    </Grid>
                                                </Grid>
                                            </Box>
                                            <Box className={classes.listItem}>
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
                                            </Box>
                                        </Grid>
                                    </Box>
                                </Grid>
                                <Grid md={3} xs ={12} item>
                                    <Box style={{display:'flex', marginTop:'6px'}}> 
                                        <Box style={{width:'60%'}}>
                                            <LinearProgress variant="determinate" value={Number(dataSample.percent)}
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
            <Box className={classes.boxRightProcess}  onClick={handleClickDetailProcessSecond}>
                <Box className={classes.imageArrowRight}>
                    <img src={iconRight} alt="rate" />
                </Box>
            </Box>
        </Box>
    );
};

export default ItemProcess;