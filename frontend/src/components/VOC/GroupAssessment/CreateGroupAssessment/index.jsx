import { yupResolver } from '@hookform/resolvers/yup';
import { Box } from '@material-ui/core';
import React, { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import useStyles from './styles';
import PageComponent from '@commons/PageComponent';
import { getUserInfoAruze } from '@commons/storage';
import CollapseTaskComponent from '@helpers/CollapseTaskComponent';
import { LoadingHelper } from '@helpers/';
import validate from './validate';
import Footer from './Footer';
import TabGroup from './TabGroup';
import PreiodSelection from './PreiodSelection';
import { commonApi } from '@services/apis/common';
import { toastFail, toastSuccess } from '@commons/utils';
import { useHistory, useParams } from 'react-router';
import { PATH_ROUTE } from '@constants/pathRoute';
import { convertValue, defaultValueRanking, defaultValueRating, handleError } from './data';
import { useTranslation } from 'react-i18next';

const CreateGroupAssessment = () => {
    const { handleSubmit, control } = useForm({
        resolver: yupResolver(validate),
    });
    const classes = useStyles();
    const userInfo = getUserInfoAruze();
    const history = useHistory();
    const [valueTab, setValueTab] = useState(0);
    const [dataDetail, setDataDetail] = useState(null);
    const { id } = useParams();
    const { t } = useTranslation();

    const [isLoadingGetData, setIsLoadingGetData] = useState(false);
    const [isDisable, setIsDisable] = useState(false);
    const [dataSubmit, setDataSubmit] = useState({
        period_id: null,
        group_ranking: [
            {
                code: '',
                name: '',
                category_id: '',
                org_department_id: null,
                department_ids: [],
            },
        ],
        group_assessment: [
            {
                code: '',
                name: '',
                org_department_id: null,
                department_ids: [],
            },
        ],
    });
    const onClickSave = () => {
        const isErrorPeriod = !dataSubmit?.period_id?.id ? true : false;
        const hasErrorRanking = dataSubmit.group_ranking.some((i) => {
            return _.isEmpty(i.name) || _.isEmpty(i.code) || !i?.category_id?.id;
        });
        const hasErrorRating = dataSubmit.group_assessment.some((i) => {
            return _.isEmpty(i.name) || _.isEmpty(i.code);
        });

        const isErrorCreate =
            !id && (hasErrorRanking || hasErrorRating || isErrorPeriod) ? true : false;
        const isErrorEdit =
            (hasErrorRanking && dataSubmit?.group_type === 'ranking') ||
            (hasErrorRating && dataSubmit?.group_type === 'assessment') ||
            isErrorPeriod
                ? true
                : false;
        if (isErrorCreate) {
            const newData = {
                ...dataSubmit,
                preiod_id_errors: isErrorPeriod ? { message: t('chon_ky_danh_gia') } : undefined,
                group_ranking: dataSubmit.group_ranking.map((i, index) => {
                    return handleError(i, index, 'ranking');
                }),
                group_assessment: dataSubmit.group_assessment.map((i, index) => {
                    return handleError(i, index, 'rating');
                }),
            };
            return setDataSubmit(newData);
        }
        const data = convertValue(dataSubmit);
        if (!id) {
            handleCreateGroupRating(data);
        } else {
            handleEditSave(data);
        }
    };

    const handleCreateGroupRating = async (data) => {
        setIsLoadingGetData(true);
        const payload = {
            data: {
                login: userInfo.login,
                params: {
                    data,
                },
            },
            key: 'voc.group',
            method: 'create_groups',
        };
        const response = await commonApi(payload);
        if (response?.data?.result?.RESULT === 'SUCCESS') {
            history.push(PATH_ROUTE.groupVocRating);
            toastSuccess(response?.data?.result?.MESSAGE ?? t('tao_moi_danh_gia_thanh_cong'));
            setIsLoadingGetData(false);
        } else {
            toastFail(response?.data?.result?.MESSAGE ?? t('tao_moi_danh_gia_that_bai'));
            setIsLoadingGetData(false);
        }
    };

    const handleEditSave = async (data) => {
        setIsLoadingGetData(true);
        const type = dataDetail?.group_type === 'ranking' ? 'group_ranking' : 'group_assessment';
        const group_data = data[type][0];
        const payload = {
            data: {
                login: userInfo.login,
                params: {
                    group_id: +id,
                    data: {
                        name: group_data?.name ?? '',
                        code: group_data?.code ?? '',
                        category_id: group_data?.category_id?.id ?? undefined,
                        group_type: dataDetail?.group_type,
                        org_department_id: group_data?.org_department_id?.id ?? undefined,
                        department_ids:
                            group_data?.department_ids?.length > 0
                                ? group_data?.department_ids
                                : [],
                    },
                },
            },
            key: 'voc.group',
            method: 'update_assessment_group',
        };
        const response = await commonApi(payload);
        if (response?.data?.result?.RESULT === 'SUCCESS') {
            toastSuccess(response?.data?.result?.MESSAGE ?? t('chinh_sua_danh_gia_thanh_cong'));
            getDetail(id);
            setIsLoadingGetData(false);
        } else {
            toastFail(response?.data?.result?.MESSAGE ?? t('chinh_sua_danh_gia_that_bai'));
            setIsLoadingGetData(false);
        }
    };

    const handleChangeValue = (name, value, type) => {
        if (name === 'is_disabled') {
            setIsDisable(value);
            return;
        }
        const oldList = dataSubmit.group_ranking;
        const data = {
            ...dataSubmit,
            [name]: value,
        };
        const newData = {
            period_id: data?.period_id,
            group_ranking: data?.group_ranking?.map((i) => {
                delete i.errors;
                return i;
            }),
            group_assessment: data?.group_assessment?.map((i) => {
                delete i.errors;
                return i;
            }),
        };
        if (name === 'period_id') {
            newData.group_ranking = newData?.group_ranking?.map((item) => {
                return {
                    ...item,
                    category_id: null,
                    department_ids: [],
                };
            });
        }
        setDataSubmit(newData);
        if (type === 'clone') {
            setTimeout(() => {
                handleViewClone(oldList, data.group_assessment);
            }, 300);
        }
    };
    const handleViewClone = (pre, next) => {
        setValueTab(1);
        let position;
        if (next.length > pre.length) {
            position = next.length - pre.length;
        }
        const domView = document.getElementById(`rating-${position}`);
        domView.scrollIntoView();
    };

    useEffect(() => {
        if (id) {
            getDetail(id);
        }
    }, [id]);

    const getDetail = async (id) => {
        setIsDisable(true);
        const data = {
            login: userInfo?.login,
            params: {
                group_id: +id,
            },
        };

        const payload = {
            data,
            key: 'voc.group',
            method: 'get_detail_group',
        };

        const response = await commonApi(payload);
        setIsLoadingGetData(true);
        if (response?.data?.result?.RESULT === 'SUCCESS') {
            const data = response?.data?.result?.DATA;
            let dataSet = {
                period_id: {
                    id: data?.period_id?.id,
                    label:
                        data?.period_id?.code && data?.period_id?.name
                            ? `[ ${data?.period_id?.code} ] - ${data?.period_id?.name}`
                            : data?.period_id?.name,
                    value: data?.period_id?.id,
                },
            };

            if (data?.group_type === 'ranking') {
                dataSet = {
                    ...dataSet,
                    group_assessment: [
                        {
                            code: '',
                            name: '',
                            org_department_id: null,
                            department_ids: [],
                        },
                    ],
                    group_ranking: [
                        {
                            code: data?.code ?? '',
                            name: data?.name ?? '',
                            org_department_id: null,
                            department_ids: data?.department_ids ?? [],
                            category_id: {
                                id: data?.category_id?.id,
                                label: data?.category_id?.name,
                                value: data?.category_id?.id,
                            },
                        },
                    ],
                };
                setValueTab(0);
            } else {
                dataSet = {
                    ...dataSet,
                    group_assessment: [
                        {
                            code: data?.code ?? '',
                            name: data?.name ?? '',
                            org_department_id: null,
                            department_ids: data?.department_ids ?? [],
                        },
                    ],
                    group_ranking: [
                        {
                            code: '',
                            name: '',
                            category_id: '',
                            org_department_id: null,
                            department_ids: [],
                        },
                    ],
                };
                setValueTab(1);
            }
            setDataSubmit(dataSet);
            setTimeout(() => {
                setDataDetail(data);
            }, 400);
            setIsLoadingGetData(false);
        } else {
            toastFail(
                response?.data?.result?.MESSAGE ?? t('da_co_loi_xay_ra_khi_lay_du_lieu_chi_tiet')
            );
            setIsLoadingGetData(false);
        }
    };

    return (
        <PageComponent
            onClickSave={onClickSave}
            handleSubmit={handleSubmit}
            noScroll
            classContent={classes.boxContent}
        >
            <LoadingHelper
                openDialog={isLoadingGetData}
                onCloseDialog={() => setIsLoadingGetData(false)}
            />
            <Box style={{ paddingTop: 1 }}>
                <Box className={classes.root}>
                    <Box bgcolor='#FFFFFF' borderRadius='10px' py={1} px={2} mb={2} mt={2}>
                        <CollapseTaskComponent
                            title={t('thong_tin_chung')}
                            defaultShow={true}
                            actionsRight
                        >
                            <Box style={{ maxWidth: 330 }}>
                                <PreiodSelection
                                    value={dataSubmit.period_id}
                                    handleChangeValue={handleChangeValue}
                                    control={control}
                                    errors={dataSubmit?.preiod_id_errors}
                                    isDisable={id ? true : false}
                                />
                            </Box>
                        </CollapseTaskComponent>
                    </Box>
                    <Box bgcolor='#FFFFFF' borderRadius='10px' py={1} px={2} mb={2}>
                        <TabGroup
                            handleChangeValue={handleChangeValue}
                            control={control}
                            dataSubmit={dataSubmit}
                            valueTab={valueTab}
                            setValueTab={setValueTab}
                            dataDetail={dataDetail}
                            isDisable={isDisable}
                        />
                    </Box>
                </Box>
                <Footer
                    control={control}
                    valueTab={valueTab}
                    id={id}
                    handleChangeValue={handleChangeValue}
                    getDetail={getDetail}
                    isDisable={isDisable}
                />
            </Box>
        </PageComponent>
    );
};

export default CreateGroupAssessment;
