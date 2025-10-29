import PageComponent from '@commons/PageComponent';
import React,{ useState, useEffect } from 'react';
import Action from './Action';
import Filter from './Filter';
import Table from './Table';
import { getUserInfoAruze, getTokenAzure } from '@commons/storage';
import CustomizePagination from '@commons/CustomizePagination';
import { commonApi } from '@services/apis/common';
import * as settingCommonAction from '@actions/settingCommon';
import { PATH_ROUTE } from '@constants/pathRoute';
import { useDispatch } from 'react-redux';
import { FORM_MODE } from './formMode';
import { activeOptions } from './activeOptions';
import { toastFail } from '@commons/utils';

const ConfigCriteriaKPI = props => {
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

    //action
    const [isLoadingList, setIsLoadingList] = useState(false);
    const [reloadCreate, setReloadCreate] = useState(false);
    const [kpiUomDataList, setKpiUomDataList] = useState([]);
    const [kpiCategoryDataList, setKpiCategoryDataList] = useState([]);
    const [kpiDataList, setKpiDataList] = useState([]);
    const [isSearching, setIsSearching] = useState(false);
    const [openDialog, setOpenDialog] = useState(false);
    const [openActiveDialog, setOpenActiveDialog] = useState(false);
    const [isActive, setIsActive] = useState(false);
    const [mode, setMode] = useState(FORM_MODE.CREATE);
    const [editData, setEditData] = useState(null);

    const openCreateDialog = () => {
        setMode(FORM_MODE.CREATE);
        setEditData(null);
        setOpenDialog(true);
    };

    const openEditDialog = (row) => {
        setMode(FORM_MODE.EDIT);
        setEditData(mapRowToForm(row));
        setOpenDialog(true);
    };

    const mapRowToForm = (row) => {
        if (!row) return null;

        const active =
            activeOptions.find((e) => e.value === row?.active) || null;

        return {
            ...row,
            kpi_ids:{
                id: row.kpi?.id,
                value: row.kpi?.id,
                label: `${row.kpi?.kpi_code || ''} - ${row.kpi?.kpi_name || ''}`,
            },
            kpi_category: {
                id: row.kpi_category?.id,
                value: row.kpi_category?.id,
                label: `${row.kpi_category?.code || ''} - ${row.kpi_category?.name || ''}`,
            },
            kpi_unit: {
                id: row.kpi_unit?.id,
                value: row.kpi_unit?.id,
                label: row.kpi_unit?.name,
            },
            active,
        };
    };

    useEffect(() => {
        // Set breadcrumb
        dispatch(settingCommonAction.setBreadcrumb([
            { label: 'EWH', path: PATH_ROUTE.homePage },
            { label: 'Công việc', path: PATH_ROUTE.dashboard },
            { label: 'Tiêu chí KPI', path: PATH_ROUTE.configCriteriaKPI }
        ]));
        return () => {
            dispatch(settingCommonAction.clearBreadcrumb());
        };
    }, []);

    const fetchConfig = {
        kpi_unit: {
            key: 'kpi.masterdata.uom',
            method: 'get_kpi_uom_list_data',
            setData: setKpiUomDataList,
            type: 'uom',
        },
        kpi_category: {
            key: 'kpi.masterdata.category',
            method: 'get_kpi_category_list_data',
            setData: setKpiCategoryDataList,
            type: 'category',
        },
        kpi_ids: {
            key: 'kpi.masterdata.kpi',
            method: 'get_kpi_list_data',
            setData: setKpiDataList,
            type: 'kpi',
        },
    };

    const mapRecords = (records = [], type) =>
        records.map(val => {
            const base = {
                id: val.id,
                value: val.id,
                label:
                    type === 'uom'
                        ? val?.name || ''
                        : `${val?.code || val?.kpi_code || ''} - ${val?.name || val?.kpi_name || ''}`,
            };

            if (type === 'kpi') {
                return {
                    ...base,
                    kpi_category: val?.kpi_category,
                    kpi_unit: val?.kpi_unit,
                };
            }

            return base;
        });


    const fetchSelectList = async (fieldName, keyword = '') => {
        const cfg = fetchConfig[fieldName];
        if (!cfg) return;

        setIsSearching(true);
        try {
            const filterConditions = { keyword };

            if (cfg.type === 'kpi') {
                filterConditions.active = true;
            }

            const payload = {
                data: {
                    login: userInfo?.login,
                    params: {
                        page: 1,
                        filter_conditions: filterConditions,
                    },
                },
                key: cfg.key,
                method: cfg.method,
            };

            const res = await commonApi(payload);
            const records = res?.data?.result?.DATA?.records ?? [];
            const mapped = mapRecords(records, cfg.type);

            cfg.setData(mapped);
        } catch (err) {
            console.error(err);
        } finally {
            setIsSearching(false);
        }
    };

    // init load
    useEffect(() => {
        fetchSelectList('kpi_unit');
        fetchSelectList('kpi_category');
        fetchSelectList('kpi_ids');
    }, []);

    const onChangeSearch = ({ fieldName, inputValue }) => {

    };

    // fetch data
    const fetDataList = async (newCondition) => {
        setIsLoadingList(true);
        try {
            const payload = {
                data: {
                    login: userInfo?.login,
                    params: {
                        limit: limit,
                        page: page,
                        filter_conditions: {
                            ...(newCondition ?? filterCondition)
                        }
                    },
                },
                key: 'kpi.masterdata.kpi.criteria',
                method: 'get_kpi_criteria_list_data',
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
        const currentCondition = newCondition ?? filterCondition;
        if(page === 1) {
            fetDataList(currentCondition);
        }
        setPage(1);
    };

    useEffect(() => {
        fetDataList();
    }, [limit, page, orderBy, order]);

    useEffect(() => {
        if(reloadCreate) {
            setReloadCreate(false);
            fetDataList();
        }
    }, [reloadCreate]);

    const handlePopupOpenActive = () => {
        if (selected.length <= 0) {
            toastFail('Vui lòng tích chọn tiêu chí KPI');
        } else {
            setOpenActiveDialog(true);
            setIsActive(true);
        }
    };

    const handlePopupOpenUnActive = () => {
        if (selected.length <= 0) {
            toastFail('Vui lòng tích chọn tiêu chí KPI');
        } else {
            setOpenActiveDialog(true);
            setIsActive(false);
        }
    };

    return (
        <PageComponent
            showFilter
            filter={
                <Filter
                    kpiUomDataList={kpiUomDataList}
                    onChangeSearch={onChangeSearch}
                    isSearching={isSearching}
                    handSearch={handSearch}
                    setFilterCondition={setFilterCondition}
                />
            }
            showGroupButtonAction
            groupButtonAction={
                <Action
                    kpiUomDataList={kpiUomDataList}
                    kpiCategoryDataList={kpiCategoryDataList}
                    kpiDataList={kpiDataList}
                    onChangeSearch={onChangeSearch}
                    isSearching={isSearching}
                    setReloadCreate={setReloadCreate}
                    openDialog={openDialog}
                    setOpenDialog={setOpenDialog}
                    mode={mode}
                    editData={editData}
                    openCreateDialog={openCreateDialog}
                    handlePopupOpenActive={handlePopupOpenActive}
                    handlePopupOpenUnActive={handlePopupOpenUnActive}
                    openActiveDialog={openActiveDialog}
                    setOpenActiveDialog={setOpenActiveDialog}
                    isActive={isActive}
                    selected={selected}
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
            <Table
                selected={selected}
                setSelected={setSelected}
                isHasCheckbox={true}
                dataSource={dataSource}
                order={order}
                orderBy={orderBy}
                setOrderBy={setOrderBy}
                setOrder={setOrder}
                isLoading={isLoadingList}
                openEditDialog={openEditDialog}
            />
        </PageComponent>
    );
};

export default ConfigCriteriaKPI;