import { LoadingHelper } from '@helpers/';
import PageComponent from '@commons/PageComponent';
import { yupResolver } from '@hookform/resolvers/yup';
import React, { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import Footer from './Footer';
import useStyles from './styles';
import { Box, Grid, Typography } from '@material-ui/core';
import * as _ from 'lodash';
import { getUserInfoAruze, getUserProfileLogin } from '@commons/storage';
import { commonApi } from '@services/apis/common';
import { toastFail, toastSuccess } from '@commons/utils';
import { useHistory, useParams } from 'react-router';
import { PATH_ROUTE } from '@constants/pathRoute';
import validate from './validate';
import TextareaAutosizeCustom from '@commons/TextFieldArea';
import CustomizedTabs from '@commons/Tabs';
import TablePersonCharge from './TablePersonCharge/TablePersonCharge';
import TableApprover from './TableApprover/TableApprover';
import { convertDataListDescription, convertDateStringLocalToISOUTC, convertDateStringToLocal, convertObjectValue } from '@constants/shared';
import StatusRequestCheck from './StatusRequestCheck';
import TabElementCustom from '@commons/Tabs/TabElementCustom';
import TableHistory from './TableHistory';
import { useDispatch, useSelector } from 'react-redux';
import { actionResetDataCommon } from '@services/actions/common';

const CreateRequestCheck = () => {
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
    // dispatch
    const dispatch = useDispatch();
    // use selector
    const statusCommon = useSelector((state) => state.common.status);
    const labels = id ? ['Người phụ trách', 'Người phê duyệt', 'Lịch sử'] : ['Người phụ trách', 'Người phê duyệt'];

    const [valueTab, setValueTab] = useState(0);
    const [isLoadingPage, setIsLoadingPage] = useState(false);
    const [isEdit, setIsEdit] = useState(true);
    const [dataSubmit, setDataSubmit] = useState({
        steps: [{step: '',
        approve_uid: null,}],
        tracking_details: [{
            person_in_charge: '',
            request_group_id: [],
            date_from: '',
            date_to: '',
        }],
        description: '',
        status: { name: 'Bản nháp', code: 'draft' },
    });
    const [isSendApprove, setIsSendApprove] = useState(false);
    const onClickSave = async () => {
        const data = handleDataSubmit(dataSubmit);
        const isPassValidate = checkValidateForm(data);
        if (!isPassValidate) {
            return;
        }
        setIsLoadingPage(true);
        const payload = {
            data: {
                params: {
                    values: {
                        ...data,
                    },
                },
                id: id ? +id : undefined,
            },
            key: 'request.tracking.profile',
            method: id ? 'update_request_tracking_profile' : 'create_request_tracking_profile',
        };
        const res = await commonApi(payload);

        if (res?.data?.result?.RESULT === 'SUCCESS') {
            if (!id) {
                history.push(PATH_ROUTE.listRequestCheck);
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

    const checkValidateForm = (data = []) => {
        const isErrorTrackingDetails = data?.tracking_details?.some((i) => {
            return !i.person_in_charge || i.request_group_id?.length <= 0 || !i.date_from || i.date_from === 'Invalid date';
        });
        const isErrorSteps = data?.steps?.some((i) => {
            return !i.step || !i.approve_uid;
        });
        if (isErrorTrackingDetails || isErrorSteps) {
            const formatTrackingError =
                dataSubmit?.tracking_details?.map((item) => {
                    let errors = {};
                    if (!item?.person_in_charge) {
                        errors.person_in_charge = {
                            message: 'Vui lòng chọn người phụ trách',
                        };
                    }
                    if (item?.request_group_id?.length <= 0) {
                        errors.request_group_id = {
                            message: 'Vui lòng chọn loại hồ sơ',
                        };
                    }
                    if (!item?.date_from) {
                        errors.date_from = {
                            message: 'Vui lòng chọn hiệu lực từ',
                        };
                    }
                    return {
                        ...item,
                        errors,
                    };
                }) || [];
            const formatErrorSteps =
                dataSubmit?.steps?.map((item) => {
                    let errors = {};
                    if (!item?.step) {
                        errors.step = {
                            message: 'Vui lòng nhập bước',
                        };
                    }
                    if (!item.approve_uid) {
                        errors.approve_uid = {
                            message: 'Vui lòng chọn người phê duyệt',
                        };
                    }

                    return {
                        ...item,
                        errors,
                    };
                }) || [];
            const newData = {
                ...dataSubmit,
                tracking_details: formatTrackingError,
                steps: formatErrorSteps,
            };
            setDataSubmit(newData);

            if(isErrorTrackingDetails){
                setValueTab(0)
            }else{
                setValueTab(1)
            }
            return false;
        }

        return true;
    };

    const showMessage = () => {
        if (id && isEdit) {
            return 'Chỉnh sửa yêu cầu kiểm tra hồ sơ';
        }
        if (id && !isEdit) {
            return 'Chi tiết yêu cầu kiểm tra hồ sơ';
        }
        return 'Tạo mới yêu cầu kiểm tra hồ sơ';
    };

    const handleDataSubmit = (data) => {
        const formatTracking =
            data?.tracking_details?.length > 0
                ? data?.tracking_details?.map((item) => {
                      return {
                          ...item,
                          person_in_charge: item?.person_in_charge?.id ?? null,
                          request_group_id: item?.request_group_id?.map((i) => i.id) || [],
                          date_from: convertDateStringLocalToISOUTC(item.date_from),
                          date_to: item?.date_to ? convertDateStringLocalToISOUTC(item?.date_to) : undefined,
                      };
                  })
                : [];
        const formatSteps =
            data?.steps?.length > 0
                ? data?.steps?.map((item) => {
                      return {
                          ...item,
                          step: Number(item?.step),
                          approve_uid: item?.approve_uid?.id ?? null,
                      };
                  })
                : [];
        return {
            ...data,
            tracking_details: formatTracking,
            steps: formatSteps,
            status: isSendApprove ? 'waiting_approve' : data.status?.code,
        };
    };

    useEffect(() => {
        if (id) {
            getDataDetail(id);
        }
    }, [id]);

    const getDataDetail = (id) => {
        setIsEdit(false);
        setIsLoadingPage(true);
        setValueTab(0);
        const payload = {
            data: {
                id: +id,
                params: {},
            },
            key: 'request.tracking.profile',
            method: 'get_detail_request_tracking_profile',
        };

        commonApi(payload)
            .then((response) => {
                if (response?.data?.result?.RESULT === 'SUCCESS' && response?.data?.result?.STATUS_CODE === '00') {
                    const data = response?.data?.result?.DATA;
                    const newData = handleDataEdit(data);

                    reset(newData);
                    setDataSubmit(newData);
                } else {
                    toastFail(response.data.result.MESSAGE ?? 'Lấy dữ liệu yêu cầu kiểm tra hồ sơ thất bại');
                }
            })
            .catch((error) => {
                toastFail(error?.data?.MESSAGE ? error?.data?.MESSAGE : 'Đã có lỗi xảy ra khi lấy dữ liệu yêu cầu kiểm tra hồ sơ');
                console.error(error);
            })
            .finally(() => {
                setIsLoadingPage(false);
            });
    };
    // create adjustment request
    const dataAdjustmentRequest = useSelector((state) => state.common.dataNewWaitingRate);
    useEffect(() => {
        if (statusCommon.isGetCommon) {
            const data = dataAdjustmentRequest?.DATA;
            const newData = handleDataEdit(data);

            const formatedData = {
                ...newData,
                root_tracking_id: data?.id,
                root_tracking_name: data?.name,
                status: { name: 'Bản nháp', code: 'draft' },
            };
            reset(formatedData);
            setDataSubmit(formatedData);

            dispatch(actionResetDataCommon());
        }
    }, [statusCommon]);

    const handleDataEdit = (data = {}) => {
        return {
            ...data,
            root_tracking_name: data?.root_tracking?.name ? data?.root_tracking?.name : '',
            tracking_details:
                data?.tracking_details?.length > 0
                    ? data?.tracking_details?.map((i) => {
                          return {
                              ...i,
                              person_in_charge: convertObjectValue(i.person_in_charge) || null,
                              request_group_id: convertDataListDescription(i.request_group) || [],
                              date_from: convertDateStringToLocal(i.date_from),
                              date_to: convertDateStringToLocal(i.date_to),
                          };
                      })
                    : [],
            steps:
                data?.steps?.length > 0
                    ? data?.steps?.map((i) => {
                          return {
                              ...i,
                              approve_uid: convertObjectValue(i?.approve_uid) ?? null,
                          };
                      })
                    : [],
        };
    };

    const handleOnChange = (name, value) => {
        setDataSubmit((old) => {
            return { ...old, [name]: value };
        });
    };

    const sendApprove = async () => {
        const payload = {
            data: {
                id: +id,
                params: {},
            },
            key: 'request.tracking.profile',
            method: 'action_send_request',
        };

        const res = await commonApi(payload);

        if (res?.data?.result?.RESULT === 'SUCCESS') {
            getDataDetail(id);
            toastSuccess(res?.data?.result?.MESSAGE ?? 'Gửi phê duyệt thành công');
        } else {
            toastSuccess(res?.data?.result?.MESSAGE ?? 'Gửi phê duyệt thất bại');
        }
    };
    const handleClickSendApprover = () => {
        if (id) {
            sendApprove();
            return;
        }
        setIsSendApprove(true);
    };

    useEffect(() => {
        if (isSendApprove) {
            onClickSave();
            setIsSendApprove(false);
        }
    }, [isSendApprove]);

    const handleGoToRootTracking = () => {
        if(id){
        return history.push(`${PATH_ROUTE.viewRequestCheck}/${dataSubmit?.root_tracking?.id}`)
        }
        history.push(`${PATH_ROUTE.viewRequestCheck}/${dataSubmit?.id}`)
    }
    return (
        <PageComponent onClickSave={onClickSave} handleSubmit={handleSubmit}>
            <LoadingHelper openDialog={statusCommon.isLoading || isLoadingPage} onCloseDialog={() => setIsLoadingPage(false)} />
            <Box className={classes.root}>
                <Box
                    bgcolor="#FFFFFF"
                    borderRadius="10px"
                    py={1}
                    px={2}
                    mb={2}
                    style={{ overflow: 'hidden', height: 'calc(100vh - 152px)', overflowY: 'auto' }}
                >
                    <>
                        <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                            <Typography className={classes.headerSearchTitle}>{showMessage()}</Typography>
                            {id && <StatusRequestCheck dataSubmit={dataSubmit} />}
                        </div>
                        <Grid container spacing={2}>
                            <Grid item md={12} xs={12} style={{ display: 'flex', justifyContent: 'space-between' }}>
                                <Grid md={4} xs={12}>
                                    {`Người yêu cầu : ${id && dataSubmit?.create_uid ? dataSubmit?.create_uid?.name : userProfile?.user_name}`}
                                </Grid>
                                {dataSubmit?.root_tracking_name && (
                                    <Grid md={4} xs={12} onClick={handleGoToRootTracking} style={{cursor:'pointer'}}>
                                        {`Yêu cầu gốc : `}
                                        <span style={{color:"rgb(0, 127, 255)",textDecoration:'underline'}}>{dataSubmit?.root_tracking_name ? dataSubmit?.root_tracking_name : ''}</span>
                                    </Grid>
                                )}
                                {dataSubmit?.create_date && id && (
                                    <Grid md={4} xs={12}>
                                        {`Ngày tạo: ${convertDateStringToLocal(dataSubmit?.create_date, 'DD/MM/YYYY HH:mm:ss')}`}
                                    </Grid>
                                )}
                            </Grid>
                            <Grid item md={12} xs={12}>
                                <Box className={classes.boxSelect}>
                                    <TextareaAutosizeCustom
                                        name="description"
                                        error=""
                                        control={control}
                                        title="Ghi chú"
                                        placeholder="Nhập ghi chú"
                                        value={dataSubmit.description}
                                        setValue={(val) => handleOnChange('description', val)}
                                        rows={5}
                                        isCountLength
                                        maxLength={500}
                                        disabled={!isEdit}
                                    />
                                </Box>
                            </Grid>
                            <Grid item style={{ width: '100%', display: 'flex', flexDirection: 'column', gap: '12px' }}>
                                <CustomizedTabs labels={labels} valueTab={valueTab} setValueTab={setValueTab} />
                                <TabElementCustom valueTab={valueTab} index={0}>
                                    <TablePersonCharge
                                        dataSubmit={dataSubmit}
                                        control={control}
                                        setDataSubmit={setDataSubmit}
                                        isEdit={isEdit}
                                        getDataDetail={getDataDetail}
                                    />
                                </TabElementCustom>
                                <TabElementCustom valueTab={valueTab} index={1}>
                                    <TableApprover
                                        dataSubmit={dataSubmit}
                                        control={control}
                                        setDataSubmit={setDataSubmit}
                                        isEdit={isEdit}
                                        getDataDetail={getDataDetail}
                                    />
                                </TabElementCustom>
                                {id && Number(valueTab) === 2 && (
                                    <Box >
                                        <TableHistory />
                                    </Box>
                                )}
                            </Grid>
                        </Grid>
                    </>
                </Box>
            </Box>
            <Footer isEdit={isEdit} id={id} setIsEdit={setIsEdit} handleClickSendApprover={handleClickSendApprover} dataSubmit={dataSubmit} getDataDetail={getDataDetail}/>
        </PageComponent>
    );
};

export default CreateRequestCheck;
