import * as React from 'react';
import {
    Box, Card,Zoom, Typography ,Tooltip,
    CardContent, Grid,Collapse, Tabs, Tab
} from '@material-ui/core';
import { icons ,images} from '@assets/index';

import PageComponent from '@helpers/PageComponent';
import BreadcrumbComponent from './BreadcrumbComponent';
import DefaultProcess from './defaultProcess';
import ItemProcess from './itemProcess';
import useStyles from './styles';
import pieceIcon from '@assets/icon/pieceIcon.svg';
import ListWorkPaticipation from '@helpers/ListWorkParticipation';
import LinearProgressWithLabel from '@helpers/ProcessWithLabel';

import titleJoinProject from '@assets/icon/titleJoinProject.svg';
import totalJoinProject from '@assets/icon/totalJoinProject.svg';
import { convertTimeStampUTCToLocal } from '@constants/shared';

function ListProjectTaskComponent(props) {
    const {dataListProjectTask, filter, pagination, dataProjectTask,
        handleChangeFilter} = props;
    const {
        process,
        name_project,
        avatar_employee,
        count_all_rq, 
        count_rq_done,
        count_rq_impact,
        count_rq_urgency,
        count_rq_over_due,
        count_rq_not_done,
        count_all_child_rq,
        estimate_end_date, 
        estimate_start_date,
        count_rq_extremely_impact,
        total_record
    } = dataProjectTask;
    const classes = useStyles();
    const [showDetail, setShowDetail] = React.useState(true);
    const handleClickShow = () =>{
        setShowDetail(!showDetail);
    };
    function a11yProps(index) {
        return {
            id: `scrollable-force-tab-${index}`,
            'aria-controls': `scrollable-force-tabpanel-${index}`,
        };
    }
    return (
        <PageComponent showAll isHiddenFlowY>
            <Box style={{fontSize: 24, fontWeight: 400, color: '#000000'}}>
                {name_project}
            </Box>
            {/* <Box style={{marginTop: 16}}>
                <BreadcrumbComponent/>
            </Box> */}
            <Box className={classes.contentProject}>
                <Box className={classes.FirstBox}>
                    <Box className={classes.insideFirstBox}>
                        <Typography className={classes.titleInsideBox}>Tiến Độ</Typography>
                        <LinearProgressWithLabel value={process}/>
                    </Box>
                    <Box className={classes.insideSecondBox}> 
                        <Typography className={classes.titleInsideBox}>Ngày bắt đầu</Typography>
                        <Typography className={classes.titleSecondInsideBox}>{convertTimeStampUTCToLocal(estimate_start_date, 'DD/MM/YYYY')}</Typography>
                    </Box>
                    <Box className={classes.insideThreeBox}>
                        <Typography className={classes.titleInsideBox}>Ngày kết thúc dự kiến</Typography>
                        <Typography className={classes.titleSecondInsideBox}>{convertTimeStampUTCToLocal(estimate_end_date, 'DD/MM/YYYY')}</Typography>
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
                                !_.isEmpty(avatar_employee) && avatar_employee.map((item,index)=>{
                                    return (
                                        <Tab className={classes.styleTabs}
                                        key={index}
                                            label={
                                                <Tooltip title={item?.user_name}>
                                                    <img className={classes.styleImg} src={ `data:image/jpeg;base64,${item?.create_attachment_url}`}/>
                                                </Tooltip>
                                            } {...a11yProps(index)}
                                             >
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
                            <Typography className={classes.textJoinProject}>{count_all_rq}</Typography>
                        </Box>
                        <Box className={classes.iconTotal}>
                            <img src={totalJoinProject}/>
                            <Typography className={classes.textJoinProject}>{count_all_child_rq}</Typography>
                        </Box>
                    </Box>
                    <Box className={classes.BoxTwo}>
                        <Box className={classes.BoxTextDone}>
                            <Typography className={classes.textBoxTow}>Hoàn thành</Typography>
                            <Typography className={classes.textJoinProject}>{count_rq_done}</Typography>
                        </Box>
                        <Box className={classes.BoxTextNotDone}>
                            <Typography className={classes.textBoxTow}>Chưa hoàn thành</Typography>
                            <Typography className={classes.textJoinProject}>{count_rq_not_done}</Typography>
                        </Box>
                    </Box>
                    <Box className={classes.BoxThree}>
                        <Box className={classes.BoxTextDone}>
                            <Typography className={classes.textBoxTow}>Quá hạn</Typography>
                            <Typography className={classes.textJoinProject} 
                                style={{
                                    color:'#F00606'
                                }}
                            >{count_rq_over_due}</Typography>
                        </Box>
                        <Box className={classes.textBoxImportant}>
                            <Typography className={classes.textBoxTow}>Khẩn</Typography>
                            <Typography className={classes.textJoinProject}
                                style={{
                                    color:'#4A90E2'
                                }}
                            >{count_rq_urgency}</Typography>
                        </Box>
                        <Box className={classes.textBoxVeryImportant}>
                            <Typography className={classes.textBoxTow}>Quan trọng</Typography>
                            <Typography className={classes.textJoinProject}
                                style={{
                                    color:'#007FFF'
                                }}
                            >{count_rq_impact}</Typography>
                        </Box>
                        <Box className={classes.BoxTextNotDone}>
                            <Typography className={classes.textBoxTow}>Rất quan trọng</Typography>
                            <Typography className={classes.textJoinProject}
                                style={{
                                    color:'#999999'
                                }}
                            >{count_rq_extremely_impact}</Typography>
                        </Box>
                    </Box>
                </Box>
            </Box>

            {/* <Box className={classes.workBoxTitle}>
                <Box>
                    <Typography className={classes?.txtUsername}>{name_project}</Typography> 
                </Box>
                <Box display='flex' flexDirection= 'row'>
                    <Tooltip
                        title={'Số lượng công việc'}
                        arrow
                        placement='top-start'
                        TransitionComponent={Zoom}
                    >
                        <Box className={classes?.boxTree}>
                            <img className={classes?.iconsTree}
                                src={icons?.treeIcon}/>
                            <Typography className={classes?.txtTree}>
                                {count_all_rq}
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
                                {count_all_child_rq}
                            </Typography>
                        </Box>
                    </Tooltip>
                </Box>
            </Box> */}
            

            {/* <DefaultProcess
                handleClickShow ={handleClickShow}
                showDetail = {showDetail}/>
            <Collapse in={showDetail} style={{ marginTop: 45}} timeout={800} >
                <Box  className={classes.paper}>
                    <Box className={classes.listBoxProcess}>
                        {
                            dataSample.map((item,index)=>(
                                <React.Fragment key={index}>
                                    <ItemProcess dataSample ={item}/>
                                </React.Fragment>
                            ))
                        }
                    </Box>
                </Box>
            </Collapse> */}
            <ListWorkPaticipation
                dataList={dataListProjectTask}
                pagination={pagination}
                handleChangeFilter={handleChangeFilter}
                isShowPaginate
            />
        </PageComponent>
    );
}
export default ListProjectTaskComponent;