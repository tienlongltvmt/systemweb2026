import ButtonOutLine from '@commons/Button/ButtomOutline';
import ButtonContainer from '@commons/Button/ButtonContainer';
import { getTokenAzure, getUserInfoAruze, setTemplate } from '@commons/storage';
import TextFieldDefault from '@commons/TextFieldDefault';
import {
    checkUserCreateCanChangeDeadlineTask,
    getUserLoginForUrl,
    toastFail,
    toastSuccess,
} from '@commons/utils';
import { PATH_ROUTE } from '@constants/pathRoute';
import { actionSaveTemplate, convertDateStringLocalToISOUTC } from '@constants/shared';
import { stateTask } from '@constants/utils';
import { LoadingHelper } from '@helpers/';
import { ApproveSLADialog, ChangeTimeWorkComplete } from '@helpers/CommonDialog';
import { Box, Checkbox, CircularProgress, FormControlLabel } from '@material-ui/core';
import { actionCommonRequest } from '@services/actions/common';
import { approveSLA, infoSLA } from '@services/actions/SLA';
import { cloneWork, getRequestDeparmentAction, workStart } from '@services/actions/work';
import { actionResetWorkflow } from '@services/actions/workflow';
import { commonApi } from '@services/apis/common';
import { approveSLAApi, infoSLAApi } from '@services/apis/SLA';
import { bypassRejectionApi, getWorkStartApi } from '@services/apis/work';
import { API_V2_REQUEST } from '@services/types/apiEndPoint';
import axios from 'axios';
import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useHistory, useParams, useLocation } from 'react-router';
import queryString from 'query-string';
import ApprovedChangeSLAComponent from './DialogHandle/ApprovedChangeSLAComponent';
import ApproveWorkDialogComponent from './DialogHandle/ApproveWorkDialogComponent';
import CancelDialogComponent from './DialogHandle/CancelDialogComponent';
import ChangeSLADialogComponent from './DialogHandle/ChangeSLADialogComponent';
import ConfirmDoneDiaLogComponent from './DialogHandle/ConfirmDoneDiaLogComponent';
import DoneWorkDialogComponent from './DialogHandle/DoneWorkDialogComponent';
import ExportTemplateDialog from './DialogHandle/ExportTemplateDialog';
import InviteRatingDialogComponent from './DialogHandle/InviteRatingDialogComponent';
import NotiSuccessSendRequest from './DialogHandle/NotiSuccessSendRequest';
import PrivatePublicDialog from './DialogHandle/PrivatePublicDialog/PrivatePublicDialog';
import ReassignDialogComponent from './DialogHandle/ReassignDialogComponent';
import RefuseWorkDialogComponent from './DialogHandle/RefuseWorkDialogComponent';
import RejectApproveDialogComponent from './DialogHandle/RejectApproveDialogComponent';
import RejectChangeSLAComponent from './DialogHandle/RejectChangeSLAComponent';
import RejectDialogComponent from './DialogHandle/RejectDialogComponent';
import RejectDoneDialogComponent from './DialogHandle/RejectDoneDialogComponent';
import UploadFileRootDialog from './DialogHandle/UploadFileRootDialog';
import WaitDoneDialogComponent from './DialogHandle/WaitDoneDialogComponent';
import WorkRate from './DialogHandle/WorkRate';
import * as taskActions from '@actions/task';
import useStyles from './styles';
import ApproveProfileDialog from './DialogHandle/ApproveProfileDialog';
import NotApproveProfileDialog from './DialogHandle/NotApproveProfileDialog';
import SaveProfileDialog from './DialogHandle/SaveProfileDialog';
import RefuseAfterApproveDialog from './DialogHandle/RefuseAfterApproveDialog';
import { useGetWindowSize } from '@hook/useGetWindowSize';
import { useTranslation } from 'react-i18next';
import html2canvas from 'html2canvas';
import jsPDF from 'jspdf';
import Button from '@newCommon/Button';
import borderCheckBox from '@assets/icon/borderCheckBox.svg';
import iconChecked from '@assets/icon/iconChecked.svg';

const Footer = (props) => {
    // class style
    const classes = useStyles();
    // props state
    const {
        idSLA,
        keySLA,
        setReload,
        setIsDisabled,
        isDisabled,
        listActions,
        control,
        dataSource,
        setTypeDialog,
        setVisibleDialog,
        visibleDialog,
        typeDialog,
        wfPrivate,
        isCheckProfilePage,
        handleUploadToServer,
        setLoadingAction,
        setKeySLA,
        loadingTab,
        getValues,
        setValue,
        objectiveData,
    } = props;
    const { t } = useTranslation();
    const workFlowStatus = useSelector((s) => s.workFlow.status);
    const statusWork = useSelector((s) => s.work.status);
    const [nameTemplate, setNameTemplate] = useState('');
    const [currentId, setCurrentId] = useState('');
    const [InfoSLA, setInfoSLA] = useState(null);
    const [department, setDepartment] = React.useState([]);
    const [isLoading, setIsLoading] = useState(false);
    const [isSaveTemplate, setIsSaveTemplate] = useState(false);
    // id detail
    const { id } = useParams();
    const userInfoAruze = getUserInfoAruze();
    const dispatch = useDispatch();
    const history = useHistory();
    const location = useLocation();

    const [btnName, setBtnName] = useState('');

    //Action
    const handleCreateNewTemplate = async () => {
        if (!nameTemplate) {
            return toastFail(t('chua_nhap_ten_bieu_mau'));
        }
        setTemplate(dataSource?.type?.code, {
            value: id,
            label: nameTemplate,
        });
        actionSaveTemplate({
            login: userInfoAruze.login,
            params: {
                request_id: +id,
                name: nameTemplate,
            },
        }, () => setIsSaveTemplate(false));
        setValue('name_clone', '');
        setNameTemplate('');
    };

    const handSave = (e) => {
        console.log('save');
    };
    const closeDialog = (action) => {
        setVisibleDialog(false);
        setTypeDialog('');
        setCurrentId('');
        setKeySLA('');
        if (action === 'adjust_sla') {
            return openDialog(action);
        }
        // Chỉ reload khi action === true (thành công) - không reload khi click "Hủy" (action = undefined)
        if (action === true && id) {
            setReload(true);
        }
    };

    const openDialog = (key, name) => {
        setBtnName(name);
        setVisibleDialog(true);
        setTypeDialog(key);
        setCurrentId(id);
        if (key === 'rating' || key === 'confirmCompleted') {
            getListRequestDeparment();
        }
        if (key === 'approveSLA' || key === 'changeTimeComplete') {
            getInfoSLA(id);
        }
    };

    const handleReceiveWork = (id) => {
        if (isLoading) return;
        if (id && id !== '') {
            setIsLoading(true);
            const payload = {
                login: userInfoAruze?.login,
                request_ids: [+id],
            };
            getWorkStartApi(payload)
                .then((res) => {
                    const { DATA } = res?.data?.result;
                    const { notify_to_create_subtask } = DATA;
                    if (res?.data?.result?.RESULT === 'SUCCESS') {
                        toastSuccess(res?.data?.result?.MESSAGE);
                        if (notify_to_create_subtask) {
                            openDialog('not_workflow_start_request', id);
                        }
                    } else {
                        toastFail(res?.data?.result?.reason);
                    }
                })
                .catch((err) => toastFail(t('gui_ho_so_khong_thanh_cong')))
                .finally(() => {
                    setReload(true);
                    setIsLoading(false);
                });
        }
    };

    //
    useEffect(() => {
        const { isNotiCreateSubTask } = workFlowStatus;
        if (isNotiCreateSubTask) {
            openDialog('not_workflow_start_request', id);
            dispatch(actionResetWorkflow());
        }
    }, [workFlowStatus]);
    //
    const getListRequestDeparment = () => {
        dispatch(
            getRequestDeparmentAction({ login: userInfoAruze.login, request_id: id ? +id : null })
        );
    };

    const getInfoSLA = (id) => {
        infoSLAApi;
        dispatch(
            infoSLA({
                login: userInfoAruze?.login,
                request_id: +id,
            })
        );
        infoSLAApi({
            login: userInfoAruze?.login,
            request_id: +id,
        }).then((res) => {
            if (res.data.result.RESULT === 'SUCCESS') {
                const sla = res.data.result.clone_request;
                setInfoSLA(sla);
            }
        });
    };

    const handleActionsWork = (key, name) => {
        switch (key) {
            case 'action_refuse':
            case 'action_wait_done':
            case 'action_reassign':
            case 'action_reject':
            case 'confirm_done':
            case 'reject_done':
            case 'invite_rating':
            case 'personal_reviews':
            case 'approveSLA':
            case 'changeTimeComplete':
            case 'updateResult':
            case 'expertise':
            case 'action_cancel':
            case 'completed10':
            case 'department_reviews':
            case 'action_execute_done':
            case 'action_reject_approve':
            case 'adjust_sla':
            case 'action_change_approve_SLA':
            case 'action_change_reject_SLA':
            // Public, private work
            case 'action_make_private':
            case 'action_un_private':
            //
            case 'download_report':
            case 'add_file_attachments':
            case 'approve_profile':
            case 'action_save_request_request':
            case 'action_refuse_request_request':
            case 'action_refuse_after_approved_request_request':
            case 'action_approved_request_request':
                return openDialog(key);
            case 'action_done':
                return openDialog(key, name);
            case 'start_request_receipt':
            case 'start_request':
                return handleReceiveWork(id);
            default:
                break;
        }
    };

    //History SLA
    useEffect(() => {
        if (idSLA && keySLA) handleActionsWork(keySLA);
    }, [keySLA, idSLA]);

    const handleButtonCancel = () => {
        if (!isDisabled) {
            setIsDisabled(true);
            setReload(true);
        }
    };

    const handleChangeCreateSubtask = () => {
        dispatch(taskActions.resetTask());
        history.push({ pathname: `${PATH_ROUTE.createSubrequest}/${id}` });
    };

    const handleBypassRejection = () => {
        const payload = {
            login: userInfoAruze?.login,
            request_id: id,
        };
        bypassRejectionApi(payload)
            .then((res) => {
                if (res?.data?.result?.RESULT === 'SUCCESS') {
                    toastSuccess(res?.data?.result?.MESSAGE);
                    setReload(true);
                } else {
                    toastFail(t('trinh_vuot_cap_khong_thanh_cong'));
                }
            })
            .catch((err) => toastFail(t('trinh_vuot_cap_khong_thanh_cong')));
    };

    const handleDownloadPDFConvert = async (option) => {
        setIsLoading(true);
        try {
            const login = getUserLoginForUrl();
            // get token
            const token = getTokenAzure();

            const formData = new FormData();
            formData.append('login', login);
            formData.append(
                'params',
                JSON.stringify({
                    request_id: +id,
                    include_history: option === 'true' ? true : false,
                })
            );

            const headers = {
                Authorization: `Bearer ${token}`,
                'Content-Type': 'application/json',
            };

            const API_END_POINT = process.env.URL_API;
            // eslint-disable-next-line max-len
            const FILE_DOWNLOAD_EXCEL = `${API_END_POINT}/v2/common/request_export/request.request/export_request_report`;

            const response = await axios({
                url: FILE_DOWNLOAD_EXCEL,
                method: 'POST',
                data: formData,
                headers: headers,
            });

            const div = document.createElement('div');
            div.innerHTML = response.data.DATA;
            const fileName = response.data.FILE_NAME.replace('.html', '');

            document.body.appendChild(div);

            const pdf = new jsPDF({
                orientation: 'portrait',
                unit: 'mm',
                format: 'a4',
            });

            const pageWidth = pdf.internal.pageSize.getWidth();
            const pageHeight = pdf.internal.pageSize.getHeight();

            const headerHeight = 20;
            const footerHeight = 10;
            const margin = 15;
            const safetyMargin = 10;

            const contentHeight =
                pageHeight - headerHeight - footerHeight - 2 * margin - 2 * safetyMargin;
            const breakPoints = 20;

            const addHeaderFooter = (pageNum, totalPages) => {
                // Header
                pdf.setFillColor(255, 255, 255);
                pdf.rect(0, 0, pageWidth, headerHeight + safetyMargin, 'F');

                // Footer
                pdf.setFillColor(255, 255, 255);
                pdf.rect(
                    0,
                    pageHeight - footerHeight - safetyMargin,
                    pageWidth,
                    footerHeight + safetyMargin,
                    'F'
                );
            };

            const canvas = await html2canvas(div, {
                scale: 3,
                useCORS: true,
                logging: false,
                allowTaint: true,
                windowHeight: div.scrollHeight,
                onclone: function (clonedDoc) {
                    const clonedDiv = clonedDoc.querySelector('#pdf-content');
                    if (clonedDiv) {
                        clonedDiv.style.padding = '0';
                        clonedDiv.style.margin = '0';
                        clonedDiv.style.webkitPrintColorAdjust = 'exact';
                    }
                },
            });

            const imgWidth = pageWidth - 2 * margin;
            const imgHeight = (canvas.height * imgWidth) / canvas.width;
            const scaleFactor = canvas.height / imgHeight;

            const pageCount = Math.ceil(imgHeight / (contentHeight - breakPoints));
            let currentY = 0;

            for (let i = 0; i < pageCount; i++) {
                if (i > 0) {
                    pdf.addPage();
                }

                let optimalBreakPoint = Math.min(
                    currentY + contentHeight * scaleFactor,
                    canvas.height
                );

                if (i < pageCount - 1) {
                    const searchStart = optimalBreakPoint - breakPoints;
                    const searchEnd = optimalBreakPoint + breakPoints;

                    optimalBreakPoint = findOptimalBreakPoint(canvas, searchStart, searchEnd);
                }

                const sourceHeight = optimalBreakPoint - currentY;

                const tempCanvas = document.createElement('canvas');
                tempCanvas.width = canvas.width;
                tempCanvas.height = sourceHeight;
                const ctx = tempCanvas.getContext('2d');

                ctx.imageSmoothingEnabled = true;
                ctx.imageSmoothingQuality = 'high';

                ctx.drawImage(
                    canvas,
                    0,
                    currentY,
                    canvas.width,
                    sourceHeight,
                    0,
                    0,
                    canvas.width,
                    sourceHeight
                );

                const pageImgData = tempCanvas.toDataURL('image/jpeg', 1.0);

                pdf.addImage(
                    pageImgData,
                    'JPEG',
                    margin,
                    headerHeight + margin,
                    imgWidth,
                    sourceHeight / scaleFactor,
                    '',
                    'FAST'
                );

                addHeaderFooter(i + 1, pageCount);
                currentY = optimalBreakPoint;
            }

            document.body.removeChild(div);
            pdf.save(`${fileName}.pdf`);
        } catch (error) {
            console.error('Lỗi khi tạo PDF:', error);
            toastFail(t('tai_to_trinh_khong_thanh_cong'));
        } finally {
            setIsLoading(false);
        }
    };

    const findOptimalBreakPoint = (canvas, start, end) => {
        const ctx = canvas.getContext('2d');
        const width = canvas.width;
        const searchHeight = end - start;

        const imageData = ctx.getImageData(0, start, width, searchHeight);
        const pixels = imageData.data;

        let bestBreakPoint = start;
        let maxWhiteSpace = 0;

        for (let y = 0; y < searchHeight; y++) {
            let whiteCount = 0;

            for (let x = 0; x < width; x++) {
                const idx = (y * width + x) * 4;
                const r = pixels[idx];
                const g = pixels[idx + 1];
                const b = pixels[idx + 2];

                if (r > 250 && g > 250 && b > 250) {
                    whiteCount++;
                }
            }

            if (whiteCount > maxWhiteSpace) {
                maxWhiteSpace = whiteCount;
                bestBreakPoint = start + y;
            }
        }

        return bestBreakPoint;
    };

    const handlePreviewPdf = async (option) => {
        setIsLoading(true);
        const login = getUserLoginForUrl();
        const token = getTokenAzure();

        const formData = new FormData();
        formData.append('login', login);
        formData.append(
            'params',
            JSON.stringify({
                request_id: +id,
                include_history: option === 'true' ? true : false,
            })
        );

        const headers = {
            Authorization: `Bearer ${token}`,
        };

        const API_END_POINT = process.env.URL_API;
        const FILE_DOWNLOAD_EXCEL = `${API_END_POINT}/v2/common/download/request.request/export_request_report`;

        axios({
            url: FILE_DOWNLOAD_EXCEL,
            method: 'POST',
            data: formData,
            responseType: 'blob',
            headers: headers,
        })
            .then((response) => {
                const pdfBlob = new Blob([response.data], { type: 'application/pdf' });
                const pdfUrl = window.URL.createObjectURL(pdfBlob);

                // Mở tab mới và hiển thị PDF
                const newTab = window.open(pdfUrl, '_blank');
                if (!newTab) {
                    toastFail(
                        t('Không thể mở tab mới.Vui lòng kiểm tra cài đặt trình duyệt của bạn')
                    );
                }
            })
            .catch((error) => {
                toastFail(t('Preview không thành công'));
            })
            .finally(() => {
                setIsLoading(false);
            });
    };

    const handleDownloadFileReport = async (option) => {
        setIsLoading(true);
        const login = getUserLoginForUrl();
        // get token
        const token = getTokenAzure();
        // open new tab and download pdf file
        const formData = new FormData();
        formData.append('login', login);
        formData.append(
            'params',
            JSON.stringify({
                request_id: +id,
                include_history: option === 'true' ? true : false,
            })
        );
        const headers = {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json',
        };
        const API_END_POINT = process.env.URL_API;
        const FILE_DOWNLOAD_EXCEL = `${API_END_POINT}/v2/common/download/request.request/export_request_report`;
        const url = FILE_DOWNLOAD_EXCEL;
        axios({
            url: url,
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
                const { root_request_id = {}, name_request = '' } = dataSource;
                const nameFile = `${root_request_id?.name}_${name_request}.pdf`;
                link.setAttribute('download', nameFile); //or any other extension
                document.body.appendChild(link);
                link.click();
            })
            .catch((error) => {
                toastFail(t('tai_to_trinh_khong_thanh_cong'));
            })
            .finally(() => {
                setIsLoading(false);
            });
    };

    const handlerFileBinaryPdf = (data, name = '') => {
        var file = window.URL.createObjectURL(data);
        var a = document.createElement('a');
        a.href = file;
        a.download = name;
        document.body.appendChild(a);
        a.click();
        window.onfocus = function () {
            document.body.removeChild(a);
        };
    };

    // check exist offer
    const isExistOffer =
        dataSource?.offer_list?.length > 0
            ? dataSource?.offer_list.some((i) => i.state.code === 'offer')
            : false;
    const handleActionNewButton = (key, name) => {
        if (isExistOffer && key === 'adjust_sla') {
            const payload = {
                data: {
                    login: userInfoAruze.login,
                    params: {
                        request_id: [+id],
                        reason: '',
                        deadline_date: convertDateStringLocalToISOUTC(new Date()),
                    },
                },
                key: 'request.request',
                method: 'action_offer_change_deadline',
                message: t('de_xuat_dieu_chinh_sla'),
            };
            return dispatch(actionCommonRequest(payload));
        }
        if (key === 'add_request') {
            return handleChangeCreateSubtask();
        }
        if (key === 'edit') {
            // Parse query params để lấy display_type
            const params = queryString.parse(location?.search);
            const displayType = params?.display_type;
            
            // Kiểm tra "Phân loại thông tin" có phải "Rất quan trọng" không (code === '3')
            const defaultImpact = dataSource?.default_impact;
            const isVeryImportant = 
                Array.isArray(defaultImpact) && 
                defaultImpact.length > 0 &&
                defaultImpact.find((val) => val?.active === true)?.code === '3';
            
            // Nếu display_type=cms thì navigate về /request/new-cms
            if (displayType === 'cms') {
                history.push({
                    pathname: PATH_ROUTE.newCreateProfile,
                    state: { 
                        id: +id,
                        required: isVeryImportant ? true : undefined
                    }
                });
            } else {
                // Lấy pathname từ state (nếu có) hoặc dùng route mặc định
                // Nếu không có location.state?.from (ví dụ: từ JobLookup bằng window.open)
                // thì mặc định về /request/new-cms
                const previousPath = location.state?.from || PATH_ROUTE.newCreateProfile;
                // LUÔN truyền state: { id } để đảm bảo loading hiển thị
                history.push({
                    pathname: previousPath,
                    state: { 
                        id: +id,
                        required: isVeryImportant ? true : undefined
                    }
                });
            }
            return;
        }
        if (key === 'level_pass') {
            return handleBypassRejection();
        }
        if (key === 'action_create_bid_cms') {
            // chuyển thầu
            dispatch(cloneWork({ request_id: +id, for_bidding_request: true }));
            history.push({
                pathname: PATH_ROUTE.newCreateProfile,
                state: { id: +id, is_bid: true, related_bid: { ...dataSource } },
            });
        }
        // bật popup
        return handleActionsWork(key, name);
    };

    const submitChangeSLA = (data, reason_reject = '') => {
        approveSLAApi({
            login: userInfoAruze?.login,
            request_id: +id,
            flag_action: data, // approve || refuse
            reason_reject: reason_reject,
        }).then((res) => {
            if (res?.data?.result?.RESULT === 'SUCCESS') {
                toastSuccess(res?.data?.result?.MESSAGE);
            } else {
                toastFail(res?.data?.result?.MESSAGE);
            }
        });
    };
    ///////////////////////////////////////////////////////

    // check style
    const checkRenderStyle = (key) => {
        if (
            key === 'department_reviews' ||
            key === 'action_reassign' ||
            key === 'confirm_done' ||
            key === 'action_wait_done'
        ) {
            return 'fill';
        }
        if (
            key === 'add_file_attachments' ||
            key === 'start_request_receipt' ||
            key === 'completed10' ||
            key === 'start_request' ||
            key === 'action_done' ||
            key === 'cancel' ||
            key === 'edit' ||
            key === 'download_report' ||
            key === 'invite_reviews' ||
            key === 'waittingRate' ||
            key === 'waitingApprove' ||
            key === 'personal_reviews'
        ) {
            return 'outline';
        }
        if (
            key === 'action_validation' ||
            key === 'refuseApproved' ||
            key === 'reject_done'
        ) {
            return 'error';
        }
        if (
            key === 'add_request' ||
            key === 'adjust_sla' ||
            key === 'action_cancel' ||
            key === 'action_reject') {
            return 'text';
        }
        return 'fill';
    };
    // button normal
    const renderGroupButton = () => {
        return (
            <>
                {id && !isDisabled && (
                    <ButtonOutLine
                        title={t('huy_chinh_sua')}
                        style={styleCustomOutline}
                        onClick={() => handleButtonCancel()}
                    />
                )}
                {id && !!isDisabled && (
                    <Box
                        ref={divBtnRef}
                        className={classes.divBtn}
                        style={{
                            display: listActions?.length > 0 ? 'flex' : 'none',
                            flexWrap: 'nowrap',
                            gap: '16px',
                            justifyContent: 'flex-end',
                            alignItems: 'center',
                            minWidth: 0,
                            width: '100%',
                        }}
                    >
                        {/* Button Xem trước - Hiển thị nếu có objectiveData.id !== 0 */}
                        {((objectiveData && objectiveData.id !== 0) || (dataSource?.assign_data?.id !== 0) ||
                        (dataSource?.plan_data?.id && dataSource.plan_data.id !== 0)) ? (
                            <Button
                                size='medium'
                                variant='outline'
                                onClick={() => {
                                    // Ưu tiên objectiveData, nếu không có thì dùng plan_data
                                    if (objectiveData && objectiveData.id !== 0) {
                                        // Navigate sang màn preview target
                                        let serviceIdStr = '';
                                        if (Array.isArray(objectiveData.service_ids)) {
                                            serviceIdStr = objectiveData.service_ids.join(',');
                                        } else if (Array.isArray(objectiveData.service_id)) {
                                            serviceIdStr = objectiveData.service_id.join(',');
                                        } else if (objectiveData.service_id) {
                                            serviceIdStr = String(objectiveData.service_id);
                                        }
                                        
                                        // Navigate sang màn preview target
                                        history.push({
                                            pathname: `${PATH_ROUTE.previewTarget}/${objectiveData.id}`,
                                            search: `?service_id=${serviceIdStr}&yearly_period_id=${objectiveData.yearly_period_id}&department_id=${objectiveData.department_id}`,
                                            state: {
                                                backUrl: window.location.pathname, // URL hiện tại
                                            }
                                        });
                                    } else if (dataSource?.plan_data?.id && dataSource.plan_data.id !== 0) {
                                        // Navigate sang màn DeclarePlan với chart mở sẵn
                                        history.push({
                                            pathname: `${PATH_ROUTE.createPlanConfig}/${dataSource.plan_data.id}`,
                                            state: {
                                                openChart: true,
                                                backUrl: window.location.pathname,
                                            }
                                        });
                                    } else if (dataSource?.assign_data?.id !== 0) {
                                        // Navigate sang màn DeclarePlan với chart mở sẵn
                                        history.push({
                                            pathname: `${PATH_ROUTE.createKPI}/${dataSource.assign_data.id}`,
                                            state: {
                                                openOverview: true,
                                                backUrl: window.location.pathname,
                                            }
                                        });
                                    }
                                }}
                                style={{
                                    minWidth: 120,
                                    maxWidth: 150,
                                    height: 36,
                                    margin: '0 4px',
                                }}
                            >
                                Xem tổng quan
                            </Button>
                        ) : null}
                        
                        {listActions &&
                            !isCheckProfilePage &&
                            [...listActions]
                                .map((item, index) => ({ ...item, __i: index }))
                                // Sắp xếp: ưu tiên kiểu nút (fill/error) -> outline -> text, sau đó giữ ưu tiên business
                                .sort((a, b) => {
                                    // Sắp xếp để error ngoài cùng bên trái, tiếp theo text, rồi outline, cuối cùng fill
                                    const priorityMap = { error: 0, text: 1, outline: 2, fill: 3 };
                                    const priorityActions = [
                                        'action_approved_request_request',
                                        'action_reject_approve',
                                        'action_reject',
                                        'action_refuse_request_request',
                                        'action_refuse_after_approved_request_request',
                                        'action_save_request_request',
                                        'action_execute_done',
                                        'confirm_done',
                                        'reject_done',
                                        'approveSLA',
                                        'action_change_approve_SLA',
                                        'action_change_reject_SLA',
                                        'action_wait_done',
                                        'personal_reviews',
                                        'department_reviews',
                                        'invite_rating'
                                    ];

                                    const variantA = checkRenderStyle(a.key);
                                    const variantB = checkRenderStyle(b.key);
                                    const variantPriorityA = priorityMap[variantA] ?? 0;
                                    const variantPriorityB = priorityMap[variantB] ?? 0;
                                    if (variantPriorityA !== variantPriorityB) {
                                        return variantPriorityA - variantPriorityB;
                                    }

                                    const pa = priorityActions.indexOf(a.key);
                                    const pb = priorityActions.indexOf(b.key);
                                    if (pa !== -1 || pb !== -1) {
                                        if (pa === -1) return 1;
                                        if (pb === -1) return -1;
                                        if (pa !== pb) return pa - pb;
                                    }

                                    return a.__i - b.__i;
                                })
                                .map((item, index) => {
                                    const styleButtonApi = {
                                        borderRadius: 50,
                                        height: 48,
                                    };

                                    const isHidden = ['download_report', 'update_progress'].includes(item.key);
                                    // if (item.key === 'edit') return null; SUAP-1064

                                    const variant = checkRenderStyle(item.key);

                                    // Nếu ở trạng thái "Chờ tiếp nhận" (started) và không có user_id thì hiển thị Phân công
                                    const reassignLabel = dataSource?.state?.code === 'started' && !dataSource?.user_id?.id
                                        ? 'Phân công' 
                                        : 'Phân công lại';
                                    const displayName = item.key === 'action_reassign' ? reassignLabel : item?.name;
                                    return (
                                        <Button
                                            key={`btn-action-${index}`}
                                            size={'medium'}
                                            variant={variant}
                                            onClick={() => handleActionNewButton(item.key, item.name)}
                                            style={{
                                                display: isHidden ? 'none' : '',
                                                fontWeight: '600'
                                            }}
                                            appendStyle={variant === 'text' ? 'remove-hover' : ''}
                                        >
                                            {displayName}
                                        </Button>
                                    );
                                })}
                    </Box>
                )}
                {id && !isDisabled && (
                    <ButtonContainer title={t('luu')} style={styleCustom.button} type='submit' />
                )}
            </>
        );
    };

    useEffect(() => {
        const { isReload, isAction } = statusWork;
        if (isReload || isAction) {
            setReload(true);
        }
    }, [statusWork]);

    // check tablet size
    const open = useSelector((state) => state.common.statusMenu);
    const { isTablet, windowSize } = useGetWindowSize();

    // Hàm kiểm tra overflow
    const checkOverflow = (ref) => {
        if (ref && ref.current) {
            const hasHorizontalScrollbar = ref.current.scrollWidth > ref.current.clientWidth;
            ref.current.style.overflowX = hasHorizontalScrollbar ? 'auto' : 'hidden';
        }
    };

    // Refs cho container chứa nút
    const groupButtonRef = React.useRef(null);
    const divBtnRef = React.useRef(null);

    // Effect để kiểm tra overflow
    React.useEffect(() => {
        checkOverflow(groupButtonRef);
        checkOverflow(divBtnRef);

        // Kiểm tra lại khi resize window
        const handleResize = () => {
            checkOverflow(groupButtonRef);
            checkOverflow(divBtnRef);
        };

        window.addEventListener('resize', handleResize);
        return () => {
            window.removeEventListener('resize', handleResize);
        };
    }, [listActions]);
    const handleOnChange = (e, val) => {
        setNameTemplate(val);
    };
    return (
        <div className={classes.footer} style={{
            paddingLeft: isTablet ? 24 : !open ? 160 : '',
        }}>
            <LoadingHelper openDialog={isLoading} onCloseDialog={() => setIsLoading(false)} />

            <div className={classes.checkboxFooter} style={{ flexShrink: 0 }}>
                <>
                    <FormControlLabel
                        className={classes.checkedCustom}
                        label={isSaveTemplate ? '' : t('luu_lam_bieu_mau')}
                        control={
                            <Checkbox
                                icon={<img src={borderCheckBox} alt="" />}
                                checkedIcon={<img src={iconChecked} alt="" />}
                                checked={isSaveTemplate}
                                onChange={() => setIsSaveTemplate(!isSaveTemplate)}
                            />
                        }
                        style={{
                            marginRight: 0,
                            display: 'inline-flex',
                            alignItems: 'center',
                            color: '#151515',
                            fontWeight: 600,
                            fontSize: 16,
                            lineHeight: '24px'
                        }}
                    />
                    {
                        isSaveTemplate && <>
                            <Box className={classes.boxMarginTemplate} style={{ marginTop: 0 }}>
                                <TextFieldDefault
                                    isNoLabel={true}
                                    value={nameTemplate}
                                    placeholder={t('ten_bieu_mau')}
                                    control={control}
                                    name="name_clone"
                                    maxLength={50}
                                    handleOnChange={handleOnChange}
                                    stylePlaceholder={{
                                        color: 'black',
                                        fontStyle: 'italic',
                                        fontSize: '14px',
                                        opacity: 1,
                                    }}
                                    textFieldStyle={{
                                      width: 140
                                    }}
                                />
                            </Box>
                            <Button
                                size='small'
                                variant='outline'
                                disabled={!nameTemplate?.trim()}
                                onClick={handleCreateNewTemplate}
                            >
                                {t('luu')}
                            </Button>
                        </>
                    }
                </>
            </div>

            {loadingTab ? (
                <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: 60, flexShrink: 0 }}>
                    <CircularProgress size={24} />
                </div>
            ) : (
                <Box
                    ref={groupButtonRef}
                    className={classes.groupButton}
                    style={{
                        overflow: 'auto',
                        flexShrink: 1,
                        minWidth: 0,
                        WebkitOverflowScrolling: 'touch',
                        width: '100%',
                        display: 'inline-flex',
                        justifyContent: 'flex-end',
                    }}
                >
                    {renderGroupButton()}
                </Box>
            )}

            {(typeDialog == 'personal_reviews' || typeDialog == 'department_reviews') && (
                <WorkRate // danh gia
                    openDialog={visibleDialog}
                    onCloseDialog={closeDialog}
                    request_id={id}
                    onClickLeft={() => handleActionsWork('invite_reviews')}
                    typeDialog={typeDialog}
                    setTypeDialog={setTypeDialog}
                    setReload={setReload}
                />
            )}
            {dataSource?.created_by_id === userInfoAruze?.uid ? (
                dataSource?.subtask?.length < 1 &&
                    checkUserCreateCanChangeDeadlineTask(dataSource?.type) &&
                    dataSource?.state !== stateTask[0] ? (
                    <ChangeTimeWorkComplete // thay doi thoi gian hoan thanh
                        titleDialog={t('dieu_chinh_sla')}
                        openDialog={visibleDialog && typeDialog == 'approveSLA'}
                        onCloseDialog={closeDialog}
                        dataWork={dataSource}
                        request_id={id}
                        InfoSLA={{
                            old_deadline_date: dataSource?.deadline_date,
                        }}
                        type='update'
                    />
                ) : (
                    <ApproveSLADialog // duyet SLA cong viec
                        openDialog={visibleDialog && typeDialog == 'approveSLA'}
                        submitChangeSLA={submitChangeSLA}
                        onCloseDialog={closeDialog}
                        InfoSLA={InfoSLA}
                    />
                )
            ) : (
                <ChangeTimeWorkComplete // de xuat thay doi thoi gian hoan thanh
                    titleDialog={t('thay_doi_thoi_gian_hoan_thanh')}
                    openDialog={visibleDialog && typeDialog === 'changeTimeComplete'}
                    onCloseDialog={closeDialog}
                    dataWork={dataSource}
                    request_id={id}
                    InfoSLA={{
                        old_deadline_date: dataSource?.deadline_date,
                    }}
                    type='propose'
                />
            )}
            {typeDialog == 'invite_rating' && (
                <InviteRatingDialogComponent // moi danh giá
                    openDialog={visibleDialog}
                    closeDialog={closeDialog}
                    typeDialog={typeDialog}
                    id={+id}
                    setIsLoading={setIsLoading}
                    isLoading={isLoading}
                />
            )}
            {typeDialog == 'action_cancel' && (
                <CancelDialogComponent
                    openDialog={visibleDialog}
                    closeDialog={closeDialog}
                    typeDialog={typeDialog}
                    id={+id}
                    dataNew={dataSource}
                    setReload={setReload}
                    setLoadingAction={setLoadingAction}
                />
            )}

            {typeDialog == 'action_done' && (
                <ApproveWorkDialogComponent
                    btnName={btnName}
                    openDialog={visibleDialog}
                    closeDialog={closeDialog}
                    typeDialog={typeDialog}
                    privateWF={wfPrivate}
                    id={+id}
                    allowPublicAttachment={dataSource?.allow_public_protected_attachments}
                    setLoadingAction={setLoadingAction}
                />
            )}
            {typeDialog == 'action_refuse' && (
                <RefuseWorkDialogComponent
                    openDialog={visibleDialog}
                    closeDialog={closeDialog}
                    typeDialog={typeDialog}
                    id={+id}
                    dataNew={dataSource}
                    allowPublicAttachment={dataSource?.allow_public_protected_attachments}
                    setLoadingAction={setLoadingAction}
                />
            )}
            {typeDialog == 'action_reassign' && (
                <ReassignDialogComponent
                    openDialog={visibleDialog}
                    closeDialog={closeDialog}
                    typeDialog={typeDialog}
                    dataNew={dataSource}
                    id={+id}
                    setLoadingAction={setLoadingAction}
                />
            )}
            {typeDialog == 'confirm_done' && (
                <ConfirmDoneDiaLogComponent
                    openDialog={visibleDialog}
                    closeDialog={closeDialog}
                    typeDialog={typeDialog}
                    id={+id}
                    setLoadingAction={setLoadingAction}
                />
            )}

            {typeDialog == 'action_execute_done' && (
                <DoneWorkDialogComponent
                    openDialog={visibleDialog}
                    closeDialog={closeDialog}
                    typeDialog={typeDialog}
                    privateWF={wfPrivate}
                    id={+id}
                    allowPublicAttachment={dataSource?.allow_public_protected_attachments}
                    setLoadingAction={setLoadingAction}
                    placeHolderTxtArea='Nhập ý kiến thực hiện'
                />
           )}
            {typeDialog == 'reject_done' && (
                <RejectDoneDialogComponent
                    openDialog={visibleDialog}
                    closeDialog={closeDialog}
                    typeDialog={typeDialog}
                    id={+id}
                    setLoadingAction={setLoadingAction}
                />
            )}

            {typeDialog == 'action_reject' && (
                <RejectDialogComponent
                    openDialog={visibleDialog}
                    closeDialog={closeDialog}
                    typeDialog={typeDialog}
                    id={+id}
                    setLoadingAction={setLoadingAction}
                    setReload={setReload}
                />
            )}
            {typeDialog == 'action_reject_approve' && (
                <RejectApproveDialogComponent
                    openDialog={visibleDialog}
                    closeDialog={closeDialog}
                    typeDialog={typeDialog}
                    id={+id}
                    setLoadingAction={setLoadingAction}
                />
            )}
            {typeDialog == 'action_wait_done' && (
                <WaitDoneDialogComponent
                    openDialog={visibleDialog}
                    closeDialog={closeDialog}
                    typeDialog={typeDialog}
                    id={+id}
                    setLoadingAction={setLoadingAction}
                />
            )}
            {typeDialog == 'action_change_approve_SLA' && (
                <ApprovedChangeSLAComponent
                    openDialog={visibleDialog}
                    closeDialog={closeDialog}
                    typeDialog={typeDialog}
                    idSLA={idSLA}
                    id={+id}
                    dataNew={dataSource}
                    setLoadingAction={setLoadingAction}
                />
            )}

            {typeDialog == 'action_change_reject_SLA' && (
                <RejectChangeSLAComponent
                    openDialog={visibleDialog}
                    closeDialog={closeDialog}
                    typeDialog={typeDialog}
                    idSLA={idSLA}
                    id={+id}
                    dataNew={dataSource}
                    setLoadingAction={setLoadingAction}
                />
            )}

            {typeDialog == 'adjust_sla' && (
                <ChangeSLADialogComponent
                    openDialog={visibleDialog}
                    closeDialog={closeDialog}
                    typeDialog={typeDialog}
                    dataNew={dataSource}
                    id={+id}
                    setLoadingAction={setLoadingAction}
                />
            )}
            {/* {typeDialog === 'not_workflow_start_request' && (
                <NotiSuccessSendRequest
                    openDialog={visibleDialog}
                    closeDialog={closeDialog}
                    typeDialog={typeDialog}
                    dataNew={dataSource}
                    id={+id}
                    setLoadingAction={setLoadingAction}
                />
            )} */}
            {typeDialog === 'action_un_private' && (
                <PrivatePublicDialog
                    isPrivate={true}
                    title={t('cong_khai')}
                    open={visibleDialog}
                    setOpen={setVisibleDialog}
                    closeDialog={closeDialog}
                    id={+id}
                    setLoadingAction={setLoadingAction}
                />
            )}
            {typeDialog === 'action_make_private' && (
                <PrivatePublicDialog
                    isPrivate={false}
                    title={t('bo_cong_khai')}
                    open={visibleDialog}
                    setOpen={setVisibleDialog}
                    closeDialog={closeDialog}
                    id={+id}
                    setLoadingAction={setLoadingAction}
                />
            )}

            {typeDialog === 'download_report' && (
                <ExportTemplateDialog
                    openDialog={visibleDialog}
                    closeDialog={closeDialog}
                    typeDialog={typeDialog}
                    id={+id}
                    handleDownloadFileReport={handleDownloadFileReport}
                    setLoadingAction={setLoadingAction}
                    handleDownloadPDFConvert={handleDownloadPDFConvert}
                />
            )}
            {typeDialog === 'add_file_attachments' && (
                <UploadFileRootDialog
                    openDialog={visibleDialog}
                    closeDialog={closeDialog}
                    typeDialog={typeDialog}
                    id={+id}
                    handleUploadToServer={handleUploadToServer}
                    setLoadingAction={setLoadingAction}
                />
            )}
            {typeDialog === 'action_approved_request_request' && (
                <ApproveProfileDialog
                    openDialog={visibleDialog}
                    closeDialog={closeDialog}
                    typeDialog={typeDialog}
                    id={id}
                    setIsLoading={setIsLoading}
                    privateWF={wfPrivate}
                    allowPublicAttachment={dataSource?.allow_public_protected_attachments}
                />
            )}
            {typeDialog === 'action_refuse_request_request' && (
                <NotApproveProfileDialog
                    openDialog={visibleDialog}
                    closeDialog={closeDialog}
                    typeDialog={typeDialog}
                    id={id}
                    setIsLoading={setIsLoading}
                    privateWF={wfPrivate}
                    allowPublicAttachment={dataSource?.allow_public_protected_attachments}
                />
            )}
            {typeDialog === 'action_save_request_request' && (
                <SaveProfileDialog
                    openDialog={visibleDialog}
                    closeDialog={closeDialog}
                    typeDialog={typeDialog}
                    id={id}
                    setIsLoading={setIsLoading}
                />
            )}
            {typeDialog === 'action_refuse_after_approved_request_request' && (
                <RefuseAfterApproveDialog
                    openDialog={visibleDialog}
                    closeDialog={closeDialog}
                    typeDialog={typeDialog}
                    id={id}
                    setIsLoading={setIsLoading}
                />
            )}
        </div>
    );
};

export default Footer;
const styles = {
    btnAddUploadFile: {
        maxWidth: 150,
        minWidth: 120,
        margin: '0 4px',
        flexGrow: 0,
        height: 36,
        flex: '0 0 auto',
        whiteSpace: 'nowrap',
        overflow: 'hidden',
        textOverflow: 'ellipsis',
    },
    departmentReviews: {
        maxWidth: 150,
        minWidth: 120,
        margin: '0 4px',
        flexGrow: 0,
        height: 36,
        flex: '0 0 auto',
        whiteSpace: 'nowrap',
        overflow: 'hidden',
        textOverflow: 'ellipsis',
    },
    btnAssignment: {
        maxWidth: 150,
        minWidth: 120,
        margin: '0 4px',
        flexGrow: 0,
        height: 36,
        flex: '0 0 auto',
        whiteSpace: 'nowrap',
        overflow: 'hidden',
        textOverflow: 'ellipsis',
    },
    btnAddRequest: {
        maxWidth: 150,
        minWidth: 120,
        margin: '0 4px',
        flexGrow: 0,
        height: 36,
        flex: '0 0 auto',
        whiteSpace: 'nowrap',
        overflow: 'hidden',
        textOverflow: 'ellipsis',
    },
    btnReceive: {
        maxWidth: 150,
        minWidth: 120,
        margin: '0 4px',
        flexGrow: 0,
        height: 36,
        flex: '0 0 auto',
        whiteSpace: 'nowrap',
        overflow: 'hidden',
        textOverflow: 'ellipsis',
    },
    btnReject: {
        maxWidth: 150,
        minWidth: 120,
        margin: '0 4px',
        flexGrow: 0,
        height: 36,
        flex: '0 0 auto',
        whiteSpace: 'nowrap',
        overflow: 'hidden',
        textOverflow: 'ellipsis',
    },
    btnBack: {
        maxWidth: 150,
        minWidth: 120,
        margin: '0 4px',
        flexGrow: 0,
        height: 36,
        flex: '0 0 auto',
        whiteSpace: 'nowrap',
        overflow: 'hidden',
        textOverflow: 'ellipsis',
    },
    btnRefuseCompleted: {
        maxWidth: 150,
        minWidth: 120,
        margin: '0 4px',
        flexGrow: 0,
        height: 36,
        flex: '0 0 auto',
        whiteSpace: 'nowrap',
        overflow: 'hidden',
        textOverflow: 'ellipsis',
    },
    btnConfirmCompleted: {
        maxWidth: 150,
        minWidth: 120,
        margin: '0 4px',
        flexGrow: 0,
        height: 36,
        flex: '0 0 auto',
        whiteSpace: 'nowrap',
        overflow: 'hidden',
        textOverflow: 'ellipsis',
    },
    btnWaiting: {
        maxWidth: 150,
        minWidth: 120,
        margin: '0 4px',
        flexGrow: 0,
        height: 36,
        flex: '0 0 auto',
        whiteSpace: 'nowrap',
        overflow: 'hidden',
        textOverflow: 'ellipsis',
    },
    btnAdjustSla: {
        maxWidth: 150,
        minWidth: 120,
        margin: '0 4px',
        flexGrow: 0,
        height: 36,
        flex: '0 0 auto',
        whiteSpace: 'nowrap',
        overflow: 'hidden',
        textOverflow: 'ellipsis',
    },
    btnDefault: {
        maxWidth: 150,
        minWidth: 120,
        margin: '0 4px',
        flexGrow: 0,
        height: 36,
        flex: '0 0 auto',
        whiteSpace: 'nowrap',
        overflow: 'hidden',
        textOverflow: 'ellipsis',
    },
    btnActionCancel: {
        maxWidth: 150,
        minWidth: 120,
        margin: '0 4px',
        flexGrow: 0,
        height: 36,
        flex: '0 0 auto',
        whiteSpace: 'nowrap',
        overflow: 'hidden',
        textOverflow: 'ellipsis',
    },
    btnActionWaitDone: {
        maxWidth: 150,
        minWidth: 120,
        margin: '0 4px',
        flexGrow: 0,
        height: 36,
        flex: '0 0 auto',
        whiteSpace: 'nowrap',
        overflow: 'hidden',
        textOverflow: 'ellipsis',
    },
};

const styleCustom = {
    button: {
        background: 'rgb(255, 194, 14)',
        height: 36,
        padding: '8px 16px',
        minWidth: 120,
        maxWidth: 150,
        margin: '0 4px',
        flexGrow: 0,
        textAlign: 'center',
        flex: '0 0 auto',
    },
    title: {
        color: '#ffffff',
    },
};
const styleCustomOutline = {
    padding: '10px 16px !important',
    border: '1px solid #EB5757',
    minWidth: 120,
    maxWidth: 150,
    height: 36,
    margin: '0 4px',
    color: '#EB5757',
    flex: '0 0 auto',
};
