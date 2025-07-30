import React from 'react';
import { Box,Grid,Zoom, Typography ,Tooltip, Collapse, Divider} from '@material-ui/core';
import { icons } from '@assets/index';
import { colors } from '@constants/colors';
import iconRight from '@assets/icon/iconRight.svg';
import iconArrowBottom from '@assets/icon/iconArrowBottom.svg';
import iconAvatarDefault from '@assets/icon/iconAvatarDefault.svg';

import useStyles from './styles';
import {PercentBarComponent} from '@helpers/index';
import {calculateSLA,showTypeWork,convertDatetimeToDate} from '@commons/utils';
import {getUserInfo} from '../../commons/storage'; 
import clsx from 'clsx';
import { dataSample } from './dataSample';
import ItemProcess from '@components/Admin/DetailProcessComponent/itemProcess';

const SubTaskHelper = (props) => {
    const classes = useStyles();
    const { 
        type,name_request, create_by_avatar_url, user_avatar_url,
        user_name,create_by_name,count_request,
        deadline_date, bas_limit_time, process=0, index} = props;
    // eslint-disable-next-line no-undef
    const {innerWidth} = window;
    const [showDetail, setShowDetail] = React.useState(false);
    const handleClickShow = () =>{
        setShowDetail(!showDetail);
    };
    const userLogged = getUserInfo()?.uid;

    
    return (
        <>
            <Box className={classes.boxProcess}>
                <Grid container>
                    <Grid xs={12} md={6} container
                        direction="column" justifyContent="center">
                        <Typography className={classes.subTitle}>{name_request}</Typography>
                        <Box className={classes?.boxAlignCenRow}
                        >
                            <Tooltip
                                title={'Số lượng công việc'}
                                arrow
                                placement='top-start'
                                TransitionComponent={Zoom}
                            >
                                <Box className={classes?.boxTree}>
                                    <img className={classes?.iconsTree}
                                        src={icons?.treeIcon}/>
                                    <Typography className={classes?.txtTree}>
                                        {count_request||'0'}
                                    </Typography>
                                </Box>
                            </Tooltip>
                            <Tooltip
                                title={'Hoàn thành'}
                                arrow
                                placement='top-start'
                                TransitionComponent={Zoom}
                            >
                                <Box className={classes?.boxIconValue}>
                                    <img className={classes?.iconClock}
                                        src={icons?.iconDate}/>
                                    <Typography className={classes?.txtClock}>
                                        {convertDatetimeToDate(deadline_date)}
                                    </Typography>
                                </Box>
                            </Tooltip>
                            <Tooltip
                                title={'SLA'}
                                arrow
                                placement='top-start'
                                TransitionComponent={Zoom}
                            >
                                <Box className={classes?.boxIconValue}>
                                    <img className={classes?.iconClock}
                                        src={icons?.iconClock}/>
                                    <Typography className={classes?.txtClock}>
                                        {calculateSLA(bas_limit_time)}
                                    </Typography>
                                </Box>
                            </Tooltip>
                        </Box>
                    </Grid>
                    <Grid xs={12} md={5} container>
                        <Grid  xs={6} container
                            direction="row" alignItems="center"  >
                            <Box className={classes?.infoUsers}>
                                <Box className={classes?.flexCol}>
                                    <img
                                        className={classes?.avatarStyle}
                                        src={create_by_avatar_url ? create_by_avatar_url : iconAvatarDefault}/> 
                                    <Typography className={classes?.txtUsername}>{create_by_name}</Typography> 
                                </Box>
                                <img className={classes?.iconArrow} 
                                    src={icons?.arrowRightIcon}/>
                                <Box className={classes?.flexCol}>
                                    <img
                                        className={classes?.avatarStyle}
                                        src={user_avatar_url ? user_avatar_url : iconAvatarDefault }/> 
                                    <Typography className={classes?.txtUsername}>{user_name}</Typography> 
                                </Box>
                            </Box>
                        </Grid>
                        <Grid  xs container  direction="row"  alignItems="center">
                            <PercentBarComponent
                                barStyle={{
                                    height: 5, colorBar: colors?.darkGray,
                                    colorBackground: colors?.smokeWhite
                                }}
                                percent={process}/>
                        </Grid>
                    </Grid>
                    <Grid xs={1} md={1} container>
                        <Box className={classes.boxRightProcess} onClick={handleClickShow}>
                            <Divider orientation='vertical'/>
                            <Box 
                                className={clsx(classes.imageArrowBottom, {
                                    [classes.imageArrowBottomTitle]: showDetail,
                                })}
                            >
                                <img src={showDetail ? iconArrowBottom: iconRight} alt="" />
                            </Box>
                        </Box>
                    </Grid>
                </Grid>
            </Box>
           
        </>
    );
};

export default SubTaskHelper;
    
