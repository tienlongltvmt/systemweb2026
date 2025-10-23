import PageComponent from '@commons/PageComponent';
import React, { useState, useEffect } from 'react';
import ActionJobLookup from './ActionJobLookup';
import FilterJobLookup from './FilterJobLookup';
import CustomizePagination from '@commons/CustomizePagination';
import CustomizedTable from '@commons/CustomizedTable';
import { getIdTasksSummary, getTokenAzure, getUserInfoAruze } from '@commons/storage';
import { getListSubTaskNewV2 } from '@services/apis/work';
import { getColumns } from './colums';
import { toastFail } from '@commons/utils';
import axios from 'axios';
import { API_END_POINT, API_REQUEST_REQUEST_FILE } from '@services/types/apiEndPoint';
import ReassignDialogComponent from './ReassignDialogComponent';
import { useDispatch, useSelector } from 'react-redux';
import { useHistory, useLocation } from 'react-router';
import { PATH_ROUTE } from '@constants/pathRoute';
import queryString from 'query-string';
import { useTranslation } from 'react-i18next';
import * as settingCommonAction from '@actions/settingCommon';
import { natureOptions } from '@constants/options';


const JobLookup = props => {
    const history = useHistory();
    const userInfo = getUserInfoAruze();
    const dispatch = useDispatch();
    //translation

    const { t } = useTranslation();

    const [loading, setLoading] = useState(false);
    const [loadingExportExcell, setLoadingExportExcell] = useState(false);
    const location = useLocation();
    const schedule_id = new URLSearchParams(location.search).get('schedule_id');

    // Param dùng trong redirect tư công việc chung
    const params = queryString.parse(location?.search);
    //Filter
    const [filterCondition, setFilterCondition] = useState({});
    //Table
    const [dataSource, setDataSource] = useState([]);
    const [selected, setSelected] = useState([]);
    const [order, setOrder] = useState('desc');
    const [orderBy, setOrderBy] = useState('create_date');
    const cols = React.useMemo(() => getColumns(t, natureOptions), [t, natureOptions]);
    //Paging
    const [limit, setLimit] = React.useState(20);
    const [page, setPage] = React.useState(1);
    const [total, setTotal] = React.useState(0);
    //Dialog
    const [openReassign, setOpenReassign] = React.useState(false);

    // Saga
    const statusWork = useSelector(state => state.work.status);
    const errors = useSelector(state => state.work.errors);

    ///////////////Get data//////////////////////////////////////////
    const filters = schedule_id ? {
        active_to_noti: schedule_id ? 'all' : true,
        schedule_id: schedule_id ? +schedule_id : '',
        group_parent: true,
    } : {
        active_to_noti: schedule_id ? 'all' : true,
        group_parent: true,
    };
    const ids = getIdTasksSummary();
    const filter_conditions =  {
        ...filters,
        status: !params?.redirectSummary ? [
            'started',
            'need_receive',
            'waiting_done',
            'doing',
            'refuse_done',
            'draft',
            'save_request_request'
        ] : undefined,
        ...filterCondition,
        request_ids: params && params?.redirectSummary ? ids || [] : undefined,
        redirectSummary: params?.redirectSummary ? true : undefined
    };
    
    const fetData = () => {
        setLoading(true);
        const param = {
            login: userInfo?.login,
            params: {
                limit: limit,
                page: page,
                sort: order ? `${orderBy} ${order}` : 'create_date desc',
                sort_by: orderBy ? orderBy : undefined,
                filter_conditions
            }
        };
        getListSubTaskNewV2(param).then(response => {
            const { status, data } = response;
            const lst = data?.result;
            if (lst?.RESULT === 'SUCCESS') {
                const total = lst?.DATA?.total_record;
                setTotal(total);
                if (Array.isArray(lst?.DATA?.data)) setDataSource(lst?.DATA?.data);
            }else{
                setDataSource([]);
            }
            setSelected([]);
            setLoading(false);
        }).catch(err => setLoading(false));
    };
    const handSearch = () => {
      if(page === 1) {
        fetData();
      }
      setPage(1);
    };

    useEffect(() => {
        if (statusWork.isWorkReassign) {
            handSearch();
        }
        setLoading(false);
    }, [statusWork]);

    useEffect(() => {
        fetData();
    }, [limit, page, orderBy, order]);

    // Set Breadcrumb
    useEffect(() => {
        // Set breadcrumb for news list page
        dispatch(settingCommonAction.setBreadcrumb([
            { label: 'EWH', path: '/home-page' },
            { label: 'Công việc', path: PATH_ROUTE.dashboard },
            { label: 'Tra cứu công việc', path: PATH_ROUTE.businessCompleted }
        ]));
        return () => {
            dispatch(settingCommonAction.clearBreadcrumb());
        };
    }, []);

    // Chỉ sort mode flat
    // useEffect(() => {
    //     if(typeTable === TypeTable.tree) return;
    //     fetData();
    // }, [orderBy, order])

    ///////////////Action//////////////////////////////////////////
    async function handExportExcell({attributes}) {
        setLoadingExportExcell(true);
        const formData = new FormData();
        formData.append('login', getUserInfoAruze()?.login);
        const params = {
            limit: limit,
            page: 1,
            sort: order ? `${orderBy} ${order}` : 'create_date desc',
            sort_by: orderBy ? orderBy : undefined,
            filter_conditions:{
                ...filter_conditions,
            },
            attribute_ids:attributes?.length > 0 ? attributes : []
        };
        formData.append('params', JSON.stringify(params));
        const xAccessToken = getTokenAzure();
        const headers = {
            Authorization: `Bearer ${xAccessToken}`,
            'Content-Type': 'application/json',
        };
        axios({
            url: `${API_END_POINT}/v2/common/download/request.request/export_request_request_excel`,
            method: 'POST',
            data: formData,
            responseType: 'blob', // important
            headers: headers,
        }).then(r => {
            const now = new Date();
            const day = String(now.getDate()).padStart(2, '0');
            const month = String(now.getMonth() + 1).padStart(2, '0');
            const year = now.getFullYear();
            const formattedDate = `${day}${month}${year}`;
            const fileName = `Tra_cuu_cong_viec_${formattedDate}.xlsx`;

            const url = window.URL.createObjectURL(new Blob([r.data]));
            const link = document.createElement('a');
            link.href = url;
            link.target = '_blank';
            link.setAttribute('download', fileName);
            document.body.appendChild(link);
            link.click();
            setLoadingExportExcell(false);
        })
            .catch(err => {
                setLoadingExportExcell(false);
                toastFail(t('da_co_loi_xay_ra_khi_tai_file_xuong'));
            });
    }
    const handReassign = () => {
        if (selected.length === 0) toastFail('Vui lòng chọn ít nhất một công việc để phân công lại!');
        else {
            setOpenReassign(true);
        }
    };

    const handleClickRow = id => {
        const rowData = dataSource?.find(ele => ele.id == id);
        if(Number(rowData?.default_impact?.code ) == 3) {
          window.open(`${process.env.REDIRECT_URL}${PATH_ROUTE.detailRequestNew.slice(1)}/${id}?required=true`, '_blank');
        } else {
          window.open(`${process.env.REDIRECT_URL}${PATH_ROUTE.detailRequestNew.slice(1)}/${id}`, '_blank');
        }
    };
    
    const handleCloseReAssignButton = () => {
        setOpenReassign(false);
    };

    return (
        <>
            <PageComponent
                showFilter
                filter={<FilterJobLookup
                    handSearch={handSearch}
                    setFilterCondition={setFilterCondition}
                    isRedirectSummary={params?.redirectSummary}
                />}
                showGroupButtonAction
                groupButtonAction={
                    <ActionJobLookup
                        loadingExportExcell={loadingExportExcell}
                        handExportExcell={handExportExcell}
                        handReassign={handReassign}
                        selected={selected}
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
                    defaultCollapse
                    handleClickRow={handleClickRow}
                    isLoading={loading}
                    dataSource={dataSource}
                    isHasCheckbox={true}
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
                />
            </PageComponent>
            <ReassignDialogComponent
                typeDialog={'action_reassign'}
                openDialog={openReassign}
                closeDialog={handleCloseReAssignButton}
                id={selected}
                setLoading={setLoading}
                dataNew={selected.length > 0 ? dataSource.find(item => item.id === selected[0]) : null}
            />
        </>
    );
};

export default JobLookup;