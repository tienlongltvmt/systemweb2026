import PageComponent from '@commons/PageComponent';
import React, { useState, useEffect } from 'react';
import Action from './Action';
import Filter from './Filter';
import CustomizePagination from '@commons/CustomizePagination';
import CustomizedTable from '@commons/CustomizedTable';
import { getListColumnSelectedDefault, getUserInfoAruze } from '@commons/storage';
import { columns } from './colums';
import { toastFail } from '@commons/utils';
import { useHistory } from 'react-router';
import { PATH_ROUTE } from '@constants/pathRoute';
import { commonApi } from '@services/apis/common';
import { getPropertyByPath, handleSetListColumnChecked } from '@constants/shared';
import { useTranslation } from 'react-i18next';

const ListRequestCheck = () => {
    const history = useHistory();
    const userInfo = getUserInfoAruze();
    const [loading, setLoading] = useState(false);
    const [loadingExportExcell, setLoadingExportExcell] = useState(false);

    const {t } = useTranslation();
    // Param dùng trong redirect tư công việc chung
    //Filter
    const [checkedOptionFilter, setCheckedOptionFilter] = React.useState([]);
    const property = getPropertyByPath()
    const defaultColumnChecked = getListColumnSelectedDefault();
    const colIds = columns.map(val => val.id);
    const [checkedColumns, setCheckedColumns] = React.useState(defaultColumnChecked[property] ? defaultColumnChecked[property] : colIds);
    //Table
    const [dataSource, setDataSource] = useState([]);
    const [selected, setSelected] = useState([]);
    const [order, setOrder] = useState(null);
    const [orderBy, setOrderBy] = useState(null);
    const cols = columns.filter((col) => checkedColumns.includes(col.id));
    //Paging
    const [limit, setLimit] = React.useState(20);
    const [page, setPage] = React.useState(1);
    const [total, setTotal] = React.useState(0);

    const [listSyncOption, setListSyncOption] = useState([]);
    const [state, setState] = useState([]);
    // option filter
    const [filterRequestCheck, setFilterRequestCheck] = useState({
        login: userInfo.login,
        limit: 20,
        page: 1,
        sort: 'create_date desc',
        filter_conditions: {},
        value: {},
    });

    const actionSearchRequestCheck = () => {
        if (page === 1) {
            return getListRequestCheck(filterRequestCheck);
        }
        setPage(1);
    };
    const getListRequestCheck = (payload) => {
        const createDate =  payload?.filter_conditions?.create_date?.length > 0 ? payload?.filter_conditions?.create_date.map(val => val.format('YYYY-MM-DD')) : undefined;
        setLoading(true);
        const data = {
            data: {
                login: payload?.login,
                params: {
                    limit: payload?.limit,
                    page: payload?.page,
                    sort: payload?.sort,
                    filter_conditions: {
                        ...payload?.filter_conditions,
                        status: state?.length > 0 ? state.map(item => item?.value) : undefined,
                        create_date: createDate
                    },
                },
            },
            key: 'request.tracking.profile',
            method: 'get_list_request_tracking_profile',
        };
        commonApi(data)
            .then((response) => {
                const { result = {} } = response?.data;
                const { DATA = {}, RESULT = '', MESSAGE = '' } = result;
                const { records = [], total_record = 0 } = DATA;
                if (RESULT === 'SUCCESS') {
                    setDataSource(records);
                    const arraySync = records?.length > 0 && records.map(item => ({
                         id: item?.id,
                         label: item?.name,
                         value: item?.id
                    }))
                    setListSyncOption(arraySync)
                    setTotal(total_record);
                } else {
                    toastFail(MESSAGE ? MESSAGE : t('da_co_loi_xay_ra'));
                }
            })
            .catch((error) => {
                toastFail(error?.data?.MESSAGE ? error?.data?.MESSAGE : t('da_co_loi_xay_ra'));
            })
            .finally(() => {
                setLoading(false);
            });
    };

    // change data filter
    const handleChangeFilterRequestCheck = (key, value) => {
        if (key) {
            setFilterRequestCheck({
                ...filterRequestCheck,
                page: 1,
                filter_conditions: {
                    ...filterRequestCheck.filter_conditions,
                    [key]: value?.value ?? value ?? undefined,
                },
                value: {
                    ...filterRequestCheck.value,
                    [key]: value,
                },
            });
        }
    };
    // check page , limit
    useEffect(() => {
        if (page && limit) {
            const payload = {
                ...filterRequestCheck,
                page: page,
                limit: limit,
            };
            setFilterRequestCheck(payload);
            getListRequestCheck(payload);
        }
    }, [page, limit]);
    // // sort data
    useEffect(() => {
        if (order && orderBy) {
            const payload = {
                ...filterRequestCheck,
                sort: `${orderBy} ${order}`,
                page: 1,
                limit: limit,
            };
            setFilterRequestCheck(payload);
            if (page === 1) {
                return getListRequestCheck(payload);
            }
            setPage(1);
        }
    }, [order, orderBy]);
    
    // action click go detail
    const handleClickRow = (id) => {
        window.open(`${process.env.REDIRECT_URL}${PATH_ROUTE.viewRequestCheck.slice(1)}/${id}`, '_blank');
    };

    useEffect(() => {
        if(!defaultColumnChecked[property]){
            handleSetListColumnChecked(colIds);
        }
    },[])
    return (
        <>
            <PageComponent
                showHeader
                headerTitle={t('yeu_cau_kiem_tra_ho_so')}
                showFilter
                filter={
                    <Filter
                        checkedOptionFilter={checkedOptionFilter}
                        setCheckedOptionFilter={setCheckedOptionFilter}
                        handleChangeFilterRequestCheck={handleChangeFilterRequestCheck}
                        handSearch={actionSearchRequestCheck}
                        filterRequestCheck={filterRequestCheck}
                        listSyncOption={listSyncOption}
                        setState={setState}
                        state={state}
                    />
                }
                showGroupButtonAction
                groupButtonAction={
                    <Action
                        loadingExportExcell={loadingExportExcell}
                        checkedColumns={checkedColumns}
                        setCheckedColumns={setCheckedColumns}
                        selected={selected}
                        setSelected={setSelected}
                    />
                }
                showFooter
                footer={<CustomizePagination limit={limit} setLimit={setLimit} setPage={setPage} page={page} total={total} />}
            >
                <CustomizedTable
                    columns={cols}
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

export default ListRequestCheck;
