import PageComponent from '@commons/PageComponent';
import { getUserInfoAruze, getUserProfileLogin } from '@commons/storage';
import CustomizedTabs from '@commons/Tabs';
import TabElementCustom from '@commons/Tabs/TabElementCustom';
import TextFieldDefault from '@commons/TextFieldDefault';
import { toastFail, toastSuccess } from '@commons/utils';
import { importantOptions, primitiOptions } from '@components/Jobs/JobLookup/FilterJobLookup';
import { PATH_ROUTE } from '@constants/pathRoute';
import { LoadingHelper } from '@helpers/';
import { yupResolver } from '@hookform/resolvers/yup';
import { Box, Grid, Typography } from '@material-ui/core';
import { commonApi } from '@services/apis/common';
import * as _ from 'lodash';
import React, { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { useHistory, useParams } from 'react-router';
import { listOptionAction } from './data';
import Footer from './Footer';
import OtherBlock from './OtherBlock';
import useStyles from './styles';
import TableAssignDepartment from './TableAssignDepartment';
import TableDepartment from './TableDepartment';
import TableRequestType from './TableRequestType';
import TableSerivce from './TableSerivce';
import validate from './validate';

const CreateProfileType = () => {
    const {
        formState: { errors },
        control,
        handleSubmit,
        reset,
    } = useForm({ resolver: yupResolver(validate) });
    const classes = useStyles();
    const userInfo = getUserInfoAruze();
    const userProfile = getUserProfileLogin();
    const { id } = useParams();
    const history = useHistory();

    const labels = ['Nhóm chức năng', 'Chức năng nhiệm vụ', 'Đơn vị trình', 'Đơn vị nhận', 'Khác'];

    const [valueTab, setValueTab] = useState(0);
    const [isLoadingPage, setIsLoadingPage] = useState(false);
    const [isEdit, setIsEdit] = useState(true);
    const [dataSubmit, setDataSubmit] = useState({
        generic_service_ids: [],
        request_type_ids: [],
        author_department_ids: [],
        assign_department_ids: [],
        code: '',
        name: '',
        urgency: '',
        impact: '',
    });
    const [viewDetail, setViewDetail] = useState();
    const onClickSave = async () => {
        setIsLoadingPage(true);
        const data = handleDataSubmit(dataSubmit);
        const payload = {
            data: {
                login: userInfo?.login,
                params: {
                    values: {
                        ...data,
                    },
                },
                id: id ? +id : undefined,
            },
            key: 'request.group',
            method: id ? 'update_request_group' : 'create_request_group',
        };

        const res = await commonApi(payload);

        if (res?.data?.result?.RESULT === 'SUCCESS') {
            if (!id) {
                history.push(PATH_ROUTE.listProfileType);
            } else {
                getDataDetail(id);
            }
            toastSuccess(res?.data?.result?.MESSAGE ?? `${showMessage()} thành công`);
            setIsLoadingPage(false);
        } else {
            toastFail(res?.data?.result?.MESSAGE ?? `Đã có lỗi khi ${showMessage()}`);
            setIsLoadingPage(false);
        }
    };

    const showMessage = () => {
        if (id && isEdit) {
            return 'Chỉnh sửa loại hồ sơ';
        }
        if (id && !isEdit) {
            return 'Chi tiết loại hồ sơ';
        }
        return 'Tạo mới loại hồ sơ';
    };

    const handleDataSubmit = (data) => {
        return {
            ...data,
            generic_service_ids:
                data?.generic_service_ids?.length > 0
                    ? data?.generic_service_ids?.map((item) => item?.id)
                    : [],
            request_type_ids:
                data?.request_type_ids?.length > 0
                    ? data?.request_type_ids?.map((item) => item?.id)
                    : [],
            author_department_ids:
                data?.author_department_ids?.length > 0
                    ? data?.author_department_ids?.map((item) => item?.id)
                    : [],
            assign_department_ids:
                data?.assign_department_ids?.length > 0
                    ? data?.assign_department_ids?.map((item) => item?.id)
                    : [],

            urgency: data?.urgency?.value ? String(data?.urgency?.value) : '',
            impact: data?.impact?.value ? String(data?.impact?.value) : '',
        };
    };

    useEffect(() => {
        if (id) {
            getDataDetail(id);
        }
    }, [id]);

    const formatDataList = (data = []) => {
        const result =
            data?.length > 0
                ? data?.map((i) => {
                      return {
                          ...i,
                          code: {
                              id: i.code,
                              label: i.code,
                              value: i.code,
                          },
                          name_service: i?.service_ids?.name ?? undefined,
                      };
                  })
                : [];
        return result;
    };
    const getDataDetail = (id) => {
        setIsEdit(false);
        setIsLoadingPage(true);
        const payload = {
            data: {
                login: userInfo?.login,
                id: +id,
                params: {},
            },
            key: 'request.group',
            method: 'get_detail_request_group',
        };

        commonApi(payload)
            .then((response) => {
                if (
                    response?.data?.result?.RESULT === 'SUCCESS' &&
                    response?.data?.result?.STATUS_CODE === '00'
                ) {
                    const data = response?.data?.result?.DATA;
                    const newData = {
                        ...data,
                        active: listOptionAction.find(
                            (action) => String(action.value) === String(data?.active)
                        ),
                        impact:
                            importantOptions.find((i) => i.value === Number(data?.impact?.code)) ??
                            null,
                        urgency:
                            primitiOptions.find((i) => i.value === Number(data?.urgency?.code)) ??
                            null,
                        generic_service_ids: formatDataList(data?.service),
                        request_type_ids: formatDataList(data?.type),
                        author_department_ids: formatDataList(data?.author_department_ids),
                        assign_department_ids: formatDataList(data?.assign_department_ids),
                    };
                    reset(newData);
                    setDataSubmit(newData);
                    setViewDetail(data);
                } else {
                    toastFail(response.data.result.MESSAGE ?? 'Lấy dữ liệu loại hồ sơ thất bại');
                }
            })
            .catch((error) => {
                toastFail(
                    error?.data?.MESSAGE
                        ? error?.data?.MESSAGE
                        : 'Đã có lỗi xảy ra khi lấy dữ liệu loại hồ sơ'
                );
                console.error(error);
            })
            .finally(() => {
                setIsLoadingPage(false);
            });
    };

    const handleOnChange = (name, value) => {
        setDataSubmit((data) => {
            return {
                ...data,
                [name]: value,
            };
        });
    };
    return (
        <PageComponent onClickSave={onClickSave} handleSubmit={handleSubmit}>
            <LoadingHelper
                openDialog={isLoadingPage}
                onCloseDialog={() => setIsLoadingPage(false)}
            />
            <Box className={classes.root}>
                <Box
                    bgcolor='#FFFFFF'
                    borderRadius='10px'
                    py={1}
                    px={2}
                    mb={2}
                    style={{
                        overflow: 'hidden',
                        height: 'calc(100vh - 152px)',
                        overflowY: 'auto',
                    }}
                >
                    <>
                        <Typography className={classes.headerSearchTitle}>
                            {showMessage()}
                        </Typography>
                        <Grid container spacing={2}>
                            <Grid item md={4} xs={12}>
                                <Box className={classes.boxSelect}>
                                    <TextFieldDefault
                                        isNoLabel={false}
                                        title='Mã loại hồ sơ'
                                        placeholder='Nhập mã loại hồ sơ'
                                        control={control}
                                        name='code'
                                        value={dataSubmit.code}
                                        require
                                        error={_.get(errors, 'code', '')}
                                        handleOnChange={handleOnChange}
                                        disabled={!isEdit}
                                    />
                                </Box>
                            </Grid>
                            <Grid item md={4} xs={12}>
                                <Box className={classes.boxSelect}>
                                    <TextFieldDefault
                                        isNoLabel={false}
                                        placeholder='Nhập tên loại hồ sơ'
                                        title='Tên loại hồ sơ'
                                        control={control}
                                        name='name'
                                        value={dataSubmit.name}
                                        require
                                        error={_.get(errors, 'name', '')}
                                        handleOnChange={handleOnChange}
                                        disabled={!isEdit}
                                    />
                                </Box>
                            </Grid>
                            <Grid
                                item
                                style={{
                                    width: '100%',
                                    display: 'flex',
                                    flexDirection: 'column',
                                    gap: 16,
                                }}
                            >
                                <CustomizedTabs
                                    labels={labels}
                                    valueTab={valueTab}
                                    setValueTab={setValueTab}
                                />
                                <TabElementCustom valueTab={valueTab} index={0}>
                                    <TableSerivce
                                        dataSubmit={dataSubmit}
                                        control={control}
                                        setDataSubmit={setDataSubmit}
                                        isEdit={isEdit}
                                    />
                                </TabElementCustom>

                                <TabElementCustom valueTab={valueTab} index={1}>
                                    <TableRequestType
                                        dataSubmit={dataSubmit}
                                        control={control}
                                        setDataSubmit={setDataSubmit}
                                        isEdit={isEdit}
                                    />
                                </TabElementCustom>
                                <TabElementCustom valueTab={valueTab} index={2}>
                                    <TableDepartment
                                        dataSubmit={dataSubmit}
                                        control={control}
                                        setDataSubmit={setDataSubmit}
                                        isEdit={isEdit}
                                    />
                                </TabElementCustom>
                                <TabElementCustom valueTab={valueTab} index={3}>
                                    <TableAssignDepartment
                                        dataSubmit={dataSubmit}
                                        control={control}
                                        setDataSubmit={setDataSubmit}
                                        isEdit={isEdit}
                                    />
                                </TabElementCustom>
                                <TabElementCustom valueTab={valueTab} index={4}>
                                    <OtherBlock
                                        dataSubmit={dataSubmit}
                                        control={control}
                                        setDataSubmit={setDataSubmit}
                                        isEdit={isEdit}
                                    />
                                </TabElementCustom>
                            </Grid>
                        </Grid>
                    </>
                </Box>
            </Box>
            <Footer isEdit={isEdit} id={id} setIsEdit={setIsEdit} getDataDetail={getDataDetail} />
        </PageComponent>
    );
};

export default CreateProfileType;
