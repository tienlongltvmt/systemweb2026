import CustomizedTable from "@commons/CustomizedTable";
import CustomizePagination from '@commons/CustomizePagination';
import PageComponent from "@commons/PageComponent";
import { getUserInfoAruze } from '@commons/storage';
import { toastFail } from '@commons/utils';
import React, { useEffect, useState } from 'react';
import { columns } from './colums';
import axios from 'axios';
import { useHistory } from "react-router";
import { PATH_ROUTE } from "@constants/pathRoute";
import { commonApi } from "@services/apis/common";
import Filter from "./Filter";
import Action from "./Action";
import ChangeEfficiency from "./ChangeEfficiencyDialog";
import DetailDialog from "./DetailDialog";

const InvestorBranch = props => {
    const history = useHistory();
    const userInfo = getUserInfoAruze();
    const [loading, setLoading] = useState(false);
    //Filter
    const [checkedOptionFilter, setCheckedOptionFilter] = React.useState([]);
    const [filterCondition, setFilterCondition] = useState({ active: true });
    //Action
    const [checkedColumns, setCheckedColumns] = React.useState(columns.map(item => item.id));
    const cols = columns.filter(col => checkedColumns.includes(col.id))
    //Table
    const [dataSource, setDataSource] = useState([]);
    const [selected, setSelected] = useState([]);
    //Paging
    const [limit, setLimit] = React.useState(20);
    const [page, setPage] = React.useState(1);
    const [total, setTotal] = React.useState(0);

    const [efficiencyStatus, setEfficiencyStatus] = useState('');
    const [openEfficiencyStatusDialog, setOpenEfficiencyStatusDialog] = useState(false);
    const [openDetailDialog, setOpenDetailDialog] = useState(false);

    const [idEdit, setIdEdit] = useState(null);

    const fetchData = () => {
        setLoading(true)
        const param = {
            data: {
                login: userInfo?.login,
                params: {
                    limit: limit,
                    page: page,
                    filter_conditions: {
                        ...filterCondition
                    }
                }
            },
            key: "project.branch.investor",
            method: "get_list_branch_investor",
        }
        commonApi(param).then((res) => {
            const { data = {} } = res
            const { result = {} } = data
            const { DATA } = result
            if (res.status === 200 && result.RESULT === 'SUCCESS') {
                setTotal(DATA?.total_records);
                setDataSource(DATA?.records);
            }
        }).finally(() => {
            setLoading(false)
        })
    }
    ///////////////Filter//////////////////////////////////////////
    const handSearch = () => {
        if(page !== 1) setPage(1)
        else fetchData()
    }

    ///////////////Action//////////////////////////////////////////

    const handleClickRow = (id) => {
        setIdEdit(id);
        setOpenDetailDialog(true);
    }

    ///////////////////////////////////////////////////////////////

    /////////////// Table//////////////////////////////////////////
    useEffect(() => {
        fetchData();
    }, [limit, page])
    /////////////////////////////////////////////////////////////////////

    const changeEfficiency = val => {
        if (val) setEfficiencyStatus('Mở hiệu lực');
        else setEfficiencyStatus('Hết hiệu lực');
        setOpenEfficiencyStatusDialog(true);
    }
    const onApprove = () => {
        if (efficiencyStatus === 'Mở hiệu lực') {

        }
        if (efficiencyStatus === 'Hết hiệu lực') {

        }
        setOpenEfficiencyStatusDialog(false);
    }

    const onSave = val => {

    }

    return (
        <>
            <PageComponent
                showHeader
                headerTitle='Danh sách chi nhánh chủ đầu tư'
                showFilter
                filter={<Filter
                    checkedOptionFilter={checkedOptionFilter}
                    setCheckedOptionFilter={setCheckedOptionFilter}
                    handSearch={handSearch}
                    setFilterCondition={setFilterCondition}
                />}
                showGroupButtonAction
                groupButtonAction={
                    <Action
                        checkedColumns={checkedColumns}
                        setCheckedColumns={setCheckedColumns}
                        changeEfficiency={changeEfficiency}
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
                <CustomizedTable
                    showExpandCollapse={false}
                    handleClickRow={handleClickRow}
                    columns={cols}
                    isLoading={loading}
                    dataSource={dataSource}
                    defaultCollapse={true}
                    selected={selected}
                    setSelected={setSelected}
                />
            </PageComponent>
            <ChangeEfficiency open={openEfficiencyStatusDialog} setOpen={setOpenEfficiencyStatusDialog}
                title={efficiencyStatus}
                content={efficiencyStatus === 'Mở hiệu lực' ? 'Bạn có chắc chắn muốn mở hiệu lực các bản ghi đã chọn'
                    : 'Bạn có chắc chắn muốn bỏ hiệu lực các bản ghi đã chọn'}
                onApprove={onApprove} />
            <DetailDialog id={idEdit} open={openDetailDialog} setOpen={setOpenDetailDialog} onSave={onSave} />
        </>
    )
}

export default InvestorBranch;