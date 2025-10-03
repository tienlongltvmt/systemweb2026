import React,{useEffect,useState} from 'react';
import useStyles from './styles';
import { Box, Grid,  } from '@material-ui/core';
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
const DetailInfo = (props) => {
    const {
        statusWork,
        dataDetailWork,processWork,
        dataListTask
    } = props;
    const classes = useStyles();
    const [openListTask, setOpenListTask] = React.useState(false);
    const generalInfo = dataDetailWork?.general_info ? dataDetailWork?.general_info : defaultValueGeneral;
    const budgetInfo = dataDetailWork?.budget || [];
    const attributeInfo = dataDetailWork?.attribute || [];
    const isGetWorkDetail = useSelector(state=> state?.work?.status?.isGetWorkDetail);
    const isWorkDetailContent = useSelector(state=> state?.work?.status?.isWorkDetailContent);
    const detailV2 = useSelector(state=> state?.work?.dataWorkDetailV2);
    const handleClickOpenListTask = () => {
        setOpenListTask(true);
    };
    const handleClose = () => {
        setOpenListTask(false);
    };

    const renderAttribute =()=>{
        let property =' ';
        if(attributeInfo && Array.isArray(attributeInfo) &&
        attributeInfo.length>0){
            attributeInfo.map((item)=>{
                property =  property + ' ' +item?.attribute_name + ',';
            });
        }
        const result= property.slice(0,-1);
        return result;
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

    return (
        <React.Fragment>
            <CollapseTaskComponent 
                iconPlus
                actionsRight={!_.isEmpty(dataListTask)}
                title={processWork?.parent_name_request ?
                    processWork?.parent_name_request :  
                    'Thông Tin Chi tiết'} 
                onHandleActionRight ={handleClickOpenListTask}
                dataListTask={dataListTask}
                defaultShow={false}
            >
                {
                    (!isGetWorkDetail && !isWorkDetailContent) &&
                <Box  className={classes.paper}>
                    <Box className={classes?.boxContainerCollapse}>
                        <Grid item container>
                            <ItemInfo
                                title="Nhóm chức năng"
                                valueText={generalInfo?.service_id?.name ? 
                                    `[${generalInfo?.service_id?.code}] ${generalInfo?.service_id?.name}` : ''}
                            />
                            <ItemInfo
                                title="Loại công việc"
                                valueText={generalInfo?.category_id?.name ?
                                    `[${generalInfo?.category_id?.code}] ${generalInfo?.category_id?.name}` : ''}
                            />
                            <ItemInfo
                                title="chức năng nhiệm vụ"
                                valueText={generalInfo?.type_id?.name ? 
                                    `[${generalInfo?.type_id?.code}] ${generalInfo?.type_id?.name}`: ''}
                            />
                        </Grid>
                        <Box style={{ marginTop: 12 }}>
                            <Grid item container>
                                <ItemInfo
                                    title="Phòng ban chủ trì"
                                    valueText={
                                        generalInfo?.s_user_id ? 
                                            generalInfo?.partner_department_id
                                            :
                                            generalInfo?.author_department_id}
                                />
                                <ItemInfo
                                    title="Người chủ trì"
                                    valueText={generalInfo?.s_user_id ?
                                        generalInfo?.s_user_id : generalInfo?.created_by_id }
                                />
                                <ItemInfo
                                    title="Dự án"
                                    valueText={dataDetailWork?.project?.name}
                                />
                            </Grid>
                        </Box>
                    </Box>
                    {
                        attributeInfo && Array.isArray(attributeInfo)&&
                        attributeInfo.length>0 &&
                        <Box className={classes?.boxTypeBudget}>
                            <Grid item container>
                                <ItemInfo
                                    title="Thuộc tính"
                                    valueText={renderAttribute()}
                                />
                                {
                                    attributeInfo.map(item=>(
                                        <ItemInfo
                                            title={item?.attribute_name}
                                            valueText={item?.attribute_value}
                                        />
                                    ))
                                }
                            </Grid>
                        </Box>
                    }
                    {
                        budgetInfo && budgetInfo.map(item =>(
                            <React.Fragment>
                                <Box className={classes?.boxTypeBudget}>
                                    <Grid item container>
                                        <ItemInfo
                                            title="Loại ngân sách"
                                            valueText={''}
                                        />
                                        <ItemInfo
                                            title="Nội dung ngân sách"
                                            valueText={item?.short_name}
                                        /> 
                                    </Grid>
                                </Box>
                                <Box className={classes?.boxBudget}>
                                    <Box >
                                        <Grid item container>
                                            <ItemInfo
                                                title="Đơn vị nhận ngân sách"
                                                valueText={item?.fund_center_name}
                                            />
                                            <ItemInfo
                                                title="Nhóm phí"
                                                valueText={item?.commitment_group_name}
                                            /> 
                                            <ItemInfo
                                                title="Giá trị ngân sách"
                                                valueText={convertFormatMoney(item?.budget_amount)}
                                            /> 
                                        </Grid>
                                    </Box>
                                    <Box style={{ marginTop: 12 }}>
                                        <Grid item container>
                                            <ItemInfo
                                                title="Giá trị tạm ứng"
                                                valueText={convertFormatMoney(item?.advance_amount)}
                                            />
                                            <ItemInfo
                                                title="Giá trị còn lại"
                                                valueText={convertFormatMoney(item?.residual_amount)}
                                            /> 
                                        </Grid>
                                    </Box>
                                </Box>
                            </React.Fragment>
                        ))
                    }
                </Box>
                }
            </CollapseTaskComponent>
        </React.Fragment>
    );
};

export default DetailInfo;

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