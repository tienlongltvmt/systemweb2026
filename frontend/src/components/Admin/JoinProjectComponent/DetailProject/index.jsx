import React from 'react';
import iconRight from '@assets/icon/iconRight.svg';
import ProcessDetailProject from '@helpers/ProcessDetailProject.jsx/index.jsx';
import { Box, Grid, Typography } from '@material-ui/core';
import * as _ from 'lodash';
import { useHistory } from 'react-router-dom';
import {PATH_ROUTE} from '@constants/pathRoute';
import LinearProgressWithLabel from '@helpers/ProcessWithLabel';

import Tabs from '@material-ui/core/Tabs';
import Tab from '@material-ui/core/Tab';
import titleJoinProject from '@assets/icon/titleJoinProject.svg';
import totalJoinProject from '@assets/icon/totalJoinProject.svg';
import ListWork,{ItemWork} from '@helpers/ListWork';
import useStyles from './styles';
import ListProjectInfo from '@helpers/ListProjectInfo';
import Tooltip from '@material-ui/core/Tooltip';
import { convertTimeStampUTCToLocal } from '@constants/shared';

const DetailProjectComponent = (props) => {
    const classes = useStyles();
    const {dataListProjectInfo, handleClickTask, pagination,
        handleChangeFilter} = props;
    const history = useHistory();

    function a11yProps(index) {
        return {
            id: `scrollable-force-tab-${index}`,
            'aria-controls': `scrollable-force-tabpanel-${index}`,
        };
    }
      
    const handleClickDetailProcess = (item)=>{
        history.push(PATH_ROUTE.detailProcess);
    };
    const arrayEmployee = dataListProjectInfo?.avatar_employee;
    return (
        <Box >
            <Box className={classes.titleProject}>
                {dataListProjectInfo?.name_request || ''}
            </Box>
            <Box className={classes.contentProject}>
                <Box className={classes.FirstBox}>
                    <Box className={classes.insideFirstBox}>
                        <Typography className={classes.titleInsideBox}>Tiến Độ</Typography>
                        <LinearProgressWithLabel value={dataListProjectInfo?.process || 0}/>
                    </Box>
                    <Box className={classes.insideSecondBox}> 
                        <Typography className={classes.titleInsideBox}>Ngày bắt đầu</Typography>
                        <Typography className={classes.titleSecondInsideBox}>{dataListProjectInfo?.estimate_start_date ? convertTimeStampUTCToLocal(dataListProjectInfo.estimate_start_date, 'DD/MM/YYYY') : ''}</Typography>
                    </Box>
                    <Box className={classes.insideThreeBox}>
                        <Typography className={classes.titleInsideBox}>Ngày kết thúc dự kiến</Typography>
                        <Typography className={classes.titleSecondInsideBox}>{dataListProjectInfo?.estimate_end_date ? convertTimeStampUTCToLocal(dataListProjectInfo.estimate_end_date, 'DD/MM/YYYY') : ''}</Typography>
                    </Box>
                    <Box className={classes.insideFourBox}>
                        <Tabs
                            // value={value}
                            // onChange={handleChange}
                            variant="scrollable"
                            scrollButtons="on"
                            indicatorColor="primary"
                            textColor="primary"
                            aria-label="scrollable force tabs example"
                        >
                            {
                                arrayEmployee && arrayEmployee.map((item,index)=>{
                                    return (
                                        <Tab className={classes.styleTabs}
                                            label={
                                                <Tooltip title={item?.user_name}>
                                                    <img className={classes.styleImg} src={ `data:image/jpeg;base64,${item?.create_attachment_url}`}/>
                                                </Tooltip>
                                            } {...a11yProps(index)} >
                                        </Tab>
                                    );
                                })
                            }
                            
                        </Tabs>
                    </Box>
                </Box>
                <Box className={classes.insideEndBox}>
                    <Box className={classes.BoxOne}>
                        <Box className={classes.iconTitle}>
                            <img src={titleJoinProject}/>
                            <Typography className={classes.textJoinProject}>{dataListProjectInfo?.count_project_child}</Typography>
                        </Box>
                        <Box className={classes.iconTotal}>
                            <img src={totalJoinProject}/>
                            <Typography className={classes.textJoinProject}>{dataListProjectInfo?.count_all_rq}</Typography>
                        </Box>
                    </Box>
                    <Box className={classes.BoxTwo}>
                        <Box className={classes.BoxTextDone}>
                            <Typography className={classes.textBoxTow}>Hoàn thành</Typography>
                            <Typography className={classes.textJoinProject}>{dataListProjectInfo?.count_request_done}</Typography>
                        </Box>
                        <Box className={classes.BoxTextNotDone}>
                            <Typography className={classes.textBoxTow}>Chưa hoàn thành</Typography>
                            <Typography className={classes.textJoinProject}>{dataListProjectInfo?.count_request_not_done}</Typography>
                        </Box>
                    </Box>
                    <Box className={classes.BoxThree}>
                        <Box className={classes.BoxTextDone}>
                            <Typography className={classes.textBoxTow}>Quá hạn</Typography>
                            <Typography className={classes.textJoinProject} 
                                style={{
                                    color:'#F00606'
                                }}
                            >{dataListProjectInfo?.count_rq_over_due}</Typography>
                        </Box>
                        <Box className={classes.textBoxImportant}>
                            <Typography className={classes.textBoxTow}>Khẩn</Typography>
                            <Typography className={classes.textJoinProject}
                                style={{
                                    color:'#4A90E2'
                                }}
                            >{dataListProjectInfo?.count_rq_urgency}</Typography>
                        </Box>
                        <Box className={classes.textBoxVeryImportant}>
                            <Typography className={classes.textBoxTow}>Quan trọng</Typography>
                            <Typography className={classes.textJoinProject}
                                style={{
                                    color:'#007FFF'
                                }}
                            >{dataListProjectInfo?.count_rq_impact}</Typography>
                        </Box>
                        <Box className={classes.BoxTextNotDone}>
                            <Typography className={classes.textBoxTow}>Rất quan trọng</Typography>
                            <Typography className={classes.textJoinProject}
                                style={{
                                    color:'#999999'
                                }}
                            >{dataListProjectInfo?.count_rq_extremely_impact}</Typography>
                        </Box>
                    </Box>
                </Box>
            </Box>
            {/* *** process detail Project*** */}
            <Box className={classes.listBoxProcess}>
                <ListProjectInfo
                    dataList={dataListProjectInfo?.list_project}
                    pagination={pagination}
                    handleChangeFilter={handleChangeFilter}
                    isShowPaginate
                    handleClickTask={handleClickTask}
                />
            </Box>
        </Box>
    );
};

export default DetailProjectComponent;