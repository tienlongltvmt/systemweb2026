import React, { useEffect,useState } from 'react';
import { Box, Button, Grid, Divider } from '@material-ui/core';
import useStyles from './styles';
import DialogComponent from '@helpers/DialogComponent';
import arrowUpIcon from '@assets/icon/arrowUpIcon.svg';
import starIcon from '@assets/icon/starIcon.svg';
import starWhiteIcon from '@assets/icon/starWhiteIcon.svg';
import Rating from '@material-ui/lab/Rating';
import { connect, useDispatch, useSelector, shallowEqual} from 'react-redux';
import * as dashboardActions from '@actions/dashboard';
import {getUserInfoAruze} from '@commons/storage';
import AttributeComponent from './attritute';
import QualityComponent from './quality';
import ProcessComponent from './process';
import clsx from 'clsx';
import { LoadingHelper } from '..';

function ReviewRateComponent (props) {
    const { openDialog, dialogTitle, onCloseDialog,dateType} = props;

    const dataWorkStatistical = useSelector((state) => (state?.dashboard?.dataWorkStatistical), shallowEqual); 
    const statusDashBoard = useSelector((state) => (state?.dashboard?.status), shallowEqual);

    const [activeRate, setActiveWork] = useState('quality');
    const defaultFilter = {
        quality: 'all',
        attitue: 'all',
        process: 'all'
    }
    const [filterRate, setFilterRate] = useState(defaultFilter)
    const {isLoading} = statusDashBoard;

    const userInfoAzure =  getUserInfoAruze();

    const classes = useStyles();
    const dispatch = useDispatch();

    const handleChangeQuality = (event) => {
        setActiveWork('quality')
    };
    const handleChangeAttitude = (event) => {
        setActiveWork('attrtiute')
    };
    const handleChangeProcess = (event) => {
        setActiveWork('process')
    };
    const paramSendDetal = {
        rate: false,
        login: userInfoAzure.login,
        type: 'user',
        user_id: userInfoAzure.uid,
        limit:  20,
        page:  1,
        date_type: dateType
    }
    const handleFilter = (key, value) => {
        setFilterRate({...filterRate, [key]: value})
    }   

    useEffect(() => {
        if (openDialog) {
            setFilterRate(defaultFilter)
            dispatch(dashboardActions.getStatisticalProcessRating(paramSendDetal));
            dispatch(dashboardActions.getStatisticalAttitudeRating(paramSendDetal));
            dispatch(dashboardActions.getStatisticalQualityRating(paramSendDetal));
        }
    }, [openDialog])
    return (
        <>

            <LoadingHelper 
                openDialog={openDialog && isLoading}
            />
            <DialogComponent
                openDialog={openDialog}
                dialogTitle="Đánh giá công việc"
                onCloseDialog={onCloseDialog}
                {...props}
            >
                <Box className={classes.container}>
                    <Box className={classes.subTitle}>
                        <Grid item container >
                            <Grid item md={4} xs={4} 
                            className={clsx(classes.containerBox, {
                                [classes.activeBox]: activeRate === 'quality',
                            })}
                            >
                                <Box onClick={handleChangeQuality}>
                                    <Box className={classes.titleBoxRate}>
                                        <Box className={classes.numberRate}>
                                            <Box className={classes.number}>
                                                {dataWorkStatistical?.average_quality_rate}</Box>
                                            {/* <Box className={classes.GrowthRate}>
                                                    +5%
                                                </Box> */}
                                        </Box>
                                    </Box>
                                    <Box className={classes.titleBox}>
                                        Chất lượng công việc
                                    </Box>
                                    <Box className={classes.titleBoxIconRate}>
                                        <Rating
                                            name="customized-empty"
                                            defaultValue={(dataWorkStatistical?.average_quality_rate)?.toFixed(1) || 0}
                                            emptyIcon={<img src={starWhiteIcon} alt="rate" />}
                                            disabled
                                            icon={<img src={starIcon} alt="rate" />}
                                        />
                                    </Box>
                                </Box>
                            </Grid>
                            <Grid item md={4} xs={4} className={clsx(classes.containerBox, {
                                            [classes.activeBox]: activeRate === 'attrtiute',
                            })}  >
                                <Box onClick={handleChangeAttitude}>
                                    <Box>
                                        <Box className={classes.titleBoxRate}>
                                            <Box className={classes.numberRate}>
                                                <Box className={classes.number}>
                                                    {dataWorkStatistical?.average_attitude_rate}
                                                </Box>
                                                {/* <Box className={classes.GrowthRate}>
                                                    +5%
                                                </Box> */}
                                            </Box>
                                        </Box>
                                    </Box>
                                    <Box className={classes.titleBox}>
                                        Thái độ nhân sự
                                    </Box>
                                    <Box className={classes.titleBoxIconRate}>
                                        <Rating
                                            name="customized-empty"
                                            defaultValue={(dataWorkStatistical?.average_attitude_rate)?.toFixed(1) || 0}
                                            emptyIcon={<img src={starWhiteIcon} alt="rate" />}
                                            disabled
                                            icon={<img src={starIcon} alt="rate" />}
                                        />
                                    </Box>
                                </Box>
                            </Grid>
                            <Grid item md={4} xs={4} className={clsx(classes.containerBox, {
                                            [classes.activeBox]: activeRate === 'process',
                            })}>
                                <Box onClick={handleChangeProcess}>
                                    <Box>
                                        <Box className={classes.titleBoxRate}>
                                            <Box className={classes.numberRate}>
                                                <Box className={classes.number}>
                                                    {dataWorkStatistical?.average_progress_rate}</Box>
                                                {/* <Box className={classes.GrowthRate}>
                                                    +5%
                                            </Box> */}
                                            </Box>
                                        </Box>
                                    </Box>
                                    <Box className={classes.titleBox} >
                                        Tiến độ công việc
                                    </Box>
                                    <Box className={classes.titleBoxIconRate}>
                                        <Rating
                                            name="customized-empty"
                                            defaultValue={(dataWorkStatistical?.average_progress_rate)?.toFixed(1) || 0}
                                            emptyIcon={<img src={starWhiteIcon} alt="rate" />}
                                            disabled
                                            icon={<img src={starIcon} alt="rate" />}
                                        />
                                    </Box>
                                </Box> 
                            </Grid>
                        </Grid>
                    </Box>
                {
                    activeRate === 'quality' && <QualityComponent
                    handleFilter={handleFilter}
                    filterRate={filterRate}
                    dateType ={dateType}
                    />
                }
                {
                    activeRate === 'attrtiute' && <AttributeComponent
                    handleFilter={handleFilter}
                    filterRate={filterRate}
                    dateType ={dateType}
                    />
                }
                {
                    activeRate === 'process' && <ProcessComponent
                    handleFilter={handleFilter}
                    filterRate={filterRate}
                    dateType ={dateType}
                    />
                }

                </Box>
            </DialogComponent>
        </>
    );
};
export default React.memo(ReviewRateComponent);