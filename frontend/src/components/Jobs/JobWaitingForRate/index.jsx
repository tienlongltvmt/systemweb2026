import CustomizedTable from "@commons/CustomizedTable";
import CustomizePagination from '@commons/CustomizePagination';
import PageComponent from "@commons/PageComponent";
import { getListColumnSelectedDefault, getUserInfoAruze, setListColumnSelectedDefault } from '@commons/storage';
import { commonApi } from "@services/apis/common";
import { getListSubTaskNewV2 } from "@services/apis/work";
import React, { useEffect, useState } from 'react';
import ActionJobWaitingForRate from "./ActionJobWaitingForRate";
import { columns } from './colums';
import FilterJobWaitingForRate from "./FilterJobWaitingForRate";
import WorkRate from "./WorkRate";
import { useHistory } from "react-router";
import { PATH_ROUTE } from "@constants/pathRoute";
import { useSelector } from "react-redux";
import { handleSetListColumnChecked } from "@constants/shared";
import { useTranslation } from "react-i18next";


const JobWaitingForRate = props => {
    const { defaultMarginTop } = props;
    const {t} = useTranslation();
    const history = useHistory();
    const userInfo = getUserInfoAruze();
    const [loading, setLoading] = useState(false);
    //Filter
    const [checkedOptionFilter, setCheckedOptionFilter] = React.useState([]);
    const [filterCondition, setFilterCondition] = useState({});
    //Action
    const property = 'waiting-for-rating'
    const defaultColumnChecked = getListColumnSelectedDefault();
    const colIds = columns.map(val => val.id);
    const [checkedColumns, setCheckedColumns] = React.useState(defaultColumnChecked[property] ? defaultColumnChecked[property] : colIds);
    //Table
    const [dataSource, setDataSource] = useState([]);
    const [selected, setSelected] = useState([]);
    // Đánh giá công việc
    const [dataPersonal, setDataPersonal] = React.useState(null);
    const [visibleDialog, setVisibleDialog] = useState(false);
    const [typeDialog, setTypeDialog] = useState('');
    const [request_id, setRequest_id] = React.useState(null);
    const [departments, setDepartments] = useState([])
    const [department, setDepartment] = React.useState([])
    const cols = columns.filter(col => checkedColumns.includes(col.id))
    //Paging
    const [limit, setLimit] = React.useState(20);
    const [page, setPage] = React.useState(1);
    const [total, setTotal] = React.useState(0);
    // status common
    const commonStatus = useSelector(s => s.common.status)
    const dataDetailRating = useSelector(s => s.common.dataDetail)
    ///////////////Filter//////////////////////////////////////////
    const handSearch = () => {
        setLoading(true)
        const payload = {
            data: {
                login: userInfo?.login,
                params: {
                    limit: limit,
                    page: page,
                    filter_conditions: {
                        ...filterCondition
                    },
                }
            },
            key: "request.request",
            method: "get_data_for_waiting_rate_list_api",
        }
        commonApi(payload).then(response => {
            if (response?.data.result?.RESULT === "SUCCESS") {
                const lst = response?.data.result;
                const total = lst?.DATA?.total_record;
                if (total) setTotal(total)
                setDataSource(lst?.DATA?.data || []);
            }
            setLoading(false)
        }).catch(err => setLoading(false));
    }

    ///////////////Action//////////////////////////////////////////
    const handleClickRow = id => {
        return history.push({
            pathname: `${PATH_ROUTE.detailRequestNew}/${id}`,
            state: { path_name: PATH_ROUTE.businessAwaitReview }
        });
    }
    ///////////////////////////////////////////////////////////////

    /////////////// Table//////////////////////////////////////////
    useEffect(() => {
        setLoading(true)
        const payload = {
            data: {
                login: userInfo?.login,
                params: {
                    limit: limit,
                    page: page,
                    filter_conditions: {
                        rated: false
                    },
                }
            },
            key: "request.request",
            method: "get_data_for_waiting_rate_list_api",
        }
        commonApi(payload).then(response => {
            if (response?.data?.result?.RESULT === "SUCCESS") {
                const lst = response?.data?.result;
                const total = lst?.DATA?.total_record;
                if (total) setTotal(total)
                if (Array.isArray(lst?.DATA?.data) && lst?.DATA?.data?.length > 0) setDataSource(lst?.DATA?.data);
            }
            setLoading(false)
        }).catch(err => setLoading(false));
    }, [limit, page])

    const setDepartmentDetails = (listDepartment = []) => {
        // const listDepartment = res?.data?.result.DATA.DATA.departments;
        const item = listDepartment?.filter(i => i?.active === true)?.map(i => i.name)
        const dataSet = item?.length === 1 ? item : item.slice(0, 1)
        setDepartment(dataSet)
        const convertDepartmentList = Array.isArray(listDepartment) && listDepartment?.length > 0 ? listDepartment?.map((item) => {
            return {
                id: item.id,
                value: item.id,
                label: item.name,
                data: { ...item }
            }
        }) : [];
        setDepartments(convertDepartmentList);
    }

    // Rating
    const handleClickActionHover = (data) => {
        setRequest_id(data?.id);
        if (data?.buttons[0].key == 'personal_reviews') {
            setDataPersonal(data);
            setVisibleDialog(true);
            setTypeDialog('personal_reviews');
        }
        if (data?.buttons[0].key == 'department_reviews') {
            const payloadDepartments = {
                data: {
                    login: userInfo.login,
                    id: request_id
                },
                key: "request.request",
                method: "action_open_department_rating",
            }
            commonApi(payloadDepartments).then(res => {
                if (res?.data?.result?.RESULT === "SUCCESS") {
                    setVisibleDialog(true);
                    setDepartmentDetails(res?.data?.result.DATA.DATA.departments)
                }

            })
            setTypeDialog('department_reviews');
        }
    };

    const closeDialog = () => {
        setVisibleDialog(false);
        setTypeDialog('key');
        handSearch();
    };
    /////////////////////////////////////////////////////////////////////
    useEffect(() => {
        if (commonStatus.isGetDetail) {
            setDepartmentDetails(dataDetailRating?.DATA?.departments)
        }
    }, [commonStatus])

    useEffect(() => {
        if(!defaultColumnChecked[property]){
            handleSetListColumnChecked(colIds,property)
        }
    },[])
    return (
        <>
            <PageComponent
                heightPageContent={`calc(100vh - 320px)`}
                defaultMarginTop={defaultMarginTop}
                //showHeader
                headerTitle={t('cong_viec_cho_danh_gia')}
                showFilter
                filter={<FilterJobWaitingForRate
                    checkedOptionFilter={checkedOptionFilter}
                    setCheckedOptionFilter={setCheckedOptionFilter}
                    handSearch={handSearch}
                    filterCondition={filterCondition}
                    setFilterCondition={setFilterCondition}
                />}
                showGroupButtonAction
                groupButtonAction={
                    <ActionJobWaitingForRate
                        checkedColumns={checkedColumns}
                        setCheckedColumns={setCheckedColumns}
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
                    handleClickActionHover={handleClickActionHover} />
            </PageComponent>
            <WorkRate
                openDialog={visibleDialog && typeDialog}
                onCloseDialog={closeDialog}
                request_id={request_id}
                convertDepartmentList={departments}
                setDepartment={setDepartment}
                department={department}
                typeDialog={typeDialog}
                data={dataPersonal}
                filterWork={filterCondition}
            />
        </>
    )
}

export default JobWaitingForRate;