import React,{useEffect,useState} from 'react';
import useStyles from './styles';
import { Box, Collapse, Divider, Grid, LinearProgress, Paper, TextField, Typography } from '@material-ui/core';
import {CollapseTaskComponent,ProcessLoading} from '@helpers/index';
import ListTaskComponent from '@helpers/ListTask';
import PercentBar from '../PercentBarComponent';
import {colors} from '@constants/colors';
import {
    convertFormatMoney,showIconImpact,showIconUrgency,
    showIconSecurity,
} from '@commons/utils';
import {useDispatch,useSelector} from 'react-redux';
import * as workActions from '@services/actions/work';
import ButtonAccept from '@helpers/GroupButton/ButtonAccept';
import ButtonOutLine from '@helpers/GroupButton/ButtonOutLine';
import { getUserInfoAruze } from '@commons/storage';
import { useHistory, useParams } from 'react-router';
import { PATH_ROUTE } from '@constants/pathRoute';

const defaultValueGeneral = {
    service_id: {
        code: '',
        name: ''
    },
    category_id: {
        code: '',
        name: ''
    },
    type_id: {
        code: '',
        name: ''
    },
    user_id: '',
    impact_id: '',
    s_user_id: '',
    hr_rate_id: '',
    reason_id: '',
    note: '',
    author_department_id: '',
    assign_department: '',
    partner_department_id: '',
    created_by_id:''
};
const InfoDetailComponent = (props) => {
    const {
        statusWork,
        dataDetailWork,processWork,
        dataListTask
    } = props;
    const classes = useStyles();
    const dataDetailApprovedInfo = useSelector(state=>state?.work?.dataDetailApprovedInfo);
    const [openListTask, setOpenListTask] = React.useState(false);
    const attributeInfo = dataDetailWork?.attribute || [];
    const isGetWorkDetail = useSelector(state=> state?.work?.status?.isGetWorkDetail);
    const isLoading = useSelector(state=> state?.work?.status?.isLoading);
    const detailV2 = useSelector(state=> state?.work?.dataWorkDetailV2);
    const handleClickOpenListTask = () => {
        setOpenListTask(true);
    };
    const handleClose = () => {
        setOpenListTask(false);
    };
    const history = useHistory();
    const emailUser =getUserInfoAruze()?.login;
    const dispatch = useDispatch();
    const { id } = useParams()
    const handleBypassRejection = () =>{
        const {actionBypassRejection} = workActions
        const payload = {
            login:emailUser,
            request_id:id
        }
        dispatch(actionBypassRejection(payload))
    }

    const styleCustomSubmit = {
        button: {
          background: '#FFFFFF',
          border: '1px solid #4C8BFF',
          height: 32,
          width: 96,
          padding: '0 !important',
        },
        title: {
          color: '#4C8BFF',
        },
      };

    const styleCustom={
        button:{
            border:'1px solid  #4C8BFF',
            height: 32,
            padding: '0 !important',
        },
        title:{
            color: "#4C8BFF"
        }
    }

    const handleChangeEditPage = () => {
        history.push({ pathname: `${PATH_ROUTE.newCreateProfile}/${id}` });
      };
    return (
        <React.Fragment>
            {
                (!isGetWorkDetail && !isLoading) &&
                <PercentBar
                    state={dataDetailApprovedInfo?.state}
                    previousState={dataDetailApprovedInfo?.previous_state}
                    nextState={dataDetailApprovedInfo?.next_state}
                    percent={dataDetailApprovedInfo?.process}
                />
            }
            <CollapseTaskComponent 
                iconPlus
                actionsRight={!_.isEmpty(dataListTask)}
                title={dataDetailApprovedInfo?.parent_name_request ?
                    dataDetailApprovedInfo?.parent_name_request :  
                    'Thông Tin Chi tiết'}
                onHandleActionRight ={handleClickOpenListTask}
                dataListTask={dataListTask}
                defaultShow={false}
            >
            </CollapseTaskComponent>
            <Box style={{width:'100%',display:'flex',
                alignItems:'center',justifyContent:'center',
                paddingTop:20}}>
                <ProcessLoading
                    isLoading={isGetWorkDetail||isLoading}
                />
            </Box>
        </React.Fragment>
    );
};

export default InfoDetailComponent;

const ItemInfo =(props)=>{
    const {title,valueText}= props;
    const classes=useStyles();
    return(
        <Grid md={4} xs={12} item>
            <Box className={classes.titleItem}>
                {title}
            </Box>
            <Box className={classes.contentItem}>
                {valueText}             
            </Box>
        </Grid>
    );
};