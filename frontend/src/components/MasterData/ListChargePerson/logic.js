import { toastFail } from '@commons/utils';
import { PATH_ROUTE } from '@constants/pathRoute';
import { convertDateToSubmit } from '@constants/shared';
import { Tooltip, Typography } from '@material-ui/core';
import { commonApi } from '@services/apis/common';
import React, { useCallback, useEffect, useReducer, useState } from 'react';
import { useHistory } from 'react-router';

const styles = {
    activeBoxStyle: {
        backgroundColor: '#cbf5cd',
        color: '#0eab38',
        height: 28,
        width: 80,
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        borderRadius: '1rem',
        opacity: 0.7,
    },
    unActiveBoxStyle: {
        backgroundColor: '#f5d2d0',
        color: '#e82f25',
        height: 28,
        width: 90,
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        borderRadius: '1rem',
        opacity: 0.7,
    },
};
export const useLogic = () => {
    const history = useHistory();
    const [data, setData] = useState({
        source: [],
        columns: [],
        total: 0,
    });
    const [filter, setFilter] = useReducer((prev, aft) => ({ ...prev, ...aft }), {
        loading: false,
        limit: 20,
        page: 1,
        charge_person_id: [],
        re_group_name: '',
        date: new Date(),
        isAll: false,
    });

    useEffect(() => {
        getListChargePerson();
    }, [filter.limit, filter.page]);

    const handSearch = () => {
        if (filter.page !== 1) return setFilter({ page: 1 });
        getListChargePerson();
    };

    const handleChangeLimit = (limit) => {
        setFilter({ limit });
    };

    const handleChangePage = (page) => {
        setFilter({ page });
    };

    const handleChangeFilter = useCallback(
        (value, name) => {
            if(name === 'date' && !value){
                setFilter({
                    [name]: new Date(),
                });
                return
            }
            setFilter({
                [name]: value,
            });
        },
        [filter, setFilter]
    );

    const handleClickColumn = (id) => {
        window.open(`${process.env.REDIRECT_URL}${PATH_ROUTE.viewCheckProfile.slice(1)}/${id}`, '_blank')
    }

    const handleClickRow = (id) => {
        window.open(`${process.env.REDIRECT_URL}${PATH_ROUTE.viewRequestCheck.slice(1)}/${id}`, '_blank')
    }
    const handleConvertToColumns = (cols = []) => {
        const newColumns = ['', ...cols].map((i, index) => {
            let item = {
                id: i.id,
                title: (
                    <Tooltip title={i.name} placement="top" className="">
                        <div onClick={() => handleClickColumn(i.id)} style={{cursor:'pointer'}}>
                            <Typography>{i.code}</Typography>
                        </div>
                    </Tooltip>
                ),
                key: i.code,
                minWidth: 100,
                render: (row) => {
                    const code = row?.codes.find((ele) => ele.code === i.code )
                    return (
                        <div onClick={() => handleClickRow(code?.tracking_request_id)}>
                            {code && (
                                <div style={code?.active ? styles.activeBoxStyle : styles.unActiveBoxStyle}>X</div>
                            )}
                        </div>
                    );
                },
            };
            if (index === 0) {
                return {
                    ...item,
                    minWidth: 150,
                    id: 0,
                    title: '',
                    key: 'name',
                    styleHead: { position: 'sticky', left: 0 },
                    render: (row) => {
                        return <div>{row?.user && <div>{row?.user?.name}</div>}</div>;
                    },
                };
            }
            return item;
        });
        return newColumns;
    };

    const getListChargePerson = async () => {
        const userIds =
            (!filter.isAll && filter?.charge_person_id?.length && filter?.charge_person_id?.map((i) => i.id)) || [];

        setFilter({ loading: true });
        const res = await commonApi({
            data: {
                params: {
                    limit: 20,
                    page: 1,
                    filter_conditions: {
                        user_id: userIds,
                        active_status: convertDateToSubmit(filter.date) || undefined,
                        re_group_name: filter.re_group_name,
                    },
                },
            },
            key: 'request.tracking.profile.detail',
            method: 'get_info_person_check_request_group',
        });

        const { RESULT, STATUS_CODE, MESSAGE, DATA } = res.data.result;
        if (RESULT === 'SUCCESS' && STATUS_CODE === '00') {
            const columns = handleConvertToColumns(DATA.columns) || [];
            setData({
                ...data,
                source: DATA.data,
                columns,
                total: DATA.total_records,
            });
        } else {
            toastFail(MESSAGE ? MESSAGE : 'Lấy danh sách người phục trách thật bại');
        }

        setFilter({ loading: false });
    };
    return {
        handSearch,
        data,
        filter,
        setFilter,
        handleChangeFilter,
        handleChangeLimit,
        handleChangePage,
    };
};
