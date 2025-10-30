import CustomizedTable from "@commons/CustomizedTable";
import CustomizePagination from '@commons/CustomizePagination';
import PageComponent from "@commons/PageComponent";
import { getListColumnSelectedDefault, getTokenAzure, getUserInfoAruze } from '@commons/storage';
import { toastFail } from '@commons/utils';
import { getListScheduleRequest } from "@services/apis/scheduleRequest";
import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import ActionJobRecurrent from "./ActionJobRecurrent";
import { columns } from './colums';
import FilterJobRecurrent from "./FilterJobRecurrent";
import axios from 'axios';
import { API_REQUEST_REQUEST_FILE, API_REQUEST_REQUEST_FILE_JOB_RECURRENT } from '@services/types/apiEndPoint';
import { useHistory } from "react-router";
import { PATH_ROUTE } from "@constants/pathRoute";
import { getPropertyByPath, handleSetListColumnChecked } from "@constants/shared";
import { useTranslation } from "react-i18next";
import Footer from '@components/Footer';
import * as settingCommonAction from '@services/actions/settingCommon';


const JobRecurrent = props => {
    const history = useHistory();
    const { t } = useTranslation();
    const dispatch = useDispatch();
    const userInfo = getUserInfoAruze();
    const [loading, setLoading] = useState(false);
    const [loadingExportExcell, setLoadingExportExcell] = useState(false);
    //Filter
    const [checkedOptionFilter, setCheckedOptionFilter] = React.useState([]);
    const [filterCondition, setFilterCondition] = useState({});
    //Action
    const property = getPropertyByPath()
    const defaultColumnChecked = getListColumnSelectedDefault();
    const colIds = columns.map(val => val.id);
    const [checkedColumns, setCheckedColumns] = React.useState(defaultColumnChecked[property] ? [...defaultColumnChecked[property], 12, 13, 14, 15] : colIds);
    //Table
    const [dataSource, setDataSource] = useState([]);
    const [selected, setSelected] = useState([]);
    const [order, setOrder] = useState('desc');
    const [orderBy, setOrderBy] = useState('create_date');
    const cols = columns.filter(col => checkedColumns.includes(col.id));
    //Paging
    const [limit, setLimit] = React.useState(20);
    const [page, setPage] = React.useState(1);
    const [total, setTotal] = React.useState(0);
    ///////////////Filter//////////////////////////////////////////
    const handSearch = (condition) => {
        setFilterCondition({ ...filterCondition, ...condition });
        setLoading(true)
        const param = {
            login: userInfo?.login,
            limit: limit,
            page: page,
            sort: order ? `${orderBy} ${order}` : 'create_date desc',
            sort_by: orderBy ? orderBy : undefined,
            ...condition
        }
        getListScheduleRequest(param).then(response => {
            const { status, data } = response;
            if (status === 200 && _.isEmpty(data.error)) {
                const lst = data?.result;
                const total = lst?.total_record;
                if (total) setTotal(total)
                if (Array.isArray(lst?.list_record)) setDataSource(lst?.list_record);
            }
            setLoading(false)
        }).catch(err => setLoading(false));
    }

    ///////////////Action//////////////////////////////////////////
    async function handExportExcell() {
        setLoadingExportExcell(true);
        const formData = new FormData();
        formData.append('login', getUserInfoAruze()?.login)
        formData.append('params', JSON.stringify(filterCondition))
        const xAccessToken = getTokenAzure();
        const headers = {
            Authorization: `Bearer ${xAccessToken}`,
            'Content-Type': 'application/json',
        };
        axios({
            url: API_REQUEST_REQUEST_FILE_JOB_RECURRENT,
            method: 'POST',
            data: formData,
            responseType: 'blob', // important
            headers: headers,
        }).then(r => {
            const url = window.URL.createObjectURL(new Blob([r.data]));
            const link = document.createElement('a');
            link.href = url;
            link.target = "_blank";
            const today = new Date();
            const dd = String(today.getDate()).padStart(2, '0');
            const mm = String(today.getMonth() + 1).padStart(2, '0');
            const yyyy = today.getFullYear();
            const fileName = `Template_cong_viec_dinh_ky_${dd}${mm}${yyyy}.xlsx`;
            link.setAttribute('download', fileName); //or any other extension
            document.body.appendChild(link);
            link.click();
            setLoadingExportExcell(false);
        })
            .catch(err => {
                setLoadingExportExcell(false);
                toastFail('Đã có lỗi xảy ra khi tải file xuống')
            })
    }

    const handleClickRow = id => {
        return history.push({
            pathname: `${PATH_ROUTE.listScheduleRequest}/${id}`
        });
    }

    // Set Breadcrumb
    useEffect(() => {
        // Set breadcrumb for news list page
        dispatch(settingCommonAction.setBreadcrumb([
            { label: 'EWH', path: '/home-page' },
            { label: 'Công việc', path: PATH_ROUTE.dashboard },
            { label: 'Công việc định kỳ', path: PATH_ROUTE.listScheduleRequest }
        ]));
        return () => {
            dispatch(settingCommonAction.clearBreadcrumb());
        };
    }, []);

    ///////////////////////////////////////////////////////////////

    /////////////// Table//////////////////////////////////////////
    useEffect(() => {
        setLoading(true)
        const param = {
            limit: limit,
            page: page,
            sort: order ? `${orderBy} ${order}` : 'create_date desc',
            get_avatar: true,
            sort_by: orderBy ? orderBy : undefined,
        }
        getListScheduleRequest(param).then(response => {
            const { status, data } = response;
            if (status === 200 && _.isEmpty(data.error)) {
                const lst = data?.result;
                const total = lst?.total_record;
                if (total) setTotal(total)
                if (Array.isArray(lst?.list_record)) setDataSource(lst?.list_record);
            }
            setLoading(false)
        }).catch(err => setLoading(false));
    }, [limit, page, orderBy, order])
    /////////////////////////////////////////////////////////////////////
    useEffect(() => {
        if (!defaultColumnChecked[property]) {
            handleSetListColumnChecked(colIds);
        }
    }, [])
    return (
        <>
            <PageComponent
                showFilter
                filter={<FilterJobRecurrent
                    checkedOptionFilter={checkedOptionFilter}
                    setCheckedOptionFilter={setCheckedOptionFilter}
                    handSearch={handSearch}
                    // filterCondition={filterCondition}
                    setFilterCondition={setFilterCondition}
                />}
                showGroupButtonAction
                groupButtonAction={
                    <ActionJobRecurrent
                        loadingExportExcell={loadingExportExcell}
                        handExportExcell={handExportExcell}
                        checkedColumns={checkedColumns}
                        setCheckedColumns={setCheckedColumns}
                        total={total}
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
                <CustomizedTable columns={cols}
                    handleClickRow={handleClickRow}
                    isLoading={loading}
                    dataSource={dataSource}
                    isHasCheckbox={false}
                    selected={selected}
                    setSelected={setSelected}
                    order={order}
                    orderBy={orderBy}
                    setOrderBy={setOrderBy}
                    setOrder={setOrder}
                    defaultOrder={'desc'}
                    defaultOrderBy={'create_date'}
                    checkboxHeaderWidth="56px"
                    checkboxHeaderAlign="center"
                    checkboxHeaderStyle={{ padding: '8px 4px' }}
                />
            </PageComponent>

        </>
    )
}

export default JobRecurrent;