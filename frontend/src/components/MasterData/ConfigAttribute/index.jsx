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
import { toastFail } from '@commons/utils';
import { Box } from '@material-ui/core';
import { convertDateStringToLocal } from '@constants/shared';
import { commonApi } from '@services/apis/common';
import Action from './Action';
import columns from './columns';

const ConfigAttribute = () => {
    const userInfo = getUserInfoAruze();
    const location = useLocation();
    const classes = useStyles();
    const history = useHistory();
    const [page, setPage] = useState(1);
    const [limit, setLimit] = useState(20);
    const [filterWork, setFilterWork] = useState(
        location.state
            ? location.state
            : {
                  login: userInfo?.login,
                  limit: limit,
                  page: 1,
                  filter_conditions: {
                      active: {
                          value: true,
                          label: 'Hiệu lực',
                      },
                  },
                  value: {
                      active: {
                          id: 1,
                          value: true,
                          label: 'Hiệu lực',
                      },
                  },
                  sort: 'create_date desc',
              }
    );

    const [selected, setSelected] = useState([]);
    const [order, setOrder] = useState();
    const [orderBy, setOrderBy] = useState();
    const [isLoading, setIsLoading] = useState(false);
    const [dataRow, setDataRow] = useState([]);
    const [totalRecord, setTotalRecord] = useState(0);

    const actionSearchAttribute = (overrides = {}) => {
        const currentFilter = {
            ...filterWork,
            ...overrides,
            filter_conditions: {
                ...filterWork.filter_conditions,
                ...overrides.filter_conditions,
            },
            value: {
                ...filterWork.value,
                ...overrides.value,
            }
        };
        
        if (page === 1) {
            return getListWorkFlow(currentFilter);
        }
        setPage(1);
    };
    const getListWorkFlow = (payload) => {
        if (payload) {
            const { filter_conditions } = payload;

            const key = Object.keys(filter_conditions);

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
                        login: userInfo?.info,
                    };

                    fetchData(filter);
                } else {
                    fetchData(payload);
                }
            }
        } else {
            fetchData(filterWork);
        }
    };
    const fetchData = (payload) => {
        setIsLoading(true);
        const data = {
            data: {
                login: payload?.login,
                params: {
                    limit: payload.limit,
                    page: payload.page,
                    sort: payload.sort,
                    filter_conditions: {
                        ...payload.filter_conditions,
                        active: payload?.filter_conditions?.active?.value !== 'none' ? payload?.filter_conditions?.active?.value : undefined,
                    },
                },
            },
            key: 'bas.attribute',
            method: 'get_list',
        };
        commonApi(data)
            .then((response) => {
                const { result = {} } = response?.data;
                const { DATA = {}, RESULT = '', MESSAGE = '' } = result;
                const { records = [] , total_records = 0  } = DATA;
                if (RESULT === 'SUCCESS') {
                    setDataRow(records);
                    setTotalRecord(total_records);
                } else {
                    toastFail(MESSAGE ? MESSAGE : 'Đã có lỗi xảy ra khi lấy danh sách thuộc tính');
                }
            })
            .catch((error) => {
                toastFail(error?.data?.MESSAGE ? error?.data?.MESSAGE : 'Đã có lỗi xảy ra khi lấy danh sách thuộc tính');
                console.error(error);
            })
            .finally(() => {
                setIsLoading(false);
            });
    };
    const handleChangeFilterWork = (key, value) => {
        if (key) {
            setFilterWork({
                ...filterWork,
                page: 1,
                filter_conditions: {
                    ...filterWork.filter_conditions,
                    [key]: value,
                },
                value: {
                    ...filterWork.value,
                    [key]: value,
                },
            });
        }
    };

    const handleGoToDetail = (item) => {
        history.push({
            pathname: `${PATH_ROUTE.updateConfigAttribute}/${item?.id}`,
            state: {
                item,
                filterWork,
                urlPrev: location.pathname,
                type: 'edit',
            },
        });
    };
    useEffect(() => {
        if (page && limit) {
            const payload = {
                ...filterWork,
                page: page,
                limit: limit,
            };
            setFilterWork(payload);
            getListWorkFlow(payload);
        }
    }, [page, limit]);

    useEffect(() => {
        if (order && orderBy) {
            const payload = {
                ...filterWork,
                sort: `${orderBy} ${order}`,
                page: 1,
                limit: limit,
            };
            setFilterWork(payload);
            if (page === 1) {
                return getListWorkFlow(payload);
            }
            setPage(1);
        }
    }, [order, orderBy]);

    const onGoCreate = () => {
        history.push({
            pathname: PATH_ROUTE.createConfigAttribute,
            state: { filterWork, urlPrev: location.pathname },
        });
    };
    return (
        <>
            <PageComponent
                showHeader={true}
                headerTitle="Danh sách thuộc tính"
                showFilter={true}
                showFooter={true}
                showGroupButtonAction={true}
                filter={
                    <HeaderSearch
                        handleChangeFilterWork={handleChangeFilterWork}
                        actionSearchAttribute={actionSearchAttribute}
                        filterWork={filterWork}
                    />
                }
                groupButtonAction={
                    <Action
                        onGoCreate={onGoCreate}
                        getListWorkFlow={getListWorkFlow}
                        selected={selected}
                        setSelected={setSelected}
                        filterWork={filterWork}
                    />
                }
                footer={<CustomizePagination total={totalRecord} setLimit={setLimit} limit={limit} page={page} setPage={setPage} />}
            >
                <CustomizedTable
                    columns={columns}
                    dataSource={dataRow}
                    isHasCheckbox={true}
                    selected={selected}
                    setSelected={setSelected}
                    setOrder={setOrder}
                    order={order}
                    setOrderBy={setOrderBy}
                    orderBy={orderBy}
                    isLoading={isLoading}
                    handleClickActionHover={handleGoToDetail}
                />
            </PageComponent>
        </>
    );
};

export default ConfigAttribute;
