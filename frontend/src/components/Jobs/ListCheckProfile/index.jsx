import PageComponent from '@commons/PageComponent';
import React, { useState, useEffect } from 'react';
import ActionJobLookup from './ActionJobLookup';
import FilterJobLookup from './FilterJobLookup';
import CustomizePagination from '@commons/CustomizePagination';
import CustomizedTable from '@commons/CustomizedTable';
import {
    getIdTasksSummary,
    getListColumnSelectedDefault,
    getTokenAzure,
    getUserInfoAruze,
} from '@commons/storage';
import { columns } from './colums';
import { toastFail } from '@commons/utils';
import axios from 'axios';
import { API_END_POINT } from '@services/types/apiEndPoint';
import { useSelector } from 'react-redux';
import { useHistory, useLocation } from 'react-router';
import { PATH_ROUTE } from '@constants/pathRoute';
import queryString from 'query-string';
import { commonApi } from '@services/apis/common';
import { getPropertyByPath, handleSetListColumnChecked } from '@constants/shared';
import { useTranslation } from 'react-i18next';

const ListCheckProfile = (props) => {
    const history = useHistory();
    const userInfo = getUserInfoAruze();
    const { t } = useTranslation();
    const [loading, setLoading] = useState(false);
    const [loadingExportExcell, setLoadingExportExcell] = useState(false);
    const location = useLocation();
    const schedule_id = new URLSearchParams(location.search).get('schedule_id');

    // Param dùng trong redirect tư công việc chung
    const params = queryString.parse(location?.search);
    //Filter
    const [checkedOptionFilter, setCheckedOptionFilter] = React.useState([]);
    const [filterCondition, setFilterCondition] = useState({});
    //Action
    const property = getPropertyByPath();
    const defaultColumnChecked = getListColumnSelectedDefault();
    const colIds = columns.map((val) => val.id);
    const [checkedColumns, setCheckedColumns] = React.useState(
        defaultColumnChecked[property] ? defaultColumnChecked[property] : colIds
    );
    //Table
    const [dataSource, setDataSource] = useState([]);
    const [selected, setSelected] = useState([]);
    const [order, setOrder] = useState();
    const [orderBy, setOrderBy] = useState();
    const cols = columns.filter((col) => checkedColumns.includes(col.id));
    //Paging
    const [limit, setLimit] = React.useState(20);
    const [page, setPage] = React.useState(1);
    const [total, setTotal] = React.useState(0);
    //Dialog
    const [openReassign, setOpenReassign] = React.useState(false);

    // Saga
    const statusWork = useSelector((state) => state.work.status);
    const errors = useSelector((state) => state.work.errors);

    //data
    const [dataFilterLike, setDataFilterLike] = useState('');
    const [isGetDefaultFilterLike, setIsGetDefaultFilterLike] = useState(false);
    const [listFilterLike, setListFilterLike] = useState([]);
    ///////////////Get data//////////////////////////////////////////
    const filters = schedule_id
        ? {
              active_to_noti: schedule_id ? 'all' : true,
              schedule_id: schedule_id ? +schedule_id : '',
              group_parent: true,
          }
        : {
              active_to_noti: schedule_id ? 'all' : true,
              group_parent: true,
          };
    const ids = getIdTasksSummary();
    const filter_conditions = {
        ...filters,
        status: !params?.redirectSummary
            ? [
                  'started',
                  'need_receive',
                  'waiting_done',
                  'doing',
                  'refuse_done',
                  'closed',
                  'save_request_request',
                  'flag_cancel',
                  'flag_reject',
                  'draft',
                  'approved_request_request',
                  'refuse_request_request',
                  'refuse_after_approved_request_request'
              ]
            : undefined,
        ...filterCondition,
        request_ids: params && params?.redirectSummary ? ids || [] : undefined,
        redirectSummary: params?.redirectSummary ? true : undefined,
    };

    const fetData = () => {
        setLoading(true);
        const payload = {
            data: {
                login: userInfo?.login,
                params: {
                    limit: limit,
                    page: page,
                    sort: order ? `${orderBy} ${order}` : 'create_date desc',
                    sort_by: orderBy ? orderBy : undefined,
                    filter_conditions,
                },
            },
            key: 'request.request',
            method: 'get_list_requests_for_inspector',
        };
        commonApi(payload)
            .then((response) => {
                const { status, data } = response;
                const lst = data?.result;
                if (lst?.RESULT === 'SUCCESS') {
                    const total = lst?.DATA?.total_record;
                    setTotal(total);
                    if (Array.isArray(lst?.DATA?.data)) setDataSource(lst?.DATA?.data);
                }
                setLoading(false);
            })
            .catch((err) => setLoading(false));
    };
    const handSearch = () => {
        if (page === 1) {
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
        if (isGetDefaultFilterLike) {
            fetData();
        }
    }, [limit, page, orderBy, order, isGetDefaultFilterLike]);

    // Chỉ sort mode flat
    // useEffect(() => {
    //     if(typeTable === TypeTable.tree) return;
    //     fetData();
    // }, [orderBy, order])

    ///////////////Action//////////////////////////////////////////
    async function handExportExcell({ attributes }) {
        setLoadingExportExcell(true);
        const formData = new FormData();
        formData.append('login', getUserInfoAruze()?.login);
        const ids = getIdTasksSummary();
        const hidden_columns = columns
            .filter((col) => !checkedColumns.includes(col.id))
            .map((val) => val.key);
        if (hidden_columns.find((val) => val === 'level')) {
            hidden_columns.push('default_impact');
            hidden_columns.push('default_urgency');
        }
        const params = {
            limit: limit,
            page: 1,
            sort: order ? `${orderBy} ${order}` : 'create_date desc',
            sort_by: orderBy ? orderBy : undefined,
            filter_conditions: {
                ...filter_conditions,
                tracking_request_group: true,
                hidden_columns,
            },
            attribute_ids: attributes?.length > 0 ? attributes : [],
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
        })
            .then((r) => {
                const url = window.URL.createObjectURL(new Blob([r.data]));
                const link = document.createElement('a');
                link.href = url;
                link.target = '_blank';
                link.setAttribute('download', `${t('kiem_tra_ho_so')}.xlsx`); //or any other extension
                document.body.appendChild(link);
                link.click();
                setLoadingExportExcell(false);
            })
            .catch((err) => {
                setLoadingExportExcell(false);
                toastFail(t('da_co_loi_xay_ra_khi_tai_file_xuong'));
            });
    }

    const handleClickRow = (id) => {
        window.open(
            `${process.env.REDIRECT_URL}${PATH_ROUTE.viewCheckProfile.slice(1)}/${id}`,
            '_blank'
        );
    };

    // get list favorite filter

    const getListFilter = (params) => {
        // todo dung nt
        // setIsLoading(false)
        const payload = {
            data: {
                login: userInfo?.login,
                params: {
                    screen: 'request_lookup',
                    limit: 20,
                    page: 1,
                },
            },
            key: 'systemz.filter',
            method: 'get_filters',
        };
        commonApi(payload)
            .then((response) => {
                const { data = {} } = response;
                const { result = {} } = data;
                const { DATA = {}, RESULT = '', STATUS_CODE = '', MESSAGE = '' } = result;
                if (RESULT === 'SUCCESS') {
                    setListFilterLike(DATA?.records || []);
                    if (params === 'ACTION_DELETE') return;
                    const defaultFilter = DATA?.records.find((val) => val?.default);
                    if (defaultFilter) {
                        const defaultFilterData = JSON.parse(defaultFilter?.data);
                        // set filter data
                        const condition = {
                            type: defaultFilterData?.type ? defaultFilterData?.type.key : undefined,
                            default_impact: defaultFilterData?.default_impact
                                ? defaultFilterData?.default_impact.key
                                : undefined,
                            keyword: defaultFilterData?.keyword,
                            create_uid: defaultFilterData?.create_uid
                                ? defaultFilterData?.create_uid.id
                                : undefined,
                            user_id: defaultFilterData?.user_id
                                ? defaultFilterData?.user_id.id
                                : undefined,
                            default_urgency: defaultFilterData?.default_urgency
                                ? defaultFilterData?.default_urgency.key
                                : undefined,
                            status:
                                defaultFilterData?.status?.length > 0
                                    ? defaultFilterData?.status.map((item) => item?.key)
                                    : undefined,
                            create_date:
                                defaultFilterData?.create_date &&
                                defaultFilterData?.create_date.length > 0
                                    ? defaultFilterData?.create_date
                                    : undefined,
                            task_type: defaultFilterData?.task_type
                                ? defaultFilterData?.task_type.key
                                : undefined,
                            over_deadline: defaultFilterData?.over_deadline
                                ? defaultFilterData?.over_deadline.key
                                : undefined,
                            deadline_date:
                                defaultFilterData?.deadline_date &&
                                defaultFilterData?.deadline_date.length > 0
                                    ? defaultFilterData?.deadline_date
                                    : undefined,
                            author_department_ids:
                                defaultFilterData?.author_department_ids &&
                                defaultFilterData?.author_department_ids?.length > 0
                                    ? defaultFilterData?.author_department_ids.map((val) => val.id)
                                    : undefined,
                            assign_department_ids:
                                defaultFilterData?.assign_department_ids &&
                                defaultFilterData?.assign_department_ids?.length > 0
                                    ? defaultFilterData?.assign_department_ids.map((val) => val.id)
                                    : undefined,
                            project_id: defaultFilterData?.project_id
                                ? defaultFilterData?.project_id.id
                                : undefined,
                            request_type_id: defaultFilterData?.request_type_id
                                ? defaultFilterData?.request_type_id.id
                                : undefined,
                            attribute_value_ids:
                                defaultFilterData?.valueAttr &&
                                defaultFilterData?.attributeData.length > 0
                                    ? defaultFilterData?.attributeData
                                          .map((item, index) => {
                                              return defaultFilterData?.valueAttr?.value[
                                                  `attributes.${index}.attribute_value_id`
                                              ]?.attribute_value_id?.id;
                                          })
                                          .filter((item) => item)
                                    : undefined,
                            attribute_ids:
                                defaultFilterData?.valueAttr &&
                                defaultFilterData?.attributeData.length > 0
                                    ? defaultFilterData?.attributeData
                                          .map((item, index) => {
                                              return defaultFilterData?.valueAttr?.value[
                                                  `attributes.${index}.attribute_value_id`
                                              ]?.attribute_id;
                                          })
                                          .filter((item) => item)
                                    : undefined,
                        };
                        setFilterCondition(condition);
                        params === 'defaultFilter' && setDataFilterLike(defaultFilterData);
                    } else {
                        setFilterCondition({});
                        setDataFilterLike('');
                    }
                    setIsGetDefaultFilterLike(true);
                } else {
                    toastFail(MESSAGE ?? t('da_co_loi_xay_ra'));
                }
            })
            .catch((error) => {
                toastFail(error?.data?.MESSAGE ?? t('da_co_loi_xay_ra'));
            })
            .finally(() => {
                //todo
                // setIsLoading(false);
            });
    };
    useEffect(() => {
        getListFilter('defaultFilter');
    }, []);

    useEffect(() => {
        if (!defaultColumnChecked[property]) {
            handleSetListColumnChecked(colIds);
        }
    }, []);
    return (
        <>
            <PageComponent
                showHeader
                headerTitle={t('kiem_tra_ho_so')}
                showFilter
                filter={
                    <FilterJobLookup
                        checkedOptionFilter={checkedOptionFilter}
                        setCheckedOptionFilter={setCheckedOptionFilter}
                        handSearch={handSearch}
                        filterCondition={filter_conditions}
                        setFilterCondition={setFilterCondition}
                        getListFilter={getListFilter}
                        dataFilterLike={dataFilterLike}
                        isRedirectSummary={params?.redirectSummary}
                    />
                }
                showGroupButtonAction
                groupButtonAction={
                    <ActionJobLookup
                        loadingExportExcell={loadingExportExcell}
                        handExportExcell={handExportExcell}
                        checkedColumns={checkedColumns}
                        setCheckedColumns={setCheckedColumns}
                        getListFilter={getListFilter}
                        setDataFilterLike={setDataFilterLike}
                        listFilterLike={listFilterLike}
                    />
                }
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
                    columns={cols}
                    defaultCollapse
                    handleClickRow={handleClickRow}
                    isLoading={loading}
                    dataSource={dataSource}
                    selected={selected}
                    setSelected={setSelected}
                    order={order}
                    orderBy={orderBy}
                    setOrderBy={setOrderBy}
                    setOrder={setOrder}
                />
            </PageComponent>
        </>
    );
};

export default ListCheckProfile;
