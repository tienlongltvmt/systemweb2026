import CustomizedTable from '@commons/CustomizedTable';
import CustomizePagination from '@commons/CustomizePagination';
import PageComponent from '@commons/PageComponent';
import { getListColumnSelectedDefault, getUserInfoAruze, setListColumnSelectedDefault } from '@commons/storage';
import { commonApi } from '@services/apis/common';
import React, { useEffect, useState } from 'react';
import ActionJobWaitingForRate from './ActionJobWaitingForRate';
import { columns } from './colums';
import FilterJobWaitingForRate from './FilterJobWaitingForRate';
import WorkRate from './WorkRate';
import { useHistory } from 'react-router';
import { PATH_ROUTE } from '@constants/pathRoute';
import { useSelector } from 'react-redux';
import { handleSetListColumnChecked } from '@constants/shared';
import { useTranslation } from 'react-i18next';
import { Box } from '@material-ui/core';
import useStyles from './styles';

const JobWaitingForRate = props => {
    const { defaultMarginTop } = props;
    const {t} = useTranslation();
    const classes = useStyles();
    const history = useHistory();
    const userInfo = getUserInfoAruze();
    const [loading, setLoading] = useState(false);
    //Filter
    const [filterCondition, setFilterCondition] = useState({});
    //Table
    const [dataSource, setDataSource] = useState([]);
    const [selected, setSelected] = useState([]);
    // Đánh giá công việc
    const [dataPersonal, setDataPersonal] = React.useState(null);
    const [visibleDialog, setVisibleDialog] = useState(false);
    const [typeDialog, setTypeDialog] = useState('');
    const [request_id, setRequest_id] = React.useState(null);
    const [departments, setDepartments] = useState([]);
    const [department, setDepartment] = React.useState([]);
    const cols = columns;
    //Paging
    const [limit, setLimit] = React.useState(20);
    const [page, setPage] = React.useState(1);
    const [total, setTotal] = React.useState(0);
    const [order, setOrder] = useState();
    const [orderBy, setOrderBy] = useState();
    // status common
    const commonStatus = useSelector(s => s.common.status);
    const dataDetailRating = useSelector(s => s.common.dataDetail);
    ///////////////Filter//////////////////////////////////////////
    const handSearch = () => {
        setLoading(true);
        const payload = {
            data: {
                login: userInfo?.login,
                params: {
                    limit: limit,
                    page: page,
                    // sort: order ? `${orderBy} ${order}` : 'create_date desc',
                    // sort_by: orderBy || undefined,
                    filter_conditions: {
                        ...filterCondition
                    },
                }
            },
            key: 'request.request',
            method: 'get_data_for_waiting_rate_list_api',
        };
        commonApi(payload).then(response => {
            if (response?.data.result?.RESULT === 'SUCCESS') {
                const lst = response?.data.result;
                const total = lst?.DATA?.total_record;
                setTotal(total);
                setDataSource(lst?.DATA?.data || []);
            }
            setLoading(false);
        }).catch(err => setLoading(false));
    };

    ///////////////Action//////////////////////////////////////////
    const handleClickRow = id => {
        return history.push({
            pathname: `${PATH_ROUTE.detailRequestNew}/${id}`,
            state: { path_name: PATH_ROUTE.businessAwaitReview }
        });
    };
    ///////////////////////////////////////////////////////////////

    /////////////// Table//////////////////////////////////////////
    useEffect(() => {
        setLoading(true);
        const payload = {
            data: {
                login: userInfo?.login,
                params: {
                    limit: limit,
                    page: page,
                    // sort: order ? `${orderBy} ${order}` : 'create_date desc',
                    // sort_by: orderBy || undefined,
                    filter_conditions: {
                        rated: false,
                        ...filterCondition
                    },
                }
            },
            key: 'request.request',
            method: 'get_data_for_waiting_rate_list_api',
        };
        commonApi(payload).then(response => {
            if (response?.data?.result?.RESULT === 'SUCCESS') {
                const lst = response?.data?.result;
                const total = lst?.DATA?.total_record;
                setTotal(total);
                if (Array.isArray(lst?.DATA?.data) && lst?.DATA?.data?.length > 0) setDataSource(lst?.DATA?.data);
            }
            setLoading(false);
        }).catch(err => setLoading(false));
    }, [limit, page, orderBy, order]);

    const setDepartmentDetails = (listDepartment = []) => {
        const item = listDepartment?.filter(i => i?.active === true)?.map(i => i.name);
        const dataSet = item?.length === 1 ? item : item.slice(0, 1);
        setDepartment(dataSet);
        const convertDepartmentList = Array.isArray(listDepartment) && listDepartment?.length > 0 ? listDepartment?.map((item) => {
            return {
                id: item.id,
                value: item.id,
                label: item.name,
                data: { ...item }
            };
        }) : [];
        setDepartments(convertDepartmentList);
    };

    // Rating
    const handleClickActionHover = (data) => {
        setRequest_id(data?.id);
        if (data?.buttons[0].key == 'personal_reviews') {
            setDataPersonal(data);
            setVisibleDialog(true);
            setTypeDialog('personal_reviews');
        }
        if (data?.buttons[0].key == 'department_reviews') {
            // const payloadDepartments = {
            //     data: {
            //         login: userInfo.login,
            //         id: data?.id
            //     },
            //     key: 'request.request',
            //     method: 'action_open_department_rating',
            // };
            // commonApi(payloadDepartments).then(res => {
            //     if (res?.data?.result?.RESULT === 'SUCCESS') {
            //         setVisibleDialog(true);
            //         setDepartmentDetails(res?.data?.result.DATA.DATA.departments);
            //     }
            //
            // });
            setVisibleDialog(true);
            setTypeDialog('department_reviews');
        }
    };

    const closeDialog = (action) => {
        setVisibleDialog(false);
        setTypeDialog('key');
        if(action && action === 'save') handSearch();
    };
    /////////////////////////////////////////////////////////////////////
    useEffect(() => {
        if (commonStatus.isGetDetail) {
            setDepartmentDetails(dataDetailRating?.DATA?.departments);
        }
    }, [commonStatus]);

    return (
        <Box className={classes.containerPage}>
            <PageComponent
                tabsHeight={56}
                defaultMarginTop={defaultMarginTop}
                paddingLeftRight
                showFilter
                filter={<FilterJobWaitingForRate
                    handSearch={handSearch}
                    filterCondition={filterCondition}
                    setFilterCondition={setFilterCondition}
                />}
                showGroupButtonAction
                noPaddingBottom
                groupButtonAction={
                    <ActionJobWaitingForRate />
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
                showFooterSystem={false}
                classContent={classes.containerTable}
                noScroll
            >
                <CustomizedTable columns={cols}
                    handleClickRow={handleClickRow}
                    isLoading={loading}
                    dataSource={dataSource}
                    isHasCheckbox={false}
                    selected={selected}
                    setSelected={setSelected}
                    handleClickActionHover={handleClickActionHover}
                    // order={order}
                    // orderBy={orderBy}
                    // setOrderBy={setOrderBy}
                    // setOrder={setOrder}
                />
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
        </Box>
    );
};

export default JobWaitingForRate;