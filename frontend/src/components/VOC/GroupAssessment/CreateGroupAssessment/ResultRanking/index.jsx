import CustomizedTable from '@commons/CustomizedTable';
import CustomizePagination from '@commons/CustomizePagination';
import { getUserInfoAruze } from '@commons/storage';
import { toastFail } from '@commons/utils';
import React, { useEffect, useState } from 'react';
import { commonApi } from '@services/apis/common';
import { Box, Typography } from '@material-ui/core';
import useStyles from './styles';
import { useParams } from 'react-router';
import InputSearchComponent from '@commons/InputSearchComponent';
import ButtonContainer from '@commons/Button/ButtonContainer';
import SelectFieldSearch from '@commons/SelectFieldSearch';
import AutoSelect from '@commons/AutoSelect';
import { convertDataListDescription } from '@constants/shared';
import { useTranslation } from 'react-i18next';

const ResultRanking = (props) => {
    const {
        handSearch,
        departmentRank,
        setDepartmentRank,
        departmentRanks,
        setDepartmentRanks,
        limit,
        setLimit,
        setPage,
        page,
        total,
        order,
        setOrder,
        orderBy,
        setOrderBy,
        dataSource,
        loading,
        totalDefault,
    } = props;
    const classes = useStyles();
    const heightTable = 'calc(100vh - 480px)';
    const userInfo = getUserInfoAruze();
    const { t } = useTranslation();

    const columns = [
        {
            id: 1,
            title: 'hang',
            key: 'ranking_by_group',
            minWidth: 150,
            isSortable: true,
            render: (row) => {
                return <Box>{row?.ranking_by_group || false}</Box>;
            },
        },
        {
            id: 4,
            title: 'don_vi',
            key: 'deoartment',
            minWidth: 150,
            render: (row) => {
                return <Box>{row?.department_id ? row?.department_id?.name : ''}</Box>;
            },
        },
        {
            id: 5,
            title: 'diem_chat_luong',
            key: 'score_quality',
            isSortable: true,
            minWidth: 150,
            render: (row) => {
                return <Box align="right">{row?.score_quality ? row?.score_quality : ''}</Box>;
            },
        },
        {
            id: 6,
            title: 'diem_toc_do',
            key: 'score_performance',
            minWidth: 150,
            isSortable: true,
            render: (row) => {
                return (
                    <Box align="right">{row?.score_performance ? row?.score_performance : ''}</Box>
                );
            },
        },
        {
            id: 7,
            title: 'diem_thai_do',
            key: 'score_attitude',
            minWidth: 150,
            isSortable: true,
            render: (row) => {
                return <Box align="right">{row?.score_attitude ? row?.score_attitude : ''}</Box>;
            },
        },
        {
            id: 8,
            title: 'tong_diem',
            key: 'score_total',
            minWidth: 150,
            isSortable: true,
            render: (row) => {
                return <Box align="right">{row?.score_total ? row?.score_total : ''}</Box>;
            },
        },
    ];

    const getDepartment = (inputValue) => {
        const paramLevel = {
            data: {
                login: userInfo.login,
                limit: 100,
                page: 1,
                params: {
                    filter_conditions: {
                        key_word: inputValue ? inputValue : undefined,
                    },
                },
            },
            key: 'hr.department',
            method: 'get_list',
        };
        commonApi(paramLevel)
            .then((res) => {
                const { data = {} } = res;
                const { result = {} } = data;
                const { DATA } = result;
                if (result.RESULT === 'SUCCESS') {
                    setDepartmentRanks(convertDataListDescription(DATA?.records));
                }
            })
            .finally(() => {});
    };

    useEffect(() => {
        getDepartment();
    }, []);

    const onChangeSearch = (inputValue) => {
        getDepartment(inputValue);
    };

    const handleChange = (items) => {
        setDepartmentRank(items);
    };

    /////////////////////////////////////////////////////////////////////
    return (
        <>
            {!totalDefault ? (
                <Box
                    style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        height: '100px',
                    }}
                >
                    <Typography
                        style={{
                            fontSize: 20,
                            fontWeight: 500,
                            lineHeight: '24px',
                            color: '#343434',
                        }}
                    >
                        {t('chua_co_ket_qua_xep_hang')}
                    </Typography>
                </Box>
            ) : (
                <>
                    <Box
                        display={'flex'}
                        mb={2}
                        justifyContent={'space-between'}
                        alignItems={'flex-end'}
                    >
                        <Box className={classes.boxSearch}>
                            <Box width={300} style={{ paddingTop: '20px' }}>
                                <AutoSelect
                                    dataOption={departmentRanks}
                                    listSelected={departmentRank}
                                    setListSelected={setDepartmentRank}
                                    placeholder="Chọn phòng ban"
                                    handleChangeSearch={_.debounce(onChangeSearch, 1000)}
                                    handleChange={handleChange}
                                />
                            </Box>
                            <Box style={{ paddingTop: '20px', paddingLeft: '10px' }}>
                                <ButtonContainer
                                    onClick={handSearch}
                                    style={{
                                        backgroundColor: 'rgb(247, 194, 69)',
                                        width: 150,
                                        color: 'rgb(255, 255, 255)',
                                        fontWeight: 500,
                                        fontSize: '14px',
                                    }}
                                    title="Tìm kiếm"
                                ></ButtonContainer>
                            </Box>
                        </Box>
                    </Box>
                    <CustomizedTable
                        columns={columns}
                        isLoading={loading}
                        dataSource={dataSource}
                        isHasCheckbox={false}
                        height={heightTable}
                        order={order}
                        orderBy={orderBy}
                        setOrderBy={setOrderBy}
                        setOrder={setOrder}
                    ></CustomizedTable>
                    <Box mt={2}>
                        <CustomizePagination
                            limit={limit}
                            setLimit={setLimit}
                            setPage={setPage}
                            page={page}
                            total={total}
                        />
                    </Box>
                </>
            )}
        </>
    );
};

export default ResultRanking;
