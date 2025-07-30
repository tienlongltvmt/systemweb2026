import CustomizedTable from "@commons/CustomizedTable";
import CustomizePagination from '@commons/CustomizePagination';
import PageComponent from "@commons/PageComponent";
import { getListColumnSelectedDefault, getUserInfoAruze, setListColumnSelectedDefault } from '@commons/storage';
import { getListSubTaskNewV2 } from "@services/apis/work";
import React, { useEffect, useState } from 'react';
import { useSelector } from 'react-redux';
import ActionJobLookup from "./ActionJobCommon";
import FilterJobLookup from "./FilterJobCommon";
import WorkAcceptDialog from "./WorkAcceptDialog";
import { columns } from './colums'
import { toastFail } from '@commons/utils';
import { workReassign } from "@services/actions/work";
import { useDispatch } from 'react-redux';
import { useHistory } from "react-router";
import { PATH_ROUTE } from "@constants/pathRoute";
import { getPropertyByPath, handleSetListColumnChecked } from "@constants/shared";

const JobCommon = props => {
    const {defaultMarginTop} = props;
    const history = useHistory();
    const dispatch = useDispatch();
    const userInfo = getUserInfoAruze();
    const [loading, setLoading] = useState(false);
    //Filter
    const [checkedOptionFilter, setCheckedOptionFilter] = React.useState([1,2,3]);
    const [filterCondition, setFilterCondition] = useState({});
    //Action
    const property = 'public'
    const defaultColumnChecked = getListColumnSelectedDefault();
    const colIds = columns.map(val => val.id);
    const [checkedColumns, setCheckedColumns] = React.useState(defaultColumnChecked[property] ? defaultColumnChecked[property] :colIds);
    //Table
    const [dataSource, setDataSource] = useState([]);
    const [selected, setSelected] = useState([]);
    const cols = columns.filter(col => checkedColumns.includes(col.id))
    //Paging
    const [limit, setLimit] = React.useState(20);
    const [page, setPage] = React.useState(1);
    const [total, setTotal] = React.useState(0);
    //Dialog
    const [openEdit, setOpenEdit] = React.useState(false);

    // Saga
    const statusWork = useSelector(state => state.work.status)
    const errors = useSelector(state => state.work.errors)
    ///////////////Filter//////////////////////////////////////////
    const handSearch = () => {
        setLoading(true)
        const param = {
            login: userInfo?.login,
            params: {
                limit: limit,
                page: page,
                sort: "create_date desc",
                filter_conditions: {
                    public: true,
                    group_parent: false,
                    assign_department: [userInfo?.department_id],
                    ...filterCondition
                },
            }
        }
        getListSubTaskNewV2(param).then(response => {
            const { status, data } = response;
            const lst = data?.result;
            if (lst?.RESULT === 'SUCCESS') {
                const total = lst?.DATA?.total_record;
                if (total) setTotal(total)
                if (Array.isArray(lst?.DATA?.data)) setDataSource(lst?.DATA?.data);
            }
            setLoading(false)
        }).catch(err => setLoading(false));
    }

    useEffect(() => {
        const listener = event => {
          if (event.code === "Enter" || event.code === "NumpadEnter") {
            handSearch();
            event.preventDefault();
          }
        };
        document.addEventListener("keydown", listener);
        return () => {
          document.removeEventListener("keydown", listener);
        };
    }, [filterCondition]);

    ///////////////Action//////////////////////////////////////////
    const handAccept = () => {
        if (selected.length === 0) toastFail('Vui lòng chọn ít nhất một công việc để nhận việc!')
        else {
            setOpenEdit(true);
        }

    }

    const onClickSaveReAssignment = (data) => {
        setOpenEdit(false);
        dispatch(workReassign({
            login: userInfo?.login,
            user_id: userInfo?.uid,
            request_id: selected,
            assign_department: userInfo?.department_id,
            comment: data.comment,
        }))
    }

    useEffect(() => {
        if (statusWork.isWorkReassign) {
            setSelected([])
            handSearch();
        }
        if (errors) {
        }
    }, [statusWork, errors])

    const handleClickRow = id => {
        return window.open(`${process.env.REDIRECT_URL}${PATH_ROUTE.detailRequestNew.slice(1)}/${id}`, '_blank')
    }

    ///////////////////////////////////////////////////////////////

    /////////////// Table//////////////////////////////////////////
    useEffect(() => {
        setLoading(true)
        const param = {
            login: userInfo?.login,
            params: {
                limit: limit,
                page: page,
                sort: "create_date desc",
                filter_conditions: {
                    public: true,
                    group_parent: false,
                    assign_department: [userInfo?.department_id],
                    status: [
                        "started",
                        "need_receive",
                        "waiting_done",
                        "doing",
                        "refuse_done",
                        "draft",
                        "save_request_request"
                    ],
                    ...filterCondition
                },
            }
        }

        getListSubTaskNewV2(param).then(response => {
            const { status, data } = response;
            if (status === 200 && _.isEmpty(data.error)) {
                const lst = data?.result;
                const total = lst?.DATA?.total_record;
                if (total) setTotal(total)
                if (Array.isArray(lst?.DATA?.data) && lst?.DATA?.data?.length > 0) setDataSource(lst?.DATA?.data);
            }
            setLoading(false)
        }).catch(err => setLoading(false));
    }, [limit, page])
    /////////////////////////////////////////////////////////////////////

    const handleClose = () => {
        setOpenEdit(false);
    };

    useEffect(() => {
        if(!defaultColumnChecked[property]){
            handleSetListColumnChecked(colIds,property);
        }
    },[])
    return (
        <>
            <PageComponent
                heightPageContent={`calc(100vh - 320px)`}
                defaultMarginTop={defaultMarginTop}
                //showHeader
                headerTitle='Công việc chung'
                showFilter
                filter={<FilterJobLookup
                    checkedOptionFilter={checkedOptionFilter}
                    setCheckedOptionFilter={setCheckedOptionFilter}
                    handSearch={handSearch}
                    filterCondition={filterCondition}
                    setFilterCondition={setFilterCondition}
                />}
                showGroupButtonAction
                groupButtonAction={
                    <ActionJobLookup
                        handAccept={handAccept}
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
                    dataSource={dataSource}
                    isHasCheckbox={true}
                    selected={selected}
                    setSelected={setSelected} 
                    isLoading={loading} />
            </PageComponent>
            <WorkAcceptDialog
                openDialog={openEdit}
                onCloseDialog={handleClose}
                onClickSaveReAssignment={onClickSaveReAssignment}
            />
        </>
    )
}

export default JobCommon;