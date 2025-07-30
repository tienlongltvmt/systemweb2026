import SelectFieldSearch from '@commons/SelectFieldSearch';
import { Box, CircularProgress, Grid, Typography } from '@material-ui/core';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import useStyles from './styles';
import React, { useState, useEffect, useMemo } from 'react';
import ButtonContainer from '@commons/Button/ButtonContainer';
import TextFieldDatePicker from '@commons/TextFieldDatePicker';
import { commonApi } from '@services/apis/common';
import { getUserInfoAruze } from '@commons/storage';
import ColumnChart from '../ColumnChart';
import PieChart from '../PieChart';
import BlockUrgencyStatistical from '../ComponentsStatistical/BlockUrgencyStatistical';
import BlockStatistical from '../ComponentsStatistical/BlockStatistical';
import BlockRatingStatistical from '../ComponentsStatistical/BlockRatingStatistical';
import icons from '@assets/icon';
import BlockSummary from '../ComponentsStatistical/BlockSummary';
import { RangeDateCustomize } from '@commons/RangeDateSelect';
import { DateObject } from 'react-multi-date-picker';
import { useTranslation } from 'react-i18next';

const jobOptions = [
    {
        id: 1,
        value: 1,
        label: 'tat_ca',
        key: undefined,
    },
    {
        id: 2,
        value: 4,
        label: 'ho_so',
        key: 'cms',
    },
    {
        id: 3,
        value: 2,
        label: 'giao_viec',
        key: 'task',
    },
    {
        id: 4,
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
        id: 1,
        value: 1,
        label: 'cong_viec_di',
        key: 'created',
    },
];

const optionsColums = [
    {
        id: 1,
        value: 1,
        label: 'Ngày',
        key: 'days',
    },
    {
        id: 2,
        value: 2,
        label: 'Tháng',
        key: 'months',
    },
    {
        id: 3,
        value: 3,
        label: 'Quý',
        key: 'quarters',
    },
    {
        id: 4,
        value: 4,
        label: 'Năm',
        key: 'years',
    },
];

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
    const [groupWork, setGroupWork] = useState(jobOptions[0]);
    const [typeWork, setTypeWork] = useState(null);
    const [optionColumn, setOptionColumn] = useState(optionsColums[0]);
    const [dashboard, setDashboard] = useState(null);
    const [dataByPeriod, setDataByPeriod] = useState({});
    const filter_conditions = {
        project_id: project?.id ? project?.id : undefined,
        deadline_date:
            deadline && deadline.length > 0
                ? deadline.map((val) => val.format('YYYY-MM-DD'))
                : undefined,
        //time_range: deadline?.key,
        period: optionColumn?.key,
        type: groupWork ? groupWork.key : undefined,
        task_type: typeWork ? typeWork.key : undefined,
    };
    const dataPieChart = useMemo(() => {
        return [
            {
                type: t('can_tiep_nhan'),
                value: dashboard?.state?.started?.percent,
                records: dashboard?.state?.started?.total_records || 0,
            },
            {
                type: t('dang_thuc_hien'),
                value: dashboard?.state?.doing?.percent,
                records: dashboard?.state?.doing?.total_records || 0,
            },
            {
                type: t('thuc_hien_lai'),
                value: dashboard?.state?.refuse_done?.percent,
                records: dashboard?.state?.refuse_done?.total_records || 0,
            },
            {
                type: t('cho_xac_nhan'),
                value: dashboard?.state?.waiting_done?.percent,
                records: dashboard?.state?.waiting_done?.total_records || 0,
            },
            {
                type: t('hoan_thanh'),
                value: dashboard?.state?.closed?.percent,
                records: dashboard?.state?.closed?.total_records || 0,
            },
            {
                type: t('huy'),
                value: dashboard?.state?.flag_cancel?.percent,
                records: dashboard?.state?.flag_cancel?.total_records || 0,
            },
            {
                type: t('tu_choi'),
                value: dashboard?.state?.flag_reject?.percent,
                records: dashboard?.state?.flag_reject?.total_records || 0,
            },
        ];
    }, [dashboard]);

    console.log(dataByPeriod, 'dataByPeriod');
    const dataColums = useMemo(() => {
        const temp = [];
        for (const [key, value] of Object.entries(dataByPeriod)) {
            temp.push({ xField: key, type: 'Cần tiếp nhận', value: value.started_count });
            temp.push({ xField: key, type: 'Đang thực hiện', value: value.doing_count });
            temp.push({ xField: key, type: 'Thực hiện lại', value: value.refuse_done_count });
            temp.push({ xField: key, type: 'Chờ xác nhận', value: value.waiting_done_count });
            temp.push({ xField: key, type: 'Hoàn thành', value: value.closed_count });
            temp.push({ xField: key, type: 'Hủy', value: value.flag_cancel_count });
            temp.push({ xField: key, type: 'Từ chối', value: value.flag_reject_count });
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
        <Box
            px={3}
            pt={1}
            overflow="auto"
            height="calc(100vh - 39px - 65px)"
            sx={{ pb: { xs: 10, md: 3 } }}
        >
            {/* Filter */}
            <Grid container spacing={2}>
                <Grid item>
                    <Box width={220}>
                        <Typography style={{ fontSize: 14, color: '#343434', fontWeight: 400 }}>
                            {t('thoi_gian')}
                        </Typography>
                        <RangeDateCustomize
                            value={deadline}
                            onChange={setDeadline}
                            placeHolder={t('chon_deadline')}
                        />
                    </Box>
                    {/* <Box width={190}>
                            <SelectFieldSearch
                                isClearable={false}
                                label="Deadline"
                                placeholder="Chọn deadline yêu cầu"
                                control={control}
                                name="deadline_date"
                                error=''
                                value={deadline}
                                setValue={setDeadLine}
                                dataOption={deadlineOptions}
                            />
                        </Box> */}
                </Grid>
                <Grid item>
                    <Box width={190}>
                        <SelectFieldSearch
                            label={t('nhom_cong_viec')}
                            placeholder={t('chon_nhom_cong_viec')}
                            control={control}
                            name="group_work"
                            error=""
                            value={groupWork}
                            setValue={setGroupWork}
                            dataOption={jobOptions}
                        />
                    </Box>
                </Grid>
                <Grid item>
                    <Box width={190}>
                        <SelectFieldSearch
                            label={t('loai_cong_viec')}
                            placeholder={t('chon_loai_cong_viec')}
                            control={control}
                            name="type_work"
                            error=""
                            value={typeWork}
                            setValue={setTypeWork}
                            dataOption={typeWorks}
                        />
                    </Box>
                </Grid>
                {/* <Grid item>
                        <Box width={300}>
                            <SelectFieldSearch
                                name='project'
                                error=''
                                control={control}
                                label='Dự án'
                                placeholder='Chọn dự án'
                                value={project}
                                setValue={setProject}
                                dataOption={projectData}
                            />
                        </Box>
                    </Grid> */}
                <Grid item>
                    <Box style={{ paddingTop: '20px' }}>
                        <ButtonContainer
                            onClick={handSearch}
                            style={{
                                backgroundColor: 'rgb(247, 194, 69)',
                                width: 120,
                                color: 'rgb(255, 255, 255)',
                                fontWeight: 500,
                                fontSize: '14px',
                            }}
                            title={t('xem_bao_cao')}
                        ></ButtonContainer>
                    </Box>
                </Grid>
            </Grid>
            {/* Số lượng công việc theo chu kỳ */}
            <Box pt={2} style={{ display: 'flex', gap: 16 }} className={classes.BoxState}>
                <Box
                    style={{
                        flex: '1 1 60%',
                        display: 'flex',
                        flexDirection: 'column',
                        justifyContent: 'space-between',
                    }}
                >
                    <BlockSummary
                        number={dashboard?.total_records?.total_records}
                        ids={dashboard?.total_records?.ids}
                    />
                    <Box style={{ display: 'flex', gap: 16 }} className={classes.boxStarted}>
                        <Box style={{ flex: '1 1 33.333%' }}>
                            <BlockUrgencyStatistical
                                idsState={dashboard?.state?.started?.ids}
                                idsImportant={dashboard?.state?.started?.line?.normal?.ids}
                                idsUrgency={dashboard?.state?.started?.line?.urgent?.ids}
                                numberState={dashboard?.state?.started?.total_records || 0}
                                numberImportant={
                                    dashboard?.state?.started?.line?.normal?.total_records || 0
                                }
                                numberUrgency={
                                    dashboard?.state?.started?.line?.urgent?.total_records || 0
                                }
                                idsOverDeadLine={
                                    dashboard?.state?.started?.line?.over_deadline?.ids
                                }
                                numberOverDeadLine={
                                    dashboard?.state?.started?.line?.over_deadline?.total_records ||
                                    0
                                }
                                idsInDeadline={dashboard?.state?.started?.line?.in_deadline?.ids}
                                numberInDeadline={
                                    dashboard?.state?.started?.line?.in_deadline?.total_records || 0
                                }
                                state={t('can_tiep_nhan')}
                                codeSvg="started_summary"
                            />
                        </Box>
                        <Box style={{ flex: '1 1 33.333%' }}>
                            <BlockUrgencyStatistical
                                idsState={dashboard?.state?.doing?.ids}
                                idsImportant={dashboard?.state?.doing?.line?.normal?.ids}
                                idsUrgency={dashboard?.state?.doing?.line?.urgent?.ids}
                                numberState={dashboard?.state?.doing?.total_records || 0}
                                numberImportant={
                                    dashboard?.state?.doing?.line?.normal?.total_records || 0
                                }
                                numberUrgency={
                                    dashboard?.state?.doing?.line?.urgent?.total_records || 0
                                }
                                idsOverDeadLine={dashboard?.state?.doing?.line?.over_deadline?.ids}
                                numberOverDeadLine={
                                    dashboard?.state?.doing?.line?.over_deadline?.total_records || 0
                                }
                                idsInDeadline={dashboard?.state?.doing?.line?.in_deadline?.ids}
                                numberInDeadline={
                                    dashboard?.state?.doing?.line?.in_deadline?.total_records || 0
                                }
                                state={t('dang_thuc_hien')}
                                codeSvg="doing_summary"
                            />
                        </Box>
                        <Box style={{ flex: '1 1 33.333%' }}>
                            <BlockUrgencyStatistical
                                idsState={dashboard?.state?.refuse_done?.ids}
                                idsImportant={dashboard?.state?.refuse_done?.line?.normal?.ids}
                                idsUrgency={dashboard?.state?.refuse_done?.line?.urgent?.ids}
                                numberState={dashboard?.state?.refuse_done?.total_records || 0}
                                numberImportant={
                                    dashboard?.state?.refuse_done?.line?.normal?.total_records || 0
                                }
                                numberUrgency={
                                    dashboard?.state?.refuse_done?.line?.urgent?.total_records || 0
                                }
                                idsOverDeadLine={
                                    dashboard?.state?.refuse_done?.line?.over_deadline?.ids
                                }
                                numberOverDeadLine={
                                    dashboard?.state?.refuse_done?.line?.over_deadline
                                        ?.total_records || 0
                                }
                                idsInDeadline={
                                    dashboard?.state?.refuse_done?.line?.in_deadline?.ids
                                }
                                numberInDeadline={
                                    dashboard?.state?.refuse_done?.line?.in_deadline
                                        ?.total_records || 0
                                }
                                state={t('thuc_hien_lai')}
                                codeSvg="refuse_done_summary"
                            />
                        </Box>
                    </Box>
                </Box>

                <Box style={{ flex: '1 1 20%', display: 'flex', flexDirection: 'column' }}>
                    <Box marginBottom={1}>
                        <BlockStatistical
                            ids={dashboard?.state?.waiting_done?.ids}
                            number={dashboard?.state?.waiting_done?.total_records || 0}
                            state={t('cho_xac_nhan')}
                            codeSvg="waiting_done_summary"
                            isShowStatusOver={true}
                            idsOverDeadLine={
                                dashboard?.state?.waiting_done?.line?.over_deadline?.ids
                            }
                            numberOverDeadLine={
                                dashboard?.state?.waiting_done?.line?.over_deadline
                                    ?.total_records || 0
                            }
                            idsInDeadline={dashboard?.state?.waiting_done?.line?.in_deadline?.ids}
                            numberInDeadline={
                                dashboard?.state?.waiting_done?.line?.in_deadline?.total_records ||
                                0
                            }
                        />
                    </Box>
                    <BlockStatistical
                        ids={dashboard?.state?.flag_cancel?.ids}
                        number={dashboard?.state?.flag_cancel?.total_records || 0}
                        state={t('huy')}
                        codeSvg="flag_cancel_summary"
                    />
                </Box>
                <Box style={{ flex: '1 1 20%', display: 'flex', flexDirection: 'column' }}>
                    <Box marginBottom={1}>
                        <BlockStatistical
                            ids={dashboard?.state?.closed?.ids}
                            number={dashboard?.state?.closed?.total_records || 0}
                            state={t('hoan_thanh')}
                            codeSvg="closed_summary"
                            isShowStatusOver={true}
                            idsOverDeadLine={dashboard?.state?.closed?.line?.over_deadline?.ids}
                            numberOverDeadLine={
                                dashboard?.state?.closed?.line?.over_deadline?.total_records || 0
                            }
                            idsInDeadline={dashboard?.state?.closed?.line?.in_deadline?.ids}
                            numberInDeadline={
                                dashboard?.state?.closed?.line?.in_deadline?.total_records || 0
                            }
                        />
                    </Box>
                    <BlockStatistical
                        ids={dashboard?.state?.flag_reject?.ids}
                        number={dashboard?.state?.flag_reject?.total_records || 0}
                        state={t('tu_choi')}
                        codeSvg="flag_reject_summary"
                    />
                </Box>
            </Box>

            {/* Tỉ lệ công việc theo trạn thái */}

            <Grid container style={{ marginTop: 16 }} className={classes.GridPieChart}>
                <Grid item md={8} xs={12} style={{ height: '100%' }}>
                    <Box
                        height="100%"
                        style={{ backgroundColor: '#FFFFFF', borderRadius: 10 }}
                        mb={3}
                        p={2}
                    >
                        <Typography style={{ fontWeight: 700, fontSize: 16 }}>
                            {t('ty_le_cong_viec_theo_trang_thai')}
                        </Typography>
                        <Box height="100%" pb={2} className={classes.PieChart}>
                            <PieChart data={dataPieChart}></PieChart>
                        </Box>
                    </Box>
                </Grid>
                <Grid item md={4} xs={12} style={{ height: '100%' }}>
                    {/* <Box style={{ backgroundColor: '#FFFFFF', borderRadius: 10, height: '30vh' }} mb={3} p={2}> */}
                    <Box
                        style={{ display: 'flex', flexDirection: 'column' }}
                        className={classes.boxScore}
                    >
                        <Box mb={2} width="100%" height="33.3333%">
                            <BlockRatingStatistical
                                numberRating={dashboard?.rating?.aver_rating_quality_score?.toFixed(
                                    1
                                )}
                                title={t('chat_luong_cong_viec')}
                                value={+dashboard?.rating?.aver_rating_quality_score?.toFixed(1)}
                                state={t('cho_xac_nhan')}
                            />
                        </Box>
                        <Box mb={2} width="100%" height="33.3333%">
                            <BlockRatingStatistical
                                numberRating={dashboard?.rating?.aver_rating_attitude_score?.toFixed(
                                    1
                                )}
                                title={t('thai_do_nhan_su')}
                                value={+dashboard?.rating?.aver_rating_attitude_score?.toFixed(1)}
                                state={t('cho_xac_nhan')}
                            />
                        </Box>
                        <Box mb={2} width="100%" height="33.3333%">
                            <BlockRatingStatistical
                                numberRating={dashboard?.rating?.aver_rating_progress_score?.toFixed(
                                    1
                                )}
                                title={t('tien_do_cong_viec')}
                                value={+dashboard?.rating?.aver_rating_progress_score?.toFixed(1)}
                                state={t('cho_xac_nhan')}
                            />
                        </Box>
                    </Box>
                    {/* </Box> */}
                </Grid>
            </Grid>

            <Box
                style={{ backgroundColor: '#FFFFFF', borderRadius: 10, height: '300px' }}
                my={2}
                p={2}
            >
                <Box display="flex" justifyContent="space-between">
                    <Typography style={{ fontWeight: 700, fontSize: 16 }}>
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
        </Box>
    );
};

export default MyJob;
