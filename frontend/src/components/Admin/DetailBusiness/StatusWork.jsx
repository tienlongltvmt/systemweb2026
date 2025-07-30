import React, { useState, useEffect } from 'react';
import { ProcessLoading } from '@helpers/index';
import useStyles from './styles';
import {
  Box,
  Button,
  Typography,
  Grid,
  Tooltip,
  Zoom,
} from '@material-ui/core';
import { icons, images } from '@assets/index';
import { colors } from '@constants/colors';
import { useSelector } from 'react-redux';
import { getUserInfoAruze } from '@commons/storage';
import {
  convertDatetimeToDateMinutes,
  renderButton,
  convertDatetimeToDate,
  calculateSLA,
} from '@commons/utils';
const StatusWork = (props) => {
  const classes = useStyles();
  const { statusWork, processWork, generalInfo, handleActionsWork } = props;
  const isGetWorkDetail = useSelector(
    (state) => state?.work?.status?.isGetWorkDetail
  );
  const isWorkDetailContent = useSelector(
    (state) => state?.work?.status?.isWorkDetailContent
  );
  const userInfo = getUserInfoAruze();
  const [permissionShow, setPermissionShow] = useState(false);

  useEffect(() => {
    if (processWork) {
      const dataTmp = renderButton({
        ...processWork,
        userLogged: userInfo?.uid,
      });
      const isShowReassignment = dataTmp.findIndex(
        (item) => item?.key === 'reassignment'
      );
      if (isShowReassignment !== -1) {
        setPermissionShow(true);
      }
    }
  }, [processWork]);

  return (
    <React.Fragment>
     { !isGetWorkDetail && !isWorkDetailContent && 
     <>
      <Box className={classes.boxStatus}>
        <Box className={classes.boxUserInfo}>
          <Typography className ={classes.title}>Người Gửi </Typography>
          <Box  className={classes.boxDetail} >
            <img
              style={{
                width: 30,
                height: 30,
                borderRadius: '50%',
              }}
              src={
                generalInfo?.user_avatar_url
                  ? `data:image/jpeg;base64,${generalInfo?.user_avatar_url}`
                  : images?.avatarDefault
              }
            />
            <Typography>{generalInfo?.created_by_id ? generalInfo?.created_by_id : ''}</Typography>
          </Box>
        </Box>
        <Box className={classes.boxUserInfo}>
          <Typography className ={classes.title}>Phòng Ban </Typography>
          <Box  className={classes.boxDetail}>
            <Typography>
              {generalInfo?.author_department_id
                ? generalInfo?.author_department_id
                : ''}
            </Typography>
          </Box>
        </Box>
        <Box className={classes.boxUserInfo}>
          <Typography className ={classes.title}>Thời gian tạo việc </Typography>
          <Box  className={classes.boxDetail}>
            <Typography>
              {convertDatetimeToDateMinutes(processWork?.date_created)}
            </Typography>
          </Box>
        </Box>
        <Box className={classes.boxUserInfo}>
          <Tooltip
            title={'Đề xuất / Phê duyệt SLA'}
            arrow
            placement="top-start"
            TransitionComponent={Zoom}
          >
            <Typography className ={classes.title}>SLA</Typography>
            </Tooltip>
          <Box className={classes.boxDetail}>
            <Typography>
            {calculateSLA(processWork?.bas_limit_time)}
            </Typography>
            <img
              style={{
                width: 20,
                height: 20,
                cursor: 'pointer',
                marginBottom:4,
                
              }}
              src={icons?.clockBlue}
              onClick={()=> processWork?.created_by_id === userInfo?.uid 
                ? handleActionsWork('approveSLA') 
                : handleActionsWork('changeTimeComplete') }
            />
          </Box>
        </Box>
      </Box>
      <Box className={classes.boxStatus}>
        <Box className={classes.boxUserInfo}>
          <Typography className ={classes.title} >Người nhận </Typography>
          <Box  className={classes.boxDetail}  style={{gap: generalInfo?.user_id  ? '8px' : '0'}}>
         {
             generalInfo?.user_id &&
             <img
              style={{
                width: 30,
                height: 30,
                borderRadius: '50%',
              }}
              src={
                generalInfo?.user_avatar_url
                  ? `data:image/jpeg;base64,${generalInfo?.user_avatar_url}`
                  : images?.avatarDefault
              }
            />
         }
            
            <Typography>{generalInfo?.user_id ? generalInfo?.user_id : ''}</Typography>
            <img  src={permissionShow? icons?.receiverBlue : ''} alt="" onClick={()=>handleActionsWork('reassignment')}/>
          </Box>
        </Box>
        <Box className={classes.boxUserInfo}>
          <Typography className ={classes.title}>Phòng Ban </Typography>
          <Box  className={classes.boxDetail}>
            <Typography>
              {generalInfo?.assign_department
                ? generalInfo?.assign_department
                : ''}
            </Typography>
          </Box>
        </Box>
        <Box className={classes.boxUserInfo}>
          <Typography className ={classes.title}>Deadline</Typography>
          <Box  className={classes.boxDetail}>
            <Typography className={classes.textDeadLine}>
         {convertDatetimeToDateMinutes(processWork?.deadline_date)}
            </Typography>
          </Box>
        </Box>
      </Box>
      </>
      }
      {/* {
                !isGetWorkDetail && !isWorkDetailContent &&
                <Box style={{width:'100%',
                    display:'flex',flexDirection:'column'}}>
                    <Grid item container style={{display:'flex',paddingBottom:10}}>
                        <ItemInformation
                            isUserInfo
                            avatar={generalInfo?.create_by_avatar_url}
                            title="Người gửi"
                            valueText={generalInfo?.created_by_id}
                            department={generalInfo?.author_department_id}
                        />
                         <ItemInformation
                            title="Thời gian giao việc"
                            valueText={convertDatetimeToDateMinutes(processWork?.date_created)}
                        />
                    </Grid>
                    <Grid item container style={{display:'flex',paddingBottom:10  ,justifyContent:'center'}}>
                     
                          <ItemInformation
                            isUserInfo
                            avatar={generalInfo?.user_avatar_url}
                            title="Người nhận"
                            valueText={generalInfo?.user_id}
                            department={generalInfo?.assign_department}
                            handleActions={()=>handleActionsWork('reassignment')}
                            iconActions={permissionShow? icons?.receiverBlue : false}
                        />
                        <ItemInformation
                            title="Deadline"
                            valueText={convertDatetimeToDateMinutes(processWork?.deadline_date)}
                        />
                    </Grid>
                    <Grid item container style={{display:'flex',paddingBottom:10}}>
                       <Box
                       style={{
                        flexBasis: "50%",
                        display: "flex",
                        justifyContent: "center",
                        alignItems: "center",
                       }}
                       >
                        <Tooltip
                            title={'Đề xuất / Phê duyệt SLA'}
                            arrow
                            placement='top-start'
                            TransitionComponent={Zoom}
                        >
                            <ItemInformation
                                titleTooltip={'Đề xuất lại SLA'}
                                title="SLA"
                                valueText={calculateSLA(processWork?.bas_limit_time)}
                                handleActions={()=> processWork?.created_by_id === userInfo?.uid 
                                    ? handleActionsWork('approveSLA') 
                                    : handleActionsWork('changeTimeComplete') }
                                iconActions={icons?.clockBlue}
                            />
                              
                        </Tooltip>
                        </Box>
                        <Box>
                        </Box>
                    </Grid>
                    {/* <Grid item container style={{display:'flex',paddingBottom:10}}>
                        {
                            processWork?.type ==='cms' &&
                        <ItemInformation
                            title="Mức độ bảo mật"
                            valueIcon={icons[statusWork?.security?.icon]}
                        />
                        }
                        <ItemInformation
                            title="Mức độ quan trọng"
                            valueIcon={icons[statusWork?.impact?.icon]}
                        />
                    </Grid> */}
      {/* </Box> */}

      <Box style={{width:'100%',display:'flex',
                alignItems:'center',justifyContent:'center',
                paddingTop:20}}>
                <ProcessLoading
                    isLoading={isGetWorkDetail||isWorkDetailContent}
                />
            </Box>
    </React.Fragment>
  );
};
export default StatusWork;


const styles = {
   
};

const ItemInformation =(props)=>{
    const classes =useStyles();
    // eslint-disable-next-line no-undef
    const {innerWidth} = window;
    const {
        isUserInfo,avatar,department,
        title,valueText,valueIcon, handleActions, iconActions} = props;
    return(
        <Grid 
            md={6} xs={12} item
            style={{
                display:'flex',flexDirection:'column',
            }}>


            <Box style={{
                display:'flex',alignItems: 'center',justifyContent:'center',
                paddingBottom:5}}>

                <Typography style={{
                    fontSize:14,fontWeight:'500',
                    color:colors?.cloudGray,
                    paddingRight:10
                }}>
                    {title}
                </Typography>
                {
                    iconActions &&
                    <img style={{
                        width:18,height:20,cursor:'pointer'
                    }} src={iconActions}
                         onClick={handleActions}
                    />

                }

            </Box>
            {
                isUserInfo ?
                    <Box className={classes.detailUser}>
                        <img style={{
                            width:30,height:30, borderRadius:'50%' 
                        }}
                        src={avatar ? 
                            `data:image/jpeg;base64,${avatar}`
                            :images?.avatarDefault}
                        />
                        <Box style={{
                            display:'flex',paddingLeft:10,
                            flexDirection:'column'
                        }}>
                            <Typography style={{
                                fontSize:14,fontWeight:'400',
                                color:colors?.black
                            }}>
                                {valueText}
                            </Typography>
                            <Typography style={{
                                fontSize:12,fontWeight:'400',
                                color:colors?.cloudGray
                            }}>
                                {department}
                            </Typography>
                        </Box>
                    </Box>
                    :
                    <Box
                        style={{
                            display:'flex',alignItems:'center',justifyContent:'center'
                        }}
                    >
                        <Typography style={{
                            fontSize:16,
                            fontWeightL:'400',color:colors?.black
                        }}>
                            {valueText}
                        </Typography>
                        <Box style={{
                            display:'flex',alignItems:'center',justifyContent:'center'
                        }}>
                            <img 
                                style={{
                                    height:20,width:'auto'
                                }}
                                src={valueIcon}
                            />
                        </Box>
                    </Box>
            }

        </Grid>
    );
};