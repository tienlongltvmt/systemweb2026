import React, {useEffect} from 'react';
import useStyles from './styles';
import { Box, Divider, Grid, Tooltip, Zoom } from '@material-ui/core';
import BoxHeader from '@helpers/BoxHeader';
import {WorkRateHelper, InviteRatingHelper} from '@helpers';
import avatar from '@assets/images/avatarDefault.png';
import {useDispatch, useSelector} from 'react-redux';
import {renderHourAgo} from '@commons/utils';
import CircularProgress from '@material-ui/core/CircularProgress';
import { getUserInfoAruze } from '@commons/storage';
import * as workActions from '@services/actions/work';

const WaitingRateComponent = (props) => {
    const classes = useStyles();
    const { handleClickOpenDialogReview,listWaitingRate, getWordRateId } = props;

    const dispatch = useDispatch();
    const [openWorkRate, setOpenWorkRate] = React.useState(false);
    const [openInvite, setOpenInvite] = React.useState(false);
    const [request_id, setRequest_id] = React.useState(null);
    const listDepartment = useSelector((s)=>s.work.dataRequestListDeparment)
    const [department,setDepartment] = React.useState([])
    const statusWork = useSelector(state=>state?.work?.status);
    const handleClickOpenInvite = () => {
        setOpenWorkRate(false);
        setOpenInvite(true);
    };
   
    const handleClickOpenWorkRate = (workRateId) => {
        setOpenWorkRate(true);
        getWordRateId(workRateId);
        setRequest_id(workRateId);
        handleGetListRequestDeparment(workRateId)
    };
    const handleClose = () => {
        setOpenWorkRate(false);
        setOpenInvite(false);
        const { actionResetListDepartmentEvalution } = workActions
        dispatch(actionResetListDepartmentEvalution())
    }
    const userInfoAruze = getUserInfoAruze();
    const { getRequestDeparmentAction } = workActions
    const handleGetListRequestDeparment  = (id) =>{
     dispatch(getRequestDeparmentAction({login:userInfoAruze.login,request_id:id}))   

    }

    // useEffect(()=>{
    //     if(statusWork.isGetListDepartment){
    //         handleActionsWork('rating');
    //     }
    // },[statusWork])

    useEffect(()=>{
            if(Array.isArray(department) && department?.length > 0){
                handleGetDetail(department)
            }
        },[department])
    const handleGetDetail = (data)=>{
            const { actionGetEvalutionByDepartment } = workActions
        const convertDepartment = convertDepartmentList.filter(item=>data.indexOf(item.label) !== -1).map(item=>item.id)
        //todo
        const payload = {
            login:getUserInfoAruze().login,
            request_id:request_id ,
            departments:convertDepartment
        }
       dispatch(actionGetEvalutionByDepartment(payload)) 
   }

   const convertDepartmentList =  Array.isArray(listDepartment?.department_list) && listDepartment?.department_list?.length > 0 ?  listDepartment?.department_list?.map((item)=>{
    return {
        id:item.id,
        value:item.id,
        label:item.name
    }
    }) : []
    
    useEffect(()=>{
        if(convertDepartmentList && Array.isArray(convertDepartmentList) && convertDepartmentList.length === 1){
         const item = convertDepartmentList.map(i=>i.label)
         if(department.length > 0) return
          return setDepartment(item)
        }
    },[listDepartment])

   
    return (
        <>
            <WorkRateHelper
                request_id={request_id}
                onCloseDialog={handleClose}
                openDialog={openWorkRate}
                onClickLeft={handleClickOpenInvite}
                convertDepartmentList={convertDepartmentList}
                setDepartment={setDepartment}
                department={department}
            />
            <InviteRatingHelper
                request_id={request_id}
                onCloseDialog={handleClose}
                openDialog={openInvite}
            />
            {listWaitingRate ?
                listWaitingRate && Array.isArray(listWaitingRate) &&
                listWaitingRate.map((item, index) => (
                    <React.Fragment key={index}>
                        <Box className={classes.itemBox}>
                            <Divider />
                            <Box className={classes.headerBox}>
                            <Tooltip
                                            title={item.name_request||''}
                                            arrow
                                            placement='bottom'
                                            TransitionComponent={Zoom}
                                        >
                                <Box className={classes.titleBox}>
                                    {item.name_request||''}
                                </Box>
                                </Tooltip>
                                <Box className={classes.timeLeft}>
                                    {renderHourAgo(item?.action_wait_done_datetime)}
                                </Box>
                            </Box>
                            <Box className={classes.contentBox}>
                                <Grid item container>
                                    <Grid md={8} xs={8} item>
                                        <Box className={classes.boxLeft}>
                                            <Box className={classes.iconLeft}>
                                                <img src={item?.create_avatar_url ? item?.create_avatar_url :avatar} alt="" />
                                            </Box>
                                            <Box className={classes.titleLeft}>
                                                <Box className={classes.label}>Người gửi</Box>
                                                <Box>
                                                    {item?.created_user_name}
                                                </Box>
                                            </Box>
                                        </Box>
                                        <Box className={classes.boxLeft}>
                                            <Box className={classes.iconLeft}>
                                                <img src={item?.user_avatar_url ? item?.user_avatar_url: avatar} alt="" />
                                            </Box>
                                           
                                            <Box className={classes.titleLeft}>
                                                <Box className={classes.label}>Người nhận</Box>
                                                <Box>
                                                    {item?.user_name}
                                                </Box>
                                            </Box>
                                        </Box>
                                    </Grid>
                                    <Grid md={4} xs={4} item>
                                        <Box className={classes.boxRight}>
                                            <Box className={classes.boxIcon} onClick={() => 
                                                handleClickOpenWorkRate(item.id)}>
                                                   Đánh giá
                                            </Box>
                                        </Box>
                                    </Grid>
                                </Grid>
                            </Box>
                        </Box>
                    </React.Fragment>
                )) :
                <div style={{
                    width:'100%',
                    height:'100%',
                    display:'flex',
                    justifyContent:'center',
                    alignItems:'center',
                    padding:20
                }}>
                    <CircularProgress />
                </div> 
            }
        </>
    );
};

export default WaitingRateComponent;