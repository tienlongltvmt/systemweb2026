import CustomizedTable from "@commons/CustomizedTable";
import CustomizePagination from '@commons/CustomizePagination';
import PageComponent from "@commons/PageComponent";
import { getUserInfoAruze } from '@commons/storage';
import React, { useEffect, useState } from 'react';
import { columns } from './colums';
import { useHistory } from "react-router";
import { axiosBodyToAPI } from "@services/axiosServices";
import { API_END_POINT } from "@services/types/apiEndPoint";
import Filter from "./Filter";
import DetailVoter from "../Detail";
import { Box } from "@material-ui/core";

const ListVoter = props => {
    const history = useHistory();
    const userInfo = getUserInfoAruze();
    const [openDetail, setOpenDetail] = useState(false);
    const [loading, setLoading] = useState(false);
    const [reload, setReload] = useState(false);
    //Filter
    const [filterCondition, setFilterCondition] = useState({});
    //Action
    //Table
    const [dataSource, setDataSource] = useState([]);
    //Paging
    const [limit, setLimit] = React.useState(20);
    const [page, setPage] = React.useState(1);
    const [total, setTotal] = React.useState(0);

    const [dataDetailId, setDataDetailId] = useState(null);

    const fetchData = () => {
        setLoading(true)
        const param = {
            login: userInfo.login,
            params: {
                limit: limit,
                page: page,
                sort: 'name desc',
                filter_conditions: {
                    ...filterCondition
                }
            }
        }
        axiosBodyToAPI('POST', `${API_END_POINT}/v2/common/voc.delegate/get_list`, param).then(res => {
            if(res?.data?.result?.RESULT === 'SUCCESS'){
                const data = res?.data?.result?.DATA;
                setTotal(data?.total_records);
                setDataSource(data?.records || [])
            }
        })
        .finally(()=>{
            setLoading(false)
        })
    }

    const handSearch = () => {
        if(page === 1) fetchData();
        else setPage(1)
    }
    

    useEffect(() => {
        fetchData();
    }, [limit, page])

    useEffect(() => {
        if(reload) {
            setReload(false);
            fetchData();
        }
    },[reload])

    const handleClickRow = (id, other) => {
        setOpenDetail(true);
        setDataDetailId(id)
    }

    return (
        <>
            <PageComponent
                showHeader
                headerTitle='Danh sách đại biểu'
                showFilter
                filter={<Filter
                    handSearch={handSearch}
                    setFilterCondition={setFilterCondition}
                />}
                showGroupButtonAction
                groupButtonAction={
                    <Box/>}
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
                    handleClickRow={handleClickRow}
                    columns={columns}
                    isLoading={loading}
                    dataSource={dataSource}
                    isHasCheckbox={false}
                    defaultCollapse={true}
                />
            </PageComponent>
            <DetailVoter open={openDetail} setOpen={setOpenDetail} dataDetailId={dataDetailId} title='Chi tiết danh mục đại biểu' />
        </>
    )
}

export default ListVoter;