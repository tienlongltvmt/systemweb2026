import iconReport from '@assets/iconReport';
import CustomizedTable from '@commons/CustomizedTable';
import CustomizePagination from '@commons/CustomizePagination';
import PageComponent from '@commons/PageComponent';
import SelectFieldSearch from '@commons/SelectFieldSearch';
import { getTokenAzure, getUserInfoAruze } from '@commons/storage';
import CustomizedTabs from '@commons/Tabs';
import { toastFail } from '@commons/utils';
import { Box, CircularProgress, Typography } from '@material-ui/core';
import { commonApi } from '@services/apis/common';
import { API_END_POINT } from '@services/types/apiEndPoint';
import axios from 'axios';
import React, { useEffect, useMemo, useState } from 'react';
import { useForm } from 'react-hook-form';
import CardInfoReportRating from '../Common/CardInfoReportRating';
import ColumnChart from '../Common/ColumnChart';
import ColumnMix from '../Common/ColumnMix';
import HeaderReportRating from '../Common/HeaderReportRating';
import ListReportRating from '../Common/ListReportRating';
import Filter from './Filter';
import useStyles from './styles';
import { useTranslation } from 'react-i18next';

export const labels = ['ho_so', 'giao_viec', 'dich_vu_ho_tro'];

export const optionsColums = [
    {
        id: 1,
        value: 1,
        label: 'ngay',
        key: 'days',
    },
    {
        id: 2,
        value: 2,
        label: 'thang',
        key: 'months',
    },
    {
        id: 3,
        value: 3,
        label: 'quy',
        key: 'quarters',
    },
    {
        id: 4,
        value: 4,
        label: 'nam',
        key: 'years',
    },
];

const DetailByDepartment = (props) => {
    const classes = useStyles();
    const { control } = useForm();
    const [filterReport, setFilterReport] = useState({});
    const userInfo = getUserInfoAruze();
    const [isLoadingExport, setIsLoadingExport] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
    const [valueTab, setValueTab] = useState(0);
    const [department, setDepartment] = useState({});
    const [departmentDefault, setDepartmentDefault] = useState({});
    const [checkedType, setCheckedType] = useState(false);
    const [isReload, setIsReload] = useState(true);
    const { t } = useTranslation();
    const [dataDetailDepartment, setDataDetailDepartment] = useState({
        chart_data_request_type: [],
        chart_data_user: [],
        general_data: {
            avg_total_point: 0,
            rating_attitude_point: 0,
            rating_progress_point: 0,
            rating_quality_point: 0,
            request_count: 0,
        },
        total_record: 0,
    });

    const [dataDetailCycleDeparment, setDataDetailCycleDepartment] = useState({
        chart_data_request_type: [],
        chart_data_user: [],
        general_data: {
            avg_total_point: 0,
            rating_attitude_point: 0,
            rating_progress_point: 0,
            rating_quality_point: 0,
            request_count: 0,
        },
        total_record: 0,
    });

    //Paging
    const [limit, setLimit] = React.useState(20);
    const [page, setPage] = React.useState(1);
    const [total, setTotal] = React.useState(0);
    const [optionColumn, setOptionColumn] = useState(optionsColums[1]);

    //department Default

    // to do chart
    const dataRequestType = useMemo(() => {
        const temp = [];
        if (dataDetailDepartment.chart_data_request_type?.length > 0) {
            for (const [key, value] of Object.entries(
                dataDetailDepartment.chart_data_request_type
            )) {
                temp.push({
                    xField: value.request_type_name,
                    type: t('tien_do'),
                    value: value.avg_progress_point,
                    average: value.avg_total_point,
                    averageType: 'Trung bình',
                });
                temp.push({
                    xField: value.request_type_name,
                    type: t('thai_do'),
                    value: value.avg_attitude_point,
                    average: value.avg_total_point,
                    averageType: 'Trung bình',
                });
                temp.push({
                    xField: value.request_type_name,
                    type: t('chat_luong'),
                    value: value.avg_quality_point,
                    average: value.avg_total_point,
                    averageType: 'Trung bình',
                });
            }
        }
        return temp;
    }, [dataDetailDepartment.chart_data_request_type]);

    const dataCycleDepartment = useMemo(() => {
        const temp = [];
        if (dataDetailCycleDeparment.data?.length > 0) {
            for (const [key, value] of Object.entries(dataDetailCycleDeparment.data)) {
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
    }, [dataDetailCycleDeparment.data]);

    const dataUser = useMemo(() => {
        const temp = [];
        if (dataDetailDepartment.chart_data_request_type?.length > 0) {
            for (const [key, value] of Object.entries(dataDetailDepartment.chart_data_user)) {
                temp.push({
                    xField: value.user_name,
                    type: 'tien_do',
                    value: value.avg_progress_point,
                    average: value.avg_total_point,
                    averageType: 'Trung bình',
                });
                temp.push({
                    xField: value.user_name,
                    type: 'thai_do',
                    value: value.avg_attitude_point,
                    average: value.avg_total_point,
                    averageType: 'Trung bình',
                });
                temp.push({
                    xField: value.user_name,
                    type: 'chat_luong',
                    value: value.avg_quality_point,
                    average: value.avg_total_point,
                    averageType: 'Trung bình',
                });
            }
        }
        return temp;
    }, [dataDetailDepartment.chart_data_user]);

    const columns = useMemo(() => {
        return [
            {
                id: 1,
                title: 'chu_de',
                key: 'request_type_name',
                minWidth: 200,
            },
            {
                id: 2,
                title: 'tong_so_cong_viec',
                key: 'request_count',
                minWidth: 100,
                align: 'right',
            },
            {
                id: 3,
                title: 'tien_do',
                key: 'avg_progress_point',
                minWidth: 75,
                align: 'right',
            },
            {
                id: 4,
                title: 'thai_do',
                key: 'avg_attitude_point',
                minWidth: 75,
                align: 'right',
            },
            {
                id: 5,
                title: 'chat_luong',
                key: 'avg_quality_point',
                minWidth: 75,
                align: 'right',
            },
        ];
    }, [dataDetailDepartment.chart_data_request_type]);

    const getDataRequestTypeDepartment = () => {
        setIsLoading(true);
        const payload = {
            data: {
                login: userInfo?.login,
                params: {
                    filter_conditions: {
                        ...filterReport,
                        request_type:
                            valueTab === 0 ? 'cms' : valueTab === 1 ? 'task' : 'service_desk',
                        department_id: department && department?.id ? department?.id : undefined,
                        key_topic: checkedType,
                    },
                },
            },
            key: 'request.rating.report',
            method: 'get_data_for_request_type_of_department',
        };
        commonApi(payload)
            .then((response) => {
                const { data = {} } = response;
                const { result = {} } = data;
                const { DATA = {}, RESULT = '', STATUS_CODE = '', MESSAGE = '' } = result;
                if (RESULT === 'SUCCESS' && STATUS_CODE === '00') {
                    setDataDetailDepartment(DATA);
                    setTotal(DATA?.total_records);
                } else {
                    toastFail(
                        MESSAGE ?? 'Đã có lỗi xảy ra khi lấy thông tin chi tiết đánh giá phòng ban'
                    );
                }
            })
            .catch((error) => {
                toastFail(
                    error?.data?.MESSAGE ??
                        'Đã có lỗi xảy ra khi lấy thông tin chi tiết đánh giá phòng ban'
                );
            })
            .finally(() => {
                //todo
                setIsLoading(false);
            });
    };

    useEffect(() => {
        if (!_.isEmpty(departmentDefault)) {
            getDataRequestTypeDepartment();
        }
    }, [valueTab, checkedType]);

    useEffect(() => {
        if (!_.isEmpty(departmentDefault)) {
            getChartCycleDeparment();
        }
    }, [optionColumn, valueTab, checkedType]);

    const handleViewReport = () => {
        getDataRequestTypeDepartment();
        getChartCycleDeparment();
    };

    const getChartCycleDeparment = () => {
        setIsLoading(true);
        const payload = {
            data: {
                login: userInfo?.login,
                params: {
                    filter_conditions: {
                        ...filterReport,
                        request_type:
                            valueTab === 0 ? 'cms' : valueTab === 1 ? 'task' : 'service_desk',
                        key_topic: checkedType,
                        department_id: department && department?.id ? department?.id : undefined,
                        period: optionColumn && optionColumn?.key ? optionColumn.key : undefined,
                    },
                },
            },
            key: 'request.rating.report',
            method: 'get_data_for_chart_cycle_request_type_of_department',
        };
        commonApi(payload)
            .then((response) => {
                const { data = {} } = response;
                const { result = {} } = data;
                const { DATA = {}, RESULT = '', STATUS_CODE = '', MESSAGE = '' } = result;
                if (RESULT === 'SUCCESS' && STATUS_CODE === '00') {
                    setDataDetailCycleDepartment(DATA);
                } else {
                    toastFail(MESSAGE ?? t('da_co_loi_xay_ra_khi_lay_thong_tin_bieu_do'));
                }
            })
            .catch((error) => {
                toastFail(error?.data?.MESSAGE ?? t('da_co_loi_xay_ra_khi_lay_thong_tin_bieu_do'));
            })
            .finally(() => {
                //todo
                setIsLoading(false);
            });
    };

    useEffect(() => {
        setIsLoading(true);
        if (isReload && !_.isEmpty(departmentDefault)) {
            setIsReload(false);
            getDataRequestTypeDepartment();
            getChartCycleDeparment();
            return;
        }
    }, [isReload, departmentDefault]);

    async function handExportExcell() {
        setIsLoadingExport(true);
        const formData = new FormData();
        formData.append('login', userInfo?.login);
        const param = {
            filter_conditions: {
                ...filterReport,
                request_type: valueTab === 0 ? 'cms' : valueTab === 1 ? 'task' : 'service_desk',
                department_id: department && department?.id ? department?.id : undefined,
                key_topic: checkedType,
            },
        };
        formData.append('params', JSON.stringify(param));
        const xAccessToken = getTokenAzure();
        const headers = {
            Authorization: `Bearer ${xAccessToken}`,
            'Content-Type': 'application/json',
        };
        axios({
            url: `${API_END_POINT}/v2/common/download/request.rating.report/export_rating_report_detail_by_department`,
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
                link.setAttribute('download', 'Báo cáo đánh giá chi tiết đơn vị.xlsx'); //or any other extension
                document.body.appendChild(link);
                link.click();
                setIsLoadingExport(false);
            })
            .catch((err) => {
                setIsLoadingExport(false);
                toastFail('Đã có lỗi xảy ra khi tải file xuống');
            });
    }

    const dataShow = useMemo(() => {
        return dataDetailDepartment.chart_data_request_type?.length > 0
            ? dataDetailDepartment.chart_data_request_type.slice((page - 1) * limit, page * limit)
            : [];
    }, [dataDetailDepartment.chart_data_request_type, limit, page]);

    return (
        <PageComponent paddingLeftRight={true} noScroll>
            <>
                <Box bgcolor="#FFFFFF" padding={'0 20px'}>
                    <CustomizedTabs labels={labels} valueTab={valueTab} setValueTab={setValueTab} />
                </Box>
                <Box className={classes.rootMainReport}>
                    <Box className={classes.contentReport}>
                        <HeaderReportRating
                            handExportExcell={handExportExcell}
                            handleViewReport={handleViewReport}
                            isLoadingExport={isLoadingExport}
                            title={t('bao_cao_danh_gia_tong_hop_theo_chu_de_cua_don_vi')}
                        />
                        <Filter
                            filterReport={filterReport}
                            department={department}
                            setDepartment={setDepartment}
                            setDepartmentDefault={setDepartmentDefault}
                            departmentDefault={departmentDefault}
                            checkedType={checkedType}
                            setCheckedType={setCheckedType}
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
                                    marginTop: 20,
                                }}
                                bgcolor="#FFFFFF"
                                borderRadius="10px"
                            >
                                <CircularProgress />
                            </Box>
                        ) : (
                            <>
                                <ListReportRating
                                    request={dataDetailDepartment?.general_data?.request_count}
                                    progress={
                                        dataDetailDepartment?.general_data?.rating_progress_point
                                    }
                                    attitude={
                                        dataDetailDepartment?.general_data?.rating_attitude_point
                                    }
                                    quality={
                                        dataDetailDepartment?.general_data?.rating_quality_point
                                    }
                                />
                                <Box className={classes.paperColumn}>
                                    <Box>
                                        <Typography style={{ fontWeight: 700, fontSize: 16 }}>
                                            {t('bieu_do_so_sanh_theo_chu_de')}
                                        </Typography>
                                    </Box>
                                    <Box height="250px" pt={2}>
                                        <ColumnMix data={dataRequestType}></ColumnMix>
                                    </Box>
                                </Box>
                                <Box
                                    display="flex"
                                    justifyContent="space-between"
                                    pb={3}
                                    sx={{ flexDirection: { xs: 'column', md: 'row' } }}
                                >
                                    <Box
                                        className={classes.chartColumnRight}
                                        sx={{ width: { xs: '100%', md: '49%' } }}
                                    >
                                        <Box>
                                            <Typography style={{ fontWeight: 700, fontSize: 16 }}>
                                                {t('bieu_do_so_sanh_theo_nhan_su')}
                                            </Typography>
                                        </Box>
                                        <Box height="265px" width="100%" pt={2}>
                                            <ColumnMix data={dataUser} scale={0.5}></ColumnMix>
                                        </Box>
                                    </Box>
                                    <Box
                                        className={classes.chartColumnLeft}
                                        sx={{ width: { xs: '100%', md: '49%' } }}
                                    >
                                        <Box display="flex" justifyContent="space-between">
                                            <Typography style={{ fontWeight: 700, fontSize: 16 }}>
                                                {t('bieu_do_so_sanh_phong_ban_theo_chu_ky')}
                                            </Typography>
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
                                        <Box height="250px" width="100%" pt={2}>
                                            <ColumnChart data={dataCycleDepartment} scale={0.5} />
                                        </Box>
                                    </Box>
                                </Box>
                                <Box height="15vh">
                                    <CustomizedTable
                                        height="300px"
                                        dataSource={dataShow}
                                        columns={columns}
                                    />
                                    <Box sx={{ marginTop: 8 }}>
                                        <CustomizePagination
                                            limit={limit}
                                            setLimit={setLimit}
                                            setPage={setPage}
                                            page={page}
                                            total={total}
                                        />
                                    </Box>
                                </Box>
                            </>
                        )}
                    </Box>
                </Box>
            </>
        </PageComponent>
    );
};

export default DetailByDepartment;
