import * as React from 'react';
import { bindActionCreators, compose } from 'redux';
import { connect, useDispatch, useSelector } from 'react-redux';
import { useHistory, useLocation, useParams, withRouter } from 'react-router';
import { useState, useEffect, useCallback, useRef } from 'react';
import * as _ from 'lodash';
import * as getThemeAction from '@actions/theme';
import * as getReasonAction from '@actions/reason';
import * as getCategoryAction from '@actions/category';
import * as getConfigInfoAction from '@actions/config';
import * as departmentAction from '@actions/department';
import * as getfundCenterAction from '@actions/fundCenter';
import * as getCommitmentAction from '@actions/commitment';
import * as workAction from '@actions/work';
import * as uploadFileAction from '@actions/uploadFile';
import * as taskAction from '@actions/task';
import { getUserInfoAruze, setBubbleChatSession } from '@commons/storage';
import * as personnelActions from '@actions/personnel';
import NewCreateProFile from '@components/Admin/NewCreateProFileComponent/index';
import EditSchedule from '@components/Admin/NewCreateProFileComponent/editSchedule';
import { dataDefaultCreateProfile } from './constants';
import {
    convertTimeStampLocalToUTC,
    convertDateStringLocalToISOUTC,
    convertObjectValue,
} from '@constants/shared';
import moment from 'moment';
import * as getListRequestAction from '@actions/configurationTopic';
import * as chatActions from '@actions/chat';
import * as commentActions from '@actions/comment';
import * as slaActions from '@actions/SLA';
import * as searchActions from '@actions/search';
import * as commonActions from '@actions/common';
import { makeId } from '@commons/utils';
import { convertNameGroup, isTop3TimeStamp, toastFail, toastSuccess } from '@commons/utils';
import { downloadFileRequest, getWorkStartApi, apiGetRequestAttachment } from '@services/apis/work';
import { uploadFileApi } from '@services/apis/uploadFile';
import { getDetailScheduleRequest } from '@actions/scheduleRequest';
import { PATH_ROUTE } from '@constants/pathRoute';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import { commonApi } from '@services/apis/common';
import { SIDEBAR_TYPE, PAGE_ROOT, COMPONENT_TYPE } from '@components/PlanManagement/constant';
import * as settingCommonAction from '@services/actions/settingCommon';
import { LoadingHelper } from '@helpers/index';

const NewCreateProFileContainer = (props) => {
    const {
        handleUpdateSchedule,
        handleCancelSchedule,
        getConfigInfoActionCreators,
        getThemeActionCreators,
        getCategoryActionCreators,
        getReasonActionCreators,
        getfundCenterActionCreators,
        getCommitmentActionCeators,
        departmentActionCreators,
        workActionCreators,
        topicActionsCreators,
        UploadFileActionCreators,
        taskActionCreators,
        personnelActionsCreators,
        commentActionCreators,
        searchActionCreators,
        chatActionCreators,
        slaActionCreators,
        commonActionCreators,
        typePage,
        isEditPage,
    } = props;
    const history = useHistory();
    const dispatch = useDispatch();
    // account hiện tại
    const {
        formState: { errors },
        control,
        getValues,
        setValue,
    } = useForm({
        resolver: yupResolver(),
    });
    const currentUser = getUserInfoAruze()?.login;
    const userInfoAruze = getUserInfoAruze();
    const userProfile = getUserInfoAruze();
    const [serviceId, setServiceId] = useState(null);
    const [biddingRequest, setBiddingRequest] = useState(undefined);
    const [typeId, setTypeId] = useState(null);
    const [categoryId, setCategoryId] = useState(null);
    const [partnerDepartmentId, setPartnerDepartmentId] = useState(null);
    const location = useLocation();
    const { state } = location;
    // Set loading ban đầu nếu có state?.id (navigate từ detail về)
    const [isLoading, setIsLoading] = useState(false);
    // Biến loading riêng cho trường hợp navigate từ detail về create
    const [isLoadingFromDetail, setIsLoadingFromDetail] = useState(state?.id ? true : false);
    const [fileUpload, setFileUpload] = useState([]);
    const detailWorkV2 = useSelector((state) => state?.work?.dataWorkDetailV2);
    const processWorkResponse = useSelector((state) => state?.work?.dataWorkDetailNewV2);
    const processWork = processWorkResponse?.DATA?.DATA;
    // add group chat
    const dataGroupChat = useSelector((state) => state?.chat?.dataListChatChannel);
    const dataDetailApprovedInfo = useSelector((state) => state?.work?.dataDetailApprovedInfo);
    const attributesList = useSelector((state) => state.configTopic.listAttributes);
    const InfoSLA = useSelector((state) => state.SLA.dataInfoSLA);
    const dataCreateChannel = useSelector((state) => state?.chat?.dataCreateChannel);

    const listChannelsSelected = useSelector((state) => state?.chat?.listChannelsSelected);
    const [listFundAll, setListFundAll] = React.useState({
        page: 1,
        listData: [],
        hasMore: true,
    });
    const [listCommitmentAll, setListCommitmentAll] = React.useState({
        page: 1,
        listData: [],
        hasMore: true,
    });
    const [dataSearchAll, setDataSearchAll] = React.useState({
        page: 1,
        listData: [],
        hasMore: true,
    });
    const listDepartment = useSelector((s) => s.work.dataRequestListDeparment);
    const isStatusSuccessReject = useSelector((state) => state.work.status.isRejectWork);

    const dataListTaskByRequestId = useSelector((state) => state.task.dataListTaskByRequestId);
    const dataListTask = useSelector((state) => state.task.dataListTask) || [];
    const isReloadComment = useSelector((state) => state?.comment?.status?.isReload);
    const isCreateChannelRocket = useSelector((state) => state?.chat?.status?.isCreatedChannel);
    const listMemberRocket = useSelector((state) => state?.chat?.listMemberRocket);
    const listTheme = useSelector((state) => state.theme.dataListTheme);
    const [processWorkFlow, setProcessWorkFlow] = useState(false);
    const [idClone, setIdClone] = useState(null);
    const [statusWork, setStatusWork] = useState(false);
    const [savedDataCloneWork, setSavedDataCloneWork] = useState(null);
    const [channelIDs, setChannelIds] = useState([]);
    const [visibleDialog, setVisibleDialog] = useState(false);
    const [typeDialog, setTypeDialog] = useState('');
    const [txtMaxFile, setTxtMaxFile] = useState('');
    const [deliverableItem, setDeliverableItem] = useState(null);
    const [dataRequire, setDataRequire] = useState([]);
    const [dataUpdateWorkList, setDataUpdateWorkList] = useState([]);
    const [isWorkStartSuccess, setIsWorkStartSuccess] = useState(false);
    const [department, setDepartment] = React.useState([]);
    const [isVisibleDone, setIsVisibleDone] = useState(false);
    const [currentId, setCurrentId] = useState('');
    const [serviceChangeID, setServiceChangeID] = useState('');
    const [duplicateTypeID, setDuplicateTypeID] = useState(null);
    const [dataComment, setDataComment] = useState({
        comment: '',
        files: [],
        errorFiles: [],
        fileRejections: [],
        isCheckfileMax: true,
        isCheckTypeFileNotSupported: true,
    });
    const [listAcceptFiles, setlistAcceptFiles] = useState([]);
    const [listErrorFiles, setlistErrorFiles] = useState([]);
    const [listfileRejections, setlistfileRejections] = useState([]);
    const [errorElementId, setErrorElementId] = useState('');
    const [isLoadingBindingClone, setIsLoadingBindingClone] = React.useState(false);

        // Set Breadcrumb
        useEffect(() => {
          // Kiểm tra nếu có id từ state (navigate từ detail về) → đây là trường hợp chỉnh sửa
          const isEditMode = (id || state?.id) && !isEditPage && typePage !== 'schedule';
          // Set breadcrumb for news list page
          dispatch(
              settingCommonAction.setBreadcrumb([
                  { label: 'EWG', path: '/home-page' },
                  { label: 'Công việc', path: PATH_ROUTE.dashboard },
                  { label: isEditPage ? 'Chỉnh sửa công việc định kỳ' : typePage === 'schedule' ? 'Chi tiết công việc định kỳ' : isEditMode ? 'Chỉnh sửa tờ trình' : 'Tạo mới tờ trình' },
              ])
          );
          return () => {
              dispatch(settingCommonAction.clearBreadcrumb());
          };
      }, [isEditPage, id, state?.id, typePage]);

    const listNewAttribute =
        Array.isArray(attributesList.attribute) && attributesList.attribute.length > 0
            ? attributesList.attribute
            : [];
    const listConvertAttribute =
        listNewAttribute.length > 0
            ? listNewAttribute.map((item) => {
                  return {
                      id: item?.attribute_id,
                      label: item?.attribute,
                      value: item?.attribute_id,
                      value_ids:
                          Array.isArray(item?.value_ids) &&
                          item?.value_ids?.length > 0 &&
                          item?.value_ids.map((v) => {
                              return convertObjectValue(v);
                          }),
                  };
              })
            : [];
    const budgetRecods = useSelector((s) => s.work.listFundCode);
    const listBudgetRecords = budgetRecods?.DATA;
    const { id } = useParams();
    let request_id = +id;
    const [dataCreateProfile, setDataCreateProfile] = useState(dataDefaultCreateProfile);
    const [isFund, setIsFund] = useState(false);
    
    // Track xem đã gọi getRequestAttachments chưa để tránh gọi nhiều lần
    const hasCalledGetAttachmentsRef = useRef(false);
    // Track danh sách file ban đầu (từ API) để so sánh khi update
    const initialFilesRef = useRef([]);

    const idPlanConfig = new URLSearchParams(location.search).get('idPlanConfig') || state?.planId;
    const targetId = new URLSearchParams(location.search).get('targetId'); // Lấy targetId từ URL query params
    const taskId = new URLSearchParams(location.search).get('taskId') || state?.taskId;
    const requestAssignState = useSelector((state) => state.requestAssign?.requestAssignState);

    // Set loading ngay khi có state?.id (navigate từ detail về)
    useEffect(() => {
        if (state?.id) {
            // Set loading khi navigate từ detail về (có state?.id)
            // Route /request/new-cms không có id trong pathname, nên id từ useParams() sẽ là undefined
            setIsLoadingFromDetail(true);
        }
    }, [state?.id]);

    const getDetailFrequencyWork = (id) => {
        dispatch(
            getDetailScheduleRequest({
                login: userInfoAruze.login,
                schedule_id: parseInt(id),
            })
        );
    };

    const getWorkDetail = (request_id) => {
        const {
            workDetailContent,
            getWorkDetail,
            getWorkDetailV2,
            getDetailApprovedInfo,
            getWorkDetailNewV2,
        } = workActionCreators;
        const { getUrgencyConfig, getImpactConfig } = getConfigInfoActionCreators;

        if (typePage === 'schedule') {
            const payload = {
                login: currentUser,
                limit: 100,
                page: 1,
                type_menu: 'cms',
                request_type: 'cms',
                type_id: request_id,
            };
            getDetailFrequencyWork(request_id);
            getUrgencyConfig({ ...payload, config_type: 'urgency', check_config_request_rule: true });
            getImpactConfig({ ...payload, config_type: 'impact', check_config_request_rule: true });
        } else {
            getWorkDetailNewV2({
                login: currentUser,
                id: +request_id,
                org_level: 4, // level phòng ban để group
            });
        }
    };

    // Hàm để gọi API lấy file attachments khi edit mode
    const getRequestAttachments = useCallback(async (request_id) => {
        if (!request_id || !currentUser) return;
        
        try {
            const payload = {
                login: currentUser,
                id: +request_id,
                org_level: 4,
                type: '',
            };
            const res = await apiGetRequestAttachment(payload);
            if (res?.data?.result?.RESULT === 'SUCCESS') {
                const attachments = res?.data?.result?.DATA;
                // Convert file format từ API response sang format của dataCreateProfile.files
                // Response từ apiGetRequestAttachment có structure: {name, id, create_date, create_user: {name}, url?, ...}
                const listFileUploaded = attachments?.original && Array.isArray(attachments.original) && attachments.original.length > 0
                    ? attachments.original.map((i) => {
                          if (!i || !i.id) return null;
                          return {
                              name: i.name || '', // Component có thể dùng cả name hoặc file_name
                              file_name: i.name || '', // Map thêm file_name để đảm bảo compatibility
                              url: i.url || '', // URL để download, có thể empty nếu không có
                              user: i.create_user?.name || '',
                              date: i.create_date || '',
                              id: i.id || null,
                          };
                      }).filter(Boolean)
                    : [];
                
                // Set vào dataCreateProfile với check an toàn
                // Chỉ set nếu có file và chưa có files trong dataCreateProfile (tránh override data từ processWork)
                if (listFileUploaded.length > 0) {
                    // Lưu danh sách file ban đầu để so sánh khi update
                    initialFilesRef.current = listFileUploaded.map(f => f.id).filter(Boolean);
                    
                    setDataCreateProfile((prev) => {
                        try {
                            if (!prev) {
                                return { ...dataDefaultCreateProfile, files: listFileUploaded };
                            }
                            // Nếu đã có files từ processWork, không override
                            if (prev?.files && Array.isArray(prev.files) && prev.files.length > 0) {
                                return prev;
                            }
                            // Chỉ update nếu files thay đổi để tránh infinite loop
                            const currentFiles = prev?.files || [];
                            const currentFilesStr = JSON.stringify(currentFiles.map(f => f.id).sort());
                            const newFilesStr = JSON.stringify(listFileUploaded.map(f => f.id).sort());
                            if (currentFilesStr === newFilesStr) {
                                return prev;
                            }
                            return { ...prev, files: listFileUploaded };
                        } catch (err) {
                            // Nếu có lỗi khi set state, return prev để không crash
                            console.error('Error setting files in getRequestAttachments:', err);
                            return prev || dataDefaultCreateProfile;
                        }
                    });
                }
            }
        } catch (error) {
            console.error('Error getting attachments:', error);
            return;
        }
    }, [currentUser]);

    useEffect(() => {
        // Lấy id từ URL params hoặc từ state (khi navigate từ detail về create)
        const requestId = id || state?.id;
        if (requestId) {
            // Kiểm tra required từ state
            const isRequired = state?.required === true;
            
            if (isRequired) {
                // Nếu required === true, gọi API check_request_creator trước
                const payload = {
                    data: {
                        login: userInfoAruze?.login,
                        id: requestId
                    },
                    key: 'request.request',
                    method: 'check_request_creator',
                };
                
                commonApi(payload)
                    .then((res) => {
                        const { RESULT = '', STATUS_CODE = '', DATA = false } = res?.data?.result || {};
                        if (RESULT === 'SUCCESS') {
                            // Nếu check thành công, tiếp tục gọi getWorkDetailNewV2 để fill data
                            getWorkDetail(+requestId);
                            // getRequestAttachments sẽ được gọi trong useEffect khi processWork có data
                        } else {
                            // Nếu check không thành công, không gọi API detail
                            setIsLoadingFromDetail(false);
                            toastFail('Bạn không có quyền chỉnh sửa tờ trình này');
                        }
                    })
                    .catch(() => {
                        setIsLoadingFromDetail(false);
                        toastFail('Không thể kiểm tra quyền chỉnh sửa');
                    });
            } else {
                // Nếu required === false hoặc không có, gọi getWorkDetailNewV2 trực tiếp
                getWorkDetail(+requestId);
                // getRequestAttachments sẽ được gọi trong useEffect khi processWork có data
            }
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [id, state?.id, state?.required]);

    useEffect(() => {
        dispatch(getThemeAction.resetThemeGroupBy());
    }, []);

    useEffect(() => {
        if (
            detailWorkV2 &&
            Object.keys(detailWorkV2)?.length > 0 &&
            detailWorkV2?.flag_approved === true
        ) {
            getDetailApproved(+id);
        }
    }, [detailWorkV2]);
    const getDetailApproved = (request_id) => {
        const { getDetailApprovedInfo } = workActionCreators;
        getDetailApprovedInfo({ request_id });
    };

    // useEffect(() => {
    //   if (detailWorkV2 && detailWorkV2?.parent_id && detailWorkV2?.parent_id?.id)
    //     return handleGetDataParent(detailWorkV2?.parent_id?.id);
    // }, [detailWorkV2]);

    // const handleGetDataParent = (id) => {
    //   const { actionGetParent } = workActionCreators;
    //   actionGetParent({ login: currentUser, id:+id, org_level: 4 });
    // };
    const workStatus = useSelector((state) => state.work.status);
    const dataCloneWork = useSelector((s) => s.work.dataCloneWork);

    useEffect(() => {
        // get data clone TODO
        const { isCloneWork } = workStatus;
        if (isCloneWork) {
            // Lưu dataCloneWork vào state local trước khi reset
            if (dataCloneWork && Object.keys(dataCloneWork).length > 0) {
                setSavedDataCloneWork(dataCloneWork);
            }
            setBiddingRequest(dataCloneWork?.bid_forwarding_request_id);
            getWorkDetail(state && state?.id ? state?.id : idClone ? +idClone : null);
            workActionCreators.resetWork();
        }
    }, [workStatus]);

    useEffect(() => {
        const requestId = id || state?.id;
        if (!requestId || !processWork || Object.keys(processWork).length === 0) {
            return;
        }
        
        // Kiểm tra xem processWork có list_attachment_url không
        // Nếu có thì dùng data từ đó, nếu không thì gọi API getRequestAttachments
        if (processWork?.list_attachment_url && Array.isArray(processWork.list_attachment_url) && processWork.list_attachment_url.length > 0) {
            // Có data từ processWork, dùng data này
            const listFileUploaded = processWork.list_attachment_url.map((i) => {
                if (!i) return null;
                return {
                    name: i.file_name || '',
                    url: i.attachment_url || '',
                    user: i.user_name || '',
                    date: i.write_date || '',
                    id: i.attachment_id || null,
                };
            }).filter(Boolean);
            
            if (listFileUploaded.length > 0) {
                // Lưu danh sách file ban đầu để so sánh khi update
                initialFilesRef.current = listFileUploaded.map(f => f.id).filter(Boolean);
                
                setDataCreateProfile((prev) => {
                    if (!prev) {
                        return { ...dataDefaultCreateProfile, files: listFileUploaded };
                    }
                    // Chỉ update nếu files thay đổi để tránh infinite loop
                    const currentFiles = prev?.files || [];
                    const filesChanged = JSON.stringify(currentFiles) !== JSON.stringify(listFileUploaded);
                    if (!filesChanged) {
                        return prev;
                    }
                    return { ...prev, files: listFileUploaded };
                });
            }
        } else {
            // Không có data từ processWork, gọi API getRequestAttachments
            const currentRequestId = processWork.id;
            // Chỉ gọi nếu chưa gọi cho requestId này
            if (!hasCalledGetAttachmentsRef.current || hasCalledGetAttachmentsRef.current !== currentRequestId) {
                hasCalledGetAttachmentsRef.current = currentRequestId;
                // Gọi API để lấy file attachments
                getRequestAttachments(+requestId);
            }
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [processWork?.id, id, state?.id]);
    
    // Reset ref khi requestId thay đổi
    useEffect(() => {
        const requestId = id || state?.id;
        if (requestId) {
            // Reset ref khi có requestId mới
            if (hasCalledGetAttachmentsRef.current && hasCalledGetAttachmentsRef.current !== +requestId) {
                hasCalledGetAttachmentsRef.current = false;
            }
        }
    }, [id, state?.id]);
    useEffect(() => {
        if (processWork && attributesList) {
            const { attribute_value_ids } = processWork;
            if (Array.isArray(attribute_value_ids) && attribute_value_ids.length > 0) {
                const listIdAttributesDetail =
                    listConvertAttribute?.length > 0 ? listConvertAttribute?.map((e) => e.id) : [];

                // Fix bug list attribute trả ra bị lệch vị trí so với attribute_value_ids
                const temp = [];
                listIdAttributesDetail.forEach((attId) => {
                    const item = attribute_value_ids.find((att) => att.attribute?.id === attId);
                    if (item) temp.push(item);
                });
                const list_attribute_value_id =
                    Array.isArray(temp) && temp?.length > 0 ? temp.map((item) => item?.id) : [];
                setDataCreateProfile({
                    ...dataCreateProfile,
                    list_attribute_id: listIdAttributesDetail,
                    list_attribute_value_id: list_attribute_value_id,
                });
            }
        }
    }, [processWork, attributesList]);

    useEffect(() => {
        if (processWork && Object.keys(processWork).length > 0) {
            // Tắt loading sau khi load xong data từ getWorkDetail (khi navigate từ detail về)
            if (state?.id) {
                setIsLoadingFromDetail(false);
            }
            return convertDataDetail(processWork);
        }
    }, [processWork, state?.id]);

    // Xử lý khi API trả về ERROR - back về màn trước đó
    const errorWork = useSelector((state) => state.work.errors);
    useEffect(() => {
        // Kiểm tra error từ API getWorkDetailNewV2
        if (errorWork && errorWork.RESULT === 'ERROR' && (state?.id || id)) {
            setIsLoadingFromDetail(false);
            // Back về màn trước đó
            history.goBack();
        }
    }, [errorWork, state?.id, id, history]);

    // Set expect_work_result từ savedDataCloneWork khi có dữ liệu clone
    useEffect(() => {
        if (savedDataCloneWork?.expect_work_result) {
            const expectWorkResult = savedDataCloneWork.expect_work_result;
            // Cập nhật dataCreateProfile nếu chưa có expect_work_result
            if (dataCreateProfile && (!dataCreateProfile.expect_work_result || dataCreateProfile.expect_work_result === '')) {
                setDataCreateProfile((prev) => ({
                    ...prev,
                    expect_work_result: expectWorkResult,
                }));
            }
            // Set vào form
            setValue('expect_work_result', expectWorkResult);
        }
    }, [savedDataCloneWork]);
    const convertDataDetail = (data) => {
        setServiceId(data?.service_id?.id);
        setTypeId(data?.request_type?.id);
        setCategoryId(data?.category_id?.id);
        const impact =
            data?.default_impact?.length > 0
                ? data?.default_impact?.find((i) => i.active)?.code
                : '1';
        const urgency =
            data?.default_urgency?.length > 0
                ? data?.default_urgency?.find((i) => i.active)?.code
                : '1';
        // Lấy expect_work_result từ processWork, nếu không có thì lấy từ savedDataCloneWork (đã lưu trước khi reset)
        // Sử dụng savedDataCloneWork thay vì dataCloneWork vì dataCloneWork đã bị reset thành {}
        const cloneData = savedDataCloneWork || dataCloneWork;
        const expectWorkResult = data?.expect_work_result 
            || cloneData?.expect_work_result 
            || '';
        setDataCreateProfile({
            ...dataCreateProfile,
            service_id: data?.service_id.id,
            type_id: data?.request_type.id,
            category_id: data?.category_id.id,
            default_impact: impact,
            default_urgency: urgency,
            short_name: data?.short_name,
            fund_reason: data?.fund_reason,
            urgency_reason: data?.urgency_reason || '',
            expect_work_result: expectWorkResult,
        });
        // Set giá trị vào form để hiển thị trong input
        if (expectWorkResult) {
            setValue('expect_work_result', expectWorkResult);
        }
    };

    // set isFund

    useEffect(() => {
        if (listTheme && processWork && Object.keys(processWork)?.length > 0) {
            const { request_type } = processWork;
            const { id } = request_type;
            const is_fund =
                Array.isArray(listTheme) &&
                listTheme?.length > 0 &&
                listTheme.find((i) => i.id === id)?.is_fund;
            setIsFund(is_fund);
        }
    }, [listTheme, processWork]);

    useEffect(() => {
        if (processWork && listBudgetRecords) {
            const { fund_lines } = processWork;
            if (Array.isArray(fund_lines) && fund_lines?.length > 0) {
                if (fund_lines[0]?.name) {
                    const list =
                        listBudgetRecords?.length > 0
                            ? listBudgetRecords.find(
                                  (item) => item?.code === fund_lines[0]?.fund_id?.name
                              )?.fund_lines
                            : [];

                    const totalAmoutFund =
                        list?.length > 0
                            ? list.map((i) => i.amount_fund).reduce((p, c) => p + c)
                            : 0;
                    const totalAdvanceFund =
                        list?.length > 0
                            ? list.map((i) => i.amount_advance).reduce((p, c) => p + c)
                            : 0;
                    setDataCreateProfile({
                        ...dataCreateProfile,
                        related_amount_fund: totalAmoutFund,
                        related_amount_advance: totalAdvanceFund,
                    });
                }
            }
        }
    }, [processWork, budgetRecods]);
    // Effect các list không điều kiện

    // useEffect(() => {
    //     getListDataService();
    // }, []);
    // refactor call api
    useEffect(() => {
        if (isFund) {
            getListDataUnConditioned();
            getListReason();
        }
    }, [isFund]);
    const getListDataUnConditioned = () => {
        const { getListFundCenter } = getfundCenterActionCreators;
        const { getListDepartment } = departmentActionCreators;
        const { getListReason } = getReasonActionCreators;
        const { getListCommitment } = getCommitmentActionCeators;
        const payload = {
            login: currentUser,
            limit: 100, // todo next page select
            page: 1,
        };
        getListFundCenter(payload);
        getListReason(payload);
        getListCommitment(payload);
        getListDepartment(payload);
    };

    // func lấy nhóm chức năng
    const getListDataService = () => {
        const { getConfigInfo } = getConfigInfoActionCreators;
        const payload = {
            login: currentUser,
            type_menu: 'cms',
            config_type: 'service', // cms => ho so, service desk => dich vu ho tro, task => giao việc
            limit: 100, // todo next page select
            page: 1,
            check_config_request_rule: true,
        };
        getConfigInfo(payload);
    };

    useEffect(() => {
        dispatch(
            departmentAction.getDocumentTypeListAction({
                login: userInfoAruze?.login,
                params: {
                    limit: 100,
                    keyword: '',
                    page: 1,
                },
            })
        );
    }, []);

    // effect get list chức năng nhiệm vụ
    // useEffect(() => {
    //   if (serviceId) {
    //     const payloadTest = {
    //       login: currentUser,
    //       type_menu: 'cms',
    //       service_ids: [parseInt(serviceId)],
    //       limit: 100, // todo next page select
    //       page: 1,
    //     }
    //     getListDataTheme(payloadTest);
    //   }
    // }, [serviceId]);
    // const getListDataTheme = (payload) => {
    //   const { getListThemeGroupBy } = getThemeActionCreators;
    //   getListThemeGroupBy(payload);
    // };
    // effect get list lcv , thuộc tính

    useEffect(() => {
        if (typeId) {
            handleGetListDataByTypeId(typeId);
        }
    }, [typeId]);

    useEffect(() => {
        if (typeId && categoryId) {
            getListAttributes(typeId, categoryId);
        }
    }, [typeId, categoryId]);
    const handleGetListDataByTypeId = (id) => {
        // action dispatch get value
        const { getUrgencyConfig, getImpactConfig, getAttributeConfig } =
            getConfigInfoActionCreators;

        const { getListCategory } = getCategoryActionCreators;
        const payload = {
            login: currentUser,
            limit: 100,
            page: 1,
            type_menu: 'cms',
            request_type: 'cms',
            type_id: +id,
            check_config_request_rule: true,
        };

        // call dispatch
        getListCategory(payload);
        getUrgencyConfig({ ...payload, config_type: 'urgency' });
        getImpactConfig({ ...payload, config_type: 'impact' });
        // getListAttributes(+id);
    };
    // effect get list người chủ trì
    useEffect(() => {
        if (partnerDepartmentId) {
            handleGetListUserByDepartmentId(partnerDepartmentId);
        }
    }, [partnerDepartmentId]);

    const handleGetListUserByDepartmentId = (id) => {
        const { getUserDepartment } = departmentActionCreators;
        const payload = {
            login: currentUser,
            limit: 50,
            partner_department_id: Number(id),
            page: 1,
        };
        getUserDepartment(payload);
    };
    const handleChangeFilterProfile = (key, value) => {
        if (key === 'request_text') {
            const currentData = { ...dataCreateProfile };
            setDataCreateProfile({ ...currentData, request_text: value });
        }
        if (key === 'name_request') {
            const currentData = { ...dataCreateProfile };
            setDataCreateProfile({ ...currentData, name_request: value });
        }
        if (key === 'expect_work_result') {
            const currentData = { ...dataCreateProfile };
            setDataCreateProfile({ ...currentData, expect_work_result: value });
        }
        if (key === 'refreshAdvance') {
            const currentData = { ...dataCreateProfile };
            currentData.budget_lines =
                currentData?.budget_lines?.length > 0
                    ? currentData?.budget_lines.map((bud) => {
                          let advance_amount = '';
                          if (bud?.is_fund_related) {
                              advance_amount = bud?.related_amount_advance;
                          }
                          return { ...bud, advance_amount };
                      })
                    : [];
            setDataCreateProfile({ ...currentData });
        }
        if (key === 'service_id') {
            setServiceId(value?.value);
            setServiceChangeID(value?.value);
            setTypeId(null);
            setCategoryId(null);
            setDataCreateProfile({
                ...dataCreateProfile,
                type_id: null,
                category_id: null,
                service_id: value?.value ? +value?.value : null,
                attributes: [],
                author_department_id: userProfile?.department_id,
            });
        }
        if (key === 'type_id') {
            setTypeId(value?.value);
            setIsFund(value?.is_fund);
            setCategoryId(null);
            //check chọn lại chức năng nhiệm vụ đã chọn trước
            if (duplicateTypeID !== value?.data?.id) {
                setDataCreateProfile({
                    ...dataCreateProfile,
                    type_id: value?.value ? +value?.value : null,
                    category_id: null,
                    budget_lines: [],
                    list_attribute_value_id: [],
                });
            }
            setDuplicateTypeID(value?.data?.id);
        }
        if (key === 'category_id') {
            setCategoryId(value?.value);
            setDataCreateProfile({
                ...dataCreateProfile,
                category_id: value?.value ? +value?.value : null,
                list_attribute_value_id: [],
            });
        }

        if (key === 'document_type_id') {
            setCategoryId(value?.value);
            setDataCreateProfile({
                ...dataCreateProfile,
                document_type_id: value?.value ? +value?.value : null,
            });
        }
        if (key === 'partner_department_id') {
            setPartnerDepartmentId(value?.value);
            setDataCreateProfile({
                ...dataCreateProfile,
                partner_department_id: value?.value ? +value?.value : null,
            });
        }
        if (key === 's_user_id') {
            setDataCreateProfile({
                ...dataCreateProfile,
                s_user_id: value?.value ? +value?.value : null,
            });
        }
        if (key === 'attributes') {
            const currentData = { ...dataCreateProfile };
            currentData.list_attribute_value_id[value?.position] =
                value?.value_id && value?.value_id?.id ? +value.value_id.id : null;
            setDataCreateProfile(currentData);
        }
        if (key === 'default_impact') {
            const currentData = { ...dataCreateProfile };

            (currentData.default_impact = value && value?.value ? String(value?.value) : null),
                setDataCreateProfile(currentData);
        }
        if (key === 'default_urgency') {
            const currentData = { ...dataCreateProfile };

            (currentData.default_urgency = value && value?.value ? String(value?.value) : null),
                setDataCreateProfile(currentData);
        }
        if (key === 'fund_center_id') {
            const currentData = { ...dataCreateProfile };

            const { position, item } = value;

            currentData.budget_lines[position].fund_center_id = item;

            return setDataCreateProfile(currentData);
        }
        if (key === 'commitment_group_id') {
            const currentData = { ...dataCreateProfile };
            const { position, item } = value;
            currentData.budget_lines[position].commitment_group_id = item;

            setDataCreateProfile(currentData);
        }
        if (key === 'cost_department_id') {
            const currentData = { ...dataCreateProfile };
            const { position, item } = value;

            currentData.budget_lines[position].cost_department_id = +item?.id;

            setDataCreateProfile(currentData);
        }
        if (key === 'newFileds') {
            const currentData = { ...dataCreateProfile };
            const payload = {
                fund_center_id: value?.fund_center_id,
                commitment_group_id: value?.commitment_group_id,
                budget_amount: value?.budget_amount,
                advance_amount: value?.advance_amount,
                isChecked: value?.isChecked,
                residual_amount: '',
                related_amount_advance: value?.related_amount_advance,
                related_amount_fund: value?.related_amount_fund,
                cost_department_id: null,
            };
            if (Array.isArray(currentData?.budget_lines) && currentData?.budget_lines?.length > 0) {
                currentData?.budget_lines?.push(payload);
                setDataCreateProfile(currentData);
            } else {
                const array = [];
                array.push(payload);
                setDataCreateProfile({ ...currentData, budget_lines: array });
            }
        }
        if (key === 'deleteFileds') {
            const currentData = { ...dataCreateProfile };
            currentData.budget_lines.splice(value, 1);

            setDataCreateProfile({ ...currentData });
        }
        if (key === 'advance_amount') {
            const currentData = { ...dataCreateProfile };
            const { position, item } = value;
            currentData.budget_lines[position].advance_amount = item;
            setDataCreateProfile(currentData);
        }
        if (key === 'budget_amount') {
            const currentData = { ...dataCreateProfile };
            const { position, item } = value;

            currentData.budget_lines[position].budget_amount = item;
            setDataCreateProfile(currentData);
        }
        if (key === 'checked') {
            const currentData = { ...dataCreateProfile };

            const { position, item } = value;

            currentData.budget_lines[position].isChecked = item.target.checked;

            setDataCreateProfile(currentData);
        }
        if (key === 'files') {
            setFileUpload(value);

            setDataCreateProfile({ ...dataCreateProfile, files: value });
        }
        if (key === 'short_name') {
            setDataCreateProfile({ ...dataCreateProfile, short_name: value });
        }
        if (key === 'fund_info') {
            const list =
                Array.isArray(value?.fund_lines) && value?.fund_lines?.length > 0
                    ? value?.fund_lines
                    : [];
            const listConvert =
                list?.length > 0
                    ? list.map((item) => {
                          return {
                              // xoa check value de default cho gia tri ns va tam ung
                              fund_center_id:
                                  item?.fund_center_id && item?.fund_center_id?.id
                                      ? convertObjectValue(item?.fund_center_id)
                                      : [],
                              commitment_group_id:
                                  item?.commitment_group_id && item?.commitment_group_id?.id
                                      ? convertObjectValue(item?.commitment_group_id)
                                      : null,
                              budget_amount: item?.amount_fund,
                              advance_amount: item?.amount_advance,
                              cost_department_id:
                                  item?.commitment_department_id &&
                                  item?.commitment_department_id?.id
                                      ? item?.commitment_department_id?.id
                                      : null,
                              related_amount_advance: item?.amount_advance,
                              related_amount_fund: item?.amount_fund,
                              isChecked: item?.excluded,
                              is_fund_related: true,
                          };
                      })
                    : [];
            const cloneData = { ...dataCreateProfile };
            cloneData.budget_lines = [...listConvert];
            cloneData.related_fund_id = value && value?.id ? value?.id : null;
            setDataCreateProfile(cloneData);
        }
        if (key === 'fund_reason_id1') {
            const payload = {
                ...dataCreateProfile,
                fund_reason_id1: value && value?.id ? value?.id : null,
            };
            setDataCreateProfile(payload);
        }
    };
    const onClickSave = (params) => {
        const isFund = params?.is_fund ? true : false;
        if (typeDialog === '' && !visibleDialog && typeDialog !== 'chat') {
            delete dataCreateProfile.fund_lines;
            const fundLines =
                dataCreateProfile?.budget_lines?.length > 0
                    ? dataCreateProfile?.budget_lines
                          .map((item) => {
                              // "Đơn vị chịu chi phí" -> commitment_department_id
                              const commitmentDeptId = item.department_pay_id?.id || item.department_pay_id?.value || null;
                              // Map "Nguồn" (cost_department_id) -> excluded
                              // cost_department_id.id === 1 (Trong ngân sách) => excluded = false
                              // cost_department_id.id === 2 (Ngoài ngân sách) => excluded = true
                              const costDeptId = item.cost_department_id?.id || item.cost_department_id?.value;
                              const excluded = costDeptId === 2 ? true : false; // 2 = Ngoài ngân sách
                              
                              return {
                                  fund_center_id: item.fund_center_id?.id,
                                  commitment_group_id: item.commitment_group_id?.id,
                                  amount_fund: item.budget_amount || 0,
                                  residual_amount: item.residual_amount,
                                  amount_advance: item.advance_amount || 0,
                                  commitment_department_id: commitmentDeptId, // "Đơn vị chịu chi phí" - id của đơn vị
                                  excluded: excluded, // "Nguồn" - từ cost_department_id
                                  related_amount_fund: item?.related_amount_fund || 0,
                                  related_amount_advance: item?.related_amount_advance || 0,
                              };
                          })
                          .filter((item) => item.fund_center_id !== null && item.amount_fund !== 0)
                    : [];

            const otherFundLines =
                params?.budget_lines?.length > 0
                    ? params?.budget_lines.map((item) => {
                          // "Đơn vị chịu chi phí" -> commitment_department_id
                          const commitmentDeptId = item.department_pay_id?.id || item.department_pay_id?.value || null;
                          // Map "Nguồn" (cost_department_id) -> excluded
                          // cost_department_id.id === 1 (Trong ngân sách) => excluded = false
                          // cost_department_id.id === 2 (Ngoài ngân sách) => excluded = true
                          const costDeptId = item.cost_department_id?.id || item.cost_department_id?.value;
                          const excluded = costDeptId === 2 ? true : false; // 2 = Ngoài ngân sách
                          
                          return {
                              fund_center_id: item.fund_center_id?.id,
                              commitment_group_id: item.commitment_group_id?.id,
                              amount_fund: item.amount_fund || 0,
                              residual_amount: item.residual_amount,
                              amount_advance: item.advance_amount || 0,
                              commitment_department_id: commitmentDeptId, // "Đơn vị chịu chi phí" - id của đơn vị
                              excluded: excluded, // "Nguồn" - từ cost_department_id
                              related_amount_fund: item?.related_amount_fund || 0,
                              related_amount_advance: item?.related_amount_advance || 0,
                              cost_department_id: item?.cost_department_id?.id,
                          };
                      })
                    : [];

            // if(isFund){
            //   if(fundLines.length <= 0){
            //     setErrorElementId('fund_lines')
            //   }
            // if(fundLines.length > 0 || params?.short_name !== '' || dataCreateProfile?.fund_reason_id1) {
            //     const isBoolean =  fundLines.some( e => {
            //       const total = e.amount_fund - e.amount_advance
            //       return total < 0
            //     });
            //     if(isBoolean){
            //       return   setErrorElementId('fund_lines')
            //     }
            //   }
            // }

            if (params.isSaveTemplate) {
                if (!params.name_clone || params.name_clone.trim() === '') {
                    return toastFail('Chưa nhập tên biểu mẫu');
                }
            }
            const listFundLinseRequest =
                fundLines?.length > 0
                    ? fundLines.map((item) => {
                          return {
                              ...item,
                              fund_center_id: item.fund_center_id,
                              commitment_group_id: item.commitment_group_id,
                              amount_fund: item.amount_fund,
                              residual_amount: item.residual_amount,
                              amount_advance: item.amount_advance - item?.related_amount_advance,
                              commitment_department_id: item.commitment_department_id, // "Đơn vị chịu chi phí" - đã map từ department_pay_id
                          };
                      })
                    : [];

            const listOtherFundLinseRequest =
                otherFundLines?.length > 0
                    ? otherFundLines.map((item) => {
                          return {
                              //   ...item,
                              fund_center_id: item.fund_center_id,
                              commitment_group_id: item.commitment_group_id,
                              amount_fund: Number(String(item.amount_fund).replace(/,/g, '')) || 0,
                              residual_amount: item.residual_amount,
                              amount_advance:
                                  Number(String(item.amount_advance).replace(/,/g, '')) || 0,
                              commitment_department_id: item.commitment_department_id, // "Đơn vị chịu chi phí" - đã map từ department_pay_id
                              excluded: item.excluded, // "Nguồn" - đã map từ cost_department_id trong otherFundLines
                          };
                      })
                    : [];
            setIsLoading(false);

            const payload = {
                data: {
                    ...dataCreateProfile,
                    po_code: params?.po_code,
                    type: id ? processWork.type : 'cms',
                    name_request: params?.name_request,
                    expect_work_result: params?.expect_work_result,
                    request_text: params?.request_text,
                    short_name: params?.short_name,
                    reason_id: params.reason_id?.value || false,
                    note: params?.note || '',
                    created_by_id: userProfile.uid,
                    date_created: convertTimeStampLocalToUTC(
                        moment().format('YYYY-MM-DD HH:mm:ss'),
                        'YYYY-MM-DD HH:mm:ss'
                    ),
                    partner_name: params.partner_name,
                    contract_department_sign: params.contract_department_sign,
                    fund_reason: params.fund_reason,
                    fund_lines: params?.collapseNganSach
                        ? listFundLinseRequest?.length > 0
                            ? listFundLinseRequest
                            : listOtherFundLinseRequest
                        : [],
                    assign_department_id: params?.department_id?.value
                        ? Number(params?.department_id?.value)
                        : false,
                    user_id: params?.user_id?.value ? Number(params?.user_id?.value) : false,
                    deadline_date: convertDateStringLocalToISOUTC(params?.deadline_date), // deadline 'YYYY-MM-DD HH:mm:ss',
                    list_attribute_id:
                        listNewAttribute?.length > 0
                            ? listNewAttribute.map((i) => i.attribute_id)
                            : [],
                    returned_request_ids: params?.returned_request_ids || [],
                    urgency_reason: params?.urgency_reason || '',
                    bid_forwarding_request_id: biddingRequest,
                    project_id: params?.project_id?.id ? +params?.project_id?.id : undefined,
                    pre_tax_value: params?.pre_tax_value,
                    after_tax_value: params?.after_tax_value,
                    //phong ban chu tri
                    partner_department_id: params?.phong_ban_chu_tri?.id,
                    personal_responsible_id: params?.nguoi_chu_tri?.id,
                    document_type_id: params?.document_type_id?.id,
                    fund_reason_id: params?.fund_reason_id1?.id,
                    number_of_artifacts: params?.number_of_artifacts 
                        ? Number(params.number_of_artifacts.toString().replace(/,/g, ''))
                        : undefined,
                },
                request_id: id ? id : null,
                login: currentUser,
                start: params?.start,
            };
            if (!params?.department_id?.value) {
                delete payload.data.assign_department_id;
            }
            if (!params?.user_id?.value) {
                delete payload.data.user_id;
            }
            if (!params?.deadline_date || params?.deadline_date === 'Invalid date') {
                delete payload.data.deadline_date;
            }
            if (!params?.collapseTrinhHo) {
                delete payload.data.partner_department_id;
                delete payload.data.personal_responsible_id;
            }
            if (!params?.collapseVuotcap) {
                // hiện tại chưa define
            }
            if (!params?.collapseGiaTri) {
                delete payload.data.pre_tax_value;
                delete payload.data.after_tax_value;
            }
            if (!params?.collapseNganSach) {
                delete payload.data.fund_reason_id;
                delete payload.data.short_name;
                delete payload.data.fund_lines;
            }

            delete payload.data.fund_reason_id1;
            delete payload.data.budget_lines;

            if (dataCreateProfile.type === 'cms') {
                payload.data.s_user_id = params?.nguoi_chu_tri?.id;
            }
            if (dataCreateProfile?.default_impact === '3') {
                payload.data.request_password = params?.password_document;
            }

            // Khi edit, gọi API action_update thay vì actionUpdateProfile
            const requestId = id || state?.id;
            if (requestId) {
                // Kiểm tra required từ state - nếu là "Rất quan trọng" thì cần check quyền trước
                const isRequired = state?.required === true;
                
                // Function để gọi API update
                const callUpdateApi = () => {
                    // Gọi API action_update với payload format mới
                    // Lấy default_impact từ params (form values khi submit - ưu tiên nhất), sau đó từ getValues(), cuối cùng từ dataCreateProfile
                    
                    // Ưu tiên lấy từ params (form values khi submit) - đây là giá trị mới nhất từ form
                    const defaultImpactValue = params?.default_impact || getValues()?.default_impact || dataCreateProfile?.default_impact;
                    
                    let defaultImpactCode = '1'; // Default value
                    
                    if (defaultImpactValue) {
                        if (typeof defaultImpactValue === 'object' && defaultImpactValue !== null) {
                            // Nếu là object, lấy value trước (đây là giá trị thực tế), sau đó code hoặc id
                            defaultImpactCode = defaultImpactValue?.value || defaultImpactValue?.code || defaultImpactValue?.id || '1';
                        } else if (typeof defaultImpactValue === 'string' || typeof defaultImpactValue === 'number') {
                            // Nếu là string hoặc number, dùng trực tiếp
                            defaultImpactCode = String(defaultImpactValue);
                        }
                    }
                    
                    const updatePayloadData = {
                        // Thông tin chung
                        document_type_id: params?.document_type_id?.id,
                        number_of_artifacts: params?.number_of_artifacts 
                            ? Number(params.number_of_artifacts.toString().replace(/,/g, ''))
                            : undefined,
                        
                        // Thông tin bổ sung
                        default_impact: defaultImpactCode,
                        request_password: defaultImpactCode === '3' ? params?.password_document : undefined,
                        assign_department: params?.department_id?.value ? Number(params?.department_id?.value) : undefined,
                        user_id: params?.user_id?.value ? Number(params?.user_id?.value) : undefined,
                        deadline_date: params?.deadline_date ? convertDateStringLocalToISOUTC(params?.deadline_date) : undefined,
                        
                        // Nội dung
                        name_request: params?.name_request,
                        request_text: params?.request_text,
                        expect_work_result: params?.expect_work_result,
                        
                        // Trình hộ
                        partner_department_id: params?.collapseTrinhHo ? (params?.phong_ban_chu_tri?.id || params?.partner_department_id) : undefined,
                        s_user_id: params?.collapseTrinhHo && dataCreateProfile.type === 'cms' ? params?.nguoi_chu_tri?.id : undefined,
                        
                        // Bổ sung ngân sách
                        fund_reason_id: params?.collapseNganSach ? (params?.fund_reason_id1?.id || params?.fund_reason_id) : undefined,
                        short_name: params?.collapseNganSach ? params?.short_name : undefined,
                        
                        // Chi tiết ngân sách
                        fund_lines: params?.collapseNganSach && (listFundLinseRequest?.length > 0 || listOtherFundLinseRequest?.length > 0)
                            ? (listFundLinseRequest?.length > 0 ? listFundLinseRequest : listOtherFundLinseRequest).map((item) => ({
                                fund_center_id: item.fund_center_id,
                                commitment_group_id: item.commitment_group_id,
                                amount_fund: item.amount_fund,
                                amount_advance: item.amount_advance,
                                commitment_department_id: item.commitment_department_id,
                                excluded: item.excluded,
                                residual_amount: item.residual_amount || '',
                            }))
                            : undefined,
                    };
                    
                    // Xóa các field undefined để không gửi lên
                    Object.keys(updatePayloadData).forEach(key => {
                        if (updatePayloadData[key] === undefined) {
                            delete updatePayloadData[key];
                        }
                    });
                    
                    // Console.log payload để debug
                    console.log('[Update] Payload cuối cùng gửi lên API:', updatePayloadData);
                    
                    // Tính toán các file đã bị xóa (có trong initialFilesRef nhưng không còn trong dataCreateProfile.files)
                    const currentFileIds = (dataCreateProfile?.files || [])
                        .filter(f => f?.id && !(f instanceof File || f instanceof Blob))
                        .map(f => f.id);
                    const deletedFileIds = initialFilesRef.current.filter(id => !currentFileIds.includes(id));
                    
                    // Function để gọi API xóa file và sau đó gọi API update
                    const deleteFilesAndUpdate = async () => {
                        // Nếu có file cần xóa, gọi API xóa trước
                        if (deletedFileIds.length > 0) {
                            try {
                                const deletePayload = {
                                    data: {
                                        login: userInfoAruze?.login,
                                        params: {
                                            attachment_ids: deletedFileIds
                                        }
                                    },
                                    key: 'request.request',
                                    method: 'delete_attachment',
                                };
                                
                                const deleteRes = await commonApi(deletePayload);
                                if (deleteRes?.data?.result?.RESULT !== 'SUCCESS') {
                                    toastFail(deleteRes?.data?.result?.MESSAGE || 'Xóa file đính kèm thất bại');
                                    setIsLoading(false);
                                    return;
                                }
                            } catch (deleteError) {
                                console.error('Error deleting attachments:', deleteError);
                                toastFail('Xóa file đính kèm thất bại');
                                setIsLoading(false);
                                return;
                            }
                        }
                        
                        // Sau khi xóa file thành công (hoặc không có file cần xóa), gọi API update
                        setIsLoading(true);
                        commonApi({
                            data: {
                                params: {
                                    data: updatePayloadData,
                                },
                                id: +requestId,
                                login: userInfoAruze?.login,
                            },
                            key: 'request.request',
                            method: 'action_update',
                        })
                            .then((res) => {
                            if (res?.data?.result?.RESULT === 'SUCCESS') {
                                toastSuccess(res?.data?.result?.MESSAGE || 'Cập nhật thành công');
                                
                                // Nếu có files cần upload, gọi API upload file
                                if (fileUpload && fileUpload.length > 0) {
                                    const formDataUploadFile = new FormData();
                                    formDataUploadFile.append('request_id', +requestId);
                                    formDataUploadFile.append('login', userInfoAruze?.login);
                                    formDataUploadFile.append('request_action', 'original');
                                    
                                    for (let i = 0; i < fileUpload.length; i++) {
                                        formDataUploadFile.append('file', fileUpload[i]);
                                    }
                                    
                                    uploadFileApi(formDataUploadFile)
                                        .then((uploadRes) => {
                                            const { RESULT = '', MESSAGE = '' } = uploadRes?.data?.result || {};
                                            if (RESULT === 'SUCCESS') {
                                                toastSuccess(MESSAGE || 'Tải file đính kèm thành công');
                                                setFileUpload([]);
                                                
                                                // Navigate đến detail screen sau khi upload file thành công
                                                const isVeryImportant = defaultImpactCode === '3';
                                                const queryParams = new URLSearchParams();
                                                if (isVeryImportant) {
                                                    queryParams.append('required', 'true');
                                                }
                                                queryParams.append('display_type', 'cms');
                                                
                                                history.push({
                                                    pathname: `${PATH_ROUTE.detailRequestNew}/${requestId}`,
                                                    search: `?${queryParams.toString()}`,
                                                });
                                                setIsLoading(false);
                                            } else {
                                                toastFail(MESSAGE || 'Tải file đính kèm thất bại');
                                                setFileUpload([]);
                                                setIsLoading(false);
                                            }
                                        })
                                        .catch((uploadError) => {
                                            console.error('Error uploading files:', uploadError);
                                            toastFail('Tải file đính kèm thất bại');
                                            setFileUpload([]);
                                            setIsLoading(false);
                                        });
                                } else {
                                    // Không có files, navigate ngay
                                    const isVeryImportant = defaultImpactCode === '3';
                                    const queryParams = new URLSearchParams();
                                    if (isVeryImportant) {
                                        queryParams.append('required', 'true');
                                    }
                                    queryParams.append('display_type', 'cms');
                                    
                                    history.push({
                                        pathname: `${PATH_ROUTE.detailRequestNew}/${requestId}`,
                                        search: `?${queryParams.toString()}`,
                                    });
                                    setIsLoading(false);
                                }
                            } else {
                                toastFail(res?.data?.result?.MESSAGE || 'Cập nhật không thành công');
                                setIsLoading(false);
                            }
                            })
                            .catch((error) => {
                                toastFail(error?.data?.result?.MESSAGE || 'Cập nhật không thành công');
                                setIsLoading(false);
                            });
                    };
                    
                    // Gọi function để xóa file và update
                    deleteFilesAndUpdate();
                };
                
                // Nếu required === true, gọi API check_request_creator trước
                if (isRequired) {
                    setIsLoading(true);
                    const checkPayload = {
                        data: {
                            login: userInfoAruze?.login,
                            id: +requestId
                        },
                        key: 'request.request',
                        method: 'check_request_creator',
                    };
                    
                    commonApi(checkPayload)
                        .then((res) => {
                            const { RESULT = '' } = res?.data?.result || {};
                            if (RESULT === 'SUCCESS') {
                                // Nếu check thành công, tiếp tục gọi API update
                                callUpdateApi();
                            } else {
                                // Nếu check không thành công, hiển thị lỗi
                                setIsLoading(false);
                                toastFail(res?.data?.result?.MESSAGE || 'Bạn không có quyền chỉnh sửa tờ trình này');
                            }
                        })
                        .catch((error) => {
                            setIsLoading(false);
                            toastFail(error?.data?.result?.MESSAGE || 'Không thể kiểm tra quyền chỉnh sửa');
                        });
                } else {
                    // Nếu không required, gọi API update trực tiếp
                    callUpdateApi();
                }
            } else {
                setIsLoading(true);
                const callback = (id) => {
                  if (id && id !== '') {
                    setIsLoading(true);
                    const payload = {
                        login: userInfoAruze?.login,
                        request_ids: [+id],
                    };
                    getWorkStartApi(payload)
                        .then((res) => {
                          if (res?.data?.result?.RESULT === 'SUCCESS') {
                                const searchParams = new URLSearchParams();
                                if (id) {
                                    searchParams.set('jobId', id);
                                }
                                // Truyền targetId vào URL nếu có (từ URL query params hoặc state)
                                const targetIdToPass = targetId || state?.monthItemId;
                                if (targetIdToPass) {
                                    searchParams.set('targetId', targetIdToPass);
                                }
                                // Xử lý cả trường hợp có idPlanConfig và không có idPlanConfig (CREATE mode)
                                if (idPlanConfig) {
                                    // Case: Có idPlanConfig → redirect đến URL có id
                                    history.push({
                                      pathname: `${PATH_ROUTE.createPlanConfig}/${idPlanConfig}`,
                                      search: searchParams.toString(),
                                      state: {
                                          componentType: state.componentType,
                                          pageRoot: state.pageRoot,
                                          planId: idPlanConfig,
                                          monthItemId: targetIdToPass || state.monthItemId,
                                          typeOfSideBar: SIDEBAR_TYPE.SECOND_FLOOR,
                                      },
                                    });
                                } else if (taskId) {
                                    history.push({
                                        pathname: requestAssignState.mode === 'create'
                                            ? `${PATH_ROUTE.createRequestAssign}`
                                            : `${PATH_ROUTE.createRequestAssign}/${requestAssignState.id}`,
                                        search: requestAssignState.mode === 'create' ? '?mode=create' : '?mode=edit',
                                        state: requestAssignState,
                                    });
                                } else if (state?.pageRoot === 'create-request-assign') {
                                    history.push({
                                        pathname: requestAssignState.mode === 'create'
                                            ? `${PATH_ROUTE.createRequestAssign}`
                                            : `${PATH_ROUTE.createRequestAssign}/${requestAssignState.id}`,
                                        search: requestAssignState.mode === 'create' ? '?mode=create' : '?mode=edit',
                                        state: requestAssignState,
                                    });
                                } else if (state?.pageRoot === PAGE_ROOT.PLAN) {
                                    // Case: CREATE mode (không có idPlanConfig) → redirect về URL ban đầu với query params
                                    // Lấy query params ban đầu và thêm jobId, targetId
                                    const originalParams = new URLSearchParams();
                                    // Nếu có originalQueryParams, sử dụng nó; nếu không, tạo mới
                                    if (state?.originalQueryParams) {
                                        Object.entries(state.originalQueryParams).forEach(([key, value]) => {
                                            originalParams.set(key, value);
                                        });
                                    }
                                    if (id) {
                                        originalParams.set('jobId', id);
                                    }
                                    if (targetIdToPass) {
                                        originalParams.set('targetId', targetIdToPass);
                                    }
                                    
                                    history.push({
                                      pathname: PATH_ROUTE.createPlanConfig,
                                      search: originalParams.toString(),
                                      state: {
                                          componentType: state.componentType || COMPONENT_TYPE.CREATE,
                                          pageRoot: state.pageRoot,
                                          monthItemId: targetIdToPass || state.monthItemId,
                                          typeOfSideBar: SIDEBAR_TYPE.SECOND_FLOOR,
                                      },
                                    });
                                }
                            } else {
                                toastFail(res?.data?.result?.reason);
                            }
                        })
                        .catch((err) => toastFail('Gửi hồ sơ không thành công'))
                        .finally(() => {
                            setIsLoading(false);
                        });
                }
                };
                // Xử lý callback cho cả EDIT mode (có idPlanConfig) và CREATE mode (không có idPlanConfig)
                // Chỉ cần check pageRoot === PAGE_ROOT.PLAN, không cần check originalQueryParams
                // Vì originalQueryParams có thể là null nhưng vẫn cần redirect về DeclarePlan
                if(idPlanConfig || taskId || state?.pageRoot === 'create-request-assign' || state?.pageRoot === PAGE_ROOT.PLAN) {
                    payload.callback = callback;
                }
                workActionCreators.creatWork(payload);
            }
        }
    };
    // useEffect(() => {
    //    getListFundCode({
    //     login: currentUser,
    //     page: 1,
    //     limit: 100,
    //     filter_condition: {},
    //   });

    // }, []);
    // const getListFundCode = (payload) => {
    //   const { actionGetListFundCode } = workActionCreators;
    //   actionGetListFundCode(payload);
    // };
    // useEffect(() => {
    //   if (dataCreateProfile.budget_lines.length <= 0) {
    //     handleChangeFilterProfile('newFileds')
    //   }
    // }, [dataCreateProfile])
    const getListReason = () => {
        const { actionGetListFundReason } = workActionCreators;
        const payload = {
            login: currentUser,
            page: 1,
            limit: 100,
            filter_condition: {},
        };
        actionGetListFundReason(payload);
    };
    const getListAttributes = (data, category_id) => {
        const { getAllListAttributes } = topicActionsCreators;

        const payload = {
            login: currentUser,
            type_id: data ? +data : undefined,
            page: 1,
            limit: 100,
            type: 'cms',
            category_id: category_id ? +category_id : undefined,
        };
        getAllListAttributes(payload);
    };
    useEffect(() => {
        handleRefreshData();
    }, []);

    useEffect(() => {
        if (taskId) {
            handleCloneWorkWithTaskId({ id: taskId });
        }
    }, [taskId]);
    const handleRefreshData = () => {
        // data trong contant dang thay doi theo connect --> can tu set lai data default cho page
        const dataReset = {
            category_id: null, // loai cong viec
            default_impact: '1', // muc do quan trong
            default_urgency: '1', // muc do uu tien
            security_level: false, // muc do bao mat
            service_id: null, // nhom chuc nang
            type_id: null, // chu de
            total_budget: 0,
            total_budget_out: 0,
            related_fund_id: null,
            budget_lines: [],
            list_attribute_id: [],
            list_attribute_value_id: [],
            attributes: [
                // {
                //     attribute: '',
                //     attribute_value: ''
                // }
            ],
            is_allow_pass: false,
            name_request: '', //tieu de
            expect_work_result: '', // ket qua can dat duoc
            request_text: '', // mo ta cong viec
            date_created: '',
            short_name: '',
            reason_id: null,
            type: 'cms',
            user_id: false,
            note: '',
            allow_level_pass: false, // vượt cấp
            assign_department_id: false,
            date_assigned: false,
            author_department_id: false,
            chanel_ids: [],
            deliverables_line: [],
            fund_type: false,
            partner_department_id: false,
            personal_responsible_id: false,
            project_id: false,
            s_user_id: false,
            valid_date: false,
            files: [],
        };
        setDataCreateProfile(dataReset);
        const { resetWork, actionResetContentProfile } = workActionCreators;
        const { resetListAttributes } = topicActionsCreators;
        const { actionResetDefaultImpactUrgency } = getConfigInfoActionCreators;
        const { actionResetFundCenter } = getfundCenterActionCreators;
        const { actionResetCommitment } = getCommitmentActionCeators;
        actionResetFundCenter();
        actionResetCommitment();
        actionResetDefaultImpactUrgency();
        actionResetContentProfile();
        resetWork();
        resetListAttributes();
        setServiceId(null);
        setTypeId(null);
        setCategoryId(null);
        setFileUpload([]);
        setPartnerDepartmentId(null);
        // setIsLoading(false);
        setIdClone(null);
        setCurrentId(null);
        setIdClone(null);
    };
    //update Worklist
    const handleUpdateWorkList = () => {
        const dataTmp = dataUpdateWorkList;
        const { updateWorkList } = workActionCreators;
        let worklist_ids = [];
        if (dataTmp && Array.isArray(dataTmp) && dataTmp.length > 0) {
            dataTmp.map((item) => {
                worklist_ids.push({
                    worklist_id: item?.id,
                    completed: item?.completed ? 1 : 0,
                });
            });
            updateWorkList({
                worklist_ids,
            });
        }
    };

    //action validation
    const handleValidationWork = (data) => {
        const { actionValidationWork } = workActionCreators;
        actionValidationWork({
            request_id: currentId && currentId !== ' ' ? +currentId : request_id,
            reason: data?.reason,
            flag_ok: data?.flag_ok,
        });
    };

    //action refuse done
    const handleRefuseDoneWork = (data) => {
        const { actionRefuseDoneWork } = workActionCreators;
        actionRefuseDoneWork({
            request_id: currentId && currentId !== ' ' ? +currentId : +request_id,
            comment: data?.comment,
        });
    };

    //action done
    const handleDoneWork = (reason) => {
        const { actionDoneWork } = workActionCreators;
        actionDoneWork({
            personal_attitude: '0',
            quality_of_work: '0',
            comment: '',
            request_id: currentId && currentId !== ' ' ? +currentId : +request_id,
            done_reason: reason,
            action_type: typeDialog === 'action_done' ? 'approval' : null,
        });
    };

    //action continue
    const handleContinueWork = (id) => {
        const { actionContinueWork } = workActionCreators;
        if (id) {
            actionContinueWork({ request_id: +id });
        } else {
            actionContinueWork({ request_id: +request_id });
        }
    };
    //action active
    const handleActiveWork = (id) => {
        const { actionActiveWork } = workActionCreators;
        let payload = {};
        if (id && id !== '') {
            payload = {
                request_id: +id,
            };
        } else {
            payload = {
                request_id: +request_id,
            };
        }
        actionActiveWork(payload);
    };
    //
    // const handleCloneWork = () => {
    //   const { cloneWork } = workActionCreators;
    //   cloneWork({ request_id });
    //   const request_type = _.get(processWork, 'type', '');
    //   request_type === 'task' && history.push(PATH_ROUTE.createBusiness);
    //   request_type === 'cms' && history.push(PATH_ROUTE.createProfile);
    //   request_type === 'service_desk' && history.push(PATH_ROUTE.createServices);
    // };

    const handleReceiveWork = (id) => {
        const { workStart } = workActionCreators;
        let payload = {};
        if (id && id !== '') {
            payload = {
                login: userInfoAruze?.login,
                request_ids: [+id],
            };
        } else {
            payload = {
                login: userInfoAruze?.login,
                request_ids: [+request_id],
            };
        }
        workStart(payload);
        setIsWorkStartSuccess(true);
    };

    const handleCancelWork = (id) => {};

    const handleRejectWork = (data) => {
        const { comment } = data;
        const { rejectWorkAction } = workActionCreators;
        const payload = {
            login: userInfoAruze.login,
            request_id: currentId && currentId !== ' ' ? +currentId : request_id,
            reason: comment,
        };

        rejectWorkAction(payload);
    };
    const handleCompleteWork = (wait_done_reason) => {
        const { waitRate } = workActionCreators;
        if (processWork?.deliverables) {
            const currentIndex = processWork?.deliverables.findIndex(
                (item) => item?.completed === false
            );
            if (currentIndex !== -1) {
                toastFail('Bạn chưa cập nhật đủ các Kết quả');
            } else {
                const payload = {
                    request_id: currentId && currentId !== ' ' ? +currentId : request_id,
                    wait_done_reason,
                    login: userInfoAruze.login,
                };
                waitRate(payload);
            }
        }
    };
    //odoo chat
    const handleShowChat = (channel) => {
        const listTmp = [...listChannelsSelected];
        const timeShow = new Date().getTime();
        const checkUnique = listTmp.findIndex((item) => item?.channel_id === channel?.channel_id);
        if (checkUnique === -1) {
            return handleSaveChannelSelected([
                ...listTmp,
                { ...channel, isHidden: false, showAt: timeShow },
            ]);
        } else {
            if (
                !isTop3TimeStamp(
                    listTmp[checkUnique].showAt,
                    listTmp,
                    listTmp[checkUnique]?.isHidden
                )
            ) {
                listTmp[checkUnique].showAt = timeShow;
                listTmp[checkUnique].isHidden = false;
                return handleSaveChannelSelected(listTmp);
            }
        }
    };
    // phân công lại
    const onClickSaveReAssignment = (data) => {
        workActionCreators.workReassign({
            login: userInfoAruze?.login,
            user_id: parseInt(data.user_id?.value),
            request_id: currentId && currentId !== ' ' ? +currentId : request_id,
            assign_department: parseInt(data?.assign_department.value),
            comment: data.comment,
        });
    };
    const onClickSaveRefuse = (data) => {
        handleRejectWork(data);
    };
    //rocket chat
    const handleSaveChannelSelected = (data) => {
        const { updateChannelSelectedLocal } = chatActionCreators;
        updateChannelSelectedLocal(data);
        //rocket chat
        // if(paramSrc?.type =='rocketchat'){
        setBubbleChatSession(data);
        // }
    };

    const onClickUpdateWork = (data) => {
        // eslint-disable-next-line no-undef
        const formDataUpdate = new FormData();
        formDataUpdate.append('login', userInfoAruze?.login);
        formDataUpdate.append('deliverables_id', deliverableItem.id);
        formDataUpdate.append('result', data.result);
        formDataUpdate.append('completed', data.completed);

        if (!_.isEmpty(fileUpload)) {
            for (let i = 0; i < fileUpload.length; i++) {
                formDataUpdate.append('file', fileUpload[i]);
            }
        }

        workActionCreators.updateWorkResult(formDataUpdate);
    };

    const openDialog = (key, id) => {
        setVisibleDialog(true);
        setTypeDialog(key);
        setCurrentId(id);
        if (key === 'personal_reviews' || key === 'confirm_done' || key === 'department_reviews') {
            getListRequestDeparment();
        }
        if (key === 'approveSLA' || key === 'changeTimeComplete') {
            getInfoSLA(id);
        }
    };

    const closeDialog = () => {
        setVisibleDialog(false);
        setTypeDialog('');
        setCurrentId('');
    };

    const handleCallPopupDone = (key, id) => {
        setIsVisibleDone(true);
        setTypeDialog(key);
        setCurrentId(id);
    };
    const handleActionsWork = (key, id) => {
        switch (key) {
            case 'action_refuse':
            case 'action_wait_done':
            case 'action_reassign':
            case 'action_reject':
            case 'confirm_done':
            case 'reject_done':
            case 'invite_rating':
            case 'personal_reviews':
            case 'department_reviews':
            case 'personal_reviews':
            case 'approveSLA':
            case 'changeTimeComplete':
            case 'updateResult':
            case 'expertise':
            case 'action_cancel':
            case 'completed10':
            case 'department_reviews':
            case 'action_done':
            case 'action_execute_done':
                return openDialog(key, id);

            //       case 'start_request_receipt':
            case 'start_request_receipt':
            case 'start_request':
                return handleReceiveWork(id);

            case 'cloneWork':
                return handleCloneWork(id);

            case 'save':
                return handleActiveWork(id);

            case 'continue':
                return handleContinueWork(id);
            default:
                break;
        }
    };

    const getDataDeliverable = (dataDeliverable) => {
        setDeliverableItem(dataDeliverable);
    };
    // duyet sla
    const getInfoSLA = (id) => {
        slaActionCreators.infoSLA({
            login: userInfoAruze?.login,
            request_id: +id,
        });
    };
    const submitChangeSLA = (data, reason_reject = '') => {
        slaActionCreators.approveSLA({
            login: userInfoAruze?.login,
            request_id: +id,
            flag_action: data, // approve || refuse
            reason_reject: reason_reject,
        });
    };
    const handleChangefileRejections = (item) => {
        setlistfileRejections([...listfileRejections, ...item]);
    };

    var listFiles = [];
    const handleDataComment = (key, value, remove) => {
        let listAgree = [];
        let listError = [];

        if (key === 'files') {
            if (!_.isEmpty(value)) {
                value.map((item) => {
                    if (item.size > 10485760) {
                        listError = [...listError, item];
                        setTxtMaxFile('File sẽ không được gửi do vượt quá 10MB');
                    } else {
                        listAgree = [...listAgree, item];
                        listFiles = [...listFiles, item];
                    }
                });
                if (remove) {
                    setlistErrorFiles([]);
                    setlistAcceptFiles([...listAgree]);
                    setlistfileRejections([]);
                    setDataComment({
                        ...dataComment,
                        isCheckfileMax: false,
                        isCheckTypeFileNotSupported: false,
                    });
                } else {
                    // const data = {
                    //   ...dataComment
                    // }
                    // data.files = [...dataComment.files, ...listAgree]
                    // setDataComment(data)
                    setlistErrorFiles([...listErrorFiles, ...listError]);
                    setlistAcceptFiles([...listAcceptFiles, ...listAgree]);
                }
            } else {
                setDataComment({
                    ...dataComment,
                    files: value,
                    errorFiles: [],
                    isCheckfileMax: false,
                });
            }
        }
        if (key === 'comment') {
            setDataComment({
                ...dataComment,
                comment: value,
            });
        }
    };

    useEffect(() => {
        setDataComment({
            ...dataComment,
            files: listAcceptFiles,
            errorFiles: listErrorFiles,
            fileRejections: listfileRejections,
            isCheckfileMax: listErrorFiles?.length > 0,
        });
    }, [listAcceptFiles, listErrorFiles, listfileRejections]);

    const onClickUploadComment = () => {
        const { createComment } = commentActionCreators;
        if (dataComment?.comment || dataComment?.files.length > 0) {
            const params = {
                login: userInfoAruze?.login,
                request_id,
                ...dataComment,
            };
            setDataComment({
                comment: '',
                files: [],
                errorFiles: [],
                fileRejections: [],
                isCheckfileMax: false,
                isCheckTypeFileNotSupported: false,
            });
            setlistAcceptFiles([]);
            setlistErrorFiles([]);
            setlistfileRejections([]);
            createComment(params);
        }
    };
    const handleCheckFileMax = (bool, check) => {
        setDataComment({
            ...dataComment,
            isCheckfileMax: bool,
        });
        if (check) {
            setlistErrorFiles([]);
        }
    };
    const handleCheckTypeSupported = (bool, check) => {
        setDataComment({
            ...dataComment,
            isCheckTypeFileNotSupported: bool,
        });
        if (check) {
            setlistfileRejections([]);
        }
    };

    const fetchListMember = (channel_id) => {
        const { getListChatMember } = chatActionCreators;
        getListChatMember({
            limit: 100,
            page: 1,
            channel_id,
        });
    };
    const fetchListFileShared = (channel_id) => {
        const { getFileShared } = chatActionCreators;
        getFileShared({
            limit: 100,
            page: 1,
            channel_id,
        });
    };

    const inviteMember = ({ channel_ids, member_ids }) => {
        const { inviteMember } = chatActionCreators;
        if (channel_ids && channel_ids.length > 0 && member_ids && member_ids.length > 0) {
            inviteMember({ member_ids, channel_ids });
        }
    };
    useEffect(() => {
        if (processWork?.name) {
            getListChannelByTopic(); //rocket chat
        }
    }, [processWork?.name]);

    useEffect(() => {
        if (listMemberRocket && listMemberRocket.length > 0 && isCreateChannelRocket) {
            inviteMemberJoinChannel();
        }
    }, [listMemberRocket, isCreateChannelRocket]);
    //rocket chat
    useEffect(() => {
        if (isCreateChannelRocket) {
            getListChannelByTopic();
        }
    }, [isCreateChannelRocket]);
    //ROCKET CHAT
    const getListChannelByTopic = () => {
        if (processWork?.name && request_id) {
            const topic = `REQ_${request_id}_${processWork?.name}`;
            const { getListChannelRocket } = chatActionCreators;
            getListChannelRocket({
                query: {
                    topic: { $regex: topic },
                },
                count: 5,
                offset: 0,
            });
        }
    };

    const inviteMemberJoinChannel = () => {
        const { inviteMemberChannelRocket } = chatActionCreators;
        const listMember = [];
        if (listMemberRocket && listMemberRocket.length > 0 && dataCreateChannel?._id) {
            listMemberRocket.map((item) => {
                listMember.push(item?._id);
            });
            inviteMemberChannelRocket({
                roomId: dataCreateChannel?._id,
                userIds: listMember,
            });
        }
    };

    const handleListMemberByEmail = (list_user) => {
        const { getAllMemberRocket } = chatActionCreators;
        return getAllMemberRocket({
            fields: {
                active: false,
                name: false,
                roles: false,
                avatarETag: false,
            },
            query: {
                'emails.address': {
                    $in: list_user,
                },
            },
        });
    };
    const createChannelRocket = ({ name, list_user }) => {
        if (
            Array.isArray(dataGroupChat) &&
            dataGroupChat?.length < 5 &&
            processWork?.name &&
            request_id
        ) {
            const { fetchCreateChannelRocket } = chatActionCreators;
            const topic = `REQ_${request_id}_${processWork?.name}`;
            handleListMemberByEmail(list_user);
            const uniqueId = makeId(5);
            return fetchCreateChannelRocket({
                name: name + '_' + uniqueId,
                description: name,
                members: [],
                readOnly: false,
                extraData: {
                    broadcast: false,
                    encrypted: false,
                    description: name,
                    topic,
                },
            });
        }
    };

    //getlist member rocketchat
    const searchMemberRocket = (key, value) => {
        const { searchMemberRocket } = chatActionCreators;
        searchMemberRocket({
            selector: {
                term: value,
            },
        });
    };

    const handleChangeDataWorkList = (key) => {
        let dataTmp = [...dataRequire];
        dataTmp[key].completed = !dataTmp[key].completed;
        setDataUpdateWorkList(dataTmp);
        return setDataRequire(dataTmp);
    };

    const handleChangeCreateSubtask = () => {
        history.push({
            pathname: `${PATH_ROUTE.createSubrequest}/${request_id}`,
            state: { type: detailWorkV2 && detailWorkV2?.type },
        });
    };
    const handleChangeBudgetAdvance = () => {
        history.push({
            pathname: `${PATH_ROUTE.createSubTaskCMS}/${request_id}`,
            state: { type: detailWorkV2 && detailWorkV2?.type },
        });
    };

    async function handleDownloadFile(attachmentID) {
        const data = await downloadFileRequest({
            request_id,
            attachment_ids: [attachmentID],
        });
        const result = data?.data?.result;
        if (result?.RESULT == 'SUCCESS' && result?.list_file && result?.list_file.length > 0) {
            result?.list_file.map((item) => {
                // eslint-disable-next-line no-undef
                var a = window.document.createElement('a');
                a.href = 'data:application/octet-stream;base64,' + item?.b64_file;
                a.download = `${item?.file_name}`;
                a.click(); // IE: "Access is denied"; see: https://connect.microsoft.com/IE/feedback/details/797361/ie-10-treats-blob-url-as-cross-origin-and-denies-access
            });
        }
    }
    const handleUpdatePage = (page, name, onSearch) => {
        if (name.includes('fund_center_id')) {
            if (dataSearchAll.hasMore && onSearch) {
                handleDataSearch(page);
            }
            if (listFundAll.hasMore && !onSearch) {
                setListFundAll({
                    page: page,
                    listData: listFundAll.listData,
                    hasMore: listFundAll.hasMore,
                });
                getFundCenter(page);
            }
        }
        if (name.includes('commitment_group_id')) {
            if (dataSearchAll.hasMore && onSearch) {
                handleDataSearch(page);
            }
            if (listCommitmentAll.hasMore && !onSearch) {
                setListCommitmentAll({
                    page: page,
                    listData: listCommitmentAll.listData,
                    hasMore: listCommitmentAll.hasMore,
                });
                getCommitment(page);
            }
        }
    };

    const resetDataSearch = () => {
        setDataSearchAll(DEFAULT_DATA_SCROLL);
    };

    const closeDoneDialog = () => {
        setIsVisibleDone(false);
    };
    const handleChangeFileUpdateWork = (listFile) => {
        setFileUpload(listFile);
    };

    const onClickSearchStaff = (key, value, type) => {
        setTypeDialog(type);
        if (key == 'key_word') {
            const { searchStaff } = searchActionCreators;
            searchStaff({
                limit: 100,
                page: 1,
                key_word: value,
            });
        }
    };

    const getListRequestDeparment = () => {
        const { getRequestDeparmentAction } = workActionCreators;
        getRequestDeparmentAction({ login: userInfoAruze.login, request_id: id ? +id : null });
    };

    useEffect(() => {
        if (Array.isArray(department) && department.length > 0) {
            handleGetDetail(department);
        }
    }, [department]);

    const handleGetDetail = (data) => {
        const { actionGetEvalutionByDepartment } = workActionCreators;
        const convertDepartment = convertDepartmentList
            .filter((item) => data.indexOf(item.label) !== -1)
            .map((item) => item.id);
        //todo
        const payload = {
            login: userInfoAruze.login,
            request_id: +id,
            departments: convertDepartment,
        };
        actionGetEvalutionByDepartment(payload);
    };

    const convertDepartmentList =
        Array.isArray(listDepartment?.department_list) &&
        listDepartment?.department_list?.length > 0
            ? listDepartment?.department_list?.map((item) => {
                  return {
                      id: item.id,
                      value: item.id,
                      label: item.name,
                  };
              })
            : [];

    useEffect(() => {
        if (
            convertDepartmentList &&
            Array.isArray(convertDepartmentList) &&
            convertDepartmentList.length === 1
        ) {
            const item = convertDepartmentList.map((i) => i.label);
            if (department.length > 0) return;
            return setDepartment(item);
        }
    }, [convertDepartmentList]);

    const handleCloneWork = async (event) => {
        const request_id = +event?.id;
        const { cloneWork } = workActionCreators;
        history.push({ pathname: PATH_ROUTE.newCreateProfile, state: { id } });
        setIdClone(request_id);
        cloneWork({ request_id });
        setIsLoadingBindingClone(true);
        return true;
    };

    const handleCloneWorkWithTaskId = async (event) => {
        const request_id = +event?.id;
        const { cloneWork } = workActionCreators;
        history.push({
            pathname: PATH_ROUTE.newCreateProfile,
            search: `?taskId=${request_id}`,
            state: { id } });
        setIdClone(request_id);
        cloneWork({ request_id });
        setIsLoadingBindingClone(true);
        return true;
    };

    const paramsForm = (data) => {
        setDataItem(data);
    };

    useEffect(() => {
        handleRefreshListAttribute();
    }, []);

    const handleRefreshListAttribute = () => {
        const { resetListAllAttribute } = topicActionsCreators;
        resetListAllAttribute();
    };

    const isWorkReassign = useSelector((state) => state?.work?.status?.isWorkReassign);
    const isReloadWork = useSelector((state) => state?.work?.status?.isReload);
    useEffect(() => {
        if (isWorkReassign) {
            getWorkDetail(+id);
            setCurrentId('');
        }
    }, [isWorkReassign]);

    useEffect(() => {
        if (isReloadWork) {
            getWorkDetail(+id);
            setCurrentId('');
        }
    }, [isReloadWork]);

    useEffect(() => {
        if (statusWork.isActionDoneSuccess) {
            setVisibleDialog(false);
            setCurrentId('');
            getWorkDetail(+id);
        }
    }, [statusWork]);

    useEffect(() => {
        if (isStatusSuccessReject) {
            setVisibleDialog(false);
            setCurrentId('');
            getWorkDetail(+id);
        }
    }, [isStatusSuccessReject]);

    const handleActionsWorkAprroved = (key, started, id) => {
        setCurrentId(id);
        if (key == 'action_done') {
            openDialog('action_done');
        }
        if (key === 'reassignment') {
        }
        return openDialog(key);
    };

    const handleCancelWorkAprroved = (reason) => {
        const { workCancel } = workActionCreators;
        workCancel({
            request_id,
            reason,
        });
    };
    const { user, active_to_noti, flag_approved, started } = detailWorkV2;
    const isCallStart =
        id && started && flag_approved && active_to_noti && userInfoAruze?.uid === user?.id;

    useEffect(() => {
        if (isCallStart) {
            const { workStart } = workActionCreators;
            workStart({
                login: currentUser,
                request_ids: [+id],
            });
        }
    }, [detailWorkV2]);

    useEffect(() => {
        const { isWorkStart } = workStatus;
        if (isWorkStart) {
            getWorkDetail(+id);
        }
    }, [workStatus]);

    const statusComment = useSelector((state) => state.comment.status);
    useEffect(() => {
        const { isCreateComment } = statusComment;
        if (isCreateComment) {
            getDataCommentDetail(+id);
        }
    }, [statusComment]);

    const getDataCommentDetail = (request_id) => {
        const { actionGetListDataComment } = commentActionCreators;
        const payload = { request_id, type_api: 'web' };
        actionGetListDataComment(payload);
    };

    useEffect(() => {
        if (workStatus.isBypassSuccess) {
            getWorkDetail(+id);
        }
    }, [workStatus]);

    return (
        <>
            <LoadingHelper
                openDialog={isLoadingFromDetail}
                onCloseDialog={() => setIsLoadingFromDetail(false)}
            />
            {isEditPage ? (
                <EditSchedule
            typePage={typePage}
            handleCancelSchedule={handleCancelSchedule} //huy edit schedule
            handleChangeFilterProfile={handleChangeFilterProfile}
            onClickSave={handleUpdateSchedule}
            setIsLoading={setIsLoading}
            isLoading={isLoading}
            dataCreateProfile={dataCreateProfile}
            fileUpload={fileUpload}
            handleActionsWork={handleActionsWork}
            visibleDialog={visibleDialog}
            typeDialog={typeDialog}
            closeDialog={closeDialog}
            onClickSaveRefuse={onClickSaveRefuse} // Từ chối công việc
            onClickSaveReAssignment={onClickSaveReAssignment} // phan cong lai cong viec
            onClickUpdateWork={onClickUpdateWork} // cap nhat cong viec
            getDataDeliverable={getDataDeliverable}
            deliverableItem={deliverableItem}
            handleChangeFileUpdateWork={handleChangeFileUpdateWork}
            submitChangeSLA={submitChangeSLA}
            InfoSLA={InfoSLA}
            handleChangefileRejections={handleChangefileRejections}
            dataComment={dataComment}
            isReload={isReloadComment}
            handleDataComment={handleDataComment}
            onClickUploadComment={onClickUploadComment}
            handleCheckFileMax={handleCheckFileMax}
            handleCheckTypeSupported={handleCheckTypeSupported}
            listChannelSelected={listChannelsSelected}
            fetchListMember={fetchListMember}
            fetchListFileShared={fetchListFileShared}
            onClickSearchStaff={onClickSearchStaff}
            inviteMember={inviteMember}
            createGroupChat={createChannelRocket}
            dataListTask={dataListTask}
            dataListTaskByRequestId={dataListTaskByRequestId}
            handleUpdateWorkList={handleUpdateWorkList}
            handleValidationWork={handleValidationWork}
            handleRefuseDoneWork={handleRefuseDoneWork}
            dataRequire={dataRequire}
            handleChangeDataWorkList={handleChangeDataWorkList}
            handleChangeCreateSubtask={handleChangeCreateSubtask}
            handleChangeBudgetAdvance={handleChangeBudgetAdvance}
            handleDownloadFile={handleDownloadFile}
            searchMemberRocket={searchMemberRocket}
            handleUpdatePage={handleUpdatePage}
            listFundAll={listFundAll} // don vi nhan ngan sach
            listCommitmentAll={listCommitmentAll} // nhom chi phionClickSaveReAssignment
            dataSearchAll={dataSearchAll}
            resetDataSearch={resetDataSearch}
            openPopupLoading={isWorkStartSuccess}
            handleRejectWork={handleRejectWork}
            setDepartment={setDepartment}
            department={department}
            convertDepartmentList={convertDepartmentList}
            handleCompleteWork={handleCompleteWork}
            closeDoneDialog={closeDoneDialog}
            isVisibleDone={isVisibleDone}
            handleDoneWork={handleDoneWork}
            handleCloneWork={handleCloneWork}
            handleCancelWork={handleCancelWork}
            handleReceiveWork={handleReceiveWork}
            handleActionsWorkAprroved={handleActionsWorkAprroved}
            handleCancelWorkAprroved={handleCancelWorkAprroved}
            handleRefreshData={handleRefreshData}
            handleShowChat={handleShowChat}
            getWorkDetail={getWorkDetail}
            dataItem={dataDefaultCreateProfile}
            setFileUpload={setFileUpload}
            setErrorElementId={setErrorElementId}
            errorElementId={errorElementId}
            currentId={currentId}
        />
    ) : (
        <NewCreateProFile
            typePage={typePage}
            handleCancelSchedule={handleCancelSchedule}
            handleChangeFilterProfile={handleChangeFilterProfile}
            onClickSave={typePage === 'schedule' ? handleUpdateSchedule : onClickSave}
            setIsLoading={setIsLoading}
            isLoading={isLoading}
            dataCreateProfile={dataCreateProfile}
            fileUpload={fileUpload}
            handleActionsWork={handleActionsWork}
            visibleDialog={visibleDialog}
            typeDialog={typeDialog}
            closeDialog={closeDialog}
            onClickSaveRefuse={onClickSaveRefuse} // Từ chối công việc
            onClickSaveReAssignment={onClickSaveReAssignment} // phan cong lai cong viec
            onClickUpdateWork={onClickUpdateWork} // cap nhat cong viec
            getDataDeliverable={getDataDeliverable}
            deliverableItem={deliverableItem}
            handleChangeFileUpdateWork={handleChangeFileUpdateWork}
            submitChangeSLA={submitChangeSLA}
            InfoSLA={InfoSLA}
            handleChangefileRejections={handleChangefileRejections}
            dataComment={dataComment}
            isReload={isReloadComment}
            handleDataComment={handleDataComment}
            onClickUploadComment={onClickUploadComment}
            handleCheckFileMax={handleCheckFileMax}
            handleCheckTypeSupported={handleCheckTypeSupported}
            listChannelSelected={listChannelsSelected}
            fetchListMember={fetchListMember}
            fetchListFileShared={fetchListFileShared}
            onClickSearchStaff={onClickSearchStaff}
            inviteMember={inviteMember}
            createGroupChat={createChannelRocket}
            dataListTask={dataListTask}
            dataListTaskByRequestId={dataListTaskByRequestId}
            handleUpdateWorkList={handleUpdateWorkList}
            handleValidationWork={handleValidationWork}
            handleRefuseDoneWork={handleRefuseDoneWork}
            dataRequire={dataRequire}
            handleChangeDataWorkList={handleChangeDataWorkList}
            handleChangeCreateSubtask={handleChangeCreateSubtask}
            handleChangeBudgetAdvance={handleChangeBudgetAdvance}
            handleDownloadFile={handleDownloadFile}
            searchMemberRocket={searchMemberRocket}
            handleUpdatePage={handleUpdatePage}
            listFundAll={listFundAll} // don vi nhan ngan sach
            listCommitmentAll={listCommitmentAll} // nhom chi phionClickSaveReAssignment
            dataSearchAll={dataSearchAll}
            resetDataSearch={resetDataSearch}
            openPopupLoading={isWorkStartSuccess}
            handleRejectWork={handleRejectWork}
            setDepartment={setDepartment}
            department={department}
            convertDepartmentList={convertDepartmentList}
            handleCompleteWork={handleCompleteWork}
            closeDoneDialog={closeDoneDialog}
            isVisibleDone={isVisibleDone}
            handleDoneWork={handleDoneWork}
            handleCloneWork={handleCloneWork}
            handleCancelWork={handleCancelWork}
            handleReceiveWork={handleReceiveWork}
            handleActionsWorkAprroved={handleActionsWorkAprroved}
            handleCancelWorkAprroved={handleCancelWorkAprroved}
            handleRefreshData={handleRefreshData}
            handleShowChat={handleShowChat}
            getWorkDetail={getWorkDetail}
            dataItem={dataDefaultCreateProfile}
            setFileUpload={setFileUpload}
            setErrorElementId={setErrorElementId}
            errorElementId={errorElementId}
            currentId={currentId}
            serviceChangeID={serviceChangeID}
            processWorkFlow={processWorkFlow}
            setTypeDialog={setTypeDialog}
            setVisibleDialog={setVisibleDialog}
            isLoadingBindingClone={isLoadingBindingClone}
            setIsLoadingBindingClone={setIsLoadingBindingClone}
        />
            )}
        </>
    );
};

const mapStateToProps = (state) => ({});
const mapDispatchToProps = (dispatch) => ({
    getConfigInfoActionCreators: bindActionCreators(getConfigInfoAction, dispatch),
    getThemeActionCreators: bindActionCreators(getThemeAction, dispatch),
    getCategoryActionCreators: bindActionCreators(getCategoryAction, dispatch),
    getReasonActionCreators: bindActionCreators(getReasonAction, dispatch),
    getfundCenterActionCreators: bindActionCreators(getfundCenterAction, dispatch),
    getCommitmentActionCeators: bindActionCreators(getCommitmentAction, dispatch),
    departmentActionCreators: bindActionCreators(departmentAction, dispatch),
    workActionCreators: bindActionCreators(workAction, dispatch),
    UploadFileActionCreators: bindActionCreators(uploadFileAction, dispatch),
    taskActionCreators: bindActionCreators(taskAction, dispatch),
    personnelActionsCreators: bindActionCreators(personnelActions, dispatch),
    topicActionsCreators: bindActionCreators(getListRequestAction, dispatch),
    chatActionCreators: bindActionCreators(chatActions, dispatch),
    commentActionCreators: bindActionCreators(commentActions, dispatch),
    searchActionCreators: bindActionCreators(searchActions, dispatch),
    commonActionCreators: bindActionCreators(commonActions, dispatch),
    slaActionCreators: bindActionCreators(slaActions, dispatch),
});

const withConnect = connect(mapStateToProps, mapDispatchToProps);

export default compose(withRouter, withConnect)(NewCreateProFileContainer);
