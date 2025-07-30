import React from 'react';

import { Box,Grid,Zoom, Typography ,Tooltip, Collapse, Divider} from '@material-ui/core';
import { icons ,images} from '@assets/index';
import { colors } from '@constants/colors';
import { listColorIndex} from '@constants/defaultValue';
import iconRight from '@assets/icon/iconRight.svg';
import pieceIcon from '@assets/icon/pieceIcon.svg';
import iconAccount from '@assets/icon/iconAccount.svg';
import iconCall from '@assets/icon/iconCall.svg';
import iconEmail from '@assets/icon/iconEmail.svg';

import useStyles from './styles';
import {PercentBarComponent} from '@helpers/index';
import {calculateSLA,showStatusWork,showTypeWork,convertDatetimeToDate} from '@commons/utils';
import {getUserInfo} from '../../commons/storage'; 
import clsx from 'clsx';
import SubTaskHelper from './subTask';
import { convertTimeStampUTCToLocal } from '@constants/shared';
import {ResponsiveContainer } from 'recharts';
import ShapeOnlyNumber from '@helpers/ShapeOnlyNumber';
import { PaginationComponent} from '@helpers/index';
import {useSelector} from 'react-redux';
import {ProcessLoading} from '@helpers/index';

const ItemWork = (props) => {
    const classes = useStyles();
    const { 
        type,name_request, user_avatar_url,count_sub_request,created_by_avatar_url, count_sub_request_done,
        user_name,created_by_name,count_request,user_phone, user_email,count_original_sub_request,
        count_sub_extremely_impact, count_sub_impact,count_sub_urgency,count_sub_over_due,
        deadline_date, bas_limit_time, process, } = props;
    const statusWork = showStatusWork(props);
    // eslint-disable-next-line no-undef
    const {innerWidth} = window;
    const [showDetail, setShowDetail] = React.useState(false);
    const handleClickShow = () =>{
        setShowDetail(!showDetail);
    };
    const userLogged = getUserInfo()?.uid;
    const data = [
        {
            name: 'Hoàn thành',
            value: count_sub_request_done ,
            fill: '#16C06F' 
        },
        {
            name: 'Chưa hoàn thành', 
            value: count_sub_request - count_sub_request_done,
            fill: '#F5F5F5' ,
        },
    ];
    
    return (
        <>
            <Box className={classes.boxProcess}>
                <Grid container>
                    <Grid xs={6} md={6} container direction="column" justifyContent="center" className={classes.boxColumnItem} >
                        <Box display='flex' flexDirection='row' justifyContent='space-between'>
                            <Grid xs={12} md={12} item container>
                                <Grid xs={12} md={7} item>
                                    <Box display='flex' flexDirection='column' justifyContent='space-between' height={'100%'} >
                                        <Typography className={classes.subTitle}>{name_request}</Typography>
                                        <PercentBarComponent
                                            barStyle={{
                                                height: 5, colorBar: colors?.darkGray,
                                                colorBackground: colors?.smokeWhite
                                            }}
                                            percent={count_sub_request === 0 
                                                ? 100 
                                                : _.round((count_sub_request_done/count_sub_request) * 100, 2)
                                            }/>
                                        <Box className={classes?.boxAlignCenRow}
                                        >
                                            <Tooltip
                                                title={'Số lượng dự án con'}
                                                arrow
                                                placement='top-start'
                                                TransitionComponent={Zoom}
                                            >
                                                <Box className={classes?.boxTree}>
                                                    <img className={classes?.iconsTree}
                                                        src={icons?.treeIcon}/>
                                                    <Typography className={classes?.txtTree}>
                                                        {count_sub_request||'0'}
                                                    </Typography>
                                                </Box>
                                            </Tooltip>
                                            <Tooltip
                                                title={'Số request con'}
                                                arrow
                                                placement='top-start'
                                                TransitionComponent={Zoom}
                                            >
                                                <Box className={classes?.boxTree}>
                                                    <img className={classes?.iconsTree}
                                                        src={pieceIcon}/>
                                                    <Typography className={classes?.txtTree}>
                                                        {count_original_sub_request||'0'}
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
                                                        {convertTimeStampUTCToLocal(deadline_date, 'DD/MM/YYYY')}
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
                                    </Box>
                                </Grid>
                                <Grid xs={12} md={5} item>
                                    <Box display='flex' height='100%'>
                                        <Box className={classes?.infoUsers}>
                                            <Tooltip
                                                arrow
                                                placement='bottom'
                                                title={
                                                    <Box className={classes.userInfo}>
                                                        <Box className={classes.userName}>{created_by_name}</Box>
                                                        <Box className={classes.userPhone}>
                                                                <img src={iconCall} alt="" />
                                                                {user_phone}
                                                        </Box>
                                                        <Box className={classes.userEmail}>
                                                                <img src={iconEmail} alt="" />
                                                                {user_email}
                                                        </Box>
                                                    </Box>
                                                }
                                            >
                                                <Box className={classes?.flexCol}>
                                                    <img
                                                        className={classes?.avatarStyle}
                                                        src={created_by_avatar_url ? 
                                                            `data:image/jpeg;base64,${created_by_avatar_url}`
                                                            :iconAccount}
                                                    /> 
                                                    <Typography className={classes?.txtUsername}>{created_by_name}</Typography> 
                                                </Box>
                                            </Tooltip>
                                            <img className={classes?.iconArrow} 
                                                src={icons?.arrowRightIcon}/>
                                            <Box className={classes?.flexCol}>
                                                <img
                                                    className={classes?.avatarStyle}
                                                    src={user_avatar_url ? 
                                                        `data:image/jpeg;base64,${user_avatar_url}`
                                                        :iconAccount}
                                                /> 
                                              
                                                <Typography className={classes?.txtUsername}>{user_name}</Typography> 
                                            </Box>
                                        </Box>
                                    </Box>
                                </Grid>
                            </Grid>
                        </Box>
                    </Grid>
                    <Grid xs={6} md={6} container className={classes.boxColumnItem}>
                        <Grid xs={12} md={5} container direction="row">
                                <ResponsiveContainer width='50%' display='flex' >
                                    <ShapeOnlyNumber 
                                        dataChart={data}
                                        total={count_original_sub_request|| 0}
                                    />
                                </ResponsiveContainer>
                                <Box display='flex' flexDirection='column' justifyContent='center' alignItems='flex-start' width='50%'>
                                    <Typography className={classes?.txtUsername}>Hoàn thành: {count_sub_request_done}</Typography> 
                                    <Typography className={classes?.txtUsername}>Chưa hoàn thành: {count_sub_request - count_sub_request_done}</Typography> 
                                </Box>
                        </Grid>
                        <Grid xs={12} md={7} container direction="row">
                            <Box display='flex' flexDirection='row' justifyContent='space-around' >
                                <Divider className={classes.deviderCustom} orientation='vertical'/>
                                <Box className={classes.workStatic}>
                                    <Box className={classes.workStatusLabel}>Quá hạn</Box>
                                    <Box className={classes.workCount} style={{color: '#FF0000'}}>{count_sub_over_due}</Box>
                                </Box>
                                {/*  */}
                                <Divider className={classes.deviderCustom} orientation='vertical'/>
                                <Box className={classes.workStatic}>
                                    <Box className={classes.workStatusLabel}>Khẩn</Box>
                                    <Box className={classes.workCount} style={{color: '#4A90E2'}}>{count_sub_urgency}</Box>
                                </Box>
                                {/*  */}
                                <Divider className={classes.deviderCustom} orientation='vertical'/>
                                <Box className={classes.workStatic}>
                                    <Box className={classes.workStatusLabel}>Quan trọng</Box>
                                    <Box className={classes.workCount} style={{color: '#007FFF'}}>{count_sub_impact}</Box>
                                </Box>
                                {/*  */}
                                <Divider className={classes.deviderCustom} orientation='vertical'/>
                                <Box className={classes.workStatic}>
                                    <Box className={classes.workStatusLabel}>Rất quan trọng</Box>
                                    <Box className={classes.workCount} style={{color: '#8A8A8A'}}>{count_sub_extremely_impact}</Box>
                                </Box>
                            </Box>
                        </Grid>
                    </Grid>
                </Grid>
            </Box>
        </>
    );
};

const ListWorkPaticipation = (props) => {
    const {dataList,noFillColor, isShowPaginate, handleChangeFilter, pagination} = props;
    const classes = useStyles();
    const userLogged = getUserInfo()?.uid;
    const {isLoading} = useSelector(state=>state?.project?.status);

    return (
        <>
        <Box className={classes?.container}>
             <Box style={{width:'100%',display:'flex',
                    alignItems:'center',justifyContent:'center', overflow: 'hidden'}}>
                    <ProcessLoading
                        isLoading={isLoading}
                    />
                </Box>
                {_.isEmpty(dataList) && !isLoading &&
                <img className={classes?.iconNodata}
                    src={images?.noData}/>
                }
                <Box >
            {!isLoading && !_.isEmpty(dataList) && dataList.map((item,index) => (
                <ItemWork
                    key={index}
                    noFillColor={noFillColor}
                    index={index}
                    percent={item?.process}
                    userLogged={userLogged}
                    {...item}
                />
            ))}
            </Box>
        </Box>
        {
                !isLoading && !_.isEmpty(dataList) &&
                <Box style={{
                    position: 'absolute',
                    width: '85%',
                    bottom: 0,
                    backgroundColor: 'white',
                    height: '85px'
                }}>
                    <PaginationComponent
                        isShowPaginate={isShowPaginate}
                        handleChangePagination={handleChangeFilter}
                        pagination={pagination}
                    />
                </Box>
            }
        </>
    );
};
export default ListWorkPaticipation;
export { ItemWork };
    
