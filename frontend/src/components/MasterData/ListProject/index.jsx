import PageComponent from '@commons/PageComponent';
import React, { useState, useEffect } from 'react';
import Action from './Action';
import Filter from './Filter';
import CustomizePagination from '@commons/CustomizePagination';
import CustomizedTable from '@commons/CustomizedTable';
import { getListColumnSelectedDefault, getTokenAzure, getUserInfoAruze } from '@commons/storage';
import { columns } from './colums';
import { toastFail } from '@commons/utils';
import { useHistory } from 'react-router';
import { PATH_ROUTE } from '@constants/pathRoute';
import { commonApi } from '@services/apis/common';
import axios from 'axios';
import { API_END_POINT } from '@services/types/apiEndPoint';
import { getPropertyByPath, handleSetListColumnChecked } from '@constants/shared';

const ListProject = () => {
    const history = useHistory();
    const userInfo = getUserInfoAruze();
    const [loading, setLoading] = useState(false);
    const [loadingExportExcell, setLoadingExportExcell] = useState(false);

    // Param dùng trong redirect tư công việc chung
    //Filter
    const [checkedOptionFilter, setCheckedOptionFilter] = React.useState([]);
    const property = getPropertyByPath()
    const defaultColumnChecked = getListColumnSelectedDefault();
    const colIds = columns.map(val => val.id);
    const [checkedColumns, setCheckedColumns] = React.useState(defaultColumnChecked[property] ? defaultColumnChecked[property] :colIds);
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
    // option filter
    const [filterProject, setFilterProject] = useState({
        login: userInfo.login,
        limit: 20,
        page: 1,
        sort: 'create_date desc',
        filter_conditions: {
            active:{
                id: 2,
                value: true,
                label: 'Hiệu lực',  
            }
        },
        value: {
            active:{
                id: 2,
                value: true,
                label: 'Hiệu lực',  
            }
        },
    });

    const actionSearchProject = () => {
        if (page === 1) {
            return getListProject(filterProject);
        }
        setPage(1);
    };
    const getListProject = (payload) => {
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
                        active: payload?.filter_conditions?.active !== 'none' ? payload?.filter_conditions?.active : undefined,
                        check_cms:payload?.filter_conditions?.check_cms !== 'all' ? payload?.filter_conditions?.check_cms : undefined,
                        create_date: createDate
                    },
                },
            },
            key: 'project.management',
            method: 'get_list_project',
        };
        commonApi(data)
            .then((response) => {
                const { result = {} } = response?.data;
                const { DATA = {}, RESULT = '', MESSAGE = '' } = result;
                const { records = [], total_records = 0 } = DATA;
                if (RESULT === 'SUCCESS') {
                    setDataSource(records);
                    setTotal(total_records);
                } else {
                    toastFail(MESSAGE ? MESSAGE : 'Đã có lỗi xảy ra');
                }
            })
            .catch((error) => {
                toastFail(error?.data?.MESSAGE ? error?.data?.MESSAGE : 'Đã có lỗi xảy ra');
            })
            .finally(() => {
                setLoading(false);
            });
    };

    // useEffect(() => {
    //     getListProject(filterProject);
    // }, []);

    // change data filter
    const handleChangeFilterProject = (key, value) => {
        if (key) {
            setFilterProject({
                ...filterProject,
                page: 1,
                filter_conditions: {
                    ...filterProject.filter_conditions,
                    [key]: value?.value ?? value ?? undefined,
                },
                value: {
                    ...filterProject.value,
                    [key]: value,
                },
            });
        }
    };
    // check page , limit
    useEffect(() => {
        if (page && limit) {
            const payload = {
                ...filterProject,
                page: page,
                limit: limit,
            };
            setFilterProject(payload);
            getListProject(payload);
        }
    }, [page, limit]);
    // // sort data
    useEffect(() => {
        if (order && orderBy) {
            const payload = {
                ...filterProject,
                sort: `${orderBy} ${order}`,
                page: 1,
                limit: limit,
            };
            setFilterProject(payload);
            if (page === 1) {
                return getListProject(payload);
            }
            setPage(1);
        }
    }, [order, orderBy]);
    // action click go detail
    const handleClickRow = (id) => {
        window.open(`${process.env.REDIRECT_URL}${PATH_ROUTE.viewProject.slice(1)}/${id}`, '_blank');
    };
    // action export excel
    const handExportExcell = () => {
        const createDate =  filterProject?.filter_conditions?.create_date?.length > 0 ? filterProject?.filter_conditions?.create_date.map(val => val.format('YYYY-MM-DD')) : undefined;
        setLoadingExportExcell(true);
        const formData = new FormData();
        formData.append('login', getUserInfoAruze()?.login)
        const params = {
            limit: limit,
            page: 1,
            sort: order ? `${orderBy} ${order}` : "create_date desc",
            sort_by: orderBy ? orderBy : undefined,
            filter_conditions:{
                ...filterProject?.filter_conditions,
                active: filterProject?.filter_conditions?.active !== 'none' ? filterProject?.filter_conditions?.active : undefined,
                check_cms:filterProject?.filter_conditions?.check_cms !== 'all' ? filterProject?.filter_conditions?.check_cms : undefined,
                create_date: createDate
            },
        }
        formData.append('params', JSON.stringify(params))
        const xAccessToken = getTokenAzure();
        const headers = {
            Authorization: `Bearer ${xAccessToken}`,
            'Content-Type': 'application/json',
        };
        axios({
            url: `${API_END_POINT}/v2/common/download/project.management/export_excel_project`,
            method: 'POST',
            data: formData,
            responseType: 'blob', // important
            headers: headers,
        }).then(r => {
            const url = window.URL.createObjectURL(new Blob([r.data]));
            const link = document.createElement('a');
            link.href = url;
            link.target = "_blank";
            link.setAttribute('download', "Danh sách dự án.xlsx"); //or any other extension
            document.body.appendChild(link);
            link.click();
            setLoadingExportExcell(false);
        })
            .catch(err => {
                setLoadingExportExcell(false);
                toastFail('Đã có lỗi xảy ra khi tải file xuống')
            })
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
                headerTitle="Danh sách dự án"
                showFilter
                filter={
                    <Filter
                        checkedOptionFilter={checkedOptionFilter}
                        setCheckedOptionFilter={setCheckedOptionFilter}
                        handleSearch={actionSearchProject}
                        handleChangeFilterProject={handleChangeFilterProject}
                        handSearch={actionSearchProject}
                        filterProject={filterProject}
                    />
                }
                showGroupButtonAction
                groupButtonAction={
                    <Action
                        loadingExportExcell={loadingExportExcell}
                        handExportExcell={handExportExcell}
                        checkedColumns={checkedColumns}
                        setCheckedColumns={setCheckedColumns}
                        selected={selected}
                        setSelected={setSelected}
                        actionSearchProject={actionSearchProject}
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
                    isHasCheckbox={true}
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

export default ListProject;
