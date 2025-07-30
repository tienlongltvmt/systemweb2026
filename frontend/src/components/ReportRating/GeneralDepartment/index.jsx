import CustomizedTable from '@commons/CustomizedTable';
import CustomizePagination from '@commons/CustomizePagination';
import PageComponent from '@commons/PageComponent';
import { getTokenAzure, getUserInfoAruze } from '@commons/storage';
import CustomizedTabs from '@commons/Tabs';
import { toastFail } from '@commons/utils';
import { LoadingHelper } from '@helpers/';
import { Box } from '@material-ui/core';
import { commonApi } from '@services/apis/common';
import { API_END_POINT } from '@services/types/apiEndPoint';
import axios from 'axios';
import React, { useEffect, useMemo, useState } from 'react';
import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import ColumnChart from '../Common/ColumnChart';
import { checkRequestType, handleDataFilter } from '../Common/handle';
import HeaderReportRating from '../Common/HeaderReportRating';
import ListReportRating from '../Common/ListReportRating';
import { labels } from '../DetailByDepartment';
import FilterDepartment from './FilterDepartment';
import useStyles from './styles';

const GeneralDepartment = (props) => {
    const classes = useStyles();
    const { control } = useForm();
    const useInfo = getUserInfoAruze();
    const { t } = useTranslation();
    const filterReport = {};
    const [isLoading, setIsLoading] = useState(false);
    const [isReload, setIsReload] = useState(false);
    //Paging
    const [limit, setLimit] = React.useState(20);
    const [page, setPage] = React.useState(1);
    // Sau khi lấy ra list phòng ban lần đầu tiên
    const [valueTab, setValueTab] = useState(0);

    const [dataGeneral, setDataGeneral] = useState({
        chart_data: [],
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
        if (dataGeneral.chart_data?.length > 0) {
            for (const [key, value] of Object.entries(dataGeneral.chart_data)) {
                temp.push({
                    xField: value.department_name,
                    type: t('tien_do'),
                    value: value.avg_progress_point,
                });
                temp.push({
                    xField: value.department_name,
                    type: t('thai_do'),
                    value: value.avg_attitude_point,
                });
                temp.push({
                    xField: value.department_name,
                    type: t('chat_luong'),
                    value: value.avg_quality_point,
                });
            }
        }
        return temp;
    }, [dataGeneral.chart_data]);

    const columns = useMemo(() => {
        return [
            {
                id: 1,
                title: 'phong_ban',
                key: 'department_name',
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
    }, [dataGeneral.chart_data]);

    useEffect(() => {
        if (isReload && filterReport.department_id && filterReport.filter_date) {
            getGeneralDepartment(filterReport);
        }
    }, [isReload]);

    const getGeneralDepartment = (p) => {
        setIsLoading(true);
        const convertData = handleDataFilter(p);
        const payload = {
            data: {
                login: useInfo?.login,
                params: {
                    filter_conditions: {
                        request_type: checkRequestType(p?.request_type ?? valueTab),
                        ...convertData,
                    },
                },
            },
            key: 'request.rating.report',
            method: 'get_data_for_org_level4_department',
        };
        commonApi(payload)
            .then((response) => {
                const { data = {} } = response;
                const { result = {} } = data;
                const { DATA = {}, RESULT = '', STATUS_CODE = '', MESSAGE = '' } = result;
                if (RESULT === 'SUCCESS' && STATUS_CODE === '00') {
                    setDataGeneral(DATA);
                } else {
                    toastFail(
                        MESSAGE ??
                            t(
                                'da_co_loi_xay_ra_khi_lay_thong_tin_bao_cao_tong_hop_ban_vung_khoi_dvtv'
                            )
                    );
                }
            })
            .catch((error) => {
                toastFail(
                    error?.data?.MESSAGE ??
                        t('da_co_loi_xay_ra_khi_lay_thong_tin_bao_cao_tong_hop_ban_vung_khoi_dvtv')
                );
            })
            .finally(() => {
                //todo
                setIsLoading(false);
                setIsReload(false);
            });
    };

    const fetchGeneralDepartment = () => {};

    const handleViewReport = () => {
        getGeneralDepartment(filterReport);
    };
    const handExportExcell = () => {
        // download/request.rating.report/export_rating_report_org_level_4_department
        setIsLoading(true);
        const convertData = handleDataFilter(filterReport);
        const formData = new FormData();
        formData.append('login', useInfo?.login);
        const params = {
            filter_conditions: {
                request_type: checkRequestType(valueTab),
                ...convertData,
            },
        };

        formData.append('params', JSON.stringify(params));

        const xAccessToken = getTokenAzure();
        const headers = {
            Authorization: `Bearer ${xAccessToken}`,
            'Content-Type': 'application/json',
        };

        axios({
            url: `${API_END_POINT}/v2/common/download/request.rating.report/export_rating_report_org_level_4_department`,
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
                        `${t('bao_cao_tong_hop_ban_vung_khoi_dvtv')}.xlsx`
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

    const handleChangeTab = (value) => {
        getGeneralDepartment({
            ...filterReport,
            request_type: value,
        });
    };

    const dataShow = useMemo(() => {
        return dataGeneral.chart_data?.length > 0
            ? dataGeneral.chart_data.slice((page - 1) * limit, page * limit)
            : [];
    }, [dataGeneral.chart_data, limit, page]);
    return (
        <PageComponent paddingLeftRight={true} noScroll>
            <>
                <Box bgcolor="#FFFFFF" padding={'0 20px'}>
                    <CustomizedTabs
                        labels={labels}
                        valueTab={valueTab}
                        setValueTab={setValueTab}
                        handleChange={handleChangeTab}
                    />
                </Box>
                <LoadingHelper openDialog={isLoading} onCloseDialog={() => setIsLoading(false)} />
                <Box className={classes.rootMainReport}>
                    <HeaderReportRating
                        handExportExcell={handExportExcell}
                        handleViewReport={handleViewReport}
                        title={t('bao_cao_danh_gia_tong_hop_ban_vung_khoi_dvtv')}
                    />
                    <FilterDepartment
                        filterReport={filterReport}
                        control={control}
                        setIsReload={setIsReload}
                    />

                    <ListReportRating
                        request={dataGeneral?.general_data?.request_count}
                        progress={dataGeneral?.general_data?.rating_progress_point}
                        attitude={dataGeneral?.general_data?.rating_attitude_point}
                        quality={dataGeneral?.general_data?.rating_quality_point}
                    />
                    <Box className={classes.paperColumn}>
                        <Box height="250px" mb={2}>
                            <ColumnChart data={data} />
                        </Box>
                        <Box>
                            <CustomizedTable
                                height="300px"
                                dataSource={dataShow}
                                columns={columns}
                            />
                            <Box marginTop={1}>
                                <CustomizePagination
                                    limit={limit}
                                    setLimit={setLimit}
                                    setPage={setPage}
                                    page={page}
                                    total={dataGeneral.chart_data?.length}
                                />
                            </Box>
                        </Box>
                    </Box>
                </Box>
            </>
        </PageComponent>
    );
};

export default GeneralDepartment;
