import * as React from 'react';
import PageComponent from '@helpers/PageComponent';
import { useHistory } from 'react-router-dom';
import {PATH_ROUTE} from '@constants/pathRoute';
import {
    Box, Card,
    CardContent, Grid,
    Divider
} from '@material-ui/core';

import SummaryComponent from '@helpers/SummaryComponent';
import WorkSummary from '@helpers/WorkSummary';
import BoxColor from '@helpers/BoxColor';
import WaitingRateComponent from '@helpers/WaitingRate';
import CircularProgress from '@material-ui/core/CircularProgress';
import useStyles from './styles';
import ReviewRateComponent from '@helpers/Review';
import {useSelector} from 'react-redux';

export default function Summary(props) {
    const {dataWorkStatistical,  dateType} =props;
    const classes = useStyles();
    const history = useHistory();
    const listWaitingRate = useSelector(state=>state?.work?.dataListWaitingRate);
    const {handleClickOpenDialogReview,getValueRangeDate, onClickWorkRate, getWordRateId, } = props;
    const [open, setOpen] = React.useState(false);
    const handleClickOpen = () => {
        setOpen(true);
    };
    const handleClose = () => {
        setOpen(false);
    };
    const GoToBusinessWaitPage = (event) => {
        history.push(PATH_ROUTE.businessAwaitReview);
    };
    return(
        <Box className={classes.blockLeft}>
            <SummaryComponent
                titleRight='CV đã hoàn thành'
                titleLeft='Tuần'
                eleType='select'
                defaultValueSelect='Week'
                fontCustomer={16}
                getValueRangeDate={getValueRangeDate}
                componentChildren={dataWorkStatistical ?
                    <>
                        <WorkSummary 
                            noHeader
                            eleType='comboPercentage'
                            titleRight='Số lượng công việc'
                            type='chart'
                            dataWorkStatistical={dataWorkStatistical}
                            titleLeft={
                                <BoxColor
                                    valueRight={35}
                                    // valueLeft={'0.15'}
                                    fontCustomer={30}
                                    valueType='Up'
                                /> 
                            }
                        />
                        <WorkSummary 
                            noHeader
                            eleType='link'
                            titleRight='Đánh giá công việc'
                            titleLeft={
                                <Box onClick={handleClickOpen}>
                                    xem chi tiết
                                </Box>
                            }
                            onClick={handleClickOpen}
                            type='rating'
                            componentChildren={
                                <ReviewRateComponent 
                                    openDialog={open}
                                    onCloseDialog={handleClose}
                                    dateType={dateType}
                                />
                            }
                        />
                    </> :  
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
            />
            <Box className={classes.blockLeftWaitingRate}>
                <SummaryComponent
                    titleRight='Chờ đánh giá'
                    titleLeft='Xem tất cả'
                    eleType='link'
                    onClick={GoToBusinessWaitPage}
                    fontCustomer={16}
                    componentChildren={
                        <WaitingRateComponent
                            getWordRateId={getWordRateId}
                            listWaitingRate={listWaitingRate}
                            handleClickOpenDialogReview={handleClickOpenDialogReview} 
                        />      
                    }
                />
            </Box>
        </Box>
    );
}