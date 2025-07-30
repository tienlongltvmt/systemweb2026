import CustomizedTable from '@commons/CustomizedTable';
import CustomizePagination from '@commons/CustomizePagination';
import PageComponent from '@commons/PageComponent';
import {
    getUserInfoAruze,
    getListColumnSelectedDefault,
    setListColumnSelectedDefault,
} from '@commons/storage';
import { toastFail } from '@commons/utils';
import React, { useEffect, useState } from 'react';
import { columns } from './colums';
import axios from 'axios';
import { useHistory } from 'react-router';
import { PATH_ROUTE } from '@constants/pathRoute';
import { commonApi } from '@services/apis/common';
import Filter from './Filter';
import Action from './Action';
import { axiosBodyToAPI } from '@services/axiosServices';
import { API_END_POINT } from '@services/types/apiEndPoint';
import DialogPeriod from './DialogPeriod';
import { getPropertyByPath, handleSetListColumnChecked } from '@constants/shared';
import { LoadingHelper } from '@helpers/';
import { useTranslation } from 'react-i18next';

const ListVocPeriods = (props) => {
    const history = useHistory();
    const userInfo = getUserInfoAruze();
    const [loading, setLoading] = useState(false);
    const [reload, setReload] = useState(false);
    const { t } = useTranslation();
    //Filter
    const [checkedOptionFilter, setCheckedOptionFilter] = React.useState([]);
    const [filterCondition, setFilterCondition] = useState({});
    //Action

    // default checked colums
    const property = getPropertyByPath();
    const defaultColumnChecked = getListColumnSelectedDefault();
    const colIds = columns.map((val) => val.id);
    const [checkedColumns, setCheckedColumns] = React.useState(
        defaultColumnChecked[property] ? defaultColumnChecked[property] : colIds
    );

    //Table
    const [dataSource, setDataSource] = useState([]);
    const [openUpdate, setOpenUpdate] = React.useState(false);
    const [dataEdit, setDataEdit] = useState(null);
    const cols = columns.filter((col) => checkedColumns.includes(col.id));
    //Paging
    const [limit, setLimit] = React.useState(20);
    const [page, setPage] = React.useState(1);
    const [total, setTotal] = React.useState(0);

    ///////////////Filter//////////////////////////////////////////
    const handSearch = () => {
        if (page === 1) fetchData();
        else setPage(1);
    };

    ///////////////Action//////////////////////////////////////////

    const handleClickRow = (id, data) => {
        return history.push({
            pathname: `${PATH_ROUTE.periodVocRating}/${id}`,
        });
    };

    ///////////////////////////////////////////////////////////////

    /////////////// Table//////////////////////////////////////////
    const fetchData = () => {
        setLoading(true);
        const param = {
            login: userInfo.login,
            params: {
                limit: limit,
                page: page,
                sort: 'date_from desc',
                filter_conditions: {
                    ...filterCondition,
                },
            },
        };
        axiosBodyToAPI('POST', `${API_END_POINT}/v2/common/voc.ass_period/get_list`, param)
            .then((res) => {
                if (res?.data?.result?.RESULT === 'SUCCESS') {
                    const data = res?.data?.result?.DATA;
                    setTotal(data?.total_records);
                    setDataSource(data?.records || []);
                }
            })
            .finally(() => {
                setLoading(false);
            });
    };
    useEffect(() => {
        fetchData();
    }, [limit, page]);

    useEffect(() => {
        if (reload) {
            setReload(false);
            fetchData();
        }
    }, [reload]);

    // columns default selected

    useEffect(() => {
        if (!defaultColumnChecked[property]) {
            handleSetListColumnChecked(colIds);
        }
    }, []);

    const handleClickActionHover = (row) => {
        setOpenUpdate(true);
        setDataEdit(row);
    };
    /////////////////////////////////////////////////////////////////////
    return (
        <>
            <LoadingHelper openDialog={loading} onCloseDialog={() => setLoading(false)} />
            <PageComponent
                showHeader
                headerTitle={t('danh_sach_ky_danh_gia')}
                showFilter
                filter={
                    <Filter
                        checkedOptionFilter={checkedOptionFilter}
                        setCheckedOptionFilter={setCheckedOptionFilter}
                        handSearch={handSearch}
                        setFilterCondition={setFilterCondition}
                    />
                }
                showGroupButtonAction
                groupButtonAction={
                    <Action
                        checkedColumns={checkedColumns}
                        setCheckedColumns={setCheckedColumns}
                        setReload={setReload}
                    />
                }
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
                    handleClickActionHover={handleClickActionHover}
                    handleClickRow={handleClickRow}
                    columns={cols}
                    isLoading={loading}
                    dataSource={dataSource}
                    isHasCheckbox={false}
                    defaultCollapse={true}
                />
            </PageComponent>
            <DialogPeriod
                open={openUpdate}
                setOpen={setOpenUpdate}
                setReload={setReload}
                title='Chỉnh sửa kỳ đánh giá'
                dataEdit={dataEdit}
            />
        </>
    );
};

export default ListVocPeriods;
