import React, { useEffect, useState, useCallback, useRef } from 'react';
import { Box, Typography } from '@material-ui/core';

import MainLayout from '@commons/MainLayout';
import Header from './Header';
import Footer from './Footer';
import DeclareDeliveryTable from './DeclareDeliveryTable';
import { getUserInfoAruze } from '@commons/storage';
import './index.scss';
import { useDispatch, useSelector } from 'react-redux';
import { getDetailKpiRecord, getKpiListEmployee, getListKpiMainLeft } from '@services/actions/teamLeaderKpiAction';
import { PATH_ROUTE } from '@constants/pathRoute';
import * as settingCommonAction from '@services/actions/settingCommon';
import { LoadingHelper } from '@helpers/index';
import { getEmployeeAssignDetailApi } from '@services/apis/teamLeaderKpiApi';
import { updateDetailAction } from "@services/actions/kpiList";

export default function CreateTeamLeadKPI() {
    const dispatch = useDispatch();
    const userInfo = getUserInfoAruze();
    const mainLeftData = useSelector((state) => state?.teamLeader?.mainLeftData);
    const listEmployee = useSelector((state) => state?.teamLeader?.listEmployee);
    const isLoadingCreate = useSelector((state) => state?.teamLeader?.status?.isLoadingTrinhHieuLuc);
    const [textSearch, setTextSearch] = useState("");
    const [detailData, setDetailData] = useState(null);

    const query = new URLSearchParams(location.search);
    const year = query.get("year");
    const month = query.get("month");
    const type = query.get("type");
    const id = query.get("id");
    const version = query.get("version");
    const oldVersion = query.get("oldVersion");
    const state = query.get("state");
    const unit = query.get("unit");
    const hook = query.get("hook");

    const isDetail = hook === "version";
    let title = '';
    switch (hook) {
        case 'add':
            title = 'Thêm mới bảng giao KPI đơn vị';
            break;
        case 'edit':
            title = 'Chỉnh sửa bảng giao KPI đơn vị';
            break;
        case 'version':
            title = 'Chi tiết bảng giao KPI đơn vị';
            break;
        default:
            title = 'Thêm mới bảng giao KPI đơn vị';
            break;
    }

    // Gọi API lấy detail data khi có id
    useEffect(() => {
        if (!id) return;
        
        const req = {
            login: userInfo?.login,
            id: Number(id),
        };

        getEmployeeAssignDetailApi(req)
            .then((res) => {
                const data = res?.data?.result?.DATA;
                if (data) {
                    setDetailData(data);
                    dispatch(updateDetailAction(data));
                }
            })
            .catch((e) => {
                console.log('error', e);
            });
    }, [id]);

    useEffect(() => {
        getListMainLeft();
        getListEmployee();
    }, []);

    const getListMainLeft = () => {
        const params = {
            login: userInfo.login,
            id: Number(id),
            params: {
                filter_conditions: {
                    keyword: textSearch,
                }
            }
        };
        dispatch(getListKpiMainLeft({ params }));
    };

    const getListEmployee = () => {
        const params = {
            login: userInfo.login,
            id: Number(id),
            params: {
                filter_conditions: {
                    keyword: '',
                }
            }
        };
        dispatch(getKpiListEmployee({ params }));
    };

    useEffect(() => {
        dispatch(
            settingCommonAction.setBreadcrumb([
                { label: 'EWG', path: '/home-page' },
                { label: 'Bảng giao KPI khối', path: PATH_ROUTE.kpiBoardTeamLead },
                { label: title },
            ])
        );
        return () => {
            dispatch(settingCommonAction.clearBreadcrumb());
            dispatch({ type: 'RESET_KPI_TEAM_LEAD' });
        };
    }, [title]);

    return (
        <MainLayout>
            <LoadingHelper openDialog={isLoadingCreate} />
            <Box className='create-teamlead-kpi'>
                <Header 
                    title={title}
                    year={year} 
                    month={month} 
                    version={version} 
                    oldVersion={oldVersion} 
                    state={state} 
                    hook={hook} 
                    unit={unit} 
                    detailData={detailData}
                    isDetail={isDetail}
                />

                <Typography
                    style={{
                        fontSize: 16,
                        fontWeight: 600,
                        color: '#151515',
                        marginBottom: '8px',
                    }}
                >
                    Khai báo bảng giao
                </Typography>

                <Box className='wrap-rounded'>
                    <DeclareDeliveryTable textSearch={textSearch} setTextSearch={setTextSearch} getListMainLeft={getListMainLeft} rootId={id} year={year} month={month} hook={hook}/>

                    <Footer id={id} hook={hook}/>
                </Box>
            </Box>
        </MainLayout>
    );
}
