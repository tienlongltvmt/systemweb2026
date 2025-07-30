import CustomizedTable from "@commons/CustomizedTable";
import CustomizePagination from '@commons/CustomizePagination';
import PageComponent from "@commons/PageComponent";
import { getListColumnSelectedDefault, getUserInfoAruze } from '@commons/storage';
import { toastFail, toastSuccess } from '@commons/utils';
import React, { useEffect, useState } from 'react';
import { columns } from './colums';
import axios from 'axios';
import { useHistory } from "react-router";
import { PATH_ROUTE } from "@constants/pathRoute";
import { commonApi } from "@services/apis/common";
import Filter from "./Filter";
import Action from "./Action";
import ChangeEfficiency from "./ChangeEfficiencyDialog";
import { getPropertyByPath, handleSetListColumnChecked } from "@constants/shared";

const ListProfileType = props => {
    const history = useHistory();
    const userInfo = getUserInfoAruze();
    const [loading, setLoading] = useState(false);
    //Filter
    const [checkedOptionFilter, setCheckedOptionFilter] = React.useState([]);
    const [filterCondition, setFilterCondition] = useState({active: true});
    //Action
    const property = getPropertyByPath()
    const defaultColumnChecked = getListColumnSelectedDefault();
    const colIds = columns.map(val => val.id);
    const [checkedColumns, setCheckedColumns] = React.useState(defaultColumnChecked[property] ? defaultColumnChecked[property] :colIds);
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


    const fetchData = () => {
        setLoading(true)
        const param = {
            data:{
                login: userInfo?.login,
                sort: "create_date desc",
                params: {
                    limit: limit,
                    page: page,
                    filter_conditions: {
                        ...filterCondition
                    }
                } 
            },    
            key:"request.group",
            method:"get_list_request_group",
        }
        commonApi(param).then((res)=>{
            const { data = {} } = res
            const { result = {} } = data
            const { DATA  } = result
            if(res.status === 200 && result.RESULT === 'SUCCESS'){
                setTotal(DATA?.total_record);
                setDataSource(DATA?.records);
            }
        }).finally(()=>{
            setLoading(false)
        })
    }

    ///////////////Filter//////////////////////////////////////////
    const handSearch = () => {
        if(page !== 1) setPage(1)
        else fetchData();
    }

    ///////////////Action//////////////////////////////////////////

    const handleClickRow = (id) => {
        history.push({
            pathname: `${PATH_ROUTE.viewProfileType}/${id}`,
        });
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
            const param = {
                data:{
                    login: userInfo?.login,
                    params: {
                        values: {
                            id: selected,
                            active: true
                        }
                    } 
                },    
                key:"request.group",
                method:"update_active",
            }
            commonApi(param).then((res)=>{
                const { data = {} } = res
                const { result = {} } = data
                const { DATA  } = result
                if(res.status === 200 && result.RESULT === 'SUCCESS'){
                    toastSuccess('Mở hiệu lực thành công!')
                    fetchData();
                    setSelected([]);
                }
                else {
                    toastFail(result?.MESSAGE.length > 0 ? result?.MESSAGE[0] : 'Mở hiệu lực không thành công!')
                }
            }).finally(()=>{
            })
        }
        if (efficiencyStatus === 'Hết hiệu lực') {
            const param = {
                data:{
                    login: userInfo?.login,
                    params: {
                        values: {
                            id: selected,
                            active: false
                        }
                    } 
                },    
                key:"request.group",
                method:"update_active",
            }
            commonApi(param).then((res)=>{
                const { data = {} } = res
                const { result = {} } = data
                const { DATA  } = result
                if(res.status === 200 && result.RESULT === 'SUCCESS'){
                    toastSuccess('Bỏ hiệu lực thành công!')
                    fetchData();
                    setSelected([]);
                }
                else {
                    toastFail(result?.MESSAGE.length > 0 ? result?.MESSAGE[0] : 'Bỏ hiệu lực không thành công!')
                }
            }).finally(()=>{
            })
        }
        setOpenEfficiencyStatusDialog(false);
    }

    useEffect(() => {
        if(!defaultColumnChecked[property]){
            handleSetListColumnChecked(colIds);
        }
    },[])

    console.log(cols,'cols');
    return (
        <>
            <PageComponent
                showHeader
                headerTitle='Loại hồ sơ'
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
                        hasCheckItem={selected?.length > 0 ? true : false}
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
                    isHasCheckbox={true}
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
        </>
    )
}

export default ListProfileType;