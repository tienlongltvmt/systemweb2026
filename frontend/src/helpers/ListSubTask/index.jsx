import React from 'react';

import { Box,Grid,Zoom, Typography ,Tooltip, Collapse, Divider} from '@material-ui/core';
import { icons ,images} from '@assets/index';
import { colors } from '@constants/colors';
import { listColorIndex} from '@constants/defaultValue';
import iconRight from '@assets/icon/iconRight.svg';
import iconArrowBottom from '@assets/icon/iconArrowBottom.svg';
import iconAvatarDefault from '@assets/icon/iconAvatarDefault.svg';
import iconCall from '@assets/icon/iconCall.svg';
import iconGroupBlock from '@assets/icon/iconGroupBlock.svg';
import useStyles from './styles';
import {PercentBarComponent} from '@helpers/index';
import {calculateSLA,showStatusWork,showTypeWork,convertDatetimeToDate} from '@commons/utils';
import {getUserInfo} from '../../commons/storage'; 
import clsx from 'clsx';
import * as _ from 'lodash';
import { dataSample } from './dataSample';
import SubTaskHelper from './subTask';
const ItemSubTask = (props) => {
    const classes = useStyles();
    const { 
        type,name_request, count_request, department_id,isShowStatus,
        deadline_date, bas_limit_time, process=0, index, children, ...otherProps} = props;
    const statusWork = showStatusWork(props);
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
                    <Grid xs={12} md={12} container
                        direction="column" justifyContent="center">
                        <Typography className={classes.subTitle}>{name_request}</Typography>
                        <Box className={classes?.boxAlignCenRow}
                        >
                            <Box className={classes?.bodyLeft}>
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
                                <Tooltip
                                    title={'Phòng ban'}
                                    arrow
                                    placement='top-start'
                                    TransitionComponent={Zoom}
                                >
                                    <Box className={classes?.boxIconValue}>
                                        <img className={classes?.iconClock}
                                            src={iconGroupBlock}/>
                                        <Typography className={classes?.txtClock}>
                                            {department_id||''}
                                        </Typography>
                                    </Box>
                                </Tooltip>
                            </Box>
                            {/* {isShowStatus && <Box className={classes?.statusTask}
                                style={{backgroundColor:showStatusWork({
                                    ...props,
                                    userLogged: userLogged
                                })?.color}}
                            >
                                <span className={classes?.titleStatus}>{showStatusWork({
                                    ...props,
                                    userLogged: userLogged
                                })?.label}</span>
                            </Box>} */}
                        </Box>
                    </Grid>
                </Grid>
            </Box>
            {!_.isEmpty(children) &&(
                <Collapse in={showDetail} timeout={800} >
                    <Box className={classes.listBoxProcess} 
                        marginTop={'15px'}
                        marginLeft={'50px'}
                        display='flex' 
                        flexWrap='wrap'
                        flexDirection='row-reverse'>
                        {
                            dataSample.map((item,index)=>(
                                <React.Fragment key={index}>
                                    {/* <ItemProcess dataSample ={item}/> */}
                                    <SubTaskHelper
                                        key={index}
                                        noFillColor={true}
                                        index={index}
                                        percent={item?.process}
                                        userLogged={userLogged}
                                        {...item}
                                    />
                                </React.Fragment>
                            ))
                        }

                    </Box>
                </Collapse>
            )}
        </>
    );
};

const ListSubTask = (props) => {
    const { dataList,limit,noFillColor, isShowStatus} = props;
    const classes = useStyles();
    const userLogged = getUserInfo()?.uid;
    return (
        <Box className={classes?.container}>
            {!_.isEmpty(dataList) && dataList.map((item,index) => (
                <ItemSubTask
                    key={index}
                    noFillColor={noFillColor}
                    index={index}
                    percent={item?.process}
                    userLogged={userLogged}
                    isShowStatus={isShowStatus}
                    {...item}
                />
            ))}
            {dataList && Array.isArray(dataList) && dataList.length===0 &&
                <img className={classes?.iconNodata}
                    src={images?.noData}/>
            }
        </Box>
    );
};
export default ListSubTask;
export { ItemSubTask };
    
