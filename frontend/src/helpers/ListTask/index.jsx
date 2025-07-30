import React from 'react';
import { colors } from '@constants/colors';
import { Box, Button, Grid, Divider,
} from '@material-ui/core';
import {Timeline, TimelineItem, TimelineSeparator, TimelineConnector, TimelineContent, TimelineDot } from '@material-ui/lab';
import useStyles from './styles';
import { compose } from 'redux';
import { memo } from 'react';
import DialogComponent from '@helpers/DialogComponent';
import circleRoundIcon from '@assets/icon/circleRoundIcon.svg';
import ListSubTask from '../ListSubTask';
import { connect,useSelector, useDispatch } from 'react-redux';
import { LoadingHelper } from '..';

const ListTaskComponent = (props) => {
    const classes = useStyles();
    const { openDialog, dialogTitle, onCloseDialog, noFillColor, dataList, listTask, isShowStatus } = props;
    const taskStatus = useSelector(state => state.task.status);
    const {isLoading} = taskStatus;
    return (
        <>
            <LoadingHelper
                openDialog={openDialog && isLoading}
            />
            <DialogComponent
                openDialog={openDialog}
                dialogTitle="Luồng xử lý"
                onCloseDialog={onCloseDialog}
                onClickSave={onCloseDialog}
                actionExit
                {...props}
            >
                {
                    <Box className={classes.container}>
                        <Timeline align="left" className={classes.timeLine}>
                            {
                                _.isEmpty(listTask) ?  
                                    <Box textAlign='center' fontSize={18} fontWeight={600}>Không có luồng xử lý xem trước</Box>
                                    :(
                                        listTask.map((task, index) => (
                                            <TimelineItem>
                                                <TimelineSeparator>
                                                    <img src={circleRoundIcon} alt=""/>
                                                    {(listTask.length -1 !== index) && <TimelineConnector />}
                                                </TimelineSeparator>
                                                <Box className={classes.listWork}>
                                                    <Box className={classes.title}>{task?.state}</Box>
                                                    <Box className={classes.timeLineContent}>
                                                        <ListSubTask
                                                            dataList={task?.groupState}
                                                            noFillColor={true}
                                                            limit={5}
                                                            isShowStatus={isShowStatus}
                                                        />
                                                    </Box>
                                                </Box>
                                            </TimelineItem>
                                        ))
                                    ) 
                            }
                        </Timeline>
                    </Box>
                }
            </DialogComponent>
        </>
    );
};
export default compose(
    memo,
)(ListTaskComponent);