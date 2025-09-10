import PageComponent from '@commons/PageComponent';
import React,{ useState, useEffect } from 'react';
import ActionKPI from './ActionKPI';
import FilterKPI from './FilterKPI';
import TableKPI from './TableKPI';
import { getUserInfoAruze, getTokenAzure } from '@commons/storage';
import CustomizePagination from '@commons/CustomizePagination';
import { useLocation } from 'react-router';
import { commonApi } from '@services/apis/common';
import * as settingCommonAction from '@actions/settingCommon';
import { PATH_ROUTE } from '@constants/pathRoute';
import { useDispatch } from 'react-redux';

const ConfigurationKPI = props => {
    const userInfo = getUserInfoAruze();
    const dispatch = useDispatch();

    //Table
    const [dataSource, setDataSource] = useState([]);
    const [selected, setSelected] = useState([]);
    const [order, setOrder] = useState();
    const [orderBy, setOrderBy] = useState();

    //Paging
    const [limit, setLimit] = React.useState(20);
    const [page, setPage] = React.useState(1);
    const [total, setTotal] = React.useState(0);

    //Filter
    const [filterCondition, setFilterCondition] = useState({});

    const [isLoadingList, setIsLoadingList] = useState(false);
    const location = useLocation();

    //action
    const [isLoading, setIsLoading] = useState(false);
    const [reloadCreate, setReloadCreate] = useState(false);

    const [kpiUomDataList, setKpiUomDataList] = useState([]);
    const [kpiCategoryDataList, setKpiCategoryDataList] = useState([]);
    const [isSearching, setIsSearching] = useState(false);

    useEffect(() => {
        // Set breadcrumb
        dispatch(settingCommonAction.setBreadcrumb([
            { label: 'EWH', path: PATH_ROUTE.homePage },
            { label: 'Công việc', path: PATH_ROUTE.dashboard },
            { label: 'Danh mục KPI', path: PATH_ROUTE.configurationKPI }
        ]));
        return () => {
            dispatch(settingCommonAction.clearBreadcrumb());
        };
    }, []);

    const fetchConfig = {
        kpi_unit: {
            key: 'master.data.kpi.uom',
            method: 'get_kpi_uom_list_data',
            setData: setKpiUomDataList,
            type: 'uom',
        },
        kpi_category: {
            key: 'master.data.kpi.category',
            method: 'get_kpi_category_list_data',
            setData: setKpiCategoryDataList,
            type: 'category',
        },
    };

    const mapRecords = (records = [], type) =>
        records.map(val => ({
            id: val.id,
            value: val.id,
            label:
                type === 'category'
                    ? `${val?.code || ''} - ${val?.name || ''}`
                    : val?.name || '',
        }));

    const fetchSelectList = async (fieldName, keyword = '') => {
        const cfg = fetchConfig[fieldName];
        if (!cfg) return;

        setIsSearching(true);
        try {
            const payload = {
                data: {
                    login: userInfo?.login,
                    params: {
                        limit: 10,
                        page: 1,
                        filter_conditions:{
                            keyword,
                        }
                    },
                },
                key: cfg.key,
                method: cfg.method,
            };

            const res = await commonApi(payload);
            const records = res?.data?.result?.DATA?.records ?? [];
            cfg.setData(mapRecords(records, cfg.type));
        } catch (err) {
            console.error(err);
        } finally {
            setIsSearching(false);
        }
    };

    useEffect(() => {
        fetchSelectList('kpi_unit');
        fetchSelectList('kpi_category');
    }, []);

    const onChangeSearch = ({ fieldName, inputValue }) => {
        fetchSelectList(fieldName, inputValue);
    };

    // fetch data
    const fetKpiList = async (newCondition) => {
        setIsLoadingList(true);
        try {
            const payload = {
                data: {
                    login: userInfo?.login,
                    params: {
                        limit: 10,
                        page: 1,
                        filter_conditions: {
                            ...(newCondition ?? filterCondition)
                        }
                    },
                },
                key: 'master.data.kpi',
                method: 'get_kpi_list_data',
            };

            const res = await commonApi(payload);
            const result = res?.data?.result;
            if (result?.RESULT === 'SUCCESS') {
                const total = result?.DATA?.total_record;
                setTotal(total);
                if (Array.isArray(result?.DATA?.records)) setDataSource(result?.DATA?.records);
            }else{
                setDataSource([]);
            }
            setSelected([]);
        } catch (err) {
            console.error(err);
        } finally {
            setIsLoadingList(false);
        }
    };

    //search
    const handSearch = (newCondition) => {
        if(page === 1) {
            fetKpiList(newCondition);
        }
        setPage(1);
    };

    useEffect(() => {
        fetKpiList();
    }, [limit, page, orderBy, order]);

    return (
        <PageComponent
            showFilter
            filter={
                <FilterKPI
                    kpiUomDataList={kpiUomDataList}
                    onChangeSearch={onChangeSearch}
                    isSearching={isSearching}
                    handSearch={handSearch}
                    setFilterCondition={setFilterCondition}
                />
            }
            showGroupButtonAction
            groupButtonAction={
                <ActionKPI
                    kpiUomDataList={kpiUomDataList}
                    kpiCategoryDataList={kpiCategoryDataList}
                    onChangeSearch={onChangeSearch}
                    isSearching={isSearching}
                />
            }
            showFooter
            footer={
                <CustomizePagination
                    limit={limit}
                    setLimit={setLimit}
                    setPage={setPage}
                    page={page}
                    total={total}/>
            }
        >
            <TableKPI
                selected={selected}
                setSelected={setSelected}
                isHasCheckbox={true}
                dataSource={dataSource}
                order={order}
                orderBy={orderBy}
                setOrderBy={setOrderBy}
                setOrder={setOrder}
                isLoading={isLoadingList}/>
        </PageComponent>
    );
};

export default ConfigurationKPI;