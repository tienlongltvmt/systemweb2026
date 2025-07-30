import iconReport from '@assets/iconReport';
import CustomizedTable from '@commons/CustomizedTable';
import CustomizePagination from '@commons/CustomizePagination';
import PageComponent from '@commons/PageComponent';
import SelectFieldSearch from '@commons/SelectFieldSearch';
import { getTokenAzure, getUserInfoAruze } from '@commons/storage';
import CustomizedTabs from '@commons/Tabs';
import { toastFail } from '@commons/utils';
import { convertDateStringToLocal } from '@constants/shared';
import { LoadingHelper } from '@helpers/';
import { Box, CircularProgress } from '@material-ui/core';
import { commonApi } from '@services/apis/common';
import { API_END_POINT } from '@services/types/apiEndPoint';
import axios from 'axios';
import React, { useEffect, useMemo, useState } from 'react';
import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import CardInfoReportRating from '../Common/CardInfoReportRating';
import ColumnChart from '../Common/ColumnChart';
import HeaderReportRating from '../Common/HeaderReportRating';
import ListReportRating from '../Common/ListReportRating';
import { labels, optionsColums } from '../DetailByDepartment';
import Filter from './Filter';
import useStyles from './styles';

const columns = [
    {
        id: 1,
        title: 'ma_task',
        key: 'request_code',
        minWidth: 150,
        align: 'left',
    },
    {
        id: 2,
        title: 'tieu_de',
        key: 'request_type',
        minWidth: 200,
        align: 'left',
    },
    {
        id: 4,
        title: 'phong_ban_thuc_hien',
        key: 'assign_department',
        minWidth: 200,
        align: 'left',
    },
    {
        id: 5,
        title: 'ngay_hoan_thanh',
        key: 'actual_completion_date',
        minWidth: 150,
        align: 'left',
        render: (row) => {
            return (
                <>
                    {row?.actual_completion_date
                        ? convertDateStringToLocal(row?.actual_completion_date)
                        : ''}
                </>
            );
        },
    },
    {
        id: 6,
        title: 'ngay_danh_gia',
        key: 'rating_datetime',
        minWidth: 150,
        align: 'left',
        render: (row) => {
            return (
                <>{row?.rating_datetime ? convertDateStringToLocal(row?.rating_datetime) : ''}</>
            );
        },
    },
    {
        id: 7,
        title: 'nguoi_danh_gia',
        key: 'reviewer_id',
        minWidth: 150,
        align: 'left',
    },
    {
        id: 8,
        title: 'tien_do',
        key: 'rating_progress',
        minWidth: 120,
        align: 'right',
    },
    {
        id: 9,
        title: 'thai_do',
        key: 'rating_attitude',
        minWidth: 120,
        align: 'right',
    },
    {
        id: 10,
        title: 'chat_luong',
        key: 'rating_quality',
        minWidth: 120,
        align: 'right',
    },
    {
        id: 11,
        title: 'danh_gia_thai_do',
        key: 'rating_attitude_comment',
        minWidth: 150,
        align: 'left',
    },
    {
        id: 12,
        title: 'danh_gia_chat_luong',
        key: 'rating_quality_comment',
        minWidth: 200,
        align: 'left',
    },
];

const DetailPersonalReport = (props) => {
    const classes = useStyles();
    const { control } = useForm();
    const useInfo = getUserInfoAruze();
    const { t } = useTranslation();
    const filterReport = {};
    const [isLoading, setIsLoading] = useState(false);
    const [isReload, setIsReload] = useState(false);
    const [valueTab, setValueTab] = useState(0);
    const [optionColumn, setOptionColumn] = useState(optionsColums[0]);
    //Paging
    const [limit, setLimit] = React.useState(20);
    const [page, setPage] = React.useState(1);
    // Sau khi lấy ra list phòng ban lần đầu tiên
    const [dataByPeriod, setDataByPeriod] = useState({});
    const [dataGeneral, setDataGeneral] = useState({
        data_table: [],
        general_data: {
            avg_total_point: 0,
            rating_attitude_point: 0,
            rating_progress_point: 0,
            rating_quality_point: 0,
        },
        total_record: 0,
    });
    // to do chart
    const data = useMemo(() => {
        const temp = [];
        if (dataByPeriod?.length > 0) {
            for (const [key, value] of Object.entries(dataByPeriod)) {
                temp.push({
                    xField: value.range,
                    type: t('tien_do'),
                    value: value.avg_progress_point,
                });
                temp.push({
                    xField: value.range,
                    type: t('thai_do'),
                    value: value.avg_attitude_point,
                });
                temp.push({
                    xField: value.range,
                    type: t('chat_luong'),
                    value: value.avg_quality_point,
                });
            }
        }
        return temp;
    }, [dataByPeriod]);

    const fetchData = () => {
        setIsReload(false);
        if (!filterReport?.department_id || !filterReport?.user_id) return;
        setIsLoading(true);
        const payload = {
            data: {
                login: useInfo?.login,
                params: {
                    filter_conditions: {
                        request_type:
                            valueTab === 0 ? 'cms' : valueTab === 1 ? 'task' : 'service_desk',
                        ...filterReport,
                    },
                },
            },
            key: 'request.rating.report',
            method: 'get_detail_rating_report_by_user',
        };
        const dataGeneralRequest = commonApi(payload);
        const payloadPeriod = {
            data: {
                login: useInfo.login,
                params: {
                    filter_conditions: {
                        request_type:
                            valueTab === 0 ? 'cms' : valueTab === 1 ? 'task' : 'service_desk',
                        period: optionColumn ? optionColumn?.key : undefined,
                        ...filterReport,
                    },
                },
            },
            key: 'request.rating.report',
            method: 'get_data_for_chart_cycle_rating_report_by_user',
        };
        const periodRequest = commonApi(payloadPeriod);
        Promise.all([dataGeneralRequest, periodRequest])
            .then((res) => {
                //
                if (res[0].data?.result?.RESULT === 'SUCCESS') {
                    const data = res[0].data?.result?.DATA;
                    setDataGeneral(data);
                } else {
                    toastFail(
                        res[0].data?.result?.MESSAGE ??
                            t('da_co_loi_xay_ra_khi_lay_thong_tin_chi_tiet_theo_ca_nhan')
                    );
                }
                //
                if (res[1].data?.result?.RESULT === 'SUCCESS') {
                    const data = res[1].data?.result?.DATA?.data;
                    setDataByPeriod(data);
                } else {
                    toastFail(
                        res[1].data?.result?.MESSAGE ??
                            t('da_co_loi_xay_ra_khi_lay_thong_tin_chi_tiet_theo_ca_nhan')
                    );
                }
            })
            .catch((error) => {
                toastFail(
                    error?.data?.MESSAGE ??
                        t('da_co_loi_xay_ra_khi_lay_thong_tin_chi_tiet_theo_ca_nhan')
                );
            })
            .finally(() => {
                //todo
                setIsLoading(false);
            });
    };

    useEffect(() => {
        if (optionColumn) {
            setIsReload(true);
        }
    }, [optionColumn]);

    useEffect(() => {
        if (isReload) {
            setIsReload(false);
            fetchData(filterReport);
        }
    }, [isReload]);

    useEffect(() => {
        fetchData();
    }, [valueTab]);

    const handleViewReport = () => {
        fetchData();
    };

    const handExportExcell = () => {
        setIsLoading(true);
        const formData = new FormData();
        formData.append('login', useInfo?.login);
        const params = {
            filter_conditions: {
                request_type: valueTab === 0 ? 'cms' : valueTab === 1 ? 'task' : 'service_desk',
                ...filterReport,
            },
        };

        formData.append('params', JSON.stringify(params));
        const xAccessToken = getTokenAzure();
        const headers = {
            Authorization: `Bearer ${xAccessToken}`,
            'Content-Type': 'application/json',
        };

        axios({
            url: `${API_END_POINT}/v2/common/download/request.rating.report/export_rating_report_by_user`,
            method: 'POST',
            data: formData,
            responseType: 'blob', // important
            headers: headers,
        })
            .then((r) => {
                if (r) {
                    const url = window.URL.createObjectURL(new Blob([r.data]));
                    const link = document.createElement('a');
                    link.href = url;
                    link.target = '_blank';
                    link.setAttribute(
                        'download',
                        `${t('bao_cao_chi_tiet_danh_gia_theo_ca_nhan')}.xlsx`
                    ); //or any other extension
                    document.body.appendChild(link);
                    link.click();
                } else {
                    toastFail(t('da_co_loi_xay_ra_khi_tai_file_xuong'));
                }
            })
            .catch((err) => {
                toastFail(err?.data?.MESSAGE ?? t('da_co_loi_xay_ra_khi_tai_file_xuong'));
            })
            .finally(() => {
                setIsLoading(false);
            });
    };

    const dataTable = useMemo(() => {
        return dataGeneral.data_table?.length > 0
            ? dataGeneral.data_table.slice((page - 1) * limit, page * limit)
            : [];
    }, [dataGeneral.data_table, limit, page]);
    return (
        <PageComponent paddingLeftRight={true} noScroll>
            <>
                <LoadingHelper openDialog={isLoading} onCloseDialog={() => setIsLoading(false)} />
                <Box bgcolor="#FFFFFF" padding={'0 20px'}>
                    <CustomizedTabs labels={labels} valueTab={valueTab} setValueTab={setValueTab} />
                </Box>
                <Box className={classes.rootMainReport}>
                    <HeaderReportRating
                        handExportExcell={handExportExcell}
                        handleViewReport={handleViewReport}
                        title={t('bao_cao_danh_gia_chi_tiet_theo_ca_nhan')}
                    />
                    <Filter
                        filterReport={filterReport}
                        control={control}
                        setIsReload={setIsReload}
                    />
                    {isLoading ? (
                        <Box
                            style={{
                                height: '100vh',
                                width: '100%',
                                display: 'flex',
                                justifyContent: 'center',
                                alignItems: 'center',
                            }}
                            bgcolor="#FFFFFF"
                            borderRadius="10px"
                        >
                            <CircularProgress />
                        </Box>
                    ) : (
                        <>
                            <ListReportRating
                                request={dataGeneral?.general_data?.request_count}
                                progress={dataGeneral?.general_data?.rating_progress_point}
                                attitude={dataGeneral?.general_data?.rating_attitude_point}
                                quality={dataGeneral?.general_data?.rating_quality_point}
                            />
                            <Box className={classes.paperColumn}>
                                <Box
                                    style={{
                                        backgroundColor: '#FFFFFF',
                                        borderRadius: 10,
                                        height: '250px',
                                    }}
                                    mb={2}
                                >
                                    <Box display="flex" justifyContent="space-between">
                                        <Box></Box>
                                        <Box width={150}>
                                            <SelectFieldSearch
                                                isClearable={false}
                                                name="optionColumn"
                                                error=""
                                                control={control}
                                                value={optionColumn}
                                                setValue={setOptionColumn}
                                                dataOption={optionsColums}
                                            />
                                        </Box>
                                    </Box>
                                    <Box height="95%" pt={2}>
                                        <ColumnChart data={data} />
                                    </Box>
                                </Box>
                                <Box>
                                    <CustomizedTable
                                        height="300px"
                                        dataSource={dataTable}
                                        columns={columns}
                                    />
                                    <CustomizePagination
                                        limit={limit}
                                        setLimit={setLimit}
                                        setPage={setPage}
                                        page={page}
                                        total={dataGeneral.data_table?.length}
                                    />
                                </Box>
                            </Box>
                        </>
                    )}
                </Box>
            </>
        </PageComponent>
    );
};

export default DetailPersonalReport;
