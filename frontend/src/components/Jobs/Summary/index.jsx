import PageComponent from "@commons/PageComponent";
import React, { useEffect, useState } from "react";
import CustomizedTabs from "@commons/Tabs";
import JobCommon from "../JobCommon";
import JobWaitingForRate from "../JobWaitingForRate";
import { Box } from '@material-ui/core';
import MyJob from "./MyJob";
import DepartmentJob from "./DepartmentJob";
import ApproveSLA from "./ApproveSLA";
import { commonApi } from "@services/apis/common";
import { getUserInfoAruze } from "@commons/storage";

const TabValues = {
    myjob: 'my_request_tab', // Công việc của tôi
    commonJob: 'general_request_tab', //Công việc chung
    departmentJob: 'department_request_tab', // Công việc phòng ban
    approveSLA: 'approve_sla_tab', // Phê duyệt SLA
    waitingRate: 'wait_rating_tab'
}

const Summary = props => {
    
    const [isLoading, setIsLoading] = useState(false);
    const [valueTab, setValueTab] = useState(0);
    const [tabs, setTabs] = useState([]);
    const heightPage = 'calc(100vh - 45px)';
    const userInfo = getUserInfoAruze();

    const labels = tabs.map(val => val.name);
    const keys = tabs.map(val => val.key);

    console.log(labels,'labels');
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
        })
    },[])

    return (
            <Box bgcolor='#E5E5E5' sx={{ width: '100%', marginTop: {xs:"56px",md:"65px"}}}>
                <Box bgcolor='#FFFFFF'>
                    <CustomizedTabs labels={labels} valueTab={valueTab} setValueTab={setValueTab} />
                </Box>
                {
                    keys.includes(TabValues.myjob) && valueTab === keys.indexOf(TabValues.myjob) && <MyJob />
                }
                {
                    keys.includes(TabValues.commonJob) && valueTab === keys.indexOf(TabValues.commonJob) &&
                    <Box>
                        <JobCommon defaultMarginTop={false} />
                    </Box>
                }
                {
                    keys.includes(TabValues.departmentJob) && valueTab === keys.indexOf(TabValues.departmentJob) && <DepartmentJob />
                }
                {
                    keys.includes(TabValues.approveSLA) && valueTab === keys.indexOf(TabValues.approveSLA) && 
                    <Box>
                        <ApproveSLA defaultMarginTop={false} />
                    </Box>
                }
                {
                    keys.includes(TabValues.waitingRate)  && valueTab === keys.indexOf(TabValues.waitingRate) &&
                    <Box>
                        <JobWaitingForRate defaultMarginTop={false} />
                    </Box>
                }
            </Box>
    )
}

export default Summary;