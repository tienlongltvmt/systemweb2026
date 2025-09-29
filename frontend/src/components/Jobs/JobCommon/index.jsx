import CustomizedTable from '@commons/CustomizedTable';
import CustomizePagination from '@commons/CustomizePagination';
import PageComponent from '@commons/PageComponent';
import { getUserInfoAruze } from '@commons/storage';
import { getListSubTaskNewV2 } from '@services/apis/work';
import React, { useEffect, useState } from 'react';
import { useSelector } from 'react-redux';
import ActionJobCommon from './ActionJobCommon';
import FilterJobCommon from './FilterJobCommon';
import WorkAcceptDialog from './WorkAcceptDialog';
import { columns } from './colums';
import { toastFail } from '@commons/utils';
import { workReassign } from '@services/actions/work';
import { useDispatch } from 'react-redux';
import { useHistory } from 'react-router';
import { PATH_ROUTE } from '@constants/pathRoute';
import { Box } from '@material-ui/core';
import useStyles from './styles';
import * as _ from 'lodash';
import { stateOptions } from '@constants/options';

const JobCommon = props => {
    const {defaultMarginTop} = props;
    const classes = useStyles();
    const history = useHistory();
    const dispatch = useDispatch();
    const userInfo = getUserInfoAruze();
    const [loading, setLoading] = useState(false);
    //Filter
    const stateConfig = {
        excludedIds: [6, 8, 9, 12, 13, 14]
    };
    const defaultCondition = {
        keyword: '',
        status: stateOptions?.filter(val => !stateConfig.excludedIds.includes(val.id))
            .map(e => e.key),
    };
    const [filterCondition, setFilterCondition] = useState(defaultCondition);
    //Table
    const [dataSource, setDataSource] = useState([]);
    const [selected, setSelected] = useState([]);
    const [order, setOrder] = useState();
    const [orderBy, setOrderBy] = useState();
    const cols = columns;
    //Paging
    const [limit, setLimit] = React.useState(20);
    const [page, setPage] = React.useState(1);
    const [total, setTotal] = React.useState(0);
    //Dialog
    const [openEdit, setOpenEdit] = React.useState(false);
    const [isLoading, setIsLoading] = useState(false);

    // Saga
    const statusWork = useSelector(state => state.work.status);
    const errors = useSelector(state => state.work.errors);
    ///////////////Filter//////////////////////////////////////////
    const handSearch = (newCondition, isReset = false) => {
        if (newCondition) {
            setFilterCondition(newCondition);
        }

        if (isReset) {
            setOrder(null);
            setOrderBy(null);
        }

        setPage(1);
    };

    ///////////////Action//////////////////////////////////////////
    const handAccept = () => {
        if (selected.length === 0) toastFail('Vui lòng chọn ít nhất một công việc để nhận việc!');
        else {
            setOpenEdit(true);
        }
    };

    const onClickSaveReAssignment = (data) => {
        setIsLoading(true);
        dispatch(workReassign({
            login: userInfo?.login,
            user_id: userInfo?.uid,
            request_id: selected,
            assign_department: userInfo?.department_id,
        }));
    };

    useEffect(() => {
        if (statusWork.isWorkReassign) {
            setSelected([]);
            setOpenEdit(false);
            setIsLoading(false);
            handSearch({ ...filterCondition });
        }
        if (errors) {
            console.log(errors);
        }
    }, [statusWork, errors]);

    const handleClickRow = id => {
        return window.open(`${process.env.REDIRECT_URL}${PATH_ROUTE.detailRequestNew.slice(1)}/${id}`, '_blank');
    };

    ///////////////////////////////////////////////////////////////

    /////////////// Table//////////////////////////////////////////
    useEffect(() => {
        setLoading(true);
        const param = {
            login: userInfo?.login,
            params: {
                limit,
                page,
                sort: order ? `${orderBy} ${order}` : 'create_date desc',
                sort_by: orderBy || undefined,
                filter_conditions: {
                    public: true,
                    group_parent: false,
                    assign_department: [userInfo?.department_id],
                    ...filterCondition,
                },
            },
        };

        getListSubTaskNewV2(param)
            .then(response => {
                const { status, data } = response;
                if (status === 200 && _.isEmpty(data.error)) {
                    const lst = data?.result;
                    setTotal(lst?.DATA?.total_record);
                    if (Array.isArray(lst?.DATA?.data)) {
                        setDataSource(lst?.DATA?.data);
                    }
                }
                setLoading(false);
            })
            .catch(() => setLoading(false));
    }, [limit, page, orderBy, order, filterCondition]);
    /////////////////////////////////////////////////////////////////////

    const handleClose = () => {
        setOpenEdit(false);
    };

    return (
        <Box className={classes.containerPage}>
            <PageComponent
                tabsHeight={56}
                defaultMarginTop={defaultMarginTop}
                paddingLeftRight
                showFilter
                filter={<FilterJobCommon
                    handSearch={handSearch}
                    defaultCondition={defaultCondition}
                />}
                showGroupButtonAction
                noPaddingBottom
                groupButtonAction={
                    <ActionJobCommon
                        handAccept={handAccept}
                        selected={selected}
                    />}
                showFooter
                footer={
                    <CustomizePagination
                        limit={limit}
                        setLimit={setLimit}
                        setPage={setPage}
                        page={page}
                        total={total}
                        classCustomRoot={classes.containerPagination}
                    />
                }
                showFooterSystem={false}
                classContent={classes.containerTable}
                noScroll
            >
                <CustomizedTable columns={cols}
                    handleClickRow={handleClickRow}
                    dataSource={dataSource}
                    isHasCheckbox={true}
                    selected={selected}
                    setSelected={setSelected} 
                    isLoading={loading}
                    order={order}
                    orderBy={orderBy}
                    setOrderBy={setOrderBy}
                    setOrder={setOrder}
                    checkboxHeaderWidth="56px"
                    checkboxHeaderAlign="center"
                />
            </PageComponent>
            <WorkAcceptDialog
                openDialog={openEdit}
                onCloseDialog={handleClose}
                onClickSaveReAssignment={onClickSaveReAssignment}
                isLoading={isLoading}
            />
        </Box>
    );
};

export default JobCommon;