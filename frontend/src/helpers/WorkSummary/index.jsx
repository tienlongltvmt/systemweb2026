import React from 'react';
import { Box, Button, Grid, Divider, Typography } from '@material-ui/core';
import useStyles from './styles';
import BoxHeader from '../BoxHeader';
import BoxColor from '../BoxColor';
import Rating from '@material-ui/lab/Rating';
import starIcon from '@assets/icon/starIcon.svg';
import starWhiteIcon from '@assets/icon/starWhiteIcon.svg';
import ShapePieChart from '@helpers/ShapePieChartStatitical';
import { connect, useDispatch, useSelector, shallowEqual} from 'react-redux';
import * as _ from 'lodash';
import { ResponsiveContainer } from 'recharts';
function WorkSummary (props) {
    const {noHeader, titleRight, titleLeft, divider, headerCenter,
        eleType, type, componentChildren, onClick,dataWorkStatistical} = props;
    const classes = useStyles();

    const count_rq_over_due = dataWorkStatistical?.count_rq_over_due || 0;
    const count_rq_enough_due = dataWorkStatistical?.count_rq_enough_due || 0;
    const TotalBussiness = count_rq_over_due + count_rq_enough_due;
    const dataWorkStatisticalNum = useSelector((state) => (state?.dashboard?.dataWorkStatistical), shallowEqual);
    const data = [
        { value: count_rq_enough_due, fill: '#4A90E2', lineText: 'CV đúng hạn'},
        { value: count_rq_over_due, fill: '#FF0000' , lineText: 'CV quá hạn' },
    ];
    return (
        <Box className={classes.workSummary} >
            {!noHeader && <BoxHeader 
                eleTitle={titleRight}
                eleType={eleType}
                headerCenter={headerCenter}
                eleLeft={
                    <Box className={classes.headerRight}>
                        {titleLeft}  
                    </Box>
                }
            />}
            {divider && <Divider />}
            {componentChildren}
            { type === 'chart' && (
                <Box className={classes.workBlock}>
                    <Box className={classes.ShapeContainer}>
                        <Box style={{width:'100%',justifyContent:'center'}}>
                            <ResponsiveContainer>
                                <ShapePieChart disableShow
                                    dataChart={data}
                                    total={TotalBussiness || 0}
                                />
                            </ResponsiveContainer>
                        </Box>
                    </Box>
                    <Box className={classes.overDue}>
                        <Box className={classes.overDueTitleInfo}>
                            <Typography>Quá hạn: {dataWorkStatistical?.count_rq_over_due}</Typography>
                        </Box>
                        <Box className={classes.detailWork}>
                            <Box className={classes.boxBlock}>
                                <Box className={classes.overDueBoxEmergency}>
                                    <Box className={classes.numberWork}>
                                        {dataWorkStatistical?.count_rq_over_due_urgency || 0}
                                    </Box>
                                    <Box textAlign='center' fontSize={12} >Khẩn cấp</Box>
                                </Box>    
                            </Box>
                            <Box width={'7px'} />
                            <Box width={'7px'} />
                            <Box className={classes.boxBlock}>
                                    <Box className={classes.overDueBoxEmergency}>
                                        <Box className={classes.numberWork}>
                                            {dataWorkStatistical?.count_rq_normal_over_due || 0}
                                        </Box>
                                        <Box textAlign='center' fontSize={12}>Không khẩn cấp</Box>
                                    </Box>
                            </Box>
                        </Box>
                    </Box>
                    <Box className={classes.due}>
                        <Box className={classes.dueTitleInfo}>
                                <Typography>Đúng hạn: {dataWorkStatistical?.count_rq_enough_due}</Typography> 
                        </Box>
                        <Box className={classes.detailWork}>
                            <Box className={classes.boxBlock}>
                                <Box className={classes.dueBoxEmergency}>
                                    <Box className={classes.numberWork}>
                                        {dataWorkStatistical?.count_rq_enough_due_urgency || 0}</Box>
                                    <Box textAlign='center' fontSize={12} >Khẩn cấp</Box>
                                </Box>
                            </Box>
                            <Box width={'7px'} />
                            <Box width={'7px'} />
                            <Box className={classes.boxBlock}>
                                <Box className={classes.dueBoxEmergency}>
                                    <Box className={classes.numberWork}>
                                        {dataWorkStatistical?.count_rq_normal_enough_due 
                                        || 0}</Box>
                                    <Box textAlign='center' fontSize={12}>Không khẩn cấp</Box>
                                </Box>
                            </Box>
                        </Box> 
                    </Box>
                </Box>
            )}
            { type === 'rating' && (
                <Grid container className={classes.detailRating}>
                    <Grid item container xs={12} md={12} className={classes.boxRating} >
                        <Grid item xs={12} md={12}>
                            <Typography className={classes.text}>Chất lượng công việc</Typography>
                        </Grid>
                        <Grid container item xs={12} md={12} >
                            <Grid item xs={9} md={9}>
                                <Box className={classes.ratingStar}>
                                    <Rating
                                        name="customized-empty"
                                        defaultValue=
                                            {dataWorkStatisticalNum?.average_quality_rate?.toFixed(1) || 0}
                                        disabled
                                        emptyIcon={<img src={starWhiteIcon}
                                            alt="rate" style={{height:'16px', width:'16px'}}/>}
                                        icon={<img src={starIcon} 
                                            style={{height:'16px', width:'16px'}} alt="rate" />}
                                    />
                                </Box>
                            </Grid>
                            <Grid item xs={3} md={3}>
                                <Box className={classes.textNumber}>
                                    {dataWorkStatisticalNum?.average_quality_rate || 0}</Box>
                            </Grid> 
                        </Grid>
                    </Grid>
                    <Grid item container xs={12} md={12} className={classes.boxRating}>
                            <Grid item xs={12} md={12}>
                                <Typography className={classes.text}>Tiến độ công việc</Typography>
                            </Grid>
                            <Grid container item xs={12} md={12} >
                                <Grid item xs={9} md={9}>
                                    <Box className={classes.ratingStar}>
                                        <Rating
                                            name="customized-empty"
                                            defaultValue=
                                                {dataWorkStatisticalNum?.average_progress_rate?.toFixed(1) || 0}
                                            disabled
                                            emptyIcon={<img src={starWhiteIcon}
                                                alt="rate" style={{height:'16px', width:'16px'}}/>}
                                            icon=
                                                {<img src={starIcon} 
                                                    style={{height:'16px', width:'16px'}} alt="rate" 
                                                />}
                                        />
                                    </Box>
                                </Grid>
                                <Grid item xs={3} md={3}>
                                    <Box className={classes.textNumber}>{dataWorkStatisticalNum?.average_progress_rate || 0}</Box>
                                </Grid>
                            </Grid>
                    </Grid>
                    <Grid item container xs={12} md={12} className={classes.boxRating} >
                            <Grid item xs={12} md={12}>
                                <Box className={classes.text}>Thái độ công việc</Box>
                            </Grid>
                            <Grid container item xs={12} md={12} >
                                <Grid item xs={9} md={9}>
                                    <Box className={classes.ratingStar}>
                                        <Rating
                                            name="customized-empty"
                                            defaultValue={dataWorkStatisticalNum?.average_attitude_rate?.toFixed(1) || 0}
                                            disabled
                                            emptyIcon={<img src={starWhiteIcon}
                                                alt="rate" style={{height:'16px', width:'16px'}}/>}
                                            icon={<img src={starIcon} style={{height:'16px', width:'16px'}} alt="rate" />}
                                        />
                                    </Box>
                                </Grid>
                                <Grid item xs={3} md={3}>
                                    <Box className={classes.textNumber}>{dataWorkStatisticalNum?.average_attitude_rate || 0}</Box>
                                </Grid>
                            </Grid>
                    </Grid>
                    <Box className={classes.titleRateDetail} onClick={onClick}>Xem chi tiết</Box> 
                </Grid>
            )}
        </Box>
    );
}

export default WorkSummary;
