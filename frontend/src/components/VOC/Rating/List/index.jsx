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
import FilterVocRating from './FilterVocRating';
import ActionVocRating from './ActionVocRating';
import { getPropertyByPath, handleSetListColumnChecked } from '@constants/shared';
import { useTranslation } from 'react-i18next';

const ListVocRating = (props) => {
    const history = useHistory();
    const userInfo = getUserInfoAruze();
    const [loading, setLoading] = useState(false);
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
    const cols = columns.filter((col) => checkedColumns.includes(col.id));
    //Paging
    const [limit, setLimit] = React.useState(20);
    const [page, setPage] = React.useState(1);
    const [total, setTotal] = React.useState(0);

    ///////////////Filter//////////////////////////////////////////
    const handSearch = () => {
        setLoading(true);
        const param = {
            data: {
                login: userInfo?.login,
                params: {
                    limit: limit,
                    page: page,
                    filter_conditions: {
                        ...filterCondition,
                    },
                },
            },
            key: 'voc.assessment',
            method: 'list_my_assessments',
        };
        commonApi(param)
            .then((res) => {
                const { data = {} } = res;
                const { result = {} } = data;
                const { DATA } = result;
                if (res.status === 200 && result.RESULT === 'SUCCESS') {
                    setTotal(DATA?.total_records);
                    const temp = DATA?.records.map((item) => ({
                        ...item,
                        request_id: true,
                    }));
                    setDataSource(temp);
                }
            })
            .finally(() => {
                setLoading(false);
            });
    };

    ///////////////Action//////////////////////////////////////////

    const handleClickRow = (id, data) => {
        if (data) {
            return history.push({
                pathname: `${PATH_ROUTE.listVocRating}/${id}`,
            });
        }
    };

    ///////////////////////////////////////////////////////////////

    /////////////// Table//////////////////////////////////////////
    useEffect(() => {
        setLoading(true);
        const param = {
            data: {
                login: userInfo?.login,
                params: {
                    limit: limit,
                    page: page,
                    filter_conditions: {
                        ...filterCondition,
                    },
                },
            },
            key: 'voc.assessment',
            method: 'list_my_assessments',
        };
        commonApi(param)
            .then((res) => {
                const { data = {} } = res;
                const { result = {} } = data;
                const { DATA } = result;
                if (res.status === 200 && result.RESULT === 'SUCCESS') {
                    setTotal(DATA?.total_records);
                    const temp = DATA?.records.map((item) => ({
                        ...item,
                        request_id: true,
                    }));
                    setDataSource(temp);
                }
            })
            .finally(() => {
                setLoading(false);
            });
    }, [limit, page]);

    // columns default selected

    useEffect(() => {
        if (!defaultColumnChecked[property]) {
            handleSetListColumnChecked(colIds);
        }
    }, []);

    /////////////////////////////////////////////////////////////////////
    return (
        <>
            <PageComponent
                showHeader
                headerTitle={t('danh_sach_phieu_danh_gia')}
                showFilter
                filter={
                    <FilterVocRating
                        checkedOptionFilter={checkedOptionFilter}
                        setCheckedOptionFilter={setCheckedOptionFilter}
                        handSearch={handSearch}
                        filterCondition={filterCondition}
                        setFilterCondition={setFilterCondition}
                    />
                }
                showGroupButtonAction
                groupButtonAction={
                    <ActionVocRating
                        checkedColumns={checkedColumns}
                        setCheckedColumns={setCheckedColumns}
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
                    handleClickRow={handleClickRow}
                    columns={cols}
                    isLoading={loading}
                    dataSource={dataSource}
                    isHasCheckbox={false}
                    defaultCollapse={true}
                />
            </PageComponent>
        </>
    );
};

export default ListVocRating;
