import CustomizedTable from "@commons/CustomizedTable";
import CustomizePagination from '@commons/CustomizePagination';
import PageComponent from "@commons/PageComponent";
import { getTokenAzure, getUserInfoAruze } from '@commons/storage';
import { toastFail } from '@commons/utils';
import { commonApi } from "@services/apis/common";
import { getListScheduleRequest } from "@services/apis/scheduleRequest";
import { API_END_POINT } from "@services/types/apiEndPoint";
import axios from 'axios';
import moment from "moment";
import React, { useEffect, useState } from 'react';
import { useDispatch } from 'react-redux';
import { useHistory } from "react-router";
import Action from "./Action";
import { columns } from './colums';
import Filter from "./Filter";

const BiddingValuation = props => {
    const userInfo = getUserInfoAruze();
    const [loading, setLoading] = useState(false);
    const [reload, setReload] = useState(false);
    const [filterEdit, setFilterEdit] = useState(null);
    const [loadingExportExcell, setLoadingExportExcell] = useState(false);
    //Filter
    const filterCondition = {};
    //Action
    //Table
    const [dataSource, setDataSource] = useState([]);
    //Paging
    const [limit, setLimit] = React.useState(20);
    const [page, setPage] = React.useState(1);
    const [total, setTotal] = React.useState(0);
    // Get data
    const fetchData = () => {
        setLoading(true)
        const payload = {
            data: {
                login: userInfo?.login,
                params: {
                    limit: limit,
                    page: page,
                    filter_conditions: {
                        ...filterCondition
                    }
                }
            },
            key: 'request.bid',
            method: 'get_list',
        };
        commonApi(payload).then(response => {
            if(response?.data?.result?.RESULT === 'SUCCESS'){
                const data = response?.data?.result?.DATA?.records || [];
                const total = response?.data?.result?.DATA?.total_record || 0;
                setDataSource(data);
                setTotal(total);
            }else{
                toastFail(response?.data?.result?.MESSAGE ?? 'Đã có lỗi xảy ra')
            }
           
        })
        .catch(err => toastFail(err?.data?.MESSAGE ?? 'Đã có lỗi xảy ra'))
        .finally(() => {
            setLoading(false);
        });
    }

    const handSearch = () => {
        fetchData();
    }

    useEffect(() => {
        fetchData();
    }, [limit, page])
    useEffect(() => {
        if (reload) {
            setReload(false)
            fetchData();
        }
    }, [reload])
    ///////////////////////////////////////////////////////////////

    ///////////////Action//////////////////////////////////////////
    // Edit
    const handleClickActionHover = (data) => {
        setFilterEdit(data)
    };
    async function handExportExcell() {
        setLoadingExportExcell(true);
        const formData = new FormData();
        formData.append('login', getUserInfoAruze()?.login)
        const param = {
            limit: limit,
            page: page,
            filter_conditions: {
                ...filterCondition
            }
        }
        formData.append('params', JSON.stringify(param))
        const xAccessToken = getTokenAzure();
        const headers = {
            Authorization: `Bearer ${xAccessToken}`,
            'Content-Type': 'application/json',
        };
        axios({
            url: `${API_END_POINT}/v2/common/download/request.bid/export_request_bid`,
            method: 'POST',
            data: formData,
            responseType: 'blob', // important
            headers: headers,
        }).then(r => {
            const url = window.URL.createObjectURL(new Blob([r.data]));
            const link = document.createElement('a');
            link.href = url;
            link.target = "_blank";
            link.setAttribute('download', `Danh sách đấu thầu thẩm định ${moment(Date.now()).format('DD/MM/YYYY')}.xlsx`); //or any other extension
            document.body.appendChild(link);
            link.click();
            setLoadingExportExcell(false);
        })
            .catch(err => {
                setLoadingExportExcell(false);
                toastFail('Đã có lỗi xảy ra khi tải file xuống')
            })
    }
    return (
        <>
            <PageComponent
                showHeader
                headerTitle='Khai báo đấu thầu thẩm định'
                showFilter
                filter={<Filter filterCondition={filterCondition} handSearch={handSearch} />}
                showGroupButtonAction
                groupButtonAction={
                    <Action
                        filterEdit={filterEdit}
                        setFilterEdit={setFilterEdit}
                        setReload={setReload}
                        loadingExportExcell={loadingExportExcell}
                        handExportExcell={handExportExcell}
                    />}
                showFooter
                footer={
                    <CustomizePagination
                        limit={limit}
                        setLimit={setLimit}
                        setPage={setPage}
                        page={page}
                        total={total}
                    />
                }
            >
                <CustomizedTable
                    handleClickActionHover={handleClickActionHover}
                    columns={columns}
                    isLoading={loading}
                    dataSource={dataSource}
                    isHasCheckbox={false} />
            </PageComponent>
        </>
    )
}

export default BiddingValuation;