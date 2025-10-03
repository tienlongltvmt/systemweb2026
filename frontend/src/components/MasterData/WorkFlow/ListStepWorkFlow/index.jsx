import React, { useState, useEffect, useMemo } from 'react';
import useStyles from './styles';
import { useHistory, useLocation } from 'react-router';
import { getUserInfoAruze } from '@commons/storage';
import PageComponent from '@commons/PageComponent';
import HeaderSearch from './HeaderSearch';
import CustomizePagination from '@commons/CustomizePagination';
import CustomizedTable from '@commons/CustomizedTable';
import icons from '@assets/icon';
import { PATH_ROUTE } from '@constants/pathRoute';
import { TableCellComponent } from '@helpers/index';
import { toastFail } from '@commons/utils';
import { getListWorkFlowApi } from '@services/apis/workflow';
import { Typography,Box } from '@material-ui/core';
import { commonApi } from '@services/apis/common';
import {omit} from "lodash";

const ListStepWorkFlow = props => {
    const {defaultMarginTop} = props;
    const userInfo = getUserInfoAruze();
    const location = useLocation();
    const classes = useStyles();
    const history = useHistory();
    const [page, setPage] = useState(1);
    const [limit, setLimit] = useState(20);
    const [contentSearch, setContentSearch] = useState(null);
    const [filterWork, setFilterWork] = useState(
        location.state
            ? location.state
            : {
                  limit: limit,
                  page: 1,
                  filter_conditions: {
                      request_type_id: '',
                      service_id: '',
                      department_id: '',
                      has_related_workflow:false,
                  },
                  value: {
                    has_related_workflow: {
                        id: 2,
                        value: false,
                        label: 'Chưa khai báo',
                    }
                  },
              }
    );

    const [selected, setSelected] = useState([]);
    const [order, setOrder] = useState();
    const [orderBy, setOrderBy] = useState();
    const [isLoading, setIsLoading] = useState(false);
    const [dataRow, setDataRow] = useState([]);
    const [totalRecord, setTotalRecord] = useState(0);

    const actionSearchWorkFlow = () => {
        if(page === 1){
            return getListWorkFlow(filterWork);
        }
        setPage(1)
    };
    const getListWorkFlow = (payload) => {
        if (payload) {
            const { filter_conditions } = payload;

            const key = Object.keys(filter_conditions);
            const payloadExclude = omit(payload,["value"]);

            if (Array.isArray(key) && key.length > 0) {
                const filterEmpty = key.filter((item) => {
                    return filter_conditions[item] === '';
                });

                if (filterEmpty.length > 0) {
                    filterEmpty.forEach((element) => {
                        delete filter_conditions[element];
                    });
                    const filter = {
                        filter_conditions: filter_conditions,
                        limit: limit,
                        page: payload.page,
                    };

                    fetchData(filter);
                } else {
                    fetchData(payloadExclude);
                }
            }else {
                fetchData(payloadExclude)
            }
        }
    };
    const fetchData = (payload) => {
        const dataPayload = {
            data:{
                login: userInfo?.info,
                params: payload 
            },
            key:"request.kind.line.tag",
            method:"get_workflow_step_list"
        }
        setIsLoading(true);
        commonApi(dataPayload)
            .then((response) => {
                const { result = {} } = response?.data;
                const { DATA = {}, RESULT = '' } = result;
                const { records = [], total_record = 0 } = DATA;
                if (RESULT === 'SUCCESS') {
                    setDataRow(records);
                    setTotalRecord(total_record);
                } else {
                    toastFail(MESSAGE ? MESSAGE : 'Đã có lỗi xảy ra khi lấy danh sách bước thực hiện');
                }
            })
            .catch((error) => {
                toastFail(error?.data?.MESSAGE ? error?.data?.MESSAGE : 'Đã có lỗi xảy ra khi lấy danh sách bước thực hiện');
                console.error(error);
            })
            .finally(() => {
                setIsLoading(false);
            });
    };
    const handleChangeFilterWork = (key, value) => {
        if (key === 'service_id') {
            return setFilterWork({
                ...filterWork,
                page: 1,
                filter_conditions: {
                    ...filterWork.filter_conditions,
                    service_id: value?.value,
                    request_type_id: '',
                },
                value: {
                    ...filterWork.value,
                    service_id: value,
                    request_type_id: null,
                },
            });
        }
        if (key) {
            setFilterWork({
                ...filterWork,
                page: 1,
                filter_conditions: {
                    ...filterWork.filter_conditions,
                    [key]: value?.value,
                },
                value: {
                    ...filterWork.value,
                    [key]: value,
                },
            });
        }
    };
    const columns = useMemo(() => {
        return [
            {
                id: 1,
                title: 'Mã WorkFlow',
                key: 'code',
                minWidth: 200,
                isSortable: true,
                render: (row) => {
                    const { workflow_id = {} } = row;
                    return <>{ workflow_id?.name }</>;
                },
            },
            {
                id: 2,
                title: 'Nhóm chức năng',
                key: 'service_name',
                minWidth: 200,
                isSortable: true,
                render: (row) => {
                    const { service_id = {} } = row;
                    return <>{service_id?.name}</>;
                },
            },
            {
                id: 3,
                title: 'Chức năng nhiệm vụ',
                key: 'type_name',
                minWidth: 200,
                isSortable: true,
                render: (row) => {
                    const { request_type_id = {} } = row;
                    return <>{request_type_id?.name}</>;
                },
            },
            {
                id: 5,
                title: 'Giai đoạn',
                key: 'stage',
                minWidth: 200,
                isSortable: true,
                render: (row) => {
                    const { stage_id = {} } = row;
                    return <>{stage_id?.name}</>;
                },
            },
            {
                id: 6,
                title: 'Bước',
                key: 'step',
                minWidth: 200,
                isSortable: true,
                render: (row) => {
                    const { step = {} } = row;
                    return <>{step}</>;
                },
            },
            {
                id: 8,
                title: 'Loại công việc',
                key: 'work_type',
                minWidth: 200,
                isSortable: true,
                render: (row) => {
                    const { category_id = {} } = row;
                    return <>{category_id?.name}</>;
                },
            },
            {
                id: 4,
                title: 'Thuộc tính',
                key: 'attrbitues_id',
                minWidth: 200,
                render: (row) => {
                    const { attribute_ids = [] } = row;
                    return (
                        <>
                            {attribute_ids.length > 0 &&
                                attribute_ids.map((attribute) => {
                                    return (
                                        <div
                                            style={{
                                                display: 'flex',
                                                flexDirection: 'column',
                                                width: '100%',
                                            }}
                                        >
                                            <p
                                                style={{
                                                    fontSize: 14,
                                                    fontFamily: 'Noto Sans,sans-serif',
                                                    lineHeight: '20px',
                                                    margin: 0,
                                                    display: 'inline-flex',
                                                    maxWidth: '250px',
                                                    whiteSpace: 'nowrap',
                                                    marginBottom: 12,
                                                }}
                                            >
                                                {attribute?.name && 
                                                    <Typography noWrap style={{minWidth: 90}}>
                                                        {`${attribute?.name}: `}
                                                    </Typography>
                                                }
                                                {attribute?.value_ids.length > 0 && (
                                                    <Typography noWrap className={classes.heading}>
                                                        {attribute?.value_ids
                                                            .map((value) => value.name)
                                                            .join(', ')}
                                                    </Typography>
                                                )}
                                            </p>
                                        </div>
                                    );
                                })}
                        </>
                    );
                },
            },
            {
                id: 7,
                title: 'Bộ phận xử lý',
                key: 'department_id',
                minWidth: 200,
                isSortable: true,
                render: (row) => {
                    const { department_id = {} } = row;
                    const { code = '', name = '' } = department_id;
                    return <>{code && name ? `[${code}]-${name}` : name}</>;
                },
            },
            {
                id: 9,
                title: 'Hành động',
                key: '',
                minWidth: 250,
                sticky: true,
                render: (row) => {
                    return (
                        <>
                            <Box style={{ display: 'flex' }}>
                                <img
                                    src={icons.iconStepWF}
                                    style={{ marginRight: '8px', cursor: 'pointer' }}
                                    onClick={() =>handleGoToCreate()}
                                />
                            </Box>
                        </>
                    );
                },
            },
        ];
    }, [dataRow,filterWork]);

    const handleGoToCreate = () => {
        window.open(`${process.env.REDIRECT_URL}${PATH_ROUTE.createWorkFlow.slice(1)}`, '_blank')
    }
    
    useEffect(() => {
        if (page && limit) {
            const payload = {
                ...filterWork,
                page: page,
                limit:limit
            };
            setFilterWork(payload);
            getListWorkFlow(payload);
        }
    }, [page,limit]);

    useEffect(() => {
        const payload = {
            ...filterWork,
            filter_conditions: {
                ...filterWork.filter_conditions,
                keyword: contentSearch
            },
        };
        setFilterWork(payload);
    }, [contentSearch])

    useEffect(() => {
        if (order && orderBy) {
            const payload = {
                ...filterWork,
                sort: `${orderBy} ${order}`,
                page: 1,
                limit: limit,
            };
            setFilterWork(payload);
            if(page === 1){
            return  getListWorkFlow(payload);
            }
            setPage(1);
        }
    }, [order, orderBy]);

    return (
        <>
            <PageComponent
                heightPage={`calc(100vh - 175px)`}
                heightPageContent={`calc(100vh - 420px)`}
                // showHeader={true}
                // headerTitle="Khai báo Workflow"
                defaultMarginTop={defaultMarginTop}
                showFilter={true}
                showFooter={true}
                showGroupButtonAction={true}
                filter={
                    <HeaderSearch
                        handleChangeFilterWork={handleChangeFilterWork}
                        defaultListCode={dataRow}
                        actionSearchWorkFlow={actionSearchWorkFlow}
                        filterWork={filterWork}
                        contentSearch={contentSearch}
                        setContentSearch={setContentSearch}
                    />
                }
                footer={
                    <CustomizePagination
                        total={totalRecord}
                        setLimit={setLimit}
                        limit={limit}
                        page={page}
                        setPage={setPage}
                    />
                }
            >
                <CustomizedTable
                    columns={columns}
                    dataSource={dataRow}
                    selected={selected}
                    setSelected={setSelected}
                    setOrder={setOrder}
                    order={order}
                    setOrderBy={setOrderBy}
                    orderBy={orderBy}
                    isLoading={isLoading}
                />
            </PageComponent>
        </>
    );
};

export default ListStepWorkFlow;
