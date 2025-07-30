import { yupResolver } from '@hookform/resolvers/yup';
import { Box, Typography, Tooltip, Zoom } from '@material-ui/core';
import React, { useEffect, useRef, useState } from 'react';
import { useForm } from 'react-hook-form';
import useStyles from './styles';
import PageComponent from '@commons/PageComponent';
import { getUserInfoAruze } from '@commons/storage';
import validate from './validate';
import InfoDetailView from './InfoDetailView';
import { useParams } from 'react-router';
import { commonApi } from '@services/apis/common';
import { toastFail, toastSuccess } from '@commons/utils';
import { LoadingHelper } from '@helpers/';
import Status from './Status';
import TableDepartment from './TableDepartment';
import InfoDetailEdit from './InfoDetailEdit';
import Footer from './Footer';
import { convertDataListDescription, convertObjectValue } from '@constants/shared';
import ResultRanking from './ResultRanking';
import CustomizedTabs from '@commons/Tabs';
import { useTranslation } from 'react-i18next';
const labels = ['danh_sach_don_vi', 'ket_qua_xep_hang'];
function DetailCategoryAssessment(props) {
    const {
        formState: { errors },
        control,
        handleSubmit,
        setValue,
        clearErrors,
    } = useForm({
        resolver: yupResolver(validate),
    });
    const classes = useStyles();
    const userInfo = getUserInfoAruze();
    const { id } = useParams();
    const { t } = useTranslation();
    // dataEdit
    const [dataEdit, setDataEdit] = useState(null);
    const [totalDefault, setTotalDefault] = useState(null);
    const [isLoadingGetData, setIsLoadingGetData] = useState(false);
    const [isDisable, setIsDisable] = useState(true);
    const [valueTab, setValueTab] = useState(0);
    // For save filter Result Ranking
    const [loading, setLoading] = useState(false);
    const [filterCondition, setFilterCondition] = useState({
        department_ids: [],
    });
    const [order, setOrder] = useState();
    const [orderBy, setOrderBy] = useState();
    //Table
    const [dataSource, setDataSource] = useState([]);
    const [limit, setLimit] = React.useState(20);
    const [page, setPage] = React.useState(1);
    const [total, setTotal] = React.useState(0);

    const onClickSave = () => {
        delete dataEdit.period;
        const data = {
            login: userInfo.login,
            id: +id,
            params: {
                data: {
                    ...dataEdit,
                    category_type: dataEdit?.category_type?.id ?? undefined,
                    org_level: dataEdit?.org_level ? +dataEdit?.org_level : undefined,
                    active_month: dataEdit?.active_month ? dataEdit?.active_month : undefined,
                    period_id: dataEdit?.period_id?.id ?? undefined,
                    org_department_ids:
                        dataEdit?.org_department_ids?.length > 0
                            ? dataEdit?.org_department_ids?.map((i) => +i?.id)
                            : [],
                    detail_ids: dataEdit?.detail_ids?.map((item) => {
                        return {
                            status: item?.status ? '1' : '0',
                            status_adjusted: item?.status_adjusted ? '1' : '0',
                            department_id: item?.department?.id ?? undefined,
                        };
                    }),
                },
            },
        };
        onEdit(data);
    };

    const onEdit = async (data) => {
        setIsLoadingGetData(true);
        const payload = {
            data,
            key: 'voc.ass_category',
            method: 'update_category',
        };
        const response = await commonApi(payload);

        if (response?.data?.result?.RESULT === 'SUCCESS') {
            toastSuccess(
                response?.data?.result?.MESSAGE ??
                    t('chinh_sua_du_lieu_chi_tiet_lop_danh_gia_thanh_cong')
            );
            getDataEdit(id);
        } else {
            toastFail(
                response?.data?.result?.MESSAGE ??
                    t('chinh_sua_du_lieu_chi_tiet_lop_danh_gia_khong_thanh_cong')
            );
            setIsLoadingGetData(false);
        }
    };

    useEffect(() => {
        if (id) {
            getDataEdit(id);
        }
    }, [id]);

    const getDataEdit = async (id) => {
        const payload = {
            data: {
                login: userInfo.login,
                id: +id,
            },
            key: 'voc.ass_category',
            method: 'get_detail',
        };
        setIsLoadingGetData(true);
        setIsDisable(true);
        const response = await commonApi(payload);

        if (response?.data?.result?.RESULT === 'SUCCESS') {
            const data = response?.data?.result?.DATA;

            const newData = {
                ...data,
                period_id: convertObjectValue(data?.period) ?? null,
                category_type: convertObjectValue(data?.category_type) ?? null,
                org_department_ids: convertDataListDescription(data?.org_department_ids) ?? null,
            };
            setDataEdit(newData);
            setIsLoadingGetData(false);
            // set value for check error;
            setValue('org_department_ids', data?.org_department_ids);
        } else {
            toastFail(
                response?.data?.result?.MESSAGE ?? t('lay_du_lieu_chi_tiet_lop_danh_gia_that_bai')
            );
            setIsLoadingGetData(false);
        }
    };
    const handleChangeValue = (name, value) => {
        setDataEdit({
            ...dataEdit,
            [name]: value,
        });
        setValue(name, value);
        clearErrors(name);
    };

    useEffect(() => {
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
                    if (!totalDefault) {
                        setTotalDefault(DATA?.total_records);
                    }
                    setTotal(DATA?.total_records);
                    setDataSource(DATA?.records);
                }
            })
            .finally(() => {
                setLoading(false);
            });
    }, [limit, page, order, orderBy]);
    return (
        <PageComponent onClickSave={onClickSave} handleSubmit={handleSubmit}>
            <LoadingHelper
                openDialog={isLoadingGetData}
                onCloseDialog={() => setIsLoadingGetData(false)}
            />
            <Box>
                <Box className={classes.root}>
                    <Box
                        bgcolor="#FFFFFF"
                        borderRadius="10px"
                        padding={'16px'}
                        style={{
                            display: 'flex',
                            gap: 6,
                            flexDirection: 'column',
                        }}
                    >
                        <Box className={classes.headerBox}>
                            <Typography className={classes.titleHead}>
                                {t('chi_tiet_lop_danh_gia')}
                            </Typography>
                            {/* {dataEdit?.state && <Status state={dataEdit?.state} />} */}
                        </Box>
                        <Box className={classes.mainBox}>
                            {isDisable ? (
                                <InfoDetailView dataEdit={dataEdit} />
                            ) : (
                                <InfoDetailEdit
                                    errors={errors}
                                    control={control}
                                    dataEdit={dataEdit}
                                    handleChangeValue={handleChangeValue}
                                />
                            )}
                        </Box>
                    </Box>
                    <Box
                        bgcolor="#FFFFFF"
                        borderRadius="10px"
                        padding={'16px'}
                        height={
                            isDisable
                                ? `calc(100vh - 330px - ${
                                      dataEdit?.org_department_ids?.length * 10
                                  }px)`
                                : 'calc(100vh - 440px)'
                        }
                    >
                        <CustomizedTabs
                            labels={labels}
                            valueTab={valueTab}
                            setValueTab={setValueTab}
                        />
                        {valueTab === 0 && (
                            <TableDepartment
                                dataEdit={dataEdit}
                                setDataEdit={setDataEdit}
                                control={control}
                                isDisable={isDisable}
                            />
                        )}
                        {valueTab === 1 && (
                            <ResultRanking
                                dataSource={dataSource}
                                order={order}
                                setOrder={setOrder}
                                orderBy={orderBy}
                                setOrderBy={setOrderBy}
                                limit={limit}
                                setLimit={setLimit}
                                page={page}
                                setPage={setPage}
                                loading={loading}
                                total={total}
                                setLoading={setLoading}
                                filterCondition={filterCondition}
                                setTotal={setTotal}
                                isDisable={isDisable}
                                setFilterCondition={setFilterCondition}
                                setDataSource={setDataSource}
                                totalDefault={totalDefault}
                            />
                        )}
                    </Box>
                </Box>
                <Footer
                    setIsDisable={setIsDisable}
                    isDisable={isDisable}
                    getDataEdit={getDataEdit}
                />
            </Box>
        </PageComponent>
    );
}

export default DetailCategoryAssessment;
