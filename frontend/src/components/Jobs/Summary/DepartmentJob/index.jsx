import SelectFieldSearch from '@commons/SelectFieldSearch';
import { Box, CircularProgress, Grid, Typography } from '@material-ui/core';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import useStyles from './styles';
import React, { useState, useEffect, useMemo } from 'react';
import { commonApi } from '@services/apis/common';
import { getUserInfoAruze } from '@commons/storage';
import ColumnChart from '../ColumnChart';
import PieChart from '../PieChart';
import * as _ from 'lodash';
import icons from '@assets/icon';
import { convertDataListDescription, formatDataValueToId } from '@constants/shared';
import AutoSelect from '@commons/AutoSelect';
import { RangeDateCustomize } from '@commons/RangeDateSelect';
import { DateObject } from 'react-multi-date-picker';
import { useTranslation } from 'react-i18next';
import Button from '@newCommon/Button';
import WorkSummaryCard from '../ComponentsStatistical/WorkSummaryCard';
import { EvaluationDashboard } from '../ComponentsStatistical/Evaluation';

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

const DepartmentJob = (props) => {
    const { t } = useTranslation();
    const classes = useStyles();
    const userInfo = getUserInfoAruze();
    const {
        formState: { errors },
        handleSubmit,
        control,
    } = useForm({
        resolver: yupResolver({}),
    });
    const date = new Date();
    const firstDayMonth = new Date(date.getFullYear(), date.getMonth(), 1);
    const lastDayMonth = new Date(date.getFullYear(), date.getMonth() + 1, 0);
    const firstDay = new DateObject(firstDayMonth);
    const lastDay = new DateObject(lastDayMonth);

    const [isLoading, setIsLoading] = useState(true);
    const [project, setProject] = useState(null);
    const [unit, setUnit] = useState([]);
    const [units, setUnits] = useState([]);
    const [defaultUnits, setDefaultUnits] = useState([]);
    const [groupWork, setGroupWork] = useState(jobOptions[0]);
    const [typeWork, setTypeWork] = useState(null);
    const [projectData, setProjectData] = useState([]);
    //const [deadline, setDeadLine] = useState(deadlineOptions[4]);
    const [deadline, setDeadline] = useState([firstDay, lastDay]);
    const [numberRating, setNumberRating] = useState(2);
    const [dashboard, setDashboard] = useState(null);
    const [isSearching, setIsSearching] = useState(false);
    const filter_conditions = {
        project_id: project?.id ? project?.id : undefined,
        //time_range: deadline?.key,
        deadline_date:
            deadline && deadline.length > 0
                ? deadline.map((val) => val.format('YYYY-MM-DD'))
                : undefined,
        department_ids: unit ? unit.map((val) => val.id) : undefined,
        type: groupWork ? groupWork.key : undefined,
        task_type: typeWork ? typeWork.key : undefined,
    };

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
        const tmp = [];
        dashboard?.request_by_user_data?.forEach((element) => {
            const name = element.name;
            const data = element.data;
            tmp.push({ xField: name, type: t('can_tiep_nhan'), value: data.started_count });
            tmp.push({ xField: name, type: t('dang_thuc_hien'), value: data.doing_count });
            tmp.push({ xField: name, type: t('thuc_hien_lai'), value: data.refuse_done_count });
            tmp.push({ xField: name, type: t('cho_xac_nhan'), value: data.waiting_done_count });
            tmp.push({ xField: name, type: t('hoan_thanh'), value: data.closed_count });
            tmp.push({ xField: name, type: t('huy'), value: data.flag_cancel_count });
            tmp.push({ xField: name, type: t('tu_choi'), value: data.flag_reject_count });
        });
        return tmp;
    }, [dashboard, t]);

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
            method: 'get_data_for_request_by_department',
        };
        const payloadDepartment = {
            data: {
                login: userInfo.login,
                limit: 20,
                page: 1,
            },
            key: 'hr.department',
            method: 'get_permission_department_list',
        };
        const dashboard = commonApi(payloadDashBoard);
        const projects = commonApi(payloadProjects);
        const departments = commonApi(payloadDepartment);
        Promise.all([projects, dashboard, departments])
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
                if (res[1].data?.result?.RESULT === 'SUCCESS') {
                    const data = res[1].data?.result?.DATA;
                    setDashboard(data);
                }
                if (res[2].data?.result?.RESULT === 'SUCCESS') {
                    const departments = convertDataListDescription(
                        res[2].data?.result?.DATA.records
                    );
                    setDefaultUnits(departments);
                    setUnits(departments);
                }
            })
            .catch((err) => setIsLoading(false))
            .finally(() => setIsLoading(false));
    }, []);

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
            method: 'get_data_for_request_by_department',
        };
        const dashboard = commonApi(payloadDashBoard);
        dashboard
            .then((res) => {
                setIsLoading(false);
                if (res.data?.result?.RESULT === 'SUCCESS') {
                    const data = res.data?.result?.DATA;
                    setDashboard(data);
                }
            })
            .catch((err) => setIsLoading(false))
            .finally(() => setIsLoading(false));
    };

    const onChangeSearch = (inputValue) => {
        if (!inputValue) {
            setIsSearching(false);
            return;
        }
        const payloadDepartment = {
            data: {
                login: userInfo.login,
                limit: 20,
                page: 1,
                filter_conditions: {
                    key_word: inputValue,
                },
            },
            key: 'hr.department',
            method: 'get_permission_department_list',
        };
        commonApi(payloadDepartment)
            .then((res) => {
                if (res.data?.result?.RESULT === 'SUCCESS') {
                    setUnits(convertDataListDescription(res.data?.result?.DATA.records));
                }
            })
            .finally(() => {
                setIsSearching(true);
            });
    };

    // flexible attribute values
    const handleSetDepartment = (value, item) => {
        const valueIds = formatDataValueToId(value.filter((i) => i.id !== 0));
        const dataIds = formatDataValueToId(units);
        const isEqual = _.isEqual(valueIds, dataIds);

        if (item?.id === 0 && !isEqual) {
            return setUnit(units);
        }

        if (item?.id === 0 && isEqual) {
            return setUnit([]);
        }
        setUnit(value);
    };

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
        <Box style={{marginTop: 24}}>
            {/* Filter */}
            <Grid container spacing={2}
                  style={{
                      marginBottom: 24,
                      backgroundColor: '#fff',
                      borderRadius: 20,
                      padding: '12px 20px',
                  }}
            >
                <Grid item xs={12} sm={12} md={12} lg={10}>
                    <Grid container spacing={2}>
                        <Grid item xs={12} sm={6} md={6} lg={3}>
                            <Box>
                                <SelectFieldSearch
                                    label={t('loai_cong_viec')}
                                    placeholder={t('chon_loai_cong_viec')}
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
                                <Typography style={{ fontSize: 14, color: '#151515', fontWeight: 500, marginBottom: 12 }}>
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
                                <div style={{ display: 'flex', flexDirection: 'column', width: '100%' }}>
                                    <Typography style={{ fontSize: 14, color: '#151515', fontWeight: 500, marginBottom: 12 }}>
                                        {t('don_vi_thuc_hien')}
                                    </Typography>
                                    <AutoSelect
                                        dataOption={isSearching ? units : defaultUnits}
                                        listSelected={unit}
                                        setListSelected={(value, item) => handleSetDepartment(value, item)}
                                        placeholder={t('tat_ca')}
                                        handleChangeSearch={_.debounce(onChangeSearch, 1000)}
                                    />
                                </div>
                            </Box>
                        </Grid>

                        <Grid item xs={12} sm={6} md={6} lg={3}>
                            <Box >
                                <SelectFieldSearch
                                    label={t('nhom_cong_viec')}
                                    placeholder={t('chon_nhom_cong_viec')}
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
                    </Grid>
                </Grid>

                <Grid item xs={12} sm={12} md={12} lg={2}>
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

            {/* Tổng công việc và trạng thái từng phần */}
            <WorkSummaryCard
                total={dashboard?.total_records?.total_records}
                ids={dashboard?.total_records?.ids}
                statusList={statusList}
            />

            {/* Số lượng công việc theo nhân viên, công việc hoàn thành */}
            <Grid container spacing={3} className={classes.gridContainer}>
                <Grid item xs={12} sm={12} md={12} lg={9}>
                    <Box className={classes.gridItem}>
                        <Box display="flex" justifyContent="space-between">
                            <Typography style={{ fontWeight: 600, fontSize: 18, color: '#000000' }}>
                                {'Số lượng công việc theo nhân viên'}
                            </Typography>
                        </Box>

                        <Box height="95%" pt={2}>
                            <ColumnChart data={dataColums}></ColumnChart>
                        </Box>
                    </Box>
                </Grid>

                <Grid item xs={12} sm={12} md={12} lg={3}>
                    <Box className={classes.gridItem}>
                        <Box display="flex" justifyContent="center" flexDirection='column'>
                            <Typography style={{ fontWeight: 600, fontSize: 18, color: '#000000', textAlign: 'center' }}>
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

export default DepartmentJob;
