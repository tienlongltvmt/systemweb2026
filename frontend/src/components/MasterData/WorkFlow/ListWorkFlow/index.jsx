import React, { useState, useEffect, useMemo } from 'react';
import useStyles from './styles';
import { useHistory, useLocation } from 'react-router';
import { getTokenAzure, getUserInfoAruze } from '@commons/storage';
import PageComponent from '@commons/PageComponent';
import HeaderSearch from './HeaderSearch';
import CustomizePagination from '@commons/CustomizePagination';
import CustomizedTable from '@commons/CustomizedTable';
import icons from '@assets/icon';
import { PATH_ROUTE } from '@constants/pathRoute';
import { TableCellComponent } from '@helpers/index';
import DiaLogActive from './DialogActive';
import DialogUnActive from './DialogUnActive';
import CreateButton from '@helpers/GroupButton/Create';
import { toastFail } from '@commons/utils';
import { getListWorkFlowApi } from '@services/apis/workflow';
import { Typography, Box } from '@material-ui/core';
import ButtonBase from '@components/MasterData/ButtonBase';
import queryString from 'query-string';
import axios from 'axios';
import { API_END_POINT } from '@services/types/apiEndPoint';
import ActiveBoxComponent from '@commons/ActiveBoxComponent';

const ListWorkFlow = (props) => {
    const { defaultMarginTop } = props;
    const userInfo = getUserInfoAruze();
    const location = useLocation();
    const classes = useStyles();
    const history = useHistory();
    const [page, setPage] = useState(1);
    const [limit, setLimit] = useState(20);
    const [contentSearch, setContentSearch] = useState(null);
    const params = queryString.parse(location.search);
    const [filterWork, setFilterWork] = useState(
        location.state
            ? location.state
            : {
                  login: userInfo?.login,
                  limit: limit,
                  page: 1,
                  filter_condition: {
                      active: true,
                      request_type_id: params && params.requestTypeID ? +params.requestTypeID : '',
                      service_id: params && params.serviceID ? +params.serviceID : '',
                      department_id: params && params.departmentID ? +params.departmentID : '',
                      category_id: params && params.categoryID ? +params.categoryID : '',
                  },
                  value: {
                      active: {
                          id: 1,
                          value: true,
                          label: 'Hiệu lực',
                      },
                  },
                  sort: '',
              }
    );

    const [selected, setSelected] = useState([]);
    const [order, setOrder] = useState();
    const [orderBy, setOrderBy] = useState();
    const [isLoading, setIsLoading] = useState(false);
    const [dataRow, setDataRow] = useState([]);
    const [totalRecord, setTotalRecord] = useState(0);

    const actionSearchWorkFlow = () => {
        if (page === 1) {
            return getListWorkFlow(filterWork);
        }
        setPage(1);
    };

    // search workflow function
    const getListWorkFlow = (payload) => {
        const normalizeValue = (v) => {
            // remove explicit null/undefined
            if (v === null || v === undefined) return undefined;

            // numbers: drop NaN / non-finite
            if (typeof v === 'number') {
                if (!Number.isFinite(v) || Number.isNaN(v)) return undefined;
                return v;
            }

            // strings: trim and drop empty
            if (typeof v === 'string') {
                const s = v.trim();
                return s === '' ? undefined : s;
            }

            // arrays: normalize items and drop empty result
            if (Array.isArray(v)) {
                const arr = v
                    .map((item) => normalizeValue(item))
                    .filter((item) => item !== undefined);
                return arr.length ? arr : undefined;
            }

            // objects: unwrap common select shapes then recursively clean
            if (typeof v === 'object') {
                if (v && Object.prototype.hasOwnProperty.call(v, 'value')) return normalizeValue(v.value);
                if (v && Object.prototype.hasOwnProperty.call(v, 'id')) return normalizeValue(v.id);

                const cleanedObj = {};
                Object.keys(v || {}).forEach((k) => {
                    const nv = normalizeValue(v[k]);
                    if (nv !== undefined) cleanedObj[k] = nv;
                });
                return Object.keys(cleanedObj).length ? cleanedObj : undefined;
            }

            // booleans and other primitives
            return v;
        };

        const cleanFilterCondition = (fc = {}) => {
            const cleaned = {};
            Object.keys(fc || {}).forEach((k) => {
                const normalized = normalizeValue(fc[k]);
                if (normalized !== undefined) cleaned[k] = normalized;
            });
            return cleaned;
        };

        const deepRemoveEmpty = (obj = {}) => {
            // recursively remove empty values (safety)
            return Object.fromEntries(
                Object.entries(obj || {}).reduce((acc, [k, v]) => {
                    if (v === null || v === undefined) return acc;
                    if (typeof v === 'number') {
                        if (!Number.isFinite(v) || Number.isNaN(v)) return acc;
                        acc.push([k, v]);
                        return acc;
                    }
                    if (typeof v === 'string') {
                        if (v.trim() === '') return acc;
                        acc.push([k, v]);
                        return acc;
                    }
                    if (Array.isArray(v)) {
                        if (v.length === 0) return acc;
                        acc.push([k, v]);
                        return acc;
                    }
                    if (typeof v === 'object') {
                        const cleanedChild = deepRemoveEmpty(v);
                        if (Object.keys(cleanedChild).length === 0) return acc;
                        acc.push([k, cleanedChild]);
                        return acc;
                    }
                    acc.push([k, v]);
                    return acc;
                }, [])
            );
        };

        const callFetchWith = (finalCond, basePayload) => {
            const cleanedPayload = { ...basePayload, filter_condition: finalCond };
            const keys = Object.keys(finalCond || {});
            if (keys.length > 0) {
                fetchData(cleanedPayload);
            } else {
                fetchData({ ...cleanedPayload, filter_condition: {} });
            }
        };

        if (payload) {
            const { filter_condition = {} } = payload;
            const cleanedCondition = cleanFilterCondition(filter_condition);
            const finalCondition = deepRemoveEmpty(cleanedCondition);

            // final safety pass: remove any NaN/null/undefined left
            Object.keys(finalCondition).forEach((k) => {
                const v = finalCondition[k];
                if (v === null || v === undefined) delete finalCondition[k];
                if (typeof v === 'number' && (!Number.isFinite(v) || Number.isNaN(v))) delete finalCondition[k];
            });

            callFetchWith(finalCondition, payload);
        } else {
            const cleanedCondition = cleanFilterCondition(filterWork.filter_condition || {});
            const finalCondition = deepRemoveEmpty(cleanedCondition);

            Object.keys(finalCondition).forEach((k) => {
                const v = finalCondition[k];
                if (v === null || v === undefined) delete finalCondition[k];
                if (typeof v === 'number' && (!Number.isFinite(v) || Number.isNaN(v))) delete finalCondition[k];
            });

            callFetchWith(finalCondition, filterWork);
        }
    };
    const fetchData = (payload) => {
        setIsLoading(true);
        getListWorkFlowApi(payload)
            .then((response) => {
                const { result = {} } = response?.data;
                const { list_kind_line = [], RESULT = '', total_record = 0, MESSAGE = '' } = result;
                if (RESULT === 'SUCCESS') {
                    setDataRow(list_kind_line);
                    setTotalRecord(total_record);
                } else {
                    toastFail(MESSAGE ? MESSAGE : 'Đã có lỗi xảy ra khi lấy danh sách Luồng quy trình');
                }
            })
            .catch((error) => {
                toastFail(
                    error?.data?.MESSAGE
                        ? error?.data?.MESSAGE
                        : 'Đã có lỗi xảy ra khi lấy danh sách Luồng quy trình'
                );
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
                filter_condition: {
                    ...filterWork.filter_condition,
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
                filter_condition: {
                    ...filterWork.filter_condition,
                    [key]: key === 'request_type_id' ? +value?.value: value?.value,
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
                id: 13,
                title: 'Mã',
                key: 'code',
                minWidth: 200,
                isSortable: true,
                render: (row) => {
                    const { name = {} } = row;
                    return <>{name}</>;
                },
            },
            {
                id: 2,
                title: 'Nhóm chức năng',
                key: 'service_name',
                minWidth: 200,
                isSortable: true,
                render: (row) => {
                    const { general = {} } = row;
                    const { service = {} } = general;
                    return <>{service?.name}</>;
                },
            },
            {
                id: 3,
                title: 'Chức năng nhiệm vụ',
                key: 'type_name',
                minWidth: 200,
                isSortable: true,
                render: (row) => {
                    const { general = {} } = row;
                    const { subject = {} } = general;
                    return <>{subject?.name}</>;
                },
            },
            {
                id: 4,
                title: 'Đơn vị',
                key: 'department_id',
                minWidth: 200,
                isSortable: true,
                render: (row) => {
                    const { general = {} } = row;
                    const { department = {} } = general;
                    const { code = '', name = '' } = department;
                    return <>{code && name ? `[${code}]-${name}` : name}</>;
                },
            },
            {
                id: 5,
                title: 'Loại công việc',
                key: 'work_type',
                minWidth: 200,
                isSortable: true,
                render: (row) => {
                    const { general = {} } = row;
                    const { category = {} } = general;
                    return <>{category?.name}</>;
                },
            },
            {
                id: 5,
                title: 'Tên thuộc tính',
                key: 'attrbitues_id',
                minWidth: 250,
                render: (row) => {
                    const { general = {} } = row;
                    const { atrributes = {} } = general;
                    return (
                        <>
                            {atrributes.length > 0 &&
                                atrributes.map((attribute) => {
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
                                                {attribute?.name && (
                                                    <Typography noWrap style={{ minWidth: 90 }}>
                                                        {`${attribute?.name}: `}
                                                    </Typography>
                                                )}
                                                {attribute.values.length > 0 && (
                                                    <Typography noWrap className={classes.heading}>
                                                        {attribute.values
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
                id: 6,
                title: 'Mã thuộc tính',
                key: 'attrbitues_value',
                minWidth: 250,
                render: (row) => {
                    const { general = {} } = row;
                    const { atrributes = {} } = general;
                    return (
                        <>
                            {atrributes.length > 0 &&
                                atrributes.map((attribute) => {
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
                                                {attribute?.name && (
                                                    <Typography noWrap style={{ minWidth: 90 }}>
                                                        {`${attribute?.name}: `}
                                                    </Typography>
                                                )}
                                                {attribute?.values?.length > 0 && (
                                                    <Typography noWrap className={classes.heading}>
                                                        {attribute.values
                                                            .map((value) => value.code)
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
                id: 12,
                title: 'Trạng thái',
                key: 'state',
                minWidth: 150,
                render: (row) => {
                    return <ActiveBoxComponent active={row?.active} />;
                },
            },
            {
                id: 14,
                title: 'Hành động',
                key: '',
                minWidth: 100,
                sticky: true,
                render: (row) => {
                    return (
                        <>
                            <Box style={{ display: 'flex' }}>
                                <img
                                    src={icons.iconEditWorkFlow}
                                    style={{ marginRight: '8px', cursor: 'pointer' }}
                                    onClick={() => handleGoToDetail(row)}
                                />
                                <div className={classes.clone}>
                                    <TableCellComponent
                                        isShowAction
                                        txtTooltip='Sao chép'
                                        onClickDetail={() => handleCloneWork(row, filterWork)}
                                    />
                                </div>
                            </Box>
                        </>
                    );
                },
            },
        ];
    }, [dataRow, filterWork]);

    const handleGoToDetail = (item) => {
        history.push({
            pathname: `${PATH_ROUTE.createWorkFlow}/${item.id}`,
            state: {
                item,
                filterWork,
                urlPrev: location.pathname,
                type: 'edit',
            },
        });
    };
    const handleCloneWork = (item, filterListWorkFlow) => {
        history.push({
            pathname: PATH_ROUTE.createWorkFlow,
            state: {
                item,
                filterListWorkFlow,
                urlPrev: location.pathname,
                type: 'clone',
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
        const payload = {
            ...filterWork,
            filter_condition: {
                ...filterWork.filter_condition,
                name: contentSearch,
            },
        };
        setFilterWork(payload);
    }, [contentSearch]);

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

    const goToCreateWorkFlow = () => {
        history.push({
            pathname: PATH_ROUTE.createWorkFlow,
            state: { filterWork, urlPrev: location.pathname },
        });
    };

    const handleExport = () => {
        setIsLoading(true);
        const formData = new FormData();
        formData.append('login', getUserInfoAruze()?.login);
        const params = {
            ...filterWork.filter_condition,
            name: contentSearch ? contentSearch : undefined,
            request_categ: filterWork.filter_condition.category_id
                ? filterWork.filter_condition.category_id
                : undefined,
        };
        delete params.value;
        delete params.category_id;
        formData.append('filter_condition', JSON.stringify(params));
        const xAccessToken = getTokenAzure();
        const headers = {
            Authorization: `Bearer ${xAccessToken}`,
            'Content-Type': 'application/json',
        };
        axios({
            url: `${API_END_POINT}/v2/common/download/request.kind.line/export_workflow`,
            method: 'POST',
            data: formData,
            responseType: 'blob', // important
            headers: headers,
        })
            .then((r) => {
                const url = window.URL.createObjectURL(new Blob([r.data]));
                const link = document.createElement('a');
                link.href = url;
                link.target = '_blank';
                link.setAttribute('download', 'Danh sách Luồng quy trình.xlsx'); //or any other extension
                document.body.appendChild(link);
                link.click();
                setIsLoading(false);
            })
            .catch((err) => {
                setIsLoading(false);
                toastFail('Đã có lỗi xảy ra khi tải file xuống');
            });
    };
    return (
        <>
            <HeaderSearch
                handleChangeFilterWork={handleChangeFilterWork}
                defaultListCode={dataRow}
                actionSearchWorkFlow={actionSearchWorkFlow}
                filterWork={filterWork}
                contentSearch={contentSearch}
                setContentSearch={setContentSearch}
            /> 

            <Box className={classes.groupAction}>
                <ButtonBase title='Tạo mới' onClick={goToCreateWorkFlow} />
                
                <DiaLogActive
                    selected={selected}
                    reset={getListWorkFlow}
                    setSelected={setSelected}
                />

                <DialogUnActive
                    selected={selected}
                    reset={getListWorkFlow}
                    setSelected={setSelected}
                />

                <ButtonBase title='Xuất excel' onClick={handleExport}></ButtonBase>
            </Box>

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
            />

            <CustomizePagination
                limit={limit}
                setLimit={setLimit}
                setPage={setPage}
                page={page}
                total={totalRecord}
            />
        </>
    );
};

export default ListWorkFlow;
