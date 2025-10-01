import CustomizedTable from '@commons/CustomizedTable';
import CustomizePagination from '@commons/CustomizePagination';
import PageComponent from '@commons/PageComponent';
import { getUserInfoAruze } from '@commons/storage';
import ApprovedChangeSLAComponent from '@components/Jobs/Detail/DialogHandle/ApprovedChangeSLAComponent';
import RejectChangeSLAComponent from '@components/Jobs/Detail/DialogHandle/RejectChangeSLAComponent';
import { PATH_ROUTE } from '@constants/pathRoute';
import { commonApi } from '@services/apis/common';
import React, { useEffect, useState } from 'react';
import { useDispatch } from 'react-redux';
import { useHistory } from 'react-router';
import { columns } from './colums';
import FilterApproveSLA from './FilterApproveSLA';
import { stateOptions } from './options';
import useStyles from './styles';
import { Box } from '@material-ui/core';
import ActionApproveSLA from './ActionApproveSLA';

const ApproveSLA = props => {
    const {defaultMarginTop} = props;
    const classes = useStyles();
    const history = useHistory();
    const dispatch = useDispatch();
    const userInfo = getUserInfoAruze();
    const [loading, setLoading] = useState(false);
    //Filter
    const defaultCondition = {
        keyword: '',
        state: stateOptions[1].key,
    };
    const [filterCondition, setFilterCondition] = useState(defaultCondition);
    //Action
    const [visibleDialog, setVisibleDialog] = useState(false);
    const [typeDialog, setTypeDialog] = useState('');
    const [idSLA, setIdSLA] = useState(0);
    //Table
    const [dataSource, setDataSource] = useState([]);
    const [selected, setSelected] = useState([]);
    const cols = columns;
    //Paging
    const [limit, setLimit] = React.useState(20);
    const [page, setPage] = React.useState(1);
    const [total, setTotal] = React.useState(0);
    const [order, setOrder] = useState();
    const [orderBy, setOrderBy] = useState();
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
    const closeDialog = (action) => {
        setVisibleDialog(false);
        setTypeDialog('');
        if(action) handSearch({...filterCondition});
    };

    const handleClickActionHover = (key, data) => {
        setVisibleDialog(true);
        setTypeDialog(key);
        setIdSLA(data?.id);
    };

    const handleClickRow = (id, request_id) => {
        if(request_id) {
            window.open(`${process.env.REDIRECT_URL}${PATH_ROUTE.detailRequestNew.slice(1)}/${request_id}?redirectSummary=true`, '_blank')
        }
    };
    ///////////////////////////////////////////////////////////////

    /////////////// Table//////////////////////////////////////////
    useEffect(() => {
        setLoading(true);
        const payload = {
            data:{
                login: userInfo.login,
                params: {
                    limit: limit,
                    page: page,
                    // sort: order ? `${orderBy} ${order}` : 'create_date desc',
                    // sort_by: orderBy || undefined,
                    filter_conditions: {...filterCondition}
                },   
            },    
            key:'request.dashboard',
            method:'get_sla_list',
        };
        commonApi(payload).then(response => {
            const { status, data } = response;
            if (data?.result?.RESULT === 'SUCCESS') {
                const lst = data?.result?.DATA;
                const total = lst?.total_record;
                setTotal(total);
                if (Array.isArray(lst?.records)) setDataSource(lst?.records);
            }
            setLoading(false);
        }).catch(err => setLoading(false));
    }, [limit, page, orderBy, order, filterCondition]);
    /////////////////////////////////////////////////////////////////////

    return (
        <Box className={classes.containerPage}>
            <PageComponent
                tabsHeight={56}
                defaultMarginTop={defaultMarginTop}
                paddingLeftRight
                showFilter
                filter={<FilterApproveSLA
                    handSearch={handSearch}
                    defaultCondition={defaultCondition}
                />}
                showGroupButtonAction
                noPaddingBottom
                groupButtonAction={
                    <ActionApproveSLA />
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
            {typeDialog === 'action_change_approve_SLA' && (
                <ApprovedChangeSLAComponent
                    openDialog={visibleDialog}
                    closeDialog={closeDialog}
                    typeDialog={typeDialog}
                    idSLA={idSLA}
                />
            )}

            {typeDialog === 'action_change_reject_SLA' && (
                <RejectChangeSLAComponent
                    openDialog={visibleDialog}
                    closeDialog={closeDialog}
                    typeDialog={typeDialog}
                    idSLA={idSLA}
                />
            )}
        </Box>
    );
};

export default ApproveSLA;