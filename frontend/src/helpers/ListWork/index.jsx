import React from 'react';

import { Box,Grid,Zoom, Typography ,Tooltip, Collapse, Divider} from '@material-ui/core';
import { icons ,images} from '@assets/index';
import { colors } from '@constants/colors';

import useStyles from './styles';
import {ProcessLoading,PercentBarComponent} from '@helpers/index';
import {calculateSLA,showStatusWorkNew,convertDatetimeToDateMinutes,convertDatetimeToDate, getUserLoginForUrl} from '@commons/utils';
import {getUserInfoAruze, getTokenAzure} from '../../commons/storage';
import {useSelector} from 'react-redux';

const ItemWork = (props) => {
    const classes = useStyles();
    const { name: codeRequest,ChangePageDetail,id,flag_approved,
        type,name_request, create_by_avatar_url, user_avatar_url,
        user_name,create_by_name,count_request,sub_request,
        mobile_phone_create,mobile_phone_user,work_email_user,
        work_email_create,keyTab,assign_department_name,author_department_name,
        deadline_date, bas_limit_time, process=0, userLogged, user, create_uid} = props;
    // eslint-disable-next-line no-undef
    const {innerWidth} = window;
    const statusWork = showStatusWorkNew({...props,userLogged});
    const dateSplit = deadline_date ? deadline_date.split('-') : []
 
    const dateTime = dateSplit?.length > 0 ? `${dateSplit[0]}/${dateSplit[1]}/${dateSplit[2]}` : '' ;
    return (
        <Box className={classes.boxProcess}>
            <Grid container direction="column" justifyContent="center">
                <Grid xs={11} md={11} container>
                    <Tooltip
                        title={                        
                            <Typography className={classes.tooltipsTitle}>{name_request}<br/>{codeRequest}</Typography>
                        }
                        arrow
                        placement="top-start"
                        TransitionComponent={Zoom}
                    >
                        <Typography className={classes.subTitle}
                            onClick={()=>ChangePageDetail(id,flag_approved)}
                        >{codeRequest} - {name_request}</Typography>
                    </Tooltip>
                    
                </Grid>
                <Grid xs={12} md={12} container 
                    direction="row"  alignItems="center" justifyContent='space-between'>
                    <Grid  xs={8} container
                        direction="row" alignItems="center"  >
                        <Box className={classes?.boxAlignCenRow}>
                            <Tooltip
                                title={'Deadline'}
                                arrow
                                placement='top-start'
                                TransitionComponent={Zoom}
                            >
                                <Box className={classes?.boxIconFirst}>
                                    <img className={classes?.iconClock}
                                        src={icons?.iconDate}/>
                                    <Typography className={classes?.txtClock}>
                                        { dateTime ? dateTime : convertDatetimeToDateMinutes(dateTime)}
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
                            {
                                keyTab=='received' &&
                                <Tooltip
                                    title={<ShowToolTipInfo
                                        name={create_by_name}
                                        departmentName={author_department_name}
                                        phone={mobile_phone_create}
                                        email={work_email_create}
                                    />}
                                    arrow
                                    placement="bottom"
                                    TransitionComponent={Zoom}
                                >
                                    <Box className={classes?.boxIconValue}>
                                        <img
                                            className={classes?.avatarStyle}
                                            src={create_uid && create_uid.avatar ? `${create_uid.avatar}` :
                                                images?.avatarDefault}/>
                                        <Typography className={classes?.txtUsername}>{create_by_name}</Typography> 
                                    </Box>
                                </Tooltip>
                            }
                            {
                                keyTab=='created' &&
                                <Tooltip
                                    title={<ShowToolTipInfo
                                        name={user_name}
                                        departmentName={assign_department_name}
                                        phone={mobile_phone_user}
                                        email={work_email_user}
                                    />}
                                    arrow
                                    placement="bottom"
                                    TransitionComponent={Zoom}
                                >
                                    <Box className={classes?.boxIconValue}>
                                        <img
                                            className={classes?.avatarStyle}
                                            src={user && user.avatar ? `${user.avatar}`:
                                                images?.avatarDefault
                                            }/> 
                                        <Typography className={classes?.txtUsername}>{user_name}</Typography> 
                                    </Box>
                                </Tooltip>
                            } 
                            <Tooltip
                                title={'Phòng ban'}
                                arrow
                                placement='top-start'
                                TransitionComponent={Zoom}
                            >
                                <Box className={classes?.boxIconValue}>
                                    <img className={classes?.iconClock}
                                        src={icons?.departmentIcon}/>
                                    <Typography className={classes?.txtClock}>
                                        {keyTab=='received' ? author_department_name
                                            : assign_department_name }
                                    </Typography>
                                </Box>
                            </Tooltip>
                        </Box>
                    </Grid>
                    <Grid  xs container  direction="row"  alignItems="center"
                        justifyContent='flex-end'>
                        <Box className={classes.boxIcon}>
                            <Tooltip
                                title={'Trạng thái'}
                                placement="top"
                                TransitionComponent={Zoom}
                            >
                                <Box className={classes?.boxStatusWork}
                                    style={{backgroundColor:statusWork?.color}}
                                >
                                    <Typography className={classes?.titleStatus}>
                                        {statusWork?.label}</Typography>
                                </Box>
                            </Tooltip>
                        </Box>
                        {/* <PercentBarComponent
                            barStyle={{
                                height: 5, colorBar: colors?.darkGray,
                                colorBackground: colors?.smokeWhite
                            }}
                            percent={process}/> */}
                    </Grid>
                </Grid>
            </Grid>
        </Box>
    );
};

const ShowToolTipInfo =(props)=>{
    const classes = useStyles();
    const {name,phone,email,departmentName}=props;
    return (
        <Box className={classes?.boxTooltips}>  
            <Box className={classes?.boxPhone}>
                <Typography className={classes?.subTitleTooltips}>
                    {name}
                </Typography>
            </Box>
            <Box className={classes?.boxPhone}>
                <img className={classes?.iconTooltips}
                    src={icons?.departmentIcon}/>
                <Typography className={classes?.tooltipsTitle}>
                    {departmentName}
                </Typography>
            </Box>
            <Box className={classes?.boxPhone}>
                <img className={classes?.iconTooltips}
                    src={icons?.mailIcon}/>
                <Typography className={classes?.tooltipsTitle}>
                    {email}
                </Typography>
            </Box>
        </Box>
    );
};
const ListWork = (props) => {
    const { dataList, limit, noFillColor, keyTab, ChangePageDetail } = props;
    const classes = useStyles();
    const userLogged = getUserInfoAruze()?.uid;
    const isLoading = useSelector(state => state?.search?.status?.isLoading);
    
    return (
        <Box className={classes?.container}>
            {!isLoading && dataList && Array.isArray(dataList) && 
                dataList.map((item,index) => index<limit && (
                    <ItemWork
                        key={index}
                        noFillColor={noFillColor}
                        index={index}
                        percent={item?.process}
                        userLogged={userLogged}
                        keyTab={keyTab}
                        ChangePageDetail={ChangePageDetail}
                        {...item}
                    />
                ))}
            {!isLoading &&dataList && Array.isArray(dataList) && dataList.length===0 &&
                <img className={classes?.iconNodata}
                    src={images?.noData}/>
            }
            <Box className={classes?.boxLoading}>
                <ProcessLoading
                    isLoading={isLoading}
                />
            </Box>
        </Box>
    );
};
export default ListWork;
export { ItemWork };
    
