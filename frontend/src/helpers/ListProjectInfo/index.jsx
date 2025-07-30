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
import { convertTimeStampUTCToLocal } from '@constants/shared';
import {ResponsiveContainer } from 'recharts';
import ShapeOnlyNumber from '@helpers/ShapeOnlyNumber';
import { PaginationComponent} from '@helpers/index';
import {useSelector} from 'react-redux';
import {ProcessLoading} from '@helpers/index';

const TaskItem = (props) => {
    const classes = useStyles();
    const { 
        id,name,count_child_pr,count_all_child_pr_request, handleClickTask,flag_parent,
        count_pr_request_extremely_impact, count_pr_request_impact,count_pr_request_urgency,count_pr_request_over_due,
        deadline_date, bas_limit_time, process, count_pr_request_done, } = props;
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
            value: count_pr_request_done ,
            fill: '#16C06F' 
        },
        {
            name: 'Chưa hoàn thành', 
            value: count_all_child_pr_request - count_pr_request_done ,
            fill: '#F5F5F5' ,
        },
    ];
    
    return (
        <>
            <Box className={classes.boxProcess}>
                <Grid container>
                    <Grid xs={4} md={4} container direction="column" justifyContent="center" className={classes.boxColumnItem} >
                        <Box display='flex' flexDirection='row' justifyContent='space-beween'>
                            <Grid xs={12} md={12} item container spacing={1}>
                                <Grid xs={12} md={12} item>
                                    <Box display='flex' flexDirection='column'>
                                        <Typography className={classes.subTitle}>{name}</Typography>
                                        <PercentBarComponent
                                            barStyle={{
                                                height: 5, colorBar: colors?.darkGray,
                                                colorBackground: colors?.smokeWhite
                                            }}
                                            percent={count_all_child_pr_request === 0 
                                                ? 100 
                                                : _.round((count_pr_request_done/count_all_child_pr_request) * 100, 2)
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
                                                        {count_child_pr||'0'}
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
                                                        {count_all_child_pr_request||'0'}
                                                    </Typography>
                                                </Box>
                                            </Tooltip>
                                        </Box>
                                    </Box>
                                </Grid>
                            </Grid>
                        </Box>
                    </Grid>
                    <Grid xs={8} md={8} container className={classes.boxColumnItem} >
                        <Grid xs={12} md={4} containerdirection="row" spacing={1}>
                            <Box display='flex' flexDirection='row'>
                                <ResponsiveContainer width='40%' display='flex'>
                                    <ShapeOnlyNumber 
                                        dataChart={data}
                                        total={count_all_child_pr_request|| 0}
                                    />
                                </ResponsiveContainer>
                                <Box display='flex' 
                                    flexDirection='column' 
                                    justifyContent='center' 
                                    alignItems='flex-start'>
                                    <Typography className={classes?.txtUsername}>
                                        Hoàn thành: {count_pr_request_done}
                                    </Typography> 
                                    <Typography className={classes?.txtUsername}>
                                        Chưa hoàn thành: {count_all_child_pr_request - count_pr_request_done}
                                    </Typography> 
                                </Box>
                            </Box>
                        </Grid>
                        <Grid xs={12} md={8} container direction="row">
                            <Box display='flex' flexDirection='row' justifyContent='space-around' width='100%'>
                                <Divider className={classes.deviderCustom} orientation='vertical'/>
                                <Box className={classes.workStatic}>
                                    <Box className={classes.workStatusLabel}>Quá hạn</Box>
                                    <Box className={classes.workCount} style={{color: '#FF0000'}}>
                                        {count_pr_request_over_due}
                                    </Box>
                                </Box>
                                {/*  */}
                                <Divider className={classes.deviderCustom} orientation='vertical'/>
                                <Box className={classes.workStatic}>
                                    <Box className={classes.workStatusLabel}>Khẩn</Box>
                                    <Box className={classes.workCount} style={{color: '#4A90E2'}}>
                                        {count_pr_request_urgency}
                                    </Box>
                                </Box>
                                {/*  */}
                                <Divider className={classes.deviderCustom} orientation='vertical'/>
                                <Box className={classes.workStatic}>
                                    <Box className={classes.workStatusLabel}>Quan trọng</Box>
                                    <Box className={classes.workCount} style={{color: '#007FFF'}}>
                                        {count_pr_request_impact}
                                    </Box>
                                </Box>
                                {/*  */}
                                <Divider className={classes.deviderCustom} orientation='vertical'/>
                                <Box className={classes.workStatic}>
                                    <Box className={classes.workStatusLabel}>Rất quan trọng</Box>
                                    <Box className={classes.workCount} style={{color: '#8A8A8A'}}>
                                        {count_pr_request_extremely_impact}
                                    </Box>
                                </Box>
                                <Divider className={classes.deviderCustom} orientation='vertical'/>
                                <Box className={classes.workStatic} onClick={() => handleClickTask(id)}>
                                    <img src={iconRight} className={classes.iconRight} alt="rate" />
                                </Box>
                                  
                            </Box>
                        </Grid>
                    </Grid>
                </Grid>
            </Box>
        </>
    );
};

const ListProjectInfo = (props) => {
    const {dataList,noFillColor, isShowPaginate, handleChangeFilter, pagination, handleClickTask} = props;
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
                        <TaskItem
                            key={index}
                            noFillColor={noFillColor}
                            index={index}
                            percent={item?.process}
                            userLogged={userLogged}
                            handleClickTask={handleClickTask}
                            {...item}
                        />
                    ))}
                </Box>
            </Box>
            {
                !isLoading && !_.isEmpty(dataList) &&
                <Box >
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
export default ListProjectInfo;
export { TaskItem };
    
