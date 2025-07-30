import * as React from 'react';
import {
    Box, Card,
    CardContent, Grid
} from '@material-ui/core';
import PageComponent from '@helpers/PageComponent';
import BusinessPersonal from './BusinessPersonal';
import BusinessDepartment from './BusinessDepartment/index';
import Summary from './Summary';
import SLAPersonal from './SLAPersonal';
import ReviewRateComponent from '@helpers/Review';
import CircularProgress from '@material-ui/core/CircularProgress';
import useStyles from './styles';

function DashBoardComponent(props) {
    const {openDialogReview,handleCloseDialogReview, handleClickOpenDialogReview,handleChange,
        ChangePageDetail, handleCloneWork,dataListEmployee,dataWorkStatistical,time,
        paginationReceived,paginationCreated,handleChangeFilterWork,getValueRangeDateBussiness,
        dataListReceiveWork,dataListCreatedWork,handleChangeTabWork,filterWork,getValueRangeDate,
        getWordRateId, onClickWorkRate,dataWorkDepartment,setStatisticlaQuality,
        getInfoSLA,submitChangeSLA,defaultFirstTime,checkStartRate,dateType,handleSelectDepartment
        ,filterStaff,handleFilterStaff,handleSearchData,getConcurentltDepartment,handleSearch,
        ...otherProps
    } = props;
    const classes = useStyles();
    return (
        <React.Fragment>
            <PageComponent
                data={dataListReceiveWork}
            >
                <div className={classes.blockContainer}>
                    <div className={classes.BoxLeft}>
                        <BusinessPersonal 
                            filterWork={filterWork}
                            handleCloneWork={handleCloneWork}
                            ChangePageDetail={ChangePageDetail}
                            dataListReceiveWork={dataListReceiveWork}
                            dataListCreatedWork={dataListCreatedWork}
                            handleChangeFilterWork={handleChangeFilterWork}
                            getInfoSLA={getInfoSLA}
                            submitChangeSLA={submitChangeSLA}
                            handleSearchData={handleSearchData}
                            handleSearch={handleSearch}
                        />
                        <BusinessDepartment 
                            getValueRangeDateBussiness={getValueRangeDateBussiness}
                            dataWorkDepartment={dataWorkDepartment}
                            handleFilterStaff={handleFilterStaff}
                            getConcurentltDepartment={getConcurentltDepartment}
                            handleSelectDepartment={handleSelectDepartment}
                            filterStaff={filterStaff}
                            defaultFirstTime={defaultFirstTime}
                        />
                    </div>
                    <div className={classes.BoxRight}>
                        <Summary
                            onClickWorkRate={onClickWorkRate}
                            handleClickOpenDialogReview={handleClickOpenDialogReview}
                            getValueRangeDate={getValueRangeDate}
                            getWordRateId={getWordRateId}
                            dataWorkStatistical={dataWorkStatistical}
                            dateType={dateType}
                        />
                    </div>
                </div>
            </PageComponent>
            <ReviewRateComponent
                openDialog={openDialogReview}
                onCloseDialog={handleCloseDialogReview}
                // getStatisticalDetail={getStatisticalDetail}
                checkStartRate={checkStartRate}
            />
        </React.Fragment>
    );
}
export default DashBoardComponent;