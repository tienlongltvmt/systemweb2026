import { getUserInfoAruze } from '@commons/storage';
import { toastFail, toastSuccess } from '@commons/utils';
import { PATH_ROUTE } from '@constants/pathRoute';
import {
    changeDocumentTitle,
    convertDateStringLocalToISOUTC,
    convertDateStringToLocal,
} from '@constants/shared';
import { LoadingHelper } from '@helpers/';
import CollapseTaskComponent from '@helpers/CollapseTaskComponent';
import { yupResolver } from '@hookform/resolvers/yup';
import { Box, CircularProgress, Grid, Typography } from '@material-ui/core';
import { getDeadline } from '@services/actions/config';
import { actionResetWorkStart } from '@services/actions/work';
import { uploadFileApi } from '@services/apis/uploadFile';
import {
    apiGetDetailRequestV2,
    apiGetRequestAdditionalRequest,
    apiGetRequestAttachment,
    apiGetRequestMessages,
    apiGetRequestOfferChanges,
    apiGetRequestRefundInfo,
    apiGetRequestSubTask,
    apiGetViewDetail,
    downloadFileRequest,
    apiUpdateKpiInfo,
    apiGetRequestGeneralInfo
    // updateProfileApi, // Đã thay bằng commonApi với endpoint mới
} from '@services/apis/work';
import moment from 'moment';
import queryString from 'query-string';
import React, { useEffect, useRef, useState } from 'react';
import { useForm } from 'react-hook-form';
import { useTranslation } from 'react-i18next';
import { useDispatch, useSelector } from 'react-redux';
import { useHistory, useLocation, useParams } from 'react-router';
import ViewFlowProcess from './DialogHandle/ViewFlowProcess';
import Footer from './Footer';
import HeaderDetail from './HeaderDetail';
import Infomation from './Infomation';
import InfomationForView from './InfomationForView';
import ResultDoneComponent from './ResultDoneComponent';
import Tabs from './Tabs';
import UrgencyImpact from './UrgencyImpact';
import useStyles from './styles';
import validate from './validate';
import _ from 'lodash';
import PageComponent from '@helpers/PageComponent';
import * as settingCommonAction from '@services/actions/settingCommon';
import AdditionalInfo from './AdditionalInfo';
import { commonApi } from '@services/apis/common';
import OtherInformation from '@components/Admin/NewCreateProFileComponent/OtherInformation';
import OtherInfo from './OtherInfo';
import UploadFileRootDialog from './DialogHandle/UploadFileRootDialog';
import CommonDialog from '@newCommon/Dialog';
import icons from '@assets/icon';
import { INPUT_TYPE } from '@newCommon/TextField/constants';
import TextField from '@newCommon/TextField';
import { TextFieldDefault } from '@helpers/index';

export const tabKeys = {
    cms_content_tab: 'cms_content_tab', //Nội dung hồ sơ
    process_result: 'process_result', //Kết quả xử lý
    attachments_tab: 'attachments_tab', //Tệp đính kèm
    discuss_content_tab: 'discuss_content_tab', //Nội dung nhóm trao đổi
    addition_info_tab: 'addition_info_tab', //Thông tin bổ sung
    discuss_group_tab: 'discuss_group_tab', //Nhóm trao đổi
    // fund_tab: 'fund_tab', //Thông tin ngân sách
    history_SLA_tab: 'history_SLA_tab', //Lịch sử SLA
    rating_tab: 'rating_tab', //Đánh giá
    cms_related_tab: 'cms_related_tab', // Tờ trình liên quan 
    history_tab: 'history_tab', // nhật ký
};

function Detail(props) {
    const {
        formState: { errors },
        control,
        handleSubmit,
        reset,
        setValue,
        getValues,
        trigger,
        setError,
        clearErrors,
    } = useForm({
        resolver: yupResolver(validate),
    });
    const classes = useStyles();
    const userInfo = getUserInfoAruze();
    const { t } = useTranslation();
    const location = useLocation();
    const history = useHistory();
    const { state } = location;
    // Param dùng trong redirect tư công việc chung
    const params = queryString.parse(location?.search);
    // selector
    const workStatus = useSelector((s) => s.work.status);
    const { id } = useParams();
    const TabRef = React.useRef();
    const dispatch = useDispatch();
    const [dataSource, setDataSource] = useState(null);
    const [isViewsLastApprove, setIsViewsLastApprove] = useState(false);
    const [dataForEdit, setDataForEdit] = useState();
    const [views, setViews] = useState(null);
    const [wfPrivate, setWFPrivate] = useState(false);
    const [isDisabled, setIsDisabled] = useState(true);
    const [reload, setReload] = useState(false);
    const [fileUpload, setFileUpload] = useState([]);
    const [fileErrors, setFileErrors] = useState([]);
    const [deleteFileIds, setDeleteFileIds] = useState([]);
    const [changeData, setChangeData] = useState([]);
    const [isLoadingGetData, setIsLoadingGetData] = useState(false);
    const [visibleDialog, setVisibleDialog] = useState(false);
    const [typeDialog, setTypeDialog] = useState('');
    const [returnRequestIds, setReturnRequestIds] = useState([]);
    const [openUpdateProgressModal, setOpenUpdateProgressModal] = useState(false);
    const [isShowReasonUrgency, setIsShowReasonUrgency] = useState(false);
    const [checkProcessWorkFlow, setCheckProcessWorkFlow] = useState(false);
    const [dataPayload, setDataPayload] = useState(null);
    const [objectiveData, setObjectiveData] = useState(null);
    // History SLA
    const [idSLA, setIdSLA] = useState(0);
    const [keySLA, setKeySLA] = useState('');
    // reset files after create comment
    const [isReloadFiles, setIsReloadFiles] = useState(false);
    const [filesProgessing, setFilesProgessing] = useState([]);
    const [messages, setMessages] = useState([]);
    const [loadingTab, setLoadingTab] = useState(false);
    const [loadingAttachment, setLoadingAttachment] = useState(true);
    const [loadingGetDetail, setLoadingGetDetail] = useState(false);
    const [loadingRequestMessages, setLoadingRequestMessages] = useState(false);
    const [viewData, setViewData] = useState(null);

    const [loadingSubtask, setLoadingSubtask] = useState(false);
    const [loadingAdditionalRequest, setLoadingAdditionalRequest] = useState(false);

    const [openDialogPassword, setOpenDialogPassword] = useState(false);
    const [checkedCreator, setCheckedCreator] = useState(false);
    const [enterPassword, setEnterPassword] = useState({
        value: '',
        error: ''
    });
    const [initialDataLoaded, setInitialDataLoaded] = useState(false);
    const [progressFiles, setProgressFiles] = useState([]);
    const fileInputProgressRef = useRef(null);

    dispatch(settingCommonAction.setBreadcrumb([
        { label: 'EWG', path: PATH_ROUTE.homePage },
        { label: 'Công việc', path: PATH_ROUTE.businessCompleted },
        { label: 'Tra cứu công việc', path: '#' }
    ]));

    const isCheckProfilePage =
        location.pathname?.split('/')[2] === 'view-check-profile' ? true : false;
    const dataViewStage = views?.state_style?.light_mode;
    const buttons = views?.buttons;
    // Always show related request tab when editing
    let tabs =
        views?.fields?.filter(
            (val) => val.invisible === false || (val.key === 'cms_related_tab' && !isDisabled)
        ) || [];
    tabs = tabs?.filter((val) => Object.keys(tabKeys).includes(val?.key));
    const isParent = id && dataSource?.root_request_id?.id === dataSource?.id ? true : false;

    // Check show last approve
    const isHaveChildren = dataSource?.children?.length > 0 ? true : false;
    const lastApproved = isHaveChildren
        ? dataSource?.children
            ?.find((item) => {
                if (item?.subtask?.length > 0) {
                    const isLast = item?.subtask?.some((s) => s?.last_approval_request === true);
                    return isLast;
                }
            })
            ?.subtask?.find((s) => {
                return s?.last_approval_request === true;
            })
        : {};

    const isLastApproved =
        lastApproved?.id === dataSource?.id || (!_.isEmpty(lastApproved) && isParent)
            ? true
            : false;
    const checkStateCode = (code = '') => {
        if (_.isEmpty(code)) return false;

        return code === 'closed' || code === 'flag_reject' ? true : false;
    };
    const isShowResultApproved =
        id && checkStateCode(dataSource?.state?.code) && isLastApproved ? true : false;

    const checkPermissions = (res) => {
        if (
            res?.data?.result?.STATUS_CODE === '04' &&
            res?.data?.result?.MESSAGE?.[0] === 'Bạn không có quyền xem bản ghi này!'
        ) {
            history.push({
                pathname: PATH_ROUTE.businessCompleted,
            });
        }
    };
    const newGetDetailV2 = async () => {
        setLoadingGetDetail(true);
        const payload = {
            login: userInfo?.login,
            id: +id,
            org_level: 4,
            type: state?.path_name === PATH_ROUTE.businessAwaitReview ? 'rating' : '',
        };
        payload.params = {
            request_password: enterPassword?.value
        };
        const res = await apiGetDetailRequestV2(payload);
        if (res?.data?.result?.RESULT === 'SUCCESS') {
            setDataSource((pre) => ({ ...pre, ...res?.data?.result?.DATA?.DATA }));

            // Lưu objective_data nếu có
            const objectiveDataFromAPI = res?.data?.result?.DATA?.DATA?.objective_data;
            if (objectiveDataFromAPI && objectiveDataFromAPI.id !== 0) {
                setObjectiveData(objectiveDataFromAPI);
            } else {
                setObjectiveData(null);
            }

            setLoadingGetDetail(false);
            setOpenDialogPassword(false);
        } else {
            if(res?.data?.result?.MESSAGE == 'Mật khẩu không hợp lệ. Vui lòng kiểm tra lại mật khẩu!') {
                toastFail('Thông tin mật khẩu không đúng');
                setOpenDialogPassword(true);
                setLoadingGetDetail(false);
            } else {
                toastFail(
                    res?.data?.result?.MESSAGE?.[0] ||
                    t('da_co_loi_xay_ra_khi_lay_thong_tin_chi_tiet_cong_viec')
                );
                setLoadingGetDetail(false);
                checkPermissions(res);
            }
        }
    };

    const newGetViewTab = async () => {
        setLoadingTab(true);
        const payload = {
            login: userInfo?.login,
            id: +id,
            org_level: 4,
            type: state?.path_name === PATH_ROUTE.businessAwaitReview ? 'rating' : '',
        };
        const res = await apiGetViewDetail(payload);
        if (res?.data?.result?.RESULT === 'SUCCESS') {
            const data = res?.data?.result?.DATA;
            setViewData(data?.VIEW);
            const newViews = {
                ...data.VIEW,
                fields:
                    data?.VIEW?.fields?.filter(
                        (field) => field?.key !== 'last_approval_content_block'
                    ) || [],
            };
            setViews(newViews);
            const isViewLast = data?.VIEW?.fields?.find(
                (field) => field.key === 'last_approval_content_block'
            )?.invisible;
            setIsViewsLastApprove(!isViewLast);
            setLoadingTab(false);
        } else {
            toastFail(
                res?.data?.result?.MESSAGE?.[0] ||
                t('da_co_loi_xay_ra_khi_lay_thong_tin_chi_tiet_cong_viec')
            );
            setLoadingTab(false);
            checkPermissions(res);
        }
    };

    const getRequestSubtask = async () => {
        setLoadingSubtask(true);
        const payload = {
            id: +id,
            org_level: 4,
            type: state?.path_name === PATH_ROUTE.businessAwaitReview ? 'rating' : '',
        };
        const response = await apiGetRequestSubTask(payload);
        setLoadingSubtask(false);

        if (response?.data?.result?.RESULT === 'SUCCESS' && response?.data?.result?.RESULT) {
            setDataSource((pre) => ({
                ...pre,
                ...response.data?.result?.DATA,
            }));
        } else {
            toastFail(
                response?.data?.result?.MESSAGE?.[0] ||
                t('da_co_loi_xay_ra_khi_lay_thong_tin_chi_tiet_cong_viec')
            );
            checkPermissions(response);
        }
    };

    const getRequestAdditionalRequest = async () => {
        setLoadingAdditionalRequest(true);
        const payload = {
            id: +id,
            org_level: 4,
            type: state?.path_name === PATH_ROUTE.businessAwaitReview ? 'rating' : '',
        };
        const response = await apiGetRequestAdditionalRequest(payload);
        setLoadingAdditionalRequest(false);

        if (response?.data?.result?.RESULT === 'SUCCESS' && response?.data?.result?.RESULT) {
            setDataSource((pre) => ({
                ...pre,
                ...response.data?.result?.DATA,
            }));
        } else {
            toastFail(
                response?.data?.result?.MESSAGE?.[0] ||
                t('da_co_loi_xay_ra_khi_lay_thong_tin_chi_tiet_cong_viec')
            );
            checkPermissions(response);
        }
    };

    const getRequestOfferChanges = async () => {
        const payload = {
            id: +id,
            org_level: 4,
            type: state?.path_name === PATH_ROUTE.businessAwaitReview ? 'rating' : '',
        };
        const response = await apiGetRequestOfferChanges(payload);

        if (response?.data?.result?.RESULT === 'SUCCESS' && response?.data?.result?.DATA) {
            setDataSource((pre) => ({
                ...pre,
                ...response.data?.result?.DATA,
            }));
        } else {
            toastFail(
                response?.data?.result?.MESSAGE?.[0] ||
                t('da_co_loi_xay_ra_khi_lay_thong_tin_chi_tiet_cong_viec')
            );
        }
    };

    const newGetFileAttachments = async () => {
        setLoadingAttachment(true);

        const payload = {
            login: userInfo?.login,
            id: +id,
            org_level: 4,
            type: state?.path_name === PATH_ROUTE.businessAwaitReview ? 'rating' : '',
        };
        const res = await apiGetRequestAttachment(payload);
        if (res?.data?.result?.RESULT === 'SUCCESS') {
            setDataSource((pre) => ({ ...pre, ...{ attachments: res.data?.result?.DATA } }));

            setFileUpload(res.data?.result?.DATA?.original);
            setFilesProgessing(res.data?.result?.DATA?.processing);
            setLoadingAttachment(false);
            setIsReloadFiles(false);
        } else {
            setLoadingAttachment(false);
            toastFail(
                res?.data?.result?.MESSAGE?.[0] ||
                t('da_co_loi_xay_ra_khi_lay_thong_tin_chi_tiet_cong_viec')
            );
            checkPermissions(res);
            setIsReloadFiles(false);
        }
    };
    const newGetRefundInfo = async () => {
        const payload = {
            login: userInfo?.login,
            id: +id,
            org_level: 4,
            type: state?.path_name === PATH_ROUTE.businessAwaitReview ? 'rating' : '',
        };
        const res = await apiGetRequestRefundInfo(payload);
        if (res?.data?.result?.RESULT === 'SUCCESS') {
            setDataSource((pre) => ({ ...pre, ...res?.data?.result?.DATA }));
        } else {
            toastFail(
                res?.data?.result?.MESSAGE?.[0] ||
                t('da_co_loi_xay_ra_khi_lay_thong_tin_chi_tiet_cong_viec')
            );
            checkPermissions(res);
        }
    };
    const newGetRequestMessages = async () => {
        const payload = {
            login: userInfo?.login,
            id: +id,
            org_level: 4,
            type: state?.path_name === PATH_ROUTE.businessAwaitReview ? 'rating' : '',
        };
        const res = await apiGetRequestMessages(payload);
        if (res?.data?.result?.RESULT === 'SUCCESS') {
            setLoadingRequestMessages(false);
            setDataSource((pre) => ({ ...pre, messages: res?.data?.result?.DATA }));
            setMessages(res?.data?.result?.DATA);
            setIsReloadFiles(false);
        } else {
            toastFail(
                res?.data?.result?.MESSAGE?.[0] ||
                t('da_co_loi_xay_ra_khi_lay_thong_tin_chi_tiet_cong_viec')
            );
            checkPermissions(res);
            setLoadingRequestMessages(false);
            setIsReloadFiles(false);
        }
    };

    const getGeneralInfo = async () => {
        const payload = {
            login: userInfo?.login,
            id: +id,
            org_level: 4,
            type: '',
        };
        const res = await apiGetRequestGeneralInfo(payload);
        if (res?.data?.result?.RESULT === 'SUCCESS') {
           setDataSource((pre) => ({ ...pre, ...res?.data?.result?.DATA }));
        }
    };
    //
    const setChangeDataCustom = (key, value) => {
        if (key && dataForEdit && changeData) {
            const tempChangeData = changeData;
            const newDataEdit = dataForEdit;
            newDataEdit[key] = value;
            if (key === 'department_id') {
                tempChangeData['user_id'] = null;
                newDataEdit['user_id'] = null;
            }
            if (typeof value === 'object') {
                tempChangeData[key] = value?.id;
            } else {
                tempChangeData[key] = value;
            }
            if (key === 'deadline_date') {
                const date = moment(value).format('DD-MM-YYYY HH:mm:ss');
                tempChangeData[key] = date === 'Invalid date' ? value : date;
            }
        }
    };

    // button action

    //History SLA
    const handleButtonApproveHistorySLA = (id) => {
        setIdSLA(id);
        setKeySLA('action_change_approve_SLA');
    };
    const handleButtonRejectHistorySLA = (id) => {
        setIdSLA(id);
        setKeySLA('action_change_reject_SLA');
    };
    ////////////////

    //
    const handleChangeFile = (data) => {
        const { files, id, errors, fileDefault } = data;
        if (id) {
            setDeleteFileIds([...deleteFileIds, id]);
        }
        if (errors) {
            setFileErrors(errors);
        }
        if (fileDefault?.length > 0) {
            setFileUpload(fileDefault);
        }
    };

    const handleUpdateProgress = () => {
        setValue('request_progress', dataSource?.request_progress || '');
        setOpenUpdateProgressModal(true);
    };

    // const handleChangeProgressFile = (e) => {
    //     const files = Array.from(e.target.files);
    //     setProgressFiles([...progressFiles, ...files]);
    //     e.target.value = null;
    // };

    // const handleRemoveProgressFile = (indexToRemove) => {
    //     const newList = [...progressFiles];
    //     newList.splice(indexToRemove, 1);
    //     setProgressFiles(newList);
    //     if (fileInputProgressRef.current) {
    //         fileInputProgressRef.current.value = null;
    //     }
    // };

    // const handleDropProgressFile = (e) => {
    //     e.preventDefault();
    //     const files = Array.from(e.dataTransfer.files);
    //     if (files.length === 0) return;
    //     setProgressFiles([...progressFiles, ...files]);
    // };

    const onUpdateProgress = async () => {
        // Kiểm tra rỗng trước
        const progressRaw = getValues('request_progress');
        const descRaw = getValues('request_desciption');

        let hasError = false;
        if (progressRaw === undefined || progressRaw === null || progressRaw === '') {
            setError('request_progress', {
                type: 'manual',
                message: 'Vui lòng nhập tiến độ',
            });
            hasError = true;
        }
        // if (!descRaw) {
        //     setError('request_desciption', {
        //         type: 'manual',
        //         message: 'Vui lòng nhập ghi chú',
        //     });
        //     hasError = true;
        // }
        if (hasError) return;

        // Validate các field trong modal (nếu có rule từ resolver)
        const isValid = await trigger(['request_progress', 'request_desciption'], {
            shouldFocus: true,
        });
        if (!isValid) return;

        // Validate thêm cho tiến độ
        let progressNum = Number(progressRaw);
        if (Number.isNaN(progressNum) || progressNum === 0) {
            setError('request_progress', {
                type: 'manual',
                message: 'Tiến độ phải lớn hơn 0',
            });
            return;
        }
        if (progressNum >= 100) {
            setError('request_progress', {
                type: 'manual',
                message: 'Tiến độ phải nhỏ hơn 100',
            });
            return;
        }
        
        // Kiểm tra số chữ số thập phân
        const decimalPart = String(progressRaw).split('.')[1];
        if (decimalPart && decimalPart.length > 2) {
            setError('request_progress', {
                type: 'manual',
                message: 'Tiến độ chỉ được nhập tối đa 2 chữ số thập phân',
            });
            return;
        }
        
        // Làm tròn đến 2 chữ số thập phân
        progressNum = Math.round(progressNum * 100) / 100;
        
        clearErrors('request_progress');
        clearErrors('request_desciption');

        // const formData = new FormData();
        // formData.append('login', userInfo.login);
        // formData.append('id', +id);
        // formData.append('request_progress', progressNum);
        // formData.append('request_desciption', descRaw);
        
        // for (let i = 0; i < progressFiles.length; i++) {
        //     formData.append('attachment_files', progressFiles[i]);
        // }

        const payload = {
            params: {
                data: {
                    request_progress: progressNum,
                    request_desciption: descRaw,
                }
            },
            id: +id,
            login: userInfo.login,
        };

        try {
            const response = await apiUpdateKpiInfo(payload);
            if (response?.data?.result?.RESULT === 'SUCCESS') {
                toastSuccess('Cập nhật tiến độ công việc thành công');
                setDataSource((pre) => ({ ...pre, request_progress: progressNum }));
                // setProgressFiles([]);
                // if (fileInputProgressRef.current) {
                //     fileInputProgressRef.current.value = null;
                // }
            } else {
                toastFail(response?.data?.result?.MESSAGE || 'Cập nhật tiến độ thất bại');
            }
        } catch (error) {
            console.error('[UpdateProgress] error', error);
            toastFail('Cập nhật tiến độ thất bại');
        } finally {
            setOpenUpdateProgressModal(false)
        }
    };

    async function handleDownloadFile(attachmentID) {
        const data = await downloadFileRequest({
            request_id: +id,
            attachment_ids: [attachmentID],
        });
        const result = data?.data?.result;
        if (result?.RESULT == 'SUCCESS' && result?.list_file && result?.list_file.length > 0) {
            result?.list_file.map((item) => {
                // eslint-disable-next-line no-undef
                var a = window.document.createElement('a');
                a.href = 'data:application/octet-stream;base64,' + item?.b64_file;
                a.download = `${item?.file_name}`;
                a.click();
            });
        }
    }

    // Function riêng để update request_text qua API mới
    const handleUpdateRequestText = async () => {
        // Lấy request_text từ form values (ưu tiên), sau đó từ changeData, cuối cùng từ dataSource
        const requestTextFromForm = getValues('request_text');
        const requestTextFromChangeData = changeData?.request_text;
        const requestTextFromDataSource = dataSource?.request_text;

        // Ưu tiên: form values > changeData > dataSource
        const requestTextValue = requestTextFromForm !== undefined && requestTextFromForm !== null
            ? requestTextFromForm
            : (requestTextFromChangeData !== undefined && requestTextFromChangeData !== null
                ? requestTextFromChangeData
                : requestTextFromDataSource || '');

        // Tạo payload cho API /api/v2/common/request.request/action_update
        const payloadWork = {
            data: {
                params: {
                    data: {
                        request_text: requestTextValue,
                    }
                },
                id: id ? +id : null,
                login: userInfo.login,
            },
            key: 'request.request',
            method: 'action_update',
        };

        setIsLoadingGetData(true);
        try {
            const response = await commonApi(payloadWork);
            const { RESULT = '', MESSAGE = '' } = response?.data?.result;
            if (RESULT === 'SUCCESS') {
                toastSuccess(MESSAGE ? MESSAGE : t('chinh_sua_thanh_cong'));
                const fls = fileUpload.filter((val) => !val.id);
                if (fls?.length > 0) {
                    return handleUploadToServer(fls);
                }
                setReload(true);
                reset();
                setIsDisabled(true);
            } else {
                toastFail(MESSAGE ? MESSAGE : t('chinh_sua_thanh_cong'));
            }
        } catch (error) {
            toastFail(
                error?.data?.MESSAGE ? error?.data?.MESSAGE : t('chinh_sua_thanh_cong')
            );
            console.error('error---->', error);
        } finally {
            setDeleteFileIds([]);
            setIsLoadingGetData(false);
        }
    };

    const onClickSave = (params) => {
        if (typeDialog === '' && !visibleDialog && typeDialog !== 'chat') {
            const { fund_lines = [], fund_reason_id } = dataSource;
            const fund_lines_payload = fund_lines.map((e) => {
                const {
                    amount_fund = 0,
                    amount_related_fund = 0,
                    amount_advance = 0,
                    amount_related_advance = 0,
                } = e;
                const ob = {
                    ...e,
                    amount_fund: amount_fund - amount_related_fund,
                    amount_advance: amount_advance - amount_related_advance,
                    fund_center_id: e?.fund_center_id?.id,
                    commitment_group_id: e?.commitment_group_id?.id,
                    fund_id: e?.fund_id?.id,
                };
                return _.omit(ob, ['request']);
            });
            const fund_reason_id_payload = fund_reason_id?.id;
            const payloadWork = {
                request_id: id ? +id : null,
                login: userInfo.login,
                data: {
                    ...changeData,
                    fund_lines: fund_lines_payload,
                    fund_reason_id: fund_reason_id_payload,
                    to_delete_attachment_ids: deleteFileIds,
                    assign_department_id: changeData?.department_id,
                    user_id: changeData?.user_id,
                    // deadline 'YYYY-MM-DD HH:mm:ss'
                    deadline_date: convertDateStringLocalToISOUTC(changeData?.deadline_date),
                    returned_request_ids:
                        returnRequestIds?.length > 0
                            ? returnRequestIds?.filter((item) => item?.id).map((i) => i?.id)
                            : [],
                    urgency_reason: changeData?.urgency_reason || '',
                    project_id: params?.project_id?.id ? Number(params?.project_id?.id) : false,
                },
            };
            // todo
            if (!changeData?.department_id) {
                delete payloadWork.data.assign_department_id;
            }
            if (!changeData?.user_id) {
                delete payloadWork.data.user_id;
            }
            if (!changeData?.deadline_date) {
                delete payloadWork.data.deadline_date;
            }
            if (checkProcessWorkFlow) {
                setTypeDialog('viewFlow');
                setVisibleDialog(true);
                setCheckProcessWorkFlow(false);
                setDataPayload({
                    ...payloadWork,
                    fund_lines: fund_lines_payload,
                    category_id: dataForEdit?.category_id,
                    type_id: dataForEdit?.request_type,
                    attributes:
                        dataForEdit?.attribute_value_ids?.length > 0
                            ? dataForEdit?.attribute_value_ids.map((i) => {
                                return {
                                    attribute_value_id: {
                                        id: i.id,
                                        value: i.id,
                                    },
                                    attribute_id: {
                                        id: i?.attribute?.id,
                                        value: i?.attribute?.id,
                                    },
                                };
                            })
                            : [],
                    assign_department_id: dataForEdit?.assign_department_id?.name
                        ? dataForEdit?.assign_department_id
                        : null,
                    default_urgency: {
                        value:
                            dataForEdit?.default_urgency ||
                            dataSource?.default_urgency.find((val) => val.active === true)?.code ||
                            '1',
                    },
                    default_impact: {
                        value:
                            (!_.isArray(dataForEdit?.default_impact) &&
                                dataForEdit?.default_impact) ||
                            dataForEdit?.default_impact?.find((val) => val?.active === true)
                                ?.code ||
                            '1',
                    },
                    date_assigned:
                        (dataForEdit?.deadline_date !== 'Invalid date' &&
                            dataForEdit?.deadline_date) ||
                        dataSource?.deadline_date
                            ? convertDateStringToLocal(dataSource?.deadline_date)
                            : null,
                    user_id: dataForEdit?.user_id || null,
                });
            } else {
                // G盻絞 function riﾃｪng ﾄ黛ｻ・update request_text qua API m盻嬖
                handleUpdateRequestText();
            }
        }
    };

    const handleUploadToServer = (fileUpload) => {
        if (fileUpload.length > 0) {
            const formDataAttachments = new FormData();
            formDataAttachments.append('login', userInfo.login);
            formDataAttachments.append('request_id', id ? id : null);
            formDataAttachments.append('request_action', 'original');
            for (let i = 0; i < fileUpload.length; i++) {
                formDataAttachments.append('file', fileUpload[i]);
            }
            setIsLoadingGetData(true);
            uploadFileApi(formDataAttachments)
                .then((res) => {
                    const { RESULT = '', MESSAGE = '' } = res?.data?.result;
                    if (RESULT === 'SUCCESS') {
                        toastSuccess(MESSAGE ? MESSAGE : t('gui_file_thanh_cong'));
                    } else {
                        toastFail(MESSAGE ? MESSAGE : t('da_co_loi_xay_ra_khi_gui_file'));
                    }
                })
                .catch((error) => {
                    toastFail(
                        error?.data?.MESSAGE
                            ? error?.data?.MESSAGE
                            : t('da_co_loi_xay_ra_khi_gui_file')
                    );
                    console.error(error, '<---error');
                })
                .finally(() => {
                    setReload(true);
                    setFileUpload([]);
                    setFileErrors([]);
                    reset();
                    setIsDisabled(true);
                    setIsLoadingGetData(false);
                });
        }
    };

    const getDeadLineRequest = (params) => {
        const { department_id, default_urgency } = params;
        dispatch(
            getDeadline({
                login: userInfo?.login,
                category_id: dataSource?.category_id?.id,
                type_id: dataSource?.request_type?.id,
                default_urgency: default_urgency || dataForEdit?.default_urgency || '1',
                assign_department: department_id ? department_id : dataForEdit?.department_id?.id,
                attribute_ids: dataSource?.attribute_value_ids?.map((i) => i.attribute?.id),
                attribute_value_ids: dataSource?.attribute_value_ids?.map((i) => i.id),
                date_created: convertDateStringLocalToISOUTC(
                    moment(Date().now).format('DD-MM-YYYY HH:mm:ss')
                ),
            })
        );
    };
    const isEdit = id && isDisabled ? true : false;

    const addFollowerRef = useRef();
    const showListUser = () => {
        addFollowerRef.current.handleClickItem('views-follower');
    };

    const closeDialog = (type) => {
        setDataPayload(null);
        setVisibleDialog(false);
        setTypeDialog('');
    };

    useEffect(() => {
        const title = dataSource?.name_request
            ? `${dataSource?.root_request_id?.name}- ${dataSource?.name_request}`
            : '';
        changeDocumentTitle(title);
    }, [dataSource]);

    // Reset initial data loaded khi id thay đổi
    useEffect(() => {
        setInitialDataLoaded(false);
    }, [id]);

    // Check creator before deciding to open password dialog (when required)
    useEffect(() => {
        if (params?.required) {
            const payload = {
                data: {
                    login: userInfo?.login,
                    id: id
                },
                key: 'request.request',
                method: 'check_request_creator',
            };
            commonApi(payload)
                .then((res) => {
                    const { RESULT = '', STATUS_CODE = '', DATA = false } = res?.data?.result || {};
                    if (RESULT === 'SUCCESS' && STATUS_CODE === '00' && DATA === true) {
                        setOpenDialogPassword(false);
                    } else {
                        setOpenDialogPassword(true);
                    }
                })
                .catch(() => {
                    setOpenDialogPassword(true);
                })
                .finally(() => {
                    setCheckedCreator(true);
                });
        } else {
            setCheckedCreator(true);
        }
    }, [id, params?.required]);

    // Load data lần đầu khi vào trang detail
    useEffect(() => {
        if (id && !openDialogPassword && (!params?.required || checkedCreator) && !initialDataLoaded) {
            getRequestSubtask();
            getRequestAdditionalRequest();
            newGetDetailV2();
            newGetViewTab();
            getRequestOfferChanges();
            newGetRefundInfo();
            newGetFileAttachments();
            setLoadingRequestMessages(true);
            newGetRequestMessages();
            setInitialDataLoaded(true);
        }
    }, [id, openDialogPassword, checkedCreator]);

    // Chỉ reload khi có sự thay đổi từ các action
    useEffect(() => {
        if (reload && id) {
            dispatch(actionResetWorkStart());
            getRequestSubtask();
            getRequestAdditionalRequest();
            newGetDetailV2();
            newGetViewTab();
            getRequestOfferChanges();
            newGetRefundInfo();
            newGetFileAttachments();
            setLoadingRequestMessages(true);
            newGetRequestMessages();
            getGeneralInfo();
            setReload(false);
        }
    }, [reload]);

    useEffect(() => {
        if (errors && Object.keys(errors)?.length > 0) {
            setCheckProcessWorkFlow(false);
        }
    }, [errors]);

    useEffect(() => {
        // set validate for news field
        setValue('isShowReasonUrgency', isShowReasonUrgency);
    }, [isShowReasonUrgency]);

    useEffect(() => {
        if (isReloadFiles) {
            newGetFileAttachments();
            newGetRequestMessages();
        }
    }, [isReloadFiles]);

    useEffect(() => {
        if (checkProcessWorkFlow && isEdit) {
            setTypeDialog('viewFlow');
            setVisibleDialog(true);
            setCheckProcessWorkFlow(false);
            const { fund_lines = [], fund_reason_id } = dataSource;
            const fund_lines_payload = fund_lines.map((e) => {
                const {
                    amount_fund = 0,
                    amount_related_fund = 0,
                    amount_advance = 0,
                    amount_related_advance = 0,
                } = e;
                const ob = {
                    ...e,
                    amount_fund: amount_fund - amount_related_fund,
                    amount_advance: amount_advance - amount_related_advance,
                    fund_center_id: e?.fund_center_id?.id,
                    commitment_group_id: e?.commitment_group_id?.id,
                    fund_id: e?.fund_id?.id,
                };
                return _.omit(ob, ['request']);
            });
            setDataPayload({
                ...dataSource,
                fund_lines: fund_lines_payload,
                type_id: dataSource?.request_type,
                attributes:
                    dataSource?.attribute_value_ids?.length > 0
                        ? dataSource?.attribute_value_ids.map((i) => {
                            return {
                                attribute_value_id: {
                                    id: i.id,
                                    value: i.id,
                                },
                                attribute_id: {
                                    id: i?.attribute?.id,
                                    value: i?.attribute?.id,
                                },
                            };
                        })
                        : [],
                assign_department_id: dataSource?.assign_department_id?.name
                    ? dataSource?.assign_department_id
                    : null,
                default_urgency: {
                    value:
                        dataSource?.default_urgency?.length > 0
                            ? dataSource?.default_urgency.find((val) => val.active === true).code
                            : '1',
                },
                default_impact: {
                    value:
                        dataSource?.default_impact?.length > 0
                            ? dataSource?.default_impact.find((val) => val.active === true).code
                            : '1',
                },
                date_assigned: dataSource?.deadline_date
                    ? convertDateStringToLocal(dataSource?.deadline_date)
                    : null,
            });
        }
    }, [checkProcessWorkFlow]);


    const onCloseDialogPassword = () => {
        history.push(PATH_ROUTE.businessCompleted);
    };

    const handleChangePasswordPassword = async () => {
        if(!enterPassword.value) {
            setEnterPassword({ ...enterPassword, error: 'Mật khẩu không được để trống' });
            return;
        }
        // Gọi lại API mỗi lần click "Xem"
        await newGetDetailV2();
    };

    return (
        <PageComponent
            showAll
            onClickSave={onClickSave}
            handleSubmit={handleSubmit}
            showFotter={false}
            paddingX={'0 60px 100px 60px'}
        >
            <LoadingHelper
                openDialog={isLoadingGetData || workStatus?.isLoading || loadingGetDetail}
                onCloseDialog={() => setIsLoadingGetData(false)}
            />
            {typeDialog == 'viewFlow' && (
                <ViewFlowProcess
                    openDialog={visibleDialog}
                    closeDialog={closeDialog}
                    typeDialog={typeDialog}
                    dataPayload={dataPayload}
                />
            )}
            {
                openDialogPassword ? <></>
                    :
                    <Box>
                        <Box className={classes.root}>
                            <Box>
                                <HeaderDetail
                                    control={control}
                                    id={id}
                                    dataSource={dataSource}
                                    setReload={setReload}
                                    addFollowerRef={addFollowerRef}
                                    setCheckProcessWorkFlow={setCheckProcessWorkFlow}
                                    isEdit={isEdit}
                                    loading={loadingGetDetail}
                                    listActions={buttons}
                                    setTypeDialog={setTypeDialog}
                                    setVisibleDialog={setVisibleDialog}
                                    handleUpdateProgress={handleUpdateProgress}
                                    viewData={viewData}
                                />
                            </Box>
                            <Grid container spacing={6} style={{ marginTop: 24 }}>
                                <Grid item xs={8}>
                                    <Box>
                                        <CollapseTaskComponent
                                            title={t('thong_tin_chung')}
                                            defaultShow={true}
                                            actionsRight
                                        >
                                            {!isEdit ? (
                                                <>
                                                    <Infomation
                                                        dataSource={dataSource}
                                                        control={control}
                                                        setChangeDataCustom={setChangeDataCustom}
                                                        errors={errors}
                                                        isDisabled={isDisabled}
                                                        getDeadLineRequest={getDeadLineRequest}
                                                        setValue={setValue}
                                                        dataReturnProfile={dataSource}
                                                        setDataForEdit={setDataForEdit}
                                                        getValues={getValues}
                                                    />
                                                    {/* <Box style={{ marginTop: 24, marginBottom: 24 }}>
                                                        <UrgencyImpact
                                                            dataSource={dataSource}
                                                            setChangeDataCustom={setChangeDataCustom}
                                                            isDisabled={isDisabled}
                                                            id={id}
                                                            getDeadLineRequest={getDeadLineRequest}
                                                            control={control}
                                                            errors={errors}
                                                            setIsShow={setIsShowReasonUrgency}
                                                            isShow={isShowReasonUrgency}
                                                        />
                                                    </Box> */}
                                                </>
                                            ) : (
                                                <InfomationForView
                                                    dataSource={dataSource}
                                                    setDataSource={setDataSource}
                                                />
                                            )}
                                        </CollapseTaskComponent>
                                        {/* Kế hoạch */}
                                        {(dataSource?.yearly_period_id?.id || dataSource?.monthly_period_id?.id || dataSource?.report_period_id?.id || dataSource?.kpi_id?.id) ? (
                                            <div className={classes.otherInfoContainer} style={{ marginTop: 16 }}>
                                                <CollapseTaskComponent title='Kế hoạch' defaultShow={true}>
                                                    <Box>
                                                        <Grid container spacing={2}>
                                                            {dataSource?.yearly_period_id?.description && (
                                                                <Grid item xs={12} md={4} style={{ padding: '12px 8px' }}>
                                                                    <Box className={classes.containerItem}>
                                                                        <Typography className={classes.titleItem}>Kỳ năm</Typography>
                                                                        <p className={classes.valueItem}>{dataSource.yearly_period_id.description}</p>
                                                                    </Box>
                                                                </Grid>
                                                            )}
                                                            {dataSource?.monthly_period_id?.description && (
                                                                <Grid item xs={12} md={4} style={{ padding: '12px 8px' }}>
                                                                    <Box className={classes.containerItem}>
                                                                        <Typography className={classes.titleItem}>Kỳ kế hoạch</Typography>
                                                                        <p className={classes.valueItem}>{dataSource.monthly_period_id.description}</p>
                                                                    </Box>
                                                                </Grid>
                                                            )}
                                                            {dataSource?.report_period_id?.description && (
                                                                <Grid item xs={12} md={4} style={{ padding: '12px 8px' }}>
                                                                    <Box className={classes.containerItem}>
                                                                        <Typography className={classes.titleItem}>Kỳ báo cáo</Typography>
                                                                        <p className={classes.valueItem}>{dataSource.report_period_id.description}</p>
                                                                    </Box>
                                                                </Grid>
                                                            )}
                                                            {dataSource?.kpi_id?.name && (
                                                                <Grid item xs={12} md={4} style={{ padding: '12px 8px' }}>
                                                                    <Box className={classes.containerItem}>
                                                                        <Typography className={classes.titleItem}>Chỉ tiêu (KPI)</Typography>
                                                                        <p className={classes.valueItem}>{dataSource.kpi_id.name}</p>
                                                                    </Box>
                                                                </Grid>
                                                            )}
                                                        </Grid>
                                                    </Box>
                                                </CollapseTaskComponent>
                                            </div>
                                        ) : null}
                                        {
                                            dataSource?.type?.code == 'cms' && dataSource?.fund_lines?.length > 0 ?
                                                <div className={classes.otherInfoContainer}>
                                                    <CollapseTaskComponent title='Thông tin khác' defaultShow={true}>
                                                        <OtherInfo dataSource={dataSource} />
                                                    </CollapseTaskComponent>
                                                </div>
                                                : null
                                        }
                                    </Box>
                                    <Box bgcolor='#FFFFFF' borderRadius='10px' pb={3} pt={3}>
                                        {loadingTab && (
                                            <div
                                                style={{
                                                    display: 'flex',
                                                    alignItems: 'center',
                                                    justifyContent: 'center',
                                                    // minHeight: 500,
                                                }}
                                            >
                                                <CircularProgress />
                                            </div>
                                        )}
                                        {tabs && tabs?.length > 0 && !loadingTab ? (
                                            <Tabs
                                                showListUser={showListUser}
                                                dataSource={dataSource}
                                                tabs={tabs}
                                                handleButtonApproveHistorySLA={handleButtonApproveHistorySLA}
                                                handleButtonRejectHistorySLA={handleButtonRejectHistorySLA}
                                                control={control}
                                                setValue={setValue}
                                                isDisabled={!isDisabled}
                                                attachments={dataSource?.attachments}
                                                errors={errors}
                                                handleChangeFile={handleChangeFile}
                                                setDataForEdit={setDataForEdit}
                                                dataForEdit={dataForEdit}
                                                setChangeDataCustom={setChangeDataCustom}
                                                setReload={setReload}
                                                handleDownloadFile={handleDownloadFile}
                                                fileUpload={fileUpload}
                                                setReturnRequestIds={setReturnRequestIds}
                                                returnRequestIds={returnRequestIds}
                                                ref={TabRef}
                                                selectHistoryTab={params && params?.redirectSummary ? true : false}
                                                setTypeDialog={setTypeDialog}
                                                deleteFileIds={deleteFileIds}
                                                setIsReloadFiles={setIsReloadFiles}
                                                filesProgessing={filesProgessing}
                                                isReloadFiles={isReloadFiles}
                                                messages={messages}
                                                isCheckProfilePage={isCheckProfilePage}
                                                setDataSource={setDataSource}
                                                loadingSubtask={loadingSubtask}
                                                loadingAdditionalRequest={loadingAdditionalRequest}
                                                loadingAttachment={loadingAttachment}
                                                loadingRequestMessages={loadingRequestMessages}
                                                state={state}
                                                setVisibleDialog={setVisibleDialog}
                                            />
                                        ) : undefined}
                                    </Box>
                                </Grid>
                                <Grid item xs={4}>
                                    <Box>
                                        {/* <CollapseTaskComponent
                                            title={'Thông tin bổ sung'}
                                            defaultShow={true}
                                            actionsRight
                                        > */}
                                        <AdditionalInfo
                                            dataSource={dataSource}
                                            setDataSource={setDataSource}
                                            handleUpdateProgress={handleUpdateProgress}
                                            requestProgress={dataSource?.request_progress || 0}
                                            viewData={viewData} />
                                        {/* </CollapseTaskComponent> */}
                                    </Box>
                                </Grid>
                            </Grid>

                            {isViewsLastApprove ? (
                                <Box bgcolor='#FFFFFF' borderRadius='10px' py={1} px={2} mb={2}>
                                    <CollapseTaskComponent
                                        title={t('noi_dung_phe_duyet')}
                                        defaultShow={true}
                                        actionsRight
                                    >
                                        <ResultDoneComponent
                                            processWork={dataSource?.last_approval_request}
                                            isParent={isParent}
                                            handleDownloadFile={handleDownloadFile}
                                        />
                                    </CollapseTaskComponent>
                                </Box>
                            ) : null}
                        </Box>
                        <Footer
                            idSLA={idSLA}
                            keySLA={keySLA}
                            setIsDisabled={setIsDisabled}
                            isDisabled={isDisabled}
                            listActions={buttons}
                            setReload={setReload}
                            dataSource={dataSource}
                            control={control}
                            visibleDialog={visibleDialog}
                            typeDialog={typeDialog}
                            setTypeDialog={setTypeDialog}
                            setVisibleDialog={setVisibleDialog}
                            wfPrivate={wfPrivate}
                            handleUploadToServer={handleUploadToServer}
                            isCheckProfilePage={isCheckProfilePage}
                            // add loading for action
                            setLoadingAction={setIsLoadingGetData}
                            setKeySLA={setKeySLA}
                            loadingTab={loadingTab}
                            getValues={getValues}
                            setValue={setValue}
                            objectiveData={objectiveData}
                        />
                    </Box>
            }
            <CommonDialog
                open={openDialogPassword}
                onClose={() => {}}
                maxWidth='xs'
                title={''}
                primaryButton={{
                    text: 'Xem',
                    variant: 'fill',
                    onClick: handleChangePasswordPassword,
                    disabled: false,
                    width: 160
                }}
                secondaryButton={{
                    text: t('huy'),
                    variant: 'outline',
                    onClick: onCloseDialogPassword,
                    disabled: false,
                    width: 160
                }}
                contentPadding='0px 24px 10px 24px'
                showCloseButton={false}
            >
                <div className={classes.changePassword}>
                    <img src={icons.iconChangePassword} width={104} height={104} />
                    <p className='titleChangePassword'>Thông báo</p>
                    <p className='subTitleChangePassword'>Bạn đang xem thông tin quan trọng.
                        Vui lòng nhập mật khẩu đăng nhập để xem tiếp</p>
                    <TextField
                        type={INPUT_TYPE.PASSWORD}
                        showClear={false}
                        label={''}
                        placeholder="Nhập mật khẩu"
                        onChange={(val) => {
                            setEnterPassword({ ...enterPassword, value: val, error: '' });
                        }}
                        value={enterPassword.value || ''}
                        customWidth={'100%'}
                        height={44}
                        iconLeft={icons.key}
                        iconRight={icons.eyeClosed}
                        error={enterPassword.error}
                    />
                </div>

            </CommonDialog>

            {/* Dialog cập nhật tiến độ */}
            <CommonDialog
                open={openUpdateProgressModal}
                onClose={() => setOpenUpdateProgressModal(false)}
                nameDialog="Cập nhật tiến độ"
                title=""
                maxWidth="sm"
                paddingTitle="16px 16px 0 16px"
                contentPadding="20px"
                actionsPadding="0 20px 20px 20px"
                titleStyle={{ margin: "20px 0 10px 0" }}
                primaryButton={{
                    text: "Cập nhật",
                    variant: 'contained',
                    disabled: false,
                    onClick: onUpdateProgress,
                    width: 180
                }}
                secondaryButton={{
                    text: "Huỷ",
                    variant: "outline",
                    onClick: () => setOpenUpdateProgressModal(false),
                    width: "180px",
                }}
            >
                <Box
                    style={{
                        display: 'flex',
                        flexDirection: 'column',
                        gap: '8px',
                    }}
                >
                    <TextFieldDefault
                        title='Tiến độ công việc (%)'
                        control={control}
                        name='request_progress'
                        type='number'
                        labelMarginBottom={12}
                        customTitleStyle={{
                            fontWeight: 500,
                            color: '#151515',
                            fontSize: 14,
                        }}
                        textFieldStyle={{
                            border: '1px solid #E3E3E3',
                            borderRadius: 8,
                            padding: '1px 12px',
                        }}
                        titleWrapperStyle={{ marginBottom: 8 }}
                        error={errors?.request_progress || null}
                        placeholder='Nhập tiến độ công việc'
                        require
                        rules={{
                            min: { value: 0},
                            max: { value: 100}
                        }}
                    />

                    <TextFieldDefault
                        title='Ghi chú'
                        control={control}
                        name='request_desciption'
                        labelMarginBottom={12}
                        customTitleStyle={{
                            fontWeight: 500,
                            color: '#151515',
                            fontSize: 14,
                        }}
                        textFieldStyle={{
                            border: '1px solid #E3E3E3',
                            borderRadius: 8,
                            padding: '1px 12px',
                        }}
                        titleWrapperStyle={{ marginBottom: 8 }}
                        error={errors?.request_desciption || null}
                        placeholder='Nội dung'
                        multiline
                        rows={4}
                    />

                    {/*<Box>*/}
                    {/*    <Box style={{ fontWeight: 500, color: '#151515', fontSize: 14, marginBottom: 8 }}>File đính kèm</Box>*/}
                    {/*    <input*/}
                    {/*        style={{ display: 'none' }}*/}
                    {/*        type='file'*/}
                    {/*        multiple*/}
                    {/*        onChange={handleChangeProgressFile}*/}
                    {/*        id='progress-file-input'*/}
                    {/*        ref={fileInputProgressRef}*/}
                    {/*    />*/}
                    {/*    <Box*/}
                    {/*        onDrop={handleDropProgressFile}*/}
                    {/*        onDragOver={(e) => e.preventDefault()}*/}
                    {/*        style={{*/}
                    {/*            display: 'flex',*/}
                    {/*            flexDirection: 'column',*/}
                    {/*            alignItems: 'center',*/}
                    {/*            padding: '20px 16px',*/}
                    {/*            gap: 8,*/}
                    {/*            width: '100%',*/}
                    {/*            height: 105,*/}
                    {/*            background: '#F6F6F6',*/}
                    {/*            borderRadius: 12,*/}
                    {/*            cursor: 'pointer',*/}
                    {/*        }}*/}
                    {/*        onClick={() => document.getElementById('progress-file-input').click()}*/}
                    {/*    >*/}
                    {/*        <svg width="39" height="39" viewBox="0 0 39 39" fill="none" xmlns="http://www.w3.org/2000/svg">*/}
                    {/*            <path d="M23.9108 9.16974L23.2419 9.91303L23.2419 9.91303L23.9108 9.16974ZM29.0572 13.8015L28.3883 14.5448L28.3883 14.5448L29.0572 13.8015ZM32.0502 17.1003L31.1367 17.5072L31.1367 17.5072L32.0502 17.1003ZM8.02304 30.977L8.73015 30.2698L8.73015 30.2698L8.02304 30.977ZM30.977 30.977L30.2698 30.2698L30.2698 30.2698L30.977 30.977ZM22.1 32.5V31.5H16.9V32.5V33.5H22.1V32.5ZM6.5 22.1H7.5V16.9H6.5H5.5V22.1H6.5ZM32.5 21.5318H31.5V22.1H32.5H33.5V21.5318H32.5ZM23.9108 9.16974L23.2419 9.91303L28.3883 14.5448L29.0572 13.8015L29.7262 13.0582L24.5798 8.42645L23.9108 9.16974ZM32.5 21.5318H33.5C33.5 19.3391 33.5202 17.943 32.9637 16.6935L32.0502 17.1003L31.1367 17.5072C31.4798 18.2776 31.5 19.1625 31.5 21.5318H32.5ZM29.0572 13.8015L28.3883 14.5448C30.1494 16.1298 30.7936 16.7367 31.1367 17.5072L32.0502 17.1003L32.9637 16.6935C32.4072 15.444 31.356 14.525 29.7262 13.0582L29.0572 13.8015ZM16.9387 6.5V7.5C18.997 7.5 19.7674 7.51544 20.4537 7.77879L20.812 6.84517L21.1703 5.91155C20.0575 5.48456 18.8455 5.5 16.9387 5.5V6.5ZM23.9108 9.16974L24.5798 8.42645C23.1694 7.15709 22.2828 6.33849 21.1703 5.91155L20.812 6.84517L20.4537 7.77879C21.1402 8.0422 21.7198 8.5432 23.2419 9.91303L23.9108 9.16974ZM16.9 32.5V31.5C14.4204 31.5 12.6613 31.4979 11.3274 31.3185C10.0223 31.1431 9.27491 30.8146 8.73015 30.2698L8.02304 30.977L7.31594 31.6841C8.29423 32.6624 9.53402 33.0954 11.0609 33.3007C12.5591 33.5021 14.477 33.5 16.9 33.5V32.5ZM6.5 22.1H5.5C5.5 24.523 5.49788 26.4409 5.6993 27.9391C5.90459 29.466 6.33765 30.7058 7.31594 31.6841L8.02304 30.977L8.73015 30.2698C8.1854 29.7251 7.85694 28.9777 7.68146 27.6726C7.50212 26.3387 7.5 24.5796 7.5 22.1H6.5ZM22.1 32.5V33.5C24.523 33.5 26.4409 33.5021 27.9391 33.3007C29.466 33.0954 30.7058 32.6624 31.6841 31.6841L30.977 30.977L30.2698 30.2698C29.7251 30.8146 28.9777 31.1431 27.6726 31.3185C26.3387 31.4979 24.5796 31.5 22.1 31.5V32.5ZM32.5 22.1H31.5C31.5 24.5796 31.4979 26.3387 31.3185 27.6726C31.1431 28.9777 30.8146 29.7251 30.2698 30.2698L30.977 30.977L31.6841 31.6841C32.6624 30.7058 33.0954 29.466 33.3007 27.9391C33.5021 26.4409 33.5 24.523 33.5 22.1H32.5ZM6.5 16.9H7.5C7.5 14.4204 7.50212 12.6613 7.68146 11.3274C7.85694 10.0223 8.1854 9.2749 8.73015 8.73015L8.02304 8.02304L7.31594 7.31594C6.33765 8.29423 5.90459 9.53402 5.6993 11.0609C5.49788 12.5591 5.5 14.477 5.5 16.9H6.5ZM16.9387 6.5V5.5C14.5027 5.5 12.5755 5.49789 11.0712 5.69922C9.53895 5.90429 8.29501 6.33687 7.31594 7.31594L8.02304 8.02304L8.73015 8.73015C9.27413 8.18618 10.0238 7.85723 11.3365 7.68154C12.6772 7.50211 14.4463 7.5 16.9387 7.5V6.5Z" fill="#7C8694"/>*/}
                    {/*            <path d="M20.8008 7.15039V10.4004C20.8008 13.4645 20.8008 14.9966 21.7527 15.9485C22.7046 16.9004 24.2367 16.9004 27.3008 16.9004H32.5008" stroke="#7C8694" stroke-width="2"/>*/}
                    {/*            <ellipse cx="25.9992" cy="22.7498" rx="1.3" ry="1.95" fill="#7C8694"/>*/}
                    {/*            <path d="M15.5996 26.6504C17.9613 28.2248 21.038 28.2248 23.3996 26.6504" stroke="#7C8694" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>*/}
                    {/*            <ellipse cx="12.9992" cy="22.7498" rx="1.3" ry="1.95" fill="#7C8694"/>*/}
                    {/*        </svg>*/}

                    {/*        <Box style={{ display: 'flex', gap: 4 }}>*/}
                    {/*            <span style={{ fontSize: 12, fontWeight: 400, color: '#151515' }}>Kéo thả file đính kèm hoặc</span>*/}
                    {/*            <span style={{ fontSize: 12, fontWeight: 400, color: '#005FAF' }}>Tải lên</span>*/}
                    {/*        </Box>*/}
                    {/*    </Box>*/}
                    {/*    {progressFiles.length > 0 && (*/}
                    {/*        <Box style={{ marginTop: 12, display: 'flex', flexDirection: 'column', gap: 8 }}>*/}
                    {/*            {progressFiles.map((file, index) => (*/}
                    {/*                <Box key={index} style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '8px 12px', background: '#F6F6F6', borderRadius: 8 }}>*/}
                    {/*                    <span style={{ flex: 1, fontSize: 14, color: '#151515', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{file.name}</span>*/}
                    {/*                    <img src={icons.iconClose2} alt='remove' style={{ cursor: 'pointer', width: 16, height: 16 }} onClick={() => handleRemoveProgressFile(index)} />*/}
                    {/*                </Box>*/}
                    {/*            ))}*/}
                    {/*        </Box>*/}
                    {/*    )}*/}
                    {/*</Box>*/}
                </Box>
            </CommonDialog>
        </PageComponent>
    );
}

// NewCreateProFile.propTypes = {
//   onClickSave: PropTypes.func,
// };

export default Detail;
