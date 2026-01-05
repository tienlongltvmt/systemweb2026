import React, { useEffect, useState } from 'react';
import CustomizedTabs from './CustomizedTabs';
import JobCommon from '../JobCommon';
import JobWaitingForRate from '../JobWaitingForRate';
import { Box } from '@material-ui/core';
import MyJob from './MyJob';
import DepartmentJob from './DepartmentJob';
import ApproveSLA from './ApproveSLA';
import { commonApi } from '@services/apis/common';
import { getUserInfoAruze } from '@commons/storage';
import Footer from '@components/Footer';
import { useDispatch } from 'react-redux';
import * as settingCommonAction from '@actions/settingCommon';
import { PATH_ROUTE } from '@constants/pathRoute';

const TabValues = {
    myjob: 'my_request_tab', // Công việc của tôi
    commonJob: 'general_request_tab', //Công việc chung
    departmentJob: 'department_request_tab', // Công việc phòng ban
    approveSLA: 'approve_sla_tab', // Phê duyệt SLA
    waitingRate: 'wait_rating_tab'
};

const Summary = props => {

    const [valueTab, setValueTab] = useState(0);
    const [tabs, setTabs] = useState([]);
    const userInfo = getUserInfoAruze();
    const dispatch = useDispatch();
    const labels = tabs.map(val => val.name);
    const keys = tabs.map(val => val.key);

    // Set Breadcrumb
    useEffect(() => {
        // Set breadcrumb for news list page
        dispatch(settingCommonAction.setBreadcrumb([
            { label: 'EWG', path: '/home-page' },
            { label: 'Công việc', path: PATH_ROUTE.dashboard },
        ]));
        return () => {
            dispatch(settingCommonAction.clearBreadcrumb());
        };
    }, []);

    useEffect(() => {
        const payload = {
            data: {
                login: userInfo?.login
            },
            key: 'request.dashboard',
            method: 'view_permission_dashboard',
        };
        commonApi(payload).then(res => {
            if(res?.data?.result?.RESULT === 'SUCCESS') {
                setTabs(res?.data?.result?.DATA?.fields || []);
            }
        });
    },[]);

    return (
        <Box style={{ width: '100%', marginTop: 80, overflow: 'auto', backgroundColor: '#25364D',}}>
            <Box bgcolor='#F8F8F8' style={{padding: '0px 45px'}}>
                <Box bgcolor='#F8F8F8' sx={{ borderBottom: { xs: 'none', md: '1px solid #E3E3E3' }}}>
                    <CustomizedTabs labels={labels} valueTab={valueTab} setValueTab={setValueTab} />
                </Box>
                {
                    keys.includes(TabValues.myjob) && valueTab === keys.indexOf(TabValues.myjob) && <MyJob />
                }
                {
                    keys.includes(TabValues.commonJob) && valueTab === keys.indexOf(TabValues.commonJob) &&
                    <Box className='JobCommon'>
                        <JobCommon defaultMarginTop={false} />
                    </Box>
                }
                {
                    keys.includes(TabValues.departmentJob) && valueTab === keys.indexOf(TabValues.departmentJob) && <DepartmentJob />
                }
                {
                    keys.includes(TabValues.approveSLA) && valueTab === keys.indexOf(TabValues.approveSLA) &&
                    <Box className='ApproveSLA'>
                        <ApproveSLA defaultMarginTop={false} />
                    </Box>
                }
                {
                    keys.includes(TabValues.waitingRate)  && valueTab === keys.indexOf(TabValues.waitingRate) &&
                    <Box className='JobWaitingForRate'>
                        <JobWaitingForRate defaultMarginTop={false} />
                    </Box>
                }
            </Box>
            {/*<Box*/}
            {/*    sx={{*/}
            {/*        padding: '16px 45px',*/}
            {/*        borderBottomLeftRadius: 24,*/}
            {/*        backgroundColor: '#F8F8F8',*/}
            {/*        '& div': {*/}
            {/*            backgroundColor: '#F8F8F8 !important',*/}
            {/*        },*/}
            {/*    }}*/}
            {/*>*/}
            {/*    <Footer />*/}
            {/*</Box>*/}

        </Box>

    );
};

export default Summary;
