import React, { useState, useEffect } from 'react';
import {
    Box, Card,
    CardContent, Divider, Grid
} from '@material-ui/core';
import PaperBusiness from '../PaperBusiness';
import BoxStatus from '../BoxStatus';
import { PaginationComponent, InputSearchComponent } from '@helpers';
import useStyles from './styles';
import ShapePieChart from '@helpers/ShapePieChart';
import { ResponsiveContainer } from 'recharts';
import LabelPieChart from '@helpers/LabelPieChart';
import BoxReview from '@helpers/BoxReview';
import BoxStaffs from '@helpers/BoxStaffs';
import { SelectNoField } from '@helpers';
import { useSelector } from 'react-redux';
import CircularProgress from '@material-ui/core/CircularProgress';
import { ProcessLoading } from '@helpers/index';
import { getUserInfoAruze } from '@commons/storage';
import { images } from '@assets/index';

const data = [
    { name: '41', value: 13, fill: '#007FFF', lineText: 'CV đúng hạn' },
    { name: '9', value: 7, fill: '#C4C4C4', lineText: 'CV quá hạn' },
    { name: '9', value: 5, fill: '#4A90E2', lineText: 'CV quá hạn' },
];

function BusinessDepartment(props) {
    const {
        filterStaff,
        getValueRangeDateBussiness, dataWorkDepartment, defaultFirstTime, getConcurentltDepartment, handleSelectDepartment,
        handleFilterStaff } = props;
    const classes = useStyles();
    const dataListEmployee = useSelector(state => state?.dashboard?.dataListEmployee);
    const totalStaff = useSelector(state => state?.dashboard?.totalStaff);

    const dataChartLeft = [
        { value: dataWorkDepartment.count_rq_not_done_over_due || 0, fill: '#FF0000', lineText: 'CV quá hạn' },
        { value: dataWorkDepartment.count_rq_not_done_enough_due || 0, fill: '#F5F5F5', lineText: 'CV đúng hạn' },
    ];
    const dataChartRight = [
        { value: dataWorkDepartment.count_rq_not_done_urgency || 0, fill: '#4A90E2', lineText: 'CV đúng hạn' },
        {
            value: dataWorkDepartment.count_rq_not_done_usually || 0, fill: '#F5F5F5', lineText: 'CV quá hạn'
        },
    ];
    const isLoadingEmployee = useSelector(state => state?.dashboard?.status?.isLoadingEmployee);
    const dataSelect = []
    getConcurentltDepartment && getConcurentltDepartment.map((item, index) => {
        dataSelect.push({ label: item.department_name, value: item.department_id })
    })
    const userInfoAzure = getUserInfoAruze();
    return (
        <PaperBusiness
            title='Danh mục công việc'
            fontSize='24px'
            showButtonHeader
            data={dataSelect}
            dataDefalt={[{ label: userInfoAzure.department_name, value: userInfoAzure.department_id }]}
            onChangeRageDate={handleSelectDepartment}
        >
            <Divider />
            <Box className={classes.blockWorkDepartment}>
                {dataWorkDepartment ?
                    <>
                    <Box className={classes.boxLeft}>
                        <PaperBusiness
                            title={`Đang xử lý (${(dataWorkDepartment?.count_rq_not_done || 0)})`}
                            width="100%"
                        >
                            <div className={classes.statusContainer}>
                                <Box className={classes.containerStatus}>
                                    <BoxStatus
                                        titleNumber={dataWorkDepartment?.count_rq_not_done_over_due || 0}
                                        colorNumber={
                                            dataWorkDepartment?.count_rq_not_done_over_due && dataWorkDepartment?.count_rq_not_done_over_due > 0 ?
                                            '#FF0000' : '#000000'
                                        }
                                        textNumber='Quá Hạn'
                                        linkRedirect="business-completed"
                                        level="out-of-date"
                                    />
                                </Box>
                                <Box className={classes.containerStatus}>
                                    <BoxStatus
                                        titleNumber={dataWorkDepartment?.count_rq_not_done_urgency || 0}
                                        colorNumber='#000000'
                                        textNumber='Khẩn cấp'
                                        linkRedirect="business-completed"
                                        level="urgent"
                                    />
                                </Box>
                                <Box className={classes.containerStatus}>
                                    <BoxStatus
                                        titleNumber={dataWorkDepartment?.count_rq_not_done_important || 0}
                                        textNumber='Quan Trọng'
                                        colorNumber='#000000'
                                        linkRedirect="business-completed"
                                        level="important"

                                    />
                                </Box>
                                <Box className={classes.containerStatus}>
                                    <BoxStatus
                                        titleNumber={dataWorkDepartment?.count_rq_not_done_extremely_important || 0}
                                        textNumber='Rất Quan Trọng'
                                        colorNumber='#000000'
                                        linkRedirect="business-completed"
                                        level="very-important"
                                    />
                                </Box>
                            </div>
                        </PaperBusiness>
                    </Box>
                    <Box className={classes.boxRight}>
                        <PaperBusiness
                            fontSize='20px'
                            title='Thống kê theo kỳ'
                            showDateRage
                            showButtonHeader
                            defaultFirstTime={defaultFirstTime}
                            onChangeRageDate={getValueRangeDateBussiness}
                            width="100%"
                        >
                            <Box display='flex'>
                                <Box display='flex' justifyContent='center' width='100%'
                                    flexDirection='column'>
                                    <Box display='flex' justifyContent='center' >
                                        <div className={classes.boxReviewContainer}>
                                            <div className={classes.boxReviewStyles}>
                                                <BoxReview
                                                    title='Chất lượng công việc'
                                                    valueType='Up'
                                                    valueLeft={0}
                                                    valueRight={dataWorkDepartment?.average_quality_rate || 0}
                                                />
                                            </div>
                                            <div className={classes.boxReviewStylesCenter}>
                                                <BoxReview
                                                    title='Thái độ nhân sự'
                                                    valueType='Up'
                                                    valueLeft={0}
                                                    valueRight={dataWorkDepartment?.average_attitude_rate || 0}
                                                />
                                            </div>
                                            <div className={classes.boxReviewStyles}>
                                                <BoxReview
                                                    title='Tiến độ công việc'
                                                    valueType='Up'
                                                    valueLeft={0}
                                                    valueRight={dataWorkDepartment?.average_progress_rate || 0}
                                                />
                                            </div>
                                        </div>
                                    </Box>
                                    <Box display='flex' justifyContent='space-around'>
                                        <div>
                                            <ResponsiveContainer width='100%'>
                                                <ShapePieChart isError
                                                    dataWorkDepartment={dataWorkDepartment}
                                                    dataChart={dataChartLeft}
                                                    total={(dataWorkDepartment?.count_rq_not_done_over_due || 0 ) +
                                                        (dataWorkDepartment?.count_rq_not_done_enough_due || 0)
                                                    }
                                                />
                                            </ResponsiveContainer>
                                        </div>
                                        <div>
                                            <ResponsiveContainer width='100%'>
                                                <ShapePieChart
                                                    dataWorkDepartment={dataWorkDepartment}
                                                    dataChart={dataChartRight}
                                                    total={(dataWorkDepartment?.count_rq_not_done_urgency || 0) +
                                                        (dataWorkDepartment?.count_rq_not_done_usually || 0)
                                                    }
                                                />
                                            </ResponsiveContainer>
                                        </div>
                                    </Box>
                                </Box>
                            </Box>
                        </PaperBusiness>
                        </Box>
                    </> :
                    <div className={classes.root}>
                        <CircularProgress />
                    </div>}
            </Box>
            <PaperBusiness
                title='Thống kê theo nhân viên'
                fontSize='16px'
                fontWeight="500"
                showButtonHeader
                marginTop={80}
                defaultFirstTime={defaultFirstTime}
                onChangeRageDate={(name, val) => handleFilterStaff('rangeDate', val)}
            >
                <Box style={{ width: '30vw', height: 40, display: 'flex' }}>
                    <InputSearchComponent
                        placeholder='Tìm kiếm nhân viên'
                        handleSearch={handleFilterStaff}
                    />
                </Box>
                <div className={classes.boxStaffsContainer}>
                    {!isLoadingEmployee &&
                        dataListEmployee && Array.isArray(dataListEmployee) &&
                        dataListEmployee.length > 0 &&
                        dataListEmployee.map(item => (
                            <BoxStaffs
                                {...item}
                            />
                        ))
                    }
                </div>
                {
                    !isLoadingEmployee && dataListEmployee
                    && Array.isArray(dataListEmployee) && dataListEmployee.length > 0 &&
                    <PaginationComponent
                        isShowPaginate
                        hiddenDivider
                        pagination={{
                            page: filterStaff?.page,
                            limit: filterStaff?.limit,
                            total: totalStaff
                        }}
                        handleChangePagination={handleFilterStaff}
                    />
                }
                <Box style={{
                    width: '100%', display: 'flex',
                    alignItems: 'center', justifyContent: 'center',
                    paddingTop: 20
                }}>
                    <ProcessLoading
                        isLoading={isLoadingEmployee}
                    />
                </Box>
                {!isLoadingEmployee && dataListEmployee
                    && Array.isArray(dataListEmployee) && dataListEmployee.length === 0 &&
                    <Box style={{
                        width: '100%', display: 'flex',
                        alignItems: 'center', justifyContent: 'center',
                    }}>
                        <img style={{
                            width: 84, height: 75, marginTop: 20
                        }} src={images?.noData} />
                    </Box>
                }
            </PaperBusiness>
        </PaperBusiness>
    );
}
export default BusinessDepartment;