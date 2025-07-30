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
import clsx from 'clsx';
import avatarDefault from '@assets/images/avatarDefault.png';

function QualityComponent (props) {
    const {dateType, handleFilter, filterRate} = props;
    const [activeStarQuality, setActiveStarQuality] = useState(filterRate.quality);

    const dataStatisticalQuality = useSelector((state) => (state?.dashboard?.dataStatisticalQuality), shallowEqual);
    const statusDashBoard = useSelector((state) => (state?.dashboard?.status), shallowEqual);
    const {isLoading} = statusDashBoard;
    const userInfoAzure =  getUserInfoAruze();
    const classes = useStyles();
    const dispatch = useDispatch();

  
    const getQualityRate = async (paramSendDetal) => {
        dispatch(dashboardActions.getStatisticalQualityRating(paramSendDetal));
    };
    const checkStartRate = (name,value) => {
        setActiveStarQuality(name)
        const paramSendDetal = {};
        paramSendDetal.login = userInfoAzure.login,
        paramSendDetal.type = 'user',
        paramSendDetal.user_id = userInfoAzure.uid,
        paramSendDetal.limit = 20,
        paramSendDetal.page = 1;
        paramSendDetal.date_type = dateType;
        paramSendDetal.rate = value;
        handleFilter('quality', name)
        getQualityRate(paramSendDetal);
    };
    return (
        <>
                <Box className={classes.container}>
                <Box className={classes.listNumberRate}>
                        <Box
                        onClick={() =>checkStartRate('all',false)}
                        className={clsx(classes.allRate, {
                            [classes.itemRateColor]: activeStarQuality === 'all',
                        })}
                        >
                            <Box className={classes.nameRate}>
                                Tất cả
                            </Box>

                        </Box>
                        <Button className={clsx(classes.itemRate, {[classes.itemRateColor]: activeStarQuality=== 'five'})} 
                            onClick={() =>checkStartRate('five',5)}>
                            <Box className={classes.nameItemRate }>
                                <Box>
                                5
                                </Box>
                                <Box>
                                    <img src={starIcon} alt="rate" className={classes.iconRateMini} />
                                </Box>
                            </Box>
                        </Button>
                        <Button 
                            className={clsx(classes.itemRate, {[classes.itemRateColor]: activeStarQuality=== 'four'})} 
                            onClick={() =>checkStartRate('four',4)}>
                            <Box className={classes.nameItemRate}>
                                <Box>
                                4
                                </Box>
                                <Box>
                                    <img src={starIcon} alt="rate" className={classes.iconRateMini} />
                                </Box>
                            </Box>
                        </Button>
                        <Button 
                        className={clsx(classes.itemRate, {[classes.itemRateColor]: activeStarQuality=== 'three'})} 
                        onClick={() =>checkStartRate('three',3)}>
                            <Box className={classes.nameItemRate}>
                                <Box>
                                3
                                </Box>
                                <Box>
                                    <img src={starIcon} alt="rate" className={classes.iconRateMini} />
                                </Box>
                            </Box>
                        </Button>
                        <Button 
                        className={clsx(classes.itemRate, {[classes.itemRateColor]: activeStarQuality=== 'two'})} 
                        onClick={() =>checkStartRate('two',2)}>
                            <Box className={classes.nameItemRate}>
                                <Box>
                                2
                                </Box>
                                <Box>
                                    <img src={starIcon} alt="rate" className={classes.iconRateMini} />
                                </Box>
                            </Box>
                        </Button>
                        <Button 
                        className={clsx(classes.itemRate, {[classes.itemRateColor]: activeStarQuality=== 'one'})} 
                        onClick={() =>checkStartRate('one',1)}>
                            <Box className={classes.nameItemRate}>
                                <Box>
                                1
                                </Box>
                                <Box>
                                    <img src={starIcon} alt="rate" className={classes.iconRateMini} />
                                </Box>
                            </Box>
                        </Button>
                    </Box>
                    {
                        !_.isEmpty(dataStatisticalQuality?.list_rate_rq) &&
                        <Divider className={classes.dividerReview}/>
                    }
                    <Box className={classes.listReview}>
                        <Box className={classes.itemReview}>
                            {
                                !_.isEmpty(dataStatisticalQuality?.list_rate_rq) && dataStatisticalQuality?.list_rate_rq?.map((item,index) => {
                                    return (
                                        <>
                                            <Box className={classes.infoUser}>
                                                <Box >
                                                    {/* <div className={classes.iconAccount}/> */}
                                                    {
                                                        (item.avatar_url && item.avatar_url != '') ?
                                                        <img src={`data:image/jpeg;base64,${item.avatar_url}`} className={classes.iconAccount}/>
                                                        :
                                                        <img src={avatarDefault} className={classes.iconAccount}/>
                                                    }
                                                </Box>
                                                <Box className={classes.viewerName}>
                                                    {item.hr_rate_name}
                                                </Box>
                 
                                            </Box>
                                            <Box className={classes.titleReview}>
                                                <Box className={classes.subTitleReview}>
                                                    {item.name_request}
                                                </Box>
                                                <Box>
                                                    <div className={classes.dot}/>
                                                </Box>
                                                <Box className={classes.timeReview}>
                                                    {item.time_rate}
                                                </Box>
                  
                                            </Box> 
                                                    <Box className={classes.itemCriteria}>
                                                        <Box className={classes.itemNameCriteria}>
                                                        Chất lượng công việc
                                                        </Box>
                                                        <Box className={classes.itemRateCriteria}>
                                                            <Rating
                                                                name="customized-empty"
                                                                value={item.quality_of_work ? parseInt(item.quality_of_work) : 0}
                                                                emptyIcon={<img src={starWhiteIcon} 
                                                                    alt="rate" style={{height:'10px', width:'10px'}}/>}
                                                                icon={<img src={starIcon} 
                                                                    style={{height:'10px', width:'10px'}} alt="rate" />}
                                                                readOnly
                                                            />
                                                        </Box>
                                                    </Box>

                                            {/* <Box className={classes.itemCriteria}>
                                                <Box className={classes.itemNameCriteria}>
                                                    Tiến độ công việc
                                                </Box>
                                                <Box className={classes.itemRateCriteria}>
                                                    <Rating
                                                        name="customized-empty"
                                                        defaultValue={4}
                                                        emptyIcon={<img src={starWhiteIcon} alt="rate" style={{height:'10px', width:'10px'}}/>}
                                                        icon={<img src={starIcon} style={{height:'10px', width:'10px'}} alt="rate" />}
                                                    />
                                                </Box>
                                            </Box>  */}
                                            <Box className={classes.description}>
                                                {item.comment}
                                            </Box>
                                        </>
                                    );
                                })
                            }
                        
                        </Box>
                        <Divider className={classes.dividerReview}/>
                    </Box>
                </Box>
        </>
    );
};
export default QualityComponent;