import React from 'react';

import useStyles from './styles';
import {PATH_ROUTE} from '@constants/pathRoute';
import { Box, Grid,  Typography ,Tooltip,Zoom, SvgIcon} from '@material-ui/core';
import {useHistory} from 'react-router';
import {calculateSLA,showStatusWork,convertDatetimeToDateMinutes,
    convertDatetimeToDate} from '@commons/utils';
import {CollapseTaskComponent,ProcessLoading} from '@helpers/index';
import {icons,images} from '@assets';
import {colors} from '@constants/colors';
import {useSelector} from 'react-redux';
import { getUserInfoAruze} from '@commons/storage';
import { TreeItem, TreeView } from '@material-ui/lab';
import { styled } from '@material-ui/styles';
// import TreeItem, { treeItemClasses } from "@mui/lab/TreeItem";

const StyledTreeItem = styled(TreeItem)`
  margin-bottom: 16px

`
  ;


function ActionDetailBusiness(props) {
    const {subTaskWork,handleChangeCreateSubtask, detailWorkV2 , listSubTaskSort, typeDetail} = props;
    const classes = useStyles();
    const isGetWorkDetail = useSelector(state=> state?.work?.status?.isGetWorkDetail);
    const history = useHistory();
    const userLogged = getUserInfoAruze()?.uid;

    const changePageSubTask=(request_id,flag_approved,code_request)=>{
        if (request_id) {
            if(!flag_approved){
                return history.push({pathname: `${PATH_ROUTE.detailRequestNew}/${request_id}`, state:{code_request}});
            }else{
                return history.push({pathname: `${PATH_ROUTE.detailRequestNew}/${request_id}`});
            }
        }
    };

    function MinusSquare(props) {
        return (
          <SvgIcon fontSize="inherit" style={{ width: 14, height: 14 }} {...props}>
            {/* tslint:disable-next-line: max-line-length */}
            <path d="M22.047 22.074v0 0-20.147 0h-20.12v0 20.147 0h20.12zM22.047 24h-20.12q-.803 0-1.365-.562t-.562-1.365v-20.147q0-.776.562-1.351t1.365-.575h20.147q.776 0 1.351.575t.575 1.351v20.147q0 .803-.575 1.365t-1.378.562v0zM17.873 11.023h-11.826q-.375 0-.669.281t-.294.682v0q0 .401.294 .682t.669.281h11.826q.375 0 .669-.281t.294-.682v0q0-.401-.294-.682t-.669-.281z" />
          </SvgIcon>
        );
      }
      
      function PlusSquare(props) {
        return (
          <SvgIcon fontSize="inherit" style={{ width: 14, height: 14 }} {...props}>
            {/* tslint:disable-next-line: max-line-length */}
            <path d="M22.047 22.074v0 0-20.147 0h-20.12v0 20.147 0h20.12zM22.047 24h-20.12q-.803 0-1.365-.562t-.562-1.365v-20.147q0-.776.562-1.351t1.365-.575h20.147q.776 0 1.351.575t.575 1.351v20.147q0 .803-.575 1.365t-1.378.562v0zM17.873 12.977h-4.923v4.896q0 .401-.281.682t-.682.281v0q-.375 0-.669-.281t-.294-.682v-4.896h-4.923q-.401 0-.682-.294t-.281-.669v0q0-.401.281-.682t.682-.281h4.923v-4.896q0-.401.294-.682t.669-.281v0q.401 0 .682.281t.281.682v4.896h4.923q.401 0 .682.281t.281.682v0q0 .375-.281.669t-.682.294z" />
          </SvgIcon>
        );
      }
    return(
        <CollapseTaskComponent
            title="Tác vụ"
            defaultShow={true}
            actionsRight
            titleActions='Tạo tác vụ'
            onHandleActionRight ={handleChangeCreateSubtask}
        >    
            <TreeView
                aria-label="customized"
                defaultExpanded={["1"]}
                defaultCollapseIcon={<MinusSquare />}
                defaultExpandIcon={<PlusSquare />}
                // defaultEndIcon={<CloseSquare />}
                sx={{ height: 264, 
                    flexGrow: 1,
                     maxWidth: 400, 
                     overflowY: "auto",
                     background: '#fff !important' }}
                >
                 {listSubTaskSort.length > 0 ? listSubTaskSort.map((itemParent, index) => (
                  <StyledTreeItem 
                    nodeId={index + 1} 
                    label={<div 
                    style={{fontSize: 16, color: 'black', fontWeight: '500'}}>
                        {itemParent?.name}
                    </div>}
                    classes={classes.treeItem}
                  >
                    <div style={{marginTop: 16}}>

                     {itemParent?.listSubTask.sort((a, b) => a.step - b.step)?.map((item, key) => {
                        return  <Box className={classes.boxProcessSecond}>
                            <Box style={{display:'flex',alignItems:'center'}}>
                                <Typography className={classes.subTitle}
                                    onClick={()=>changePageSubTask(item?.id,item?.flag_approved,item?.name)}>
                                    {item?.name_request}
                                </Typography>
                            </Box>
                            <Box className={classes.boxRightAction}>
                                <Grid xs={12} md={12} container direction="row"  alignItems="center" 
                                    justifyContent='space-between'
                                >
                                    <Grid  xs={10} container
                                        direction="row" alignItems="center"  >
                                             
                                        <Box className={classes?.boxAlignCenRow}>
                                        <Grid item xs={3}>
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
                                                        {item?.deadline_date}
                                                    </Typography>
                                                </Box>
                                            </Tooltip>
                                        </Grid>
                                        <Grid item xs={1} style={{marginRight:4}}>
                                            <Tooltip
                                                title={'SLA'}
                                                arrow
                                                placement='top-start'
                                                TransitionComponent={Zoom}
                                            >
                                                <Box className={classes?.boxIconValue} style={{width: 48}}>
                                                    <img className={classes?.iconClock}
                                                        src={icons?.iconClock}/>
                                                    <Typography className={classes?.txtClock}>
                                                        {calculateSLA(item?.bas_limit_time)}
                                                    </Typography>
                                                </Box>
                                            </Tooltip>
                                        </Grid>
                                        <Grid item xs={3}>
                                            <Tooltip
                                                title={<ShowToolTipInfo
                                                    name={item?.user_name}
                                                    departmentName={item?.assign_department_name}
                                                    phone={item?.mobile_phone_user}
                                                    email={item?.work_email_user}
                                                />}
                                                arrow
                                                placement="bottom"
                                                TransitionComponent={Zoom}
                                            >
                                                <Box className={classes?.boxIconValue}>
                                                    <img
                                                        className={classes?.avatarStyle}
                                                        src={item?.user_avatar_url?
                                                            `data:image/jpeg;base64,${item?.user_avatar_url}`:
                                                            images?.avatarDefault
                                                        }/> 
                                                    <Typography className={classes?.txtUsername}>{item?.user?.name}</Typography> 
                                                </Box>
                                            </Tooltip>
                                        </Grid>
                                        <Grid item xs={5} style={{display:'flex',alignItems:'center',justifyContent:'flex-start',paddingLeft: 40}}>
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
                                                        {item?.assign_department?.name}
                                                    </Typography>
                                                </Box>
                                            </Tooltip>
                                        </Grid>
                                        </Box>
                                    </Grid>
                                    <div className={classes.boxStatus}> 
                                    <Box className={classes?.boxStatusWork}
                                        style={{backgroundColor:showStatusWork({...item,userLogged})?.color}}
                                    >
                                        <Typography className={classes?.titleStatus}>
                                            {showStatusWork({...item,userLogged})?.label}</Typography>
                                    </Box>
                                    </div> 
                                </Grid>
                            </Box>
                        </Box>
                     })}
                    </div>
                </StyledTreeItem>)) : <div></div>
                }
                
                </TreeView> 
                    
          
            {
                !isGetWorkDetail && subTaskWork && subTaskWork.length==0 &&
                <Box style={{width:'100%',display:'flex',
                    alignItems:'center',justifyContent:'center',
                    paddingTop:20}}>
                    <Typography style={{
                        fontSize:12,fontWeight:'500',
                        color:colors?.skyGray
                    }}>Không có dữ liệu tác vụ</Typography>
                </Box>
            }
            <Box style={{width:'100%',display:'flex',
                alignItems:'center',justifyContent:'center',
                paddingTop:20}}>
                <ProcessLoading
                    isLoading={isGetWorkDetail}
                />
            </Box>
        </CollapseTaskComponent>
    );
}
export default ActionDetailBusiness;

const ItemInfo =(props)=>{
    const {icon,value,md , isAvatar} =props;
    const classes = useStyles();
    // eslint-disable-next-line no-undef
    const {innerWidth} = window;
    return(
        <Grid md={md} style={{
            display:'flex',alignItems:'center',
            flexDirection:innerWidth<1025 ? 'column' : 'row',
            paddingRight:10,
        }}>
            <img src={isAvatar ? 
                `data:image/jpeg;base64,${icon}`
                : icon} alt=""
            style={isAvatar ?{width:20, height:20,borderRadius:'50%'} 
                :{ width:14, height:14 }} />
            <Typography className={classes.titleLeft}>
                {value}
            </Typography>
        </Grid>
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