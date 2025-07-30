import * as React from 'react';
import PageComponent from '@helpers/PageComponent';
import {
    Box, Card,
    CardContent, Grid,
    Divider
} from '@material-ui/core';
import arrowUpIcon from '@assets/icon/arrowUpIcon.svg';
import folderIcon from '@assets/icon/iconFolder.svg';
import iconTick from '@assets/icon/iconTick.svg';
import iconAccountRight from '@assets/icon/iconAccountRight.svg';
import iconAccountLeft from '@assets/icon/iconAccountLeft.svg';
import iconClock from '@assets/icon/iconClock.svg';
import iconDate from '@assets/icon/iconDate.svg';
import BoxColor from '@helpers/BoxColor';
import LinearProgress, { LinearProgressProps } from '@material-ui/core/LinearProgress';
import CircularProgress from '@material-ui/core/CircularProgress';
import useStyles from './styles';


function ListWorkComponent(props) {
    const classes = useStyles();
    return (
        <PageComponent>
            <Box className={classes.boxProcess}>
                <Box className={classes.boxLeft}>
                    <img src={folderIcon} alt="" className={classes.iconFolder} />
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
                            <Grid md={9}>
                                <Box className={classes.descriptionLeft}>
                                    <Grid item container>
                                        <Grid md={10}>
                                            <Grid item container>
                                                <Grid md={4}>
                                                    <Box className={classes.itemDescription}>
                                                        <Box className={classes.iconLeft}>
                                                            <img src={iconAccountRight} alt="" style={{height:'18px'}} />
                                                        </Box>
                                                        <Box className={classes.titleLeft}>
                             Nguyễn Văn Tuấn
                                                        </Box>
                                                    </Box>
                                                </Grid>
                                                <Grid md={4}>
                                                    <Box className={classes.itemDescription}>
                                                        <Box className={classes.iconLeft}>
                                                            <img src={iconAccountLeft} alt="" style={{height:'18px'}} />
                                                        </Box>
                                                        <Box className={classes.titleLeft}>
                              Vũ Hương Giang
                                                        </Box>
                                                    </Box>
                                                </Grid>
                                                <Grid md={4}>
                                                    <Box className={classes.itemDescription}>
                                                        <Box className={classes.iconLeft}>
                                                            <img src={iconDate} alt="" style={{height:'18px'}} />
                                                        </Box>
                                                        <Box className={classes.titleLeft}>
                              20/12/2020
                                                        </Box>
                                                    </Box>
                                                </Grid>
                                            </Grid>
                                        </Grid>
                                        <Grid md={2}>
                                            <Box className={classes.itemDescription}>
                                                <Box className={classes.iconLeft}>
                                                    <img src={iconClock} alt="" style={{height:'18px'}} />
                                                </Box>
                                                <Box className={classes.titleLeft}>
                             20h
                                                </Box>
                                            </Box>
                                        </Grid>
                                    </Grid>
                                </Box>
                            </Grid>
                            <Grid md={3}>
                                <Box style={{display:'flex', marginTop:'10px'}}> 
                                    <Box style={{width:'80%'}}>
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
            {/* **** */}
            <Box className={classes.boxProcessSecond}>
                <Box className={classes.boxLeft}>
                    <img src={folderIcon} alt="" className={classes.iconFolder} />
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
                            <Grid md={9}>
                                <Box className={classes.descriptionLeft}>
                                    <Grid item container>
                                        <Grid md={10}>
                                            <Grid item container>
                                                <Grid md={4}>
                                                    <Box className={classes.itemDescription}>
                                                        <Box className={classes.iconLeft}>
                                                            <img src={iconAccountRight} alt="" style={{height:'18px'}} />
                                                        </Box>
                                                        <Box className={classes.titleLeft}>
                             Nguyễn Văn Tuấn
                                                        </Box>
                                                    </Box>
                                                </Grid>
                                                <Grid md={4}>
                                                    <Box className={classes.itemDescription}>
                                                        <Box className={classes.iconLeft}>
                                                            <img src={iconAccountLeft} alt="" style={{height:'18px'}} />
                                                        </Box>
                                                        <Box className={classes.titleLeft}>
                              Vũ Hương Giang
                                                        </Box>
                                                    </Box>
                                                </Grid>
                                                <Grid md={4}>
                                                    <Box className={classes.itemDescription}>
                                                        <Box className={classes.iconLeft}>
                                                            <img src={iconDate} alt="" style={{height:'18px'}} />
                                                        </Box>
                                                        <Box className={classes.titleLeft}>
                              20/12/2020
                                                        </Box>
                                                    </Box>
                                                </Grid>
                                            </Grid>
                                        </Grid>
                                        <Grid md={2}>
                                            <Box className={classes.itemDescription}>
                                                <Box className={classes.iconLeft}>
                                                    <img src={iconClock} alt="" style={{height:'18px'}} />
                                                </Box>
                                                <Box className={classes.titleLeft}>
                             20h
                                                </Box>
                                            </Box>
                                        </Grid>
                                    </Grid>
                                </Box>
                            </Grid>
                            <Grid md={3}>
                                <Box style={{display:'flex', marginTop:'10px'}}> 
                                    <Box style={{width:'80%'}}>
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
            {/* ******* */}
            <Box className={classes.boxProcessThird}>
                <Box className={classes.boxLeft}>
                    <img src={folderIcon} alt="" className={classes.iconFolder} />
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
                            <Grid md={9}>
                                <Box className={classes.descriptionLeft}>
                                    <Grid item container>
                                        <Grid md={10}>
                                            <Grid item container>
                                                <Grid md={4}>
                                                    <Box className={classes.itemDescription}>
                                                        <Box className={classes.iconLeft}>
                                                            <img src={iconAccountRight} alt="" style={{height:'18px'}} />
                                                        </Box>
                                                        <Box className={classes.titleLeft}>
                             Nguyễn Văn Tuấn
                                                        </Box>
                                                    </Box>
                                                </Grid>
                                                <Grid md={4}>
                                                    <Box className={classes.itemDescription}>
                                                        <Box className={classes.iconLeft}>
                                                            <img src={iconAccountLeft} alt="" style={{height:'18px'}} />
                                                        </Box>
                                                        <Box className={classes.titleLeft}>
                              Vũ Hương Giang
                                                        </Box>
                                                    </Box>
                                                </Grid>
                                                <Grid md={4}>
                                                    <Box className={classes.itemDescription}>
                                                        <Box className={classes.iconLeft}>
                                                            <img src={iconDate} alt="" style={{height:'18px'}} />
                                                        </Box>
                                                        <Box className={classes.titleLeft}>
                              20/12/2020
                                                        </Box>
                                                    </Box>
                                                </Grid>
                                            </Grid>
                                        </Grid>
                                        <Grid md={2}>
                                            <Box className={classes.itemDescription}>
                                                <Box className={classes.iconLeft}>
                                                    <img src={iconClock} alt="" style={{height:'18px'}} />
                                                </Box>
                                                <Box className={classes.titleLeft}>
                             20h
                                                </Box>
                                            </Box>
                                        </Grid>
                                    </Grid>
                                </Box>
                            </Grid>
                            <Grid md={3}>
                                <Box style={{display:'flex', marginTop:'10px'}}> 
                                    <Box style={{width:'80%'}}>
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
            {/* **** */}
            <Box className={classes.boxProcessFour}>
                <Box className={classes.boxLeft}>
                    <img src={folderIcon} alt="" className={classes.iconFolder} />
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
                            <Grid md={9}>
                                <Box className={classes.descriptionLeft}>
                                    <Grid item container>
                                        <Grid md={10}>
                                            <Grid item container>
                                                <Grid md={4}>
                                                    <Box className={classes.itemDescription}>
                                                        <Box className={classes.iconLeft}>
                                                            <img src={iconAccountRight} alt="" style={{height:'18px'}} />
                                                        </Box>
                                                        <Box className={classes.titleLeft}>
                             Nguyễn Văn Tuấn
                                                        </Box>
                                                    </Box>
                                                </Grid>
                                                <Grid md={4}>
                                                    <Box className={classes.itemDescription}>
                                                        <Box className={classes.iconLeft}>
                                                            <img src={iconAccountLeft} alt="" style={{height:'18px'}} />
                                                        </Box>
                                                        <Box className={classes.titleLeft}>
                              Vũ Hương Giang
                                                        </Box>
                                                    </Box>
                                                </Grid>
                                                <Grid md={4}>
                                                    <Box className={classes.itemDescription}>
                                                        <Box className={classes.iconLeft}>
                                                            <img src={iconDate} alt="" style={{height:'18px'}} />
                                                        </Box>
                                                        <Box className={classes.titleLeft}>
                              20/12/2020
                                                        </Box>
                                                    </Box>
                                                </Grid>
                                            </Grid>
                                        </Grid>
                                        <Grid md={2}>
                                            <Box className={classes.itemDescription}>
                                                <Box className={classes.iconLeft}>
                                                    <img src={iconClock} alt="" style={{height:'18px'}} />
                                                </Box>
                                                <Box className={classes.titleLeft}>
                             20h
                                                </Box>
                                            </Box>
                                        </Grid>
                                    </Grid>
                                </Box>
                            </Grid>
                            <Grid md={3}>
                                <Box style={{display:'flex', marginTop:'10px'}}> 
                                    <Box style={{width:'80%'}}>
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
        </PageComponent>
    );
}
export default ListWorkComponent;