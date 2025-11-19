import PageComponent from "@commons/PageComponent";
import React, { useEffect, useState } from "react";
import CustomizedTabs from "@commons/Tabs";
import { Box, Typography } from '@material-ui/core';
import { commonApi } from "@services/apis/common";
import { getUserInfoAruze } from "@commons/storage";
import ListWorkFlow from "./ListWorkFlow";
import ListStepWorkFlow from "./ListStepWorkFlow";
import MainLayout from '@commons/MainLayout';
const TabValues = {
    listWorkFlow: 'list_workflow', // danh sach workflow
    listStepWorkFlow: 'list_workflow_step', //danh sach step workflow
}

const WorkFlow = props => {
    
    const [isLoading, setIsLoading] = useState(false);
    const [valueTab, setValueTab] = useState(0);
    const [tabs, setTabs] = useState([
    {
        invisible: false,
        key: "list_workflow",
        name: "Danh sách Luồng quy trình",
        readonly: false
    },
    {
        invisible: false,
        key: "list_workflow_step",
        name: "Danh sách bước thực hiện",
        readonly: false
    }
    ]);
    const heightPage = 'calc(100vh - 105px)';

    const labels = tabs.map(val => val.name);
    const keys = tabs.map(val => val.key);

    return (
        <MainLayout showFooter={true}>
            <Typography style={{ color: '#000000', fontSize: '20px', fontWeight: 600, padding: '16px 0px' }}>
                Khai báo Luồng quy trình
            </Typography>

            <CustomizedTabs labels={labels} valueTab={valueTab} setValueTab={setValueTab} />

            {
                keys.includes(TabValues.listWorkFlow) && valueTab === keys.indexOf(TabValues.listWorkFlow) && 
                    <ListWorkFlow defaultMarginTop={false} />
                
            }
            {
                keys.includes(TabValues.listStepWorkFlow)  && valueTab === keys.indexOf(TabValues.listStepWorkFlow) &&
                    <ListStepWorkFlow defaultMarginTop={false} />
                
            }
        </MainLayout>
    )
}

export default WorkFlow;