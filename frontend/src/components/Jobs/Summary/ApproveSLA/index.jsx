import CustomizedTable from "@commons/CustomizedTable";
import CustomizePagination from '@commons/CustomizePagination';
import PageComponent from "@commons/PageComponent";
import { getUserInfoAruze } from '@commons/storage';
import ApprovedChangeSLAComponent from "@components/Jobs/Detail/DialogHandle/ApprovedChangeSLAComponent";
import RejectChangeSLAComponent from "@components/Jobs/Detail/DialogHandle/RejectChangeSLAComponent";
import { PATH_ROUTE } from "@constants/pathRoute";
import { commonApi } from "@services/apis/common";
import React, { useEffect, useState } from 'react';
import { useDispatch } from 'react-redux';
import { useHistory } from "react-router";
import { columns } from './colums';
import FilterApproveSLA from "./FilterApproveSLA";

const ApproveSLA = props => {
    const {defaultMarginTop} = props;
    const history = useHistory();
    const dispatch = useDispatch();
    const userInfo = getUserInfoAruze();
    const [loading, setLoading] = useState(false);
    const [loadingExportExcell, setLoadingExportExcell] = useState(false);
    //Filter
    const [checkedOptionFilter, setCheckedOptionFilter] = React.useState([]);
    const [filterCondition, setFilterCondition] = useState({state: 'offer'});
    //Action
    const colIds = columns.map(val => val.id);
    const [checkedColumns, setCheckedColumns] = React.useState(colIds);
    const [visibleDialog, setVisibleDialog] = useState(false);
    const [typeDialog, setTypeDialog] = useState('');
    const [idSLA, setIdSLA] = useState(0);
    //Table
    const [dataSource, setDataSource] = useState([]);
    const [selected, setSelected] = useState([]);
    const cols = columns.filter(col => checkedColumns.includes(col.id))
    //Paging
    const [limit, setLimit] = React.useState(20);
    const [page, setPage] = React.useState(1);
    const [total, setTotal] = React.useState(0);
    ///////////////Filter//////////////////////////////////////////
    const handSearch = () => {
        setLoading(true)
        const payload = {
            data:{
                login: userInfo.login,
                params: {
                    limit: limit,
                    page: page,
                    filter_conditions: {...filterCondition}
                },   
            },    
            key:"request.dashboard",
            method:"get_sla_list",
        }
        commonApi(payload).then(response => {
            const { status, data } = response;
            if (data?.result?.RESULT === 'SUCCESS') {
                const lst = data?.result?.DATA;
                const total = lst?.total_record;
                setTotal(total || 0)
                if (Array.isArray(lst?.records)) setDataSource(lst?.records);
            }
            setLoading(false)
        }).catch(err => setLoading(false));
    }

    ///////////////Action//////////////////////////////////////////
    const closeDialog = (action) => {
        setVisibleDialog(false);
        setTypeDialog('');
        if(action) handSearch();
    };

    const handleClickActionHover = (key, data) => {
        setVisibleDialog(true);
        setTypeDialog(key);
        setIdSLA(data?.id);
    }

    const handleClickRow = (id, request_id) => {
        if(request_id) {
            window.open(`${process.env.REDIRECT_URL}${PATH_ROUTE.detailRequestNew.slice(1)}/${request_id}?redirectSummary=true`, '_blank')
        }
    }
    ///////////////////////////////////////////////////////////////

    /////////////// Table//////////////////////////////////////////
    useEffect(() => {
        setLoading(true)
        const payload = {
            data:{
                login: userInfo.login,
                params: {
                    limit: limit,
                    page: page,
                    filter_conditions: {...filterCondition}
                },   
            },    
            key:"request.dashboard",
            method:"get_sla_list",
        }
        commonApi(payload).then(response => {
            const { status, data } = response;
            if (data?.result?.RESULT === 'SUCCESS') {
                const lst = data?.result?.DATA;
                const total = lst?.total_record;
                if (total) setTotal(total)
                if (Array.isArray(lst?.records)) setDataSource(lst?.records);
            }
            setLoading(false)
        }).catch(err => setLoading(false));
    }, [limit, page])
    /////////////////////////////////////////////////////////////////////

    return (
        <>
            <PageComponent
                heightPageContent={`calc(100vh - 275px)`}
                defaultMarginTop={defaultMarginTop}
                //showHeader
                headerTitle='Phê duyệt SLA'
                showFilter
                filter={<FilterApproveSLA
                    handSearch={handSearch}
                    setFilterCondition={setFilterCondition}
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
                    handleClickActionHover={handleClickActionHover}/>
            </PageComponent>
            {typeDialog == "action_change_approve_SLA" && (
                <ApprovedChangeSLAComponent
                    openDialog={visibleDialog}
                    closeDialog={closeDialog}
                    typeDialog={typeDialog}
                    idSLA={idSLA}
                />
            )}

            {typeDialog == "action_change_reject_SLA" && (
                <RejectChangeSLAComponent
                    openDialog={visibleDialog}
                    closeDialog={closeDialog}
                    typeDialog={typeDialog}
                    idSLA={idSLA}
                />
            )}
        </>
    )
}

export default ApproveSLA;