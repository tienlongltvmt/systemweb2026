import CustomizedTable from '@commons/CustomizedTable';
import CustomizePagination from '@commons/CustomizePagination';
import PageComponent from '@commons/PageComponent';
import { getUserInfoAruze } from '@commons/storage';
import { toastFail } from '@commons/utils';
import React, { useEffect, useState } from 'react';
import { commonApi } from '@services/apis/common';
import { Box, Grid, Typography } from '@material-ui/core';
import useStyles from './styles';
import { useParams } from 'react-router';
import CollapseTaskComponent from '@helpers/CollapseTaskComponent';
import InputSearchComponent from '@commons/InputSearchComponent';
import ButtonContainer from '@commons/Button/ButtonContainer';
import { convertDataListDescription, convertObjectValue } from '@constants/shared';
import * as _ from 'lodash';
import AutoSelect from '@commons/AutoSelect';
import { useTranslation } from 'react-i18next';

const ResultRanking = (props) => {
    const {
        dataSource,
        page,
        limit,
        setLimit,
        setPage,
        loading,
        total,
        order,
        orderBy,
        setOrder,
        setOrderBy,
        setLoading,
        filterCondition,
        setTotal,
        isDisable,
        setFilterCondition,
        setDataSource,
        totalDefault,
    } = props;
    const userInfo = getUserInfoAruze();
    const classes = useStyles();
    const { t } = useTranslation();
    //Filter Option Department

    const [dataOptionDepartment, setDataOptionDepartment] = useState([]);
    const [searchDepartment, setSearchDepartment] = useState({
        isSuccess: false,
        data: [],
    });

    //Paging
    const heightTable = isDisable ? 'calc(100vh - 480px - 64px)' : 'calc(100vh - 480px - 164px)';
    const { id } = useParams();
    /////////////// Table//////////////////////////////////////////
    //
    const columns = [
        {
            id: 1,
            title: 'hang',
            key: 'ranking_by_category',
            minWidth: 150,
            isSortable: true,
        },
        {
            id: 4,
            title: 'don_vi',
            key: 'deoartment',
            minWidth: 150,
            render: (row) => {
                const data = convertObjectValue(row?.department_id, true);
                return <Box>{data?.label || ''}</Box>;
            },
        },
        {
            id: 5,
            title: 'dien_chat_luong',
            key: 'score_quality',
            isSortable: true,
            minWidth: 150,
        },
        {
            id: 6,
            title: 'diem_toc_do',
            key: 'score_performance',
            minWidth: 150,
            isSortable: true,
        },
        {
            id: 7,
            title: 'diem_thai_do',
            key: 'score_attitude',
            minWidth: 150,
            isSortable: true,
        },
        {
            id: 8,
            title: 'tong_diem',
            key: 'score_total',
            minWidth: 150,
            isSortable: true,
        },
    ];

    const handSearch = () => {
        setLoading(true);
        const filter = {
            ...filterCondition,
            department_ids:
                filterCondition?.department_ids?.length > 0
                    ? filterCondition?.department_ids?.map((i) => +i.id)
                    : [],
        };
        const param = {
            data: {
                login: userInfo?.login,
                params: {
                    limit: limit,
                    page: page,
                    sort: order ? `${orderBy} ${order}` : undefined,
                    filter_conditions: {
                        category_id: +id,
                        ...filter,
                    },
                },
            },
            key: 'voc.assessment.ranking',
            method: 'get_list_assessment_ranking',
        };
        commonApi(param)
            .then((res) => {
                const { data = {} } = res;
                const { result = {} } = data;
                const { DATA } = result;
                if (res.status === 200 && result.RESULT === 'SUCCESS') {
                    setTotal(DATA?.details?.total_records);
                    setDataSource(DATA?.records);
                }
            })
            .finally(() => {
                setLoading(false);
            });
    };

    const getDepartment = async (keyword) => {
        const payload = {
            data: {
                login: userInfo?.login,
                params: { filter_conditions: { key_word: keyword ?? '' } },
            },
            key: 'hr.department',
            method: 'get_list',
        };
        const response = await commonApi(payload);
        if (response?.data?.result?.RESULT === 'SUCCESS') {
            const data = convertDataListDescription(response?.data?.result?.DATA.records);
            if (keyword) {
                setSearchDepartment({
                    isSuccess: true,
                    data,
                });
            } else {
                setDataOptionDepartment(data ?? []);
            }
        } else {
            setDataOptionDepartment([]);
        }
    };

    useEffect(() => {
        getDepartment();
    }, []);

    const onChangeSearch = (params) => {
        if (!_.isEmpty(params)) {
            getDepartment(params);
        }
        if (_.isEmpty(params)) {
            setSearchDepartment({
                isSuccess: false,
                data: [],
            });
        }
    };

    const optionDepartment =
        searchDepartment.isSuccess && searchDepartment.data
            ? searchDepartment.data
            : dataOptionDepartment;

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
                            <div
                                style={{ display: 'flex', flexDirection: 'column', width: '356px' }}
                            >
                                <Typography className={classes.titleField}>
                                    {t('don_vi')}
                                </Typography>
                                <AutoSelect
                                    dataOption={optionDepartment ?? []}
                                    listSelected={filterCondition?.department_ids ?? []}
                                    setListSelected={(val) =>
                                        setFilterCondition({ department_ids: val })
                                    }
                                    placeholder={t('chon_don_vi')}
                                    handleChangeSearch={_.debounce(onChangeSearch, 700)}
                                />
                            </div>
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
                                    title={t('tim_kiem')}
                                ></ButtonContainer>
                            </Box>
                        </Box>
                    </Box>
                    <CustomizedTable
                        columns={columns}
                        isLoading={loading}
                        dataSource={dataSource}
                        isHasCheckbox={false}
                        height={loading ? 300 : heightTable}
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
