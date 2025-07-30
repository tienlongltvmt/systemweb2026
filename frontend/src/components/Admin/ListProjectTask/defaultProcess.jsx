import * as React from 'react';
import { Box, Collapse, Grid, LinearProgress } from '@material-ui/core';
import iconAccountLeft from '@assets/icon/iconAccountLeft.svg';
import iconAccountRight from '@assets/icon/iconAccountRight.svg';
import iconArrowBottom from '@assets/icon/iconArrowBottom.svg';
import iconCategory from '@assets/icon/iconCategory.svg';
import iconClock from '@assets/icon/iconClock.svg';
import iconDate from '@assets/icon/iconDate.svg';
import iconDueDate from '@assets/icon/iconDueDate.svg';
import iconEmergency from '@assets/icon/iconEmergency.svg';
import folderIcon from '@assets/icon/iconFolder.svg';
import iconRight from '@assets/icon/iconRight.svg';
import iconTick from '@assets/icon/iconTick.svg';
import iconWarning from '@assets/icon/iconWarning.svg';
import clsx from 'clsx';
import useStyles from './styles';
const DefaultProcess = (props) => {
    const classes = useStyles();
    const { handleClickShow,showDetail } = props;
    return (
        <Box className={classes.boxTitleProcess}>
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
                                Lập hồ sơ thầu cho dự án A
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
                                <Grid md={10} item xs={12}>
                                    <Box className={classes.descriptionLeft}>
                                        <Grid item container>
                                            <Box className={classes.listItem}>
                                                <Grid item container>
                                                    <Grid md={4} item xs ={6}>
                                                        <Box className={classes.itemDescription}>
                                                            <Box className={classes.iconLeft}>
                                                                <img src={iconAccountRight} 
                                                                    alt="" style={{height:'18px'}} />
                                                            </Box>
                                                            <Box className={classes.titleLeft}>
                                                                Nguyễn Văn Tuấn
                                                            </Box>
                                                        </Box>
                                                    </Grid>
                                                    <Grid md={4}  item xs ={6}>
                                                        <Box className={classes.itemDescription}>
                                                            <Box className={classes.iconLeft}>
                                                                <img src={iconAccountLeft} 
                                                                    alt="" style={{height:'18px'}} />
                                                            </Box>
                                                            <Box className={classes.titleLeft}>
                                                                Vũ Hương Giang
                                                            </Box>
                                                        </Box>
                                                    </Grid>
                                                    <Grid md={4}  item xs ={6}>
                                                        <Box className={classes.itemDescription}>
                                                            <Box className={classes.iconLeft}>
                                                                <img src={iconDate} 
                                                                    alt="" style={{height:'18px'}} />
                                                            </Box>
                                                            <Box className={classes.titleLeft}>
                                                                20/12/2020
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
                                                                20h
                                                        </Box>
                                                    </Box>
                                                    <Box style={{width:'20%', display:'flex'}}>
                                                        <Box className={classes.iconLeft}>
                                                            <img src={iconCategory} alt="" style={{height:'18px'}} />
                                                        </Box>
                                                        <Box className={classes.titleLeft}>
                                                                5
                                                        </Box>
                                                    </Box>
                                                    <Box style={{width:'20%', display:'flex'}}>
                                                        <Box className={classes.iconLeft}>
                                                            <img src={iconDueDate} alt="" style={{height:'18px'}} />
                                                        </Box>
                                                        <Box className={classes.titleLeft}>
                                                                5
                                                        </Box>
                                                    </Box>
                                                    <Box style={{width:'20%', display:'flex'}}>
                                                        <Box className={classes.iconLeft}>
                                                            <img src={iconEmergency} alt="" style={{height:'18px'}} />
                                                        </Box>
                                                        <Box className={classes.titleLeft}>
                                                                3
                                                        </Box>
                                                    </Box>
                                                    <Box style={{width:'20%', display:'flex'}}>
                                                        <Box className={classes.iconLeft}>
                                                            <img src={iconWarning} alt="" style={{height:'18px'}} />
                                                        </Box>
                                                        <Box className={classes.titleLeft}>
                                                                0
                                                        </Box>
                                                    </Box>
                                              
                                                </Box>
                                            </Box>
                                        </Grid>
                                    </Box>
                                </Grid>
                                <Grid md={2}  item xs ={12}>
                                    <Box style={{display:'flex', marginTop:'6px'}}> 
                                        <Box style={{width:'60%'}}>
                                            <LinearProgress variant="determinate" value={68}
                                                className={classes.colorPrimary}
                                                classes={{
                                                    colorPrimary: classes.colorPrimary,
                                                    barColorPrimary: classes.barColorPrimary
                                                }}
                                            />
                                        </Box>
                                        <Box style={{marginTop:'-7px', marginLeft:'5px'}}>
                    68 %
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
            <Box className={classes.boxRightProcess} onClick={handleClickShow}>
                <Box 
                    className={clsx(classes.imageArrowRight, {
                        [classes.imageArrowBottomTitle]: showDetail,
                    })}
                >
                    <img src={showDetail ? iconArrowBottom: iconRight} alt="" />
                </Box>
            </Box>
        </Box>
    );
};

export default DefaultProcess;