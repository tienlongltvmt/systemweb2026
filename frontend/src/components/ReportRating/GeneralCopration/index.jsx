import CustomizedTable from '@commons/CustomizedTable';
import CustomizePagination from '@commons/CustomizePagination';
import PageComponent from '@commons/PageComponent';
import { getTokenAzure, getUserInfoAruze } from '@commons/storage';
import CustomizedTabs from '@commons/Tabs';
import { Box, CircularProgress } from '@material-ui/core';
import { axiosBodyToAPI } from '@services/axiosServices';
import { API_END_POINT } from '@services/types/apiEndPoint';
import axios from 'axios';
import React, { useEffect, useMemo, useState } from 'react';
import ColumnChart from '../Common/ColumnChart';
import HeaderReportRating from '../Common/HeaderReportRating';
import ListReportRating from '../Common/ListReportRating';
import { useTranslation } from 'react-i18next';
import { labels } from '../DetailByDepartment';
import columns from './column';
import Filter from './Filter';
import useStyles from './styles';

const GeneralCopration = (props) => {
    const classes = useStyles();
    const { t } = useTranslation();
    const userInfo = getUserInfoAruze();
    const filterReport = {};
    const [isLoading, setIsLoading] = useState(false);
    const [isLoadingExport, setIsLoadingExport] = useState(false);
    const [valueTab, setValueTab] = useState(0);
    const [data, setData] = useState([]);
    const [isReload, setIsReload] = useState(true);
    const [generalData, setGeneralData] = useState({});
    //Paging
    const [limit, setLimit] = React.useState(100);
    const [page, setPage] = React.useState(1);
    const [total, setTotal] = React.useState(0);
    // to do chart
    const dataChart = useMemo(() => {
        let arr = [];
        data.forEach((val) => {
            const progress = {
                xField: val?.department_name,
                value: val?.avg_progress_point,
                type: 'Tiến độ',
            };
            const attitude = {
                xField: val?.department_name,
                value: val?.avg_attitude_point,
                type: 'Thái độ',
            };
            const quality = {
                xField: val?.department_name,
                value: val?.avg_quality_point,
                type: 'Chất lượng',
            };
            arr = [...arr, progress, attitude, quality];
        });
        return arr;
    }, [data]);

    const fetchData = () => {
        const param = {
            login: userInfo.login,
            params: {
                filter_conditions: {
                    request_type: valueTab === 0 ? 'cms' : valueTab === 1 ? 'task' : 'service_desk',
                    ...filterReport,
                },
            },
        };
        setIsLoading(true);
        axiosBodyToAPI(
            'POST',
            `${API_END_POINT}/v2/common/request.rating.report/get_data_for_whole_groups`,
            param
        )
            .then((res) => {
                const data = res?.data?.result?.DATA?.chart_data || [];
                const generalData = res?.data?.result?.DATA?.general_data || [];
                const total = res?.data?.result?.DATA?.total_records || 0;
                setTotal(total);
                setData(data);
                setGeneralData(generalData);
            })
            .catch((err) => console.log(err))
            .finally(() => {
                setIsLoading(false);
            });
    };

    useEffect(() => {
        if (isReload) {
            setIsReload(false);
            fetchData();
            return;
        }
    }, [isReload]);

    useEffect(() => {
        fetchData();
    }, [valueTab]);

    const handleViewReport = () => {
        fetchData();
    };

    const dataPaging = useMemo(() => {
        return data?.length > 0 ? data.slice((page - 1) * limit, page * limit) : [];
    }, [data, limit, page]);

    async function handExportExcell() {
        setIsLoadingExport(true);
        const formData = new FormData();
        formData.append('login', userInfo?.login);
        const param = {
            filter_conditions: {
                request_type: valueTab === 0 ? 'cms' : valueTab === 1 ? 'task' : 'service_desk',
                ...filterReport,
            },
        };
        formData.append('params', JSON.stringify(param));
        const xAccessToken = getTokenAzure();
        const headers = {
            Authorization: `Bearer ${xAccessToken}`,
            'Content-Type': 'application/json',
        };
        axios({
            url: `${API_END_POINT}/v2/common/download/request.rating.report/export_rating_report_whole_groups`,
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
                link.setAttribute(
                    'download',
                    `${t('bao_cao_danh_gia_tong_hop_toan_tap_doan')}.xlsx`
                ); //or any other extension
                document.body.appendChild(link);
                link.click();
                setIsLoadingExport(false);
            })
            .catch((err) => {
                setIsLoadingExport(false);
                toastFail(t('da_co_loi_xay_ra_khi_tai_file_xuong'));
            });
    }

    return (
        <PageComponent paddingLeftRight={true} noScroll>
            <>
                <Box bgcolor="#FFFFFF" padding={'0 20px'}>
                    <CustomizedTabs labels={labels} valueTab={valueTab} setValueTab={setValueTab} />
                </Box>
                <Box className={classes.rootMainReport}>
                    <HeaderReportRating
                        handExportExcell={handExportExcell}
                        handleViewReport={handleViewReport}
                        isLoadingExport={isLoadingExport}
                        title={t('bao_cao_danh_gia_tong_hop_toan_tap_doan')}
                    />
                    <Filter filterReport={filterReport} setIsReload={setIsReload} />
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
                                request={generalData?.request_count}
                                progress={generalData?.rating_progress_point}
                                attitude={generalData?.rating_attitude_point}
                                quality={generalData?.rating_quality_point}
                            />
                            <Box
                                overflow="auto"
                                height="calc(100% - 200px)"
                                bgcolor="#FFFFFF"
                                p={2}
                                borderRadius="10px"
                            >
                                <Box height="250px" mb={2}>
                                    <ColumnChart data={dataChart} />
                                </Box>
                                <Box>
                                    <CustomizedTable
                                        height="300px"
                                        dataSource={dataPaging}
                                        columns={columns}
                                    />
                                    <Box marginTop={1}>
                                        <CustomizePagination
                                            limit={limit}
                                            setLimit={setLimit}
                                            setPage={setPage}
                                            page={page}
                                            total={total}
                                        />
                                    </Box>
                                </Box>
                            </Box>
                        </>
                    )}
                </Box>
            </>
        </PageComponent>
    );
};

export default GeneralCopration;
