import SelectFieldSearch from '@commons/SelectFieldSearch';
import { Box, CircularProgress, Grid, Typography } from '@material-ui/core';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import useStyles from './styles';
import React, { useState, useEffect, useMemo } from 'react';
import Button from '@newCommon/Button';
import { commonApi } from '@services/apis/common';
import { getUserInfoAruze } from '@commons/storage';
import ColumnChart from '../ColumnChart';
import PieChart from '../PieChart';
import icons from '@assets/icon';
import { RangeDateCustomize } from '@commons/RangeDateSelect';
import { EvaluationDashboard } from '../ComponentsStatistical/Evaluation';
import { DateObject } from 'react-multi-date-picker';
import { useTranslation } from 'react-i18next';
import WorkSummaryCard from '../ComponentsStatistical/WorkSummaryCard';

const jobOptions = [
    {
        id: 1,
        value: 1,
        label: 'ho_so',
        key: 'cms',
    },
    {
        id: 2,
        value: 2,
        label: 'giao_viec',
        key: 'task',
    },
    {
        id: 3,
        value: 3,
        label: 'dich_vu_ho_tro',
        key: 'service_desk',
    },
];

const typeWorks = [
    {
        id: 1,
        value: 1,
        label: 'cong_viec_den',
        key: 'received',
    },
    {
        id: 2,
        value: 2,
        label: 'cong_viec_di',
        key: 'created',
    },
];

const optionsColums = [
    {
        id: 1,
        value: 1,
        label: 'Theo ngày',
        key: 'days',
    },
    {
        id: 2,
        value: 2,
        label: 'Theo tháng',
        key: 'months',
    },
    {
        id: 3,
        value: 3,
        label: 'Theo quý',
        key: 'quarters',
    },
    {
        id: 4,
        value: 4,
        label: 'Theo năm',
        key: 'years',
    },
];

const generateClamp = (value) => {
    const min = value * 0.5;
    const mid = `calc(100vw * ${value} / 1920)`;
    const max = value;
    return `clamp(${min}px, ${mid}, ${max}px)`;
};

function renderStars(count, srcIcon) {
    return Array.from({ length: count }).map((_, idx) => (
        <img
            key={idx}
            src={srcIcon}
            style={{ width: 20, height: 20 }}
            alt={`star-${idx}`}
        />
    ));
}

function renderStarIcon(value) {
    if (value >= 0 && value <= 1) {
        return <img src={icons.Star1} style={{ width: 30, height: 30 }} alt="Star1" />;
    } else if (value > 1 && value <= 2) {
        return <img src={icons.Star2} style={{ width: 30, height: 30 }} alt="Star2" />;
    } else if (value > 2 && value <= 3) {
        return <img src={icons.Star3} style={{ width: 30, height: 30 }} alt="Star3" />;
    } else if (value > 3 && value <= 4) {
        return <img src={icons.Star4} style={{ width: 30, height: 30 }} alt="Star4" />;
    } else if (value > 4 && value <= 5) {
        return <img src={icons.Star5} style={{ width: 30, height: 30 }} alt="Star5" />;
    }

    return null;
}

const MyJob = (props) => {
    const classes = useStyles();
    const userInfo = getUserInfoAruze();
    const {
        formState: { errors },
        handleSubmit,
        control,
    } = useForm({
        resolver: yupResolver({}),
    });
    const { t } = useTranslation();
    const date = new Date();
    const firstDayMonth = new Date(date.getFullYear(), date.getMonth(), 1);
    const lastDayMonth = new Date(date.getFullYear(), date.getMonth() + 1, 0);
    const firstDay = new DateObject(firstDayMonth);
    const lastDay = new DateObject(lastDayMonth);

    const [isLoading, setIsLoading] = useState(true);
    const [project, setProject] = useState(null);
    const [projectData, setProjectData] = useState([]);
    const [deadline, setDeadline] = useState([firstDay, lastDay]);
    //const [deadline, setDeadLine] = useState(deadlineOptions[4]);
    const [groupWork, setGroupWork] = useState(null);
    const [typeWork, setTypeWork] = useState(null);
    const [optionColumn, setOptionColumn] = useState(optionsColums[0]);
    const [dashboard, setDashboard] = useState(null);
    const [dataByPeriod, setDataByPeriod] = useState({});

    const filter_conditions = {
        project_id: project?.id ? project?.id : undefined,
        deadline_date:
            Array.isArray(deadline) && deadline.length > 0
            ? deadline
                .filter((d) => d && typeof d.format === 'function')
                .map((d) => d.format('YYYY-MM-DD'))
            : undefined,
        period: optionColumn?.key,
        type: groupWork ? groupWork.key : undefined,
        task_type: typeWork ? typeWork.key : undefined,
    };

    useEffect(() => {
        // Nếu deadline bị clear hoặc invalid thì set lại giá trị mặc định an toàn
        if (!Array.isArray(deadline) || deadline.length === 0 || !deadline[0]) {
            setDeadline([firstDay, lastDay]);
        }
    }, [deadline]);
    const dataPieChart = useMemo(() => {

        const startedOverDeadline = dashboard?.state?.started?.line?.over_deadline?.total_records || 0;
        const doingOverDeadline = dashboard?.state?.doing?.line?.over_deadline?.total_records || 0;
        const refuseDoneOverDeadline = dashboard?.state?.refuse_done?.line?.over_deadline?.total_records || 0;
        const waitingDoneOverDeadline = dashboard?.state?.waiting_done?.line?.over_deadline?.total_records || 0;
        const closedOverDeadline = dashboard?.state?.closed?.line?.over_deadline?.total_records || 0;

        const totalOverDeadline = startedOverDeadline + doingOverDeadline + refuseDoneOverDeadline + waitingDoneOverDeadline + closedOverDeadline;

        const startedInDeadline = dashboard?.state?.started?.line?.in_deadline?.total_records || 0;
        const doingInDeadline = dashboard?.state?.doing?.line?.in_deadline?.total_records || 0;
        const refuseDoneInDeadline = dashboard?.state?.refuse_done?.line?.in_deadline?.total_records || 0;
        const waitingDoneInDeadline = dashboard?.state?.waiting_done?.line?.in_deadline?.total_records || 0;
        const closedInDeadline = dashboard?.state?.closed?.line?.in_deadline?.total_records || 0;

        const totalInDeadline = startedInDeadline + doingInDeadline + refuseDoneInDeadline + waitingDoneInDeadline + closedInDeadline;

        return [
            {
                type: 'over_deadline',
                value: totalOverDeadline,
            },
            {
                type: 'in_deadline',
                value: totalInDeadline,
            },
        ];
    }, [dashboard]);

    const dataColums = useMemo(() => {
        const temp = [];
        for (const [key, value] of Object.entries(dataByPeriod)) {
            temp.push({ xField: key, type: 'Từ chối', value: value.flag_reject_count });
            temp.push({ xField: key, type: 'Hủy', value: value.flag_cancel_count });
            temp.push({ xField: key, type: 'Hoàn thành', value: value.closed_count });
            temp.push({ xField: key, type: 'Thực hiện lại', value: value.refuse_done_count });
            temp.push({ xField: key, type: 'Đang thực hiện', value: value.doing_count });
            temp.push({ xField: key, type: 'Cần tiếp nhận', value: value.started_count });
            temp.push({ xField: key, type: 'Chờ xác nhận', value: value.waiting_done_count });
        }
        return temp;
    }, [dataByPeriod]);

    useEffect(() => {
        if (deadline?.length <= 0 || !deadline) {
            setDeadline([firstDay, lastDay]);
            // setIsReload(true)
        }
    }, [deadline]);
    // Lấy thông tin dự án
    useEffect(() => {
        // Project
        const payloadProjects = {
            data: {
                login: userInfo.login,
                params: {
                    args: [],
                    limit: 20,
                },
            },
            key: 'bas.project.management',
            method: 'search',
        };
        const payloadDashBoard = {
            data: {
                login: userInfo.login,
                params: {
                    filter_conditions,
                },
            },
            key: 'request.dashboard',
            method: 'get_my_request_data',
        };
        // const payloadPeriod = {
        //     data: {
        //         login: userInfo.login,
        //         params: {
        //             filter_conditions
        //         },
        //     },
        //     key: "request.dashboard",
        //     method: "get_my_request_data_by_period",
        // }
        const projects = commonApi(payloadProjects);
        //const period = commonApi(payloadPeriod);
        const dashboard = commonApi(payloadDashBoard);
        Promise.all([projects, dashboard])
            .then((res) => {
                setIsLoading(false);
                const lstProject = res[0].data.result.DATA.records.map((val) => {
                    const temp = {
                        id: val.id,
                        value: val.id,
                        label: val.name,
                    };
                    return temp;
                });
                setProjectData(lstProject);
                // if (res[1].data?.result?.RESULT === 'SUCCESS') {
                //     const data = res[1].data?.result?.DATA;
                //     setDataByPeriod(data);
                // }
                if (res[1].data?.result?.RESULT === 'SUCCESS') {
                    const data = res[1].data?.result?.DATA;
                    setDashboard(data);
                }
            })
            .catch((err) => setIsLoading(false))
            .finally(() => setIsLoading(false));
    }, []);

    useEffect(() => {
        setIsLoading(true);
        const payloadPeriod = {
            data: {
                login: userInfo.login,
                params: {
                    filter_conditions,
                },
            },
            key: 'request.dashboard',
            method: 'get_my_request_data_by_period',
        };
        const period = commonApi(payloadPeriod);
        period
            .then((res) => {
                setIsLoading(false);
                if (res.data?.result?.RESULT === 'SUCCESS') {
                    const data = res.data?.result?.DATA;
                    setDataByPeriod(data);
                }
            })
            .catch((err) => setIsLoading(false))
            .finally(() => setIsLoading(false));
    }, [optionColumn]);

    const handSearch = () => {
        setIsLoading(true);
        const payloadDashBoard = {
            data: {
                login: userInfo.login,
                params: {
                    filter_conditions,
                },
            },
            key: 'request.dashboard',
            method: 'get_my_request_data',
        };
        const payloadPeriod = {
            data: {
                login: userInfo.login,
                params: {
                    filter_conditions,
                },
            },
            key: 'request.dashboard',
            method: 'get_my_request_data_by_period',
        };
        const period = commonApi(payloadPeriod);
        const dashboard = commonApi(payloadDashBoard);
        Promise.all([dashboard, period])
            .then((res) => {
                setIsLoading(false);
                if (res[0].data?.result?.RESULT === 'SUCCESS') {
                    const data = res[0].data?.result?.DATA;
                    setDashboard(data);
                }
                if (res[1].data?.result?.RESULT === 'SUCCESS') {
                    const data = res[1].data?.result?.DATA;
                    setDataByPeriod(data);
                }
            })
            .catch((err) => setIsLoading(false))
            .finally(() => setIsLoading(false));
    };

    useEffect(() => {
        const listener = (event) => {
            if (event.code === 'Enter' || event.code === 'NumpadEnter') {
                handSearch();
                event.preventDefault();
            }
        };
        document.addEventListener('keydown', listener);
        return () => {
            document.removeEventListener('keydown', listener);
        };
    }, [filter_conditions]);

    const statusList = [
        { label: 'Chờ xác nhận', value: dashboard?.state?.waiting_done?.total_records || 0, color: '#EAEBEE', ids: dashboard?.state?.waiting_done?.ids },
        { label: 'Cần tiếp nhận', value: dashboard?.state?.started?.total_records || 0, color: '#E0E0E0', ids: dashboard?.state?.started?.ids },
        { label: 'Đang thực hiện', value: dashboard?.state?.doing?.total_records || 0, color: '#006FEE', ids: dashboard?.state?.doing?.ids },
        { label: 'Thực hiện lại', value: dashboard?.state?.refuse_done?.total_records || 0, color: '#005FAF', ids: dashboard?.state?.refuse_done?.ids },
        { label: 'Hoàn thành', value: dashboard?.state?.closed?.total_records || 0, color: '#00CD66', ids: dashboard?.state?.closed?.ids },
        { label: 'Huỷ', value: dashboard?.state?.flag_cancel?.total_records || 0, color: '#EE0000', ids: dashboard?.state?.flag_cancel?.ids },
        { label: 'Từ chối', value: dashboard?.state?.flag_reject?.total_records || 0, color: '#A60000', ids: dashboard?.state?.flag_reject?.ids },
    ];

    const evaluationData  = [
        {
            title: 'Chất lượng công việc TB',
            icon: <img src={icons.starPrimaryChecked} style={{ width: 30, height: 30 }} alt="starPrimaryChecked"/>,
            score: dashboard?.rating?.aver_rating_quality_score?.toFixed(1) || 0,
            items: (dashboard?.rating_detail?.quality || []).map(item => ({
                label: '',
                value: item.count,
                icon: renderStars(item.scores, icons.starPrimaryUnChecked),
            })),
        },
        {
            title: 'Thái độ công việc',
            icon: renderStarIcon(dashboard?.rating?.aver_rating_attitude_score?.toFixed(1) || 0),
            score: dashboard?.rating?.aver_rating_attitude_score?.toFixed(1) || 0,
            items: (dashboard?.rating_detail?.attitude || []).map(item => {
                let label = '';
                switch (item.scores) {
                    case 1: label = 'Rất không hài lòng'; break;
                    case 2: label = 'Không hài lòng'; break;
                    case 3: label = 'Bình thường'; break;
                    case 4: label = 'Hài lòng'; break;
                    case 5: label = 'Rất hài lòng'; break;
                    default: break;
                }
                return {
                    label,
                    value: item.count,
                    icon: <img src={icons[`Star${item.scores}`]} style={{ width: 20, height: 20 }} alt={`Star${item.scores}`} />,
                };
            }),
        },
        {
            title: 'Tiến độ công việc',
            icon: <img src={icons.starYellow} style={{ width: 30, height: 30 }} alt="starYellow"/>,
            score: dashboard?.rating?.aver_rating_progress_score?.toFixed(1) || 0,
            items: (dashboard?.rating_detail?.progress || []).map(item => ({
                label: '',
                value: item.count,
                icon: renderStars(item.scores, icons.starYellow),
            })),
        },
    ];

    return isLoading ? (
        <div
            style={{
                height: '100vh',
                width: '100%',
                display: 'flex',
                justifyContent: 'center',
                alignItems: 'center',
            }}
        >
            <CircularProgress />
        </div>
    ) : (
        <Box style={{marginTop: 24}} className='my-job'>
            {/* Filter */}
            <Box
                style={{
                    marginBottom: 24,
                    backgroundColor: '#fff',
                    borderRadius: generateClamp(20),
                    padding: generateClamp(20),
                }}
            >
                <Grid container spacing={2}>
                <Grid item xs={12} sm={6} md={6} lg={3}>
                    <Box>
                        <Typography style={{ fontSize: generateClamp(14), color: '#151515', fontWeight: 500, marginBottom: 12 }}>
                            {t('thoi_gian')}
                        </Typography>
                        <RangeDateCustomize
                            value={deadline}
                            onChange={setDeadline}
                            placeHolder={t('chon_deadline')}
                        />
                    </Box>
                </Grid>
                <Grid item xs={12} sm={6} md={6} lg={3}>
                    <Box>
                        <SelectFieldSearch
                            label={t('nhom_cong_viec')}
                            placeholder={t('tat_ca')}
                            control={control}
                            name="group_work"
                            error=""
                            value={groupWork}
                            setValue={setGroupWork}
                            dataOption={jobOptions}
                            labelMarginBottom={12}
                        />
                    </Box>
                </Grid>
                <Grid item xs={12} sm={6} md={6} lg={3}>
                    <Box>
                        <SelectFieldSearch
                            label={t('loai_cong_viec')}
                            placeholder={t('tat_ca')}
                            control={control}
                            name="type_work"
                            error=""
                            value={typeWork}
                            setValue={setTypeWork}
                            dataOption={typeWorks}
                            labelMarginBottom={12}
                        />
                    </Box>
                </Grid>
                <Grid item xs={12} sm={6} md={6} lg={3}>
                    <Box>
                        <Typography style={{ marginBottom: 12 }}>&nbsp;</Typography>
                        <Button
                            size='small'
                            width={150}
                            height={40}
                            backgroundColor={'#669FCF'}
                            onClick={handSearch}
                        >
                            <p className={classes.textButton}>Xem báo cáo</p>
                        </Button>
                    </Box>
                </Grid>
                </Grid>
            </Box>

            {/* Tổng công việc và trạng thái từng phần */}
            <WorkSummaryCard
                total={dashboard?.total_records?.total_records}
                ids={dashboard?.total_records?.ids}
                statusList={statusList}
            />

            {/* Số lượng công việc theo chu kỳ, công việc hoàn thành */}
            <Grid container spacing={3} className={classes.gridContainer}>
                <Grid item xs={12} sm={12} md={12} lg={9}>
                    <Box className={classes.gridItem}>
                        <Box display="flex" justifyContent="space-between">
                            <Typography style={{ fontWeight: 600, fontSize: generateClamp(18), color: '#000000' }}>
                                {t('so_luong_cong_viec_theo_chu_ky')}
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

                        <Box height="95%" pt={2}>
                            <ColumnChart data={dataColums}></ColumnChart>
                        </Box>
                    </Box>
                </Grid>

                <Grid item xs={12} sm={12} md={12} lg={3}>
                    <Box className={classes.gridItem}>
                        <Box display="flex" justifyContent="center" flexDirection='column'>
                            <Typography style={{ fontWeight: 600, fontSize: generateClamp(18), color: '#000000', textAlign: 'center' }}>
                                {'Công việc theo thời hạn'}
                            </Typography>

                            <Box height={50}></Box>
                            <Box className={classes.PieChart}>
                                <PieChart data={dataPieChart}></PieChart>
                            </Box>
                        </Box>
                    </Box>
                </Grid>
            </Grid>

            {/* Chất lượng công việc, thái độ công việc, tiến độ công việc */}
            <EvaluationDashboard data={evaluationData} />
        </Box>
    );
};

export default MyJob;
