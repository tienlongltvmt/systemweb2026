import React,{useEffect,useState} from 'react';
import useStyles from './styles';
import { Box, Collapse, Divider, Grid, LinearProgress, Paper, TextField, Typography } from '@material-ui/core';
import {CollapseTaskComponent,ProcessLoading} from '@helpers';
import {colors} from '@constants/colors';
import {
    convertFormatMoney,calculateSLA,
    convertDatetimeToDateMinutes,
} from '@commons/utils';
import {useSelector} from 'react-redux';
import ButtonAccept from '@helpers/GroupButton/ButtonAccept';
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
const DetailInformationWork = (props) => {
    const {
        dataDetailWork,
    } = props;
    const classes = useStyles();
    const generalInfo = dataDetailWork?.general_info ? dataDetailWork?.general_info : defaultValueGeneral;
    const budgetInfo = dataDetailWork?.fund_lines || [];
    const { id } = useParams();
    const history = useHistory();
    const processWork = useSelector(state=>state?.work?.dataWorkDetail);
    const attributeInfo = dataDetailWork?.attribute || [];
    const isGetWorkDetail = useSelector(state=> state?.work?.status?.isGetWorkDetail);
    const isLoading = useSelector(state=> state?.work?.status?.isLoading);
    const dataDetailApprovedInfo = useSelector(state=>state?.work?.dataDetailApprovedInfo);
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

    const handleChangeEditPage = () => {
        history.push({ pathname: PATH_ROUTE.newCreateProfile, state: { id } });
      };
    return (
        <React.Fragment>
            <CollapseTaskComponent 
                title="Thông tin chi tiết" 
                defaultShow={true}
            >
                {
                    !isGetWorkDetail && !isLoading &&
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
                                title="Chức năng nhiệm vụ"
                                valueText={generalInfo?.type_id?.name ? 
                                    `[${generalInfo?.type_id?.code}] ${generalInfo?.type_id?.name}`: ''}
                            />
                        </Grid>
                        <Box style={{ marginTop: 12 }}>
                            <Grid item container>
                                <ItemInfo
                                    title="Đơn vị trình"
                                    valueText={generalInfo?.author_department_id}
                                />
                                <ItemInfo
                                    title="Người trình"
                                    valueText={generalInfo?.s_user_id}
                                />
                                <ItemInfo
                                    title="Phòng ban chủ trì"
                                    valueText={generalInfo?.author_department_id}
                                />
                            </Grid>
                        </Box>
                        <Box style={{ marginTop: 12 }}>
                            <Grid item container>
                                <ItemInfo
                                    title="Người chủ trì"
                                    valueText={generalInfo?.s_user_id ?
                                        generalInfo?.s_user_id : generalInfo?.created_by_id }
                                />
                                <ItemInfo
                                    title="Phòng ban thực hiện"
                                    valueText={generalInfo?.assign_department}
                                />
                                <ItemInfo
                                    title="Người thực hiện"
                                    valueText={generalInfo?.user_id}
                                />
                            </Grid>
                        </Box>
                        <Box style={{ marginTop: 12 }}>
                            <Grid item container>
                                <ItemInfo
                                    title="Thời gian giao việc"
                                    valueText={convertDatetimeToDateMinutes(dataDetailApprovedInfo?.date_created)}
                                />
                                <ItemInfo
                                    title="Deadline"
                                    valueText={convertDatetimeToDateMinutes(dataDetailApprovedInfo?.deadline_date)}
                                />
                                <ItemInfo
                                    title="SLA"
                                    valueText={calculateSLA(dataDetailApprovedInfo?.bas_limit_time)}
                                />
                            </Grid>
                        </Box>
                    </Box>
                    {
                        attributeInfo && Array.isArray(attributeInfo)&&
                        attributeInfo.length>0 &&
                        <Box className={classes?.boxTypeBudget}>
                            <Grid item container>
                                {/* <ItemInfo
                                    title="Thuộc tính"
                                    valueText={renderAttribute()}
                                /> */}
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
                    {processWork && processWork?.short_name && (
                        <Box className={classes?.boxTypeBudget} style={{display:"flex"}}>
                            <Grid item container>
                            <ItemInfo title="Loại ngân sách" valueText={'Bổ sung ngân sách'} />
                            <ItemInfo title="Nội dung ngân sách" valueText={processWork?.short_name} />
                            </Grid>
                            {processWork?.can_edit_fund && <ButtonAccept title={'Chỉnh sửa'} styleCustom={styleCustomSubmit} onClick={handleChangeEditPage} />}
                        </Box>
                    )}
                    {
                        budgetInfo && budgetInfo.map(item =>(
                            <React.Fragment>
                                <Box className={classes?.boxBudget}>
                                    <Box >
                                    <Grid item container>
                                            <ItemInfo
                                                title="Đơn vị nhận ngân sách"
                                                valueText={item?.fund_center_id && item?.fund_center_id?.name ? item?.fund_center_id?.name : '' }
                                            />
                                            <ItemInfo
                                                title="Nhóm phí"
                                                valueText={item?.commitment_group_id  && item?.commitment_group_id?.name?item?.commitment_group_id?.name : ''}
                                            /> 
                                            <ItemInfo
                                                title="Đơn vị chịu chi phí"
                                                valueText={item?.commitment_department_id && item?.commitment_department_id?.name ? item?.commitment_department_id?.name : ''}
                                            /> 
                                        </Grid>
                                    </Box>
                                    <Box style={{ marginTop: 12 }}>
                                        <Grid item container>
                                            <ItemInfo
                                                title="Giá trị ngân sách"
                                                valueText={convertFormatMoney(item?.amount_fund)}
                                            /> 
                                            <ItemInfo
                                                title="Giá trị tạm ứng"
                                                valueText={convertFormatMoney(item?.amount_advance)}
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

export default DetailInformationWork;

const ItemInfo =(props)=>{
    const {title,valueText}= props;
    const classes=useStyles();
    return(
        <Grid md={4} xs={12} item style={{padding:'0px 5px 0px 0px'}}>
            <Box className={classes.titleItem}>
                {title}
            </Box>
            <Box className={classes.contentItem}>
                {valueText}             
            </Box>
        </Grid>
    );
};


const styleCustomSubmit = {
    button: {
      background: '#FFFFFF',
      border: '1px solid #4C8BFF',
      height: 32,
      width: 96,
      padding: "0 !important",
    },
    title: {
      color: '#4C8BFF',
    },
  };
  