import CustomizedTabs from '@commons/Tabs';
import React, {
    useEffect,
    useState,
    useMemo,
    forwardRef,
    useImperativeHandle,
    useCallback,
} from 'react';
import { Box } from '@material-ui/core';
import GroupChannelRocketComponent from './GroupChannelRocket';
import HistorySLAComponent from './HistorySLAComponent';
import ListRating from './ListRatingComponent';
import TreeBusiness from './TreeBusiness';
import CommentAndAttachComponent from './CommentAndAttachment';
import RequestContentComponent from './RequestContentComponent';
import UploadFileRequestComponent from './UploadFileRequestComponent';
import AdditionalInformation from './AdditionalInformation';
import BudgetInfomation from './BudgetInfomation';
import TableRelatedFund from '@components/Admin/NewCreateProFileComponent/ListInfo/TableRelatedFund';
import { apiGetRequestSubTaskDetail } from '@services/apis/work';
import HistoryComponent from './HistoryComponent';
import { tabKeys } from '..';
import TabElementCustom from './TabElementCustom';
import { PATH_ROUTE } from '@constants/pathRoute';
import _ from 'lodash';

const Tabs = (props, ref) => {
    const {
        showListUser,
        tabs,
        dataSource,
        isDisabled,
        handleButtonApproveHistorySLA,
        handleButtonRejectHistorySLA,
        control,
        setValue,
        handleChangeFile,
        errors,
        dataForEdit,
        setDataForEdit,
        setChangeDataCustom,
        setReload,
        handleDownloadFile,
        fileUpload,
        returnRequestIds,
        setReturnRequestIds,
        setTypeDialog,
        setVisibleDialog,
        selectHistoryTab, // Nếu redirect từ thống kê chung tab phê duyệt sla thì mặc định chọn tab lịch sử SLA
        filesProgessing,
        setIsReloadFiles,
        isReloadFiles,
        isCheckProfilePage,
        messages,
        setDataSource,
        loadingSubtask,
        loadingAdditionalRequest,
        loadingAttachment,
        loadingRequestMessages,
        state,
    } = props;
    const index = selectHistoryTab ? tabs.findIndex((val) => val.key === 'history_SLA_tab') : 0;
    const idx = index > 0 ? index : 0;
    const labels = tabs
        .filter((val) => val?.key !== 'public_last_request_content_block')
        .map((val) => val.name);
    const [valueTab, setValueTab] = useState(0);
    const [tabSelect, setTabSlect] = useState(tabs[0]);

    const [dataChild, setDataChild] = useState([]);
    const [dataAddition, setDataAddition] = useState([]);
    const [loadingSubTaskDetail, setLoadingSubTaskDetail] = useState(false);
    const [loadingRequestDetail, setLoadingRequestDetail] = useState(false);

    useEffect(() => {
        if (tabs && tabs.length > 0) {
            const item = tabs[valueTab];
            setTabSlect(item);
        }
    }, [valueTab]);

    const handleActionsWorkAprroved = () => {};

    const handleActionsWork = () => {};

    const { root_request_id = {}, fund = {}, request_text = '' } = dataSource || {};

    const requestText = useMemo(() => {
        return { text: request_text };
    }, [request_text]);

    const handleClickFile = (item) => {
        handleDownloadFile(item.id);
    };

    function arrayMin(arr) {
        return arr.reduce(function (p, v) {
            return p < v ? p : v;
        });
    }
    const handleOnChangeText = (_, content) => {
        setChangeDataCustom('request_text', content);
        requestText.text = content;
    };

    const handleGetData = (data) => {
        setReturnRequestIds(data?.filter((i) => !i?.is_add));
    };

    const handleSetTabDefault = () => {
        setTabSlect(tabs[idx]);
        setValueTab(idx);
    };
    useImperativeHandle(
        ref,
        () => ({
            handleSetTabDefault,
        }),
        []
    );

    const fetchRequestDetail = useCallback(async () => {
        if (!loadingAdditionalRequest && !_.isEmpty(dataSource?.additional_request)) {
            setLoadingRequestDetail(true);
            const newRequestData = await Promise.all(
                dataSource?.additional_request?.map(async (elm) => {
                    const payload = {
                        id: elm.id,
                        org_level: 4,
                        type: state?.path_name === PATH_ROUTE.businessAwaitReview ? 'rating' : '',
                    };
                    const response = await apiGetRequestSubTaskDetail(payload);
                    if (response?.data?.result?.RESULT === 'SUCCESS') {
                        return response.data.result.DATA;
                    }
                    return [];
                })
            );
            setDataAddition(newRequestData);
            setLoadingRequestDetail(false);
        }
    }, [loadingAdditionalRequest, dataSource?.additional_request]);

    const fetchSubtaskDetail = useCallback(async () => {
        if (!loadingSubtask && !_.isEmpty(dataSource?.children)) {
            setLoadingSubTaskDetail(true);
            const allSubtasks = dataSource?.children.flatMap((child) => child.subtask);
            const subTaskNewData = await Promise.all(
                allSubtasks.map(async (elm) => {
                    const payload = {
                        id: elm.id,
                        org_level: 4,
                        type: state?.path_name === PATH_ROUTE.businessAwaitReview ? 'rating' : '',
                    };
                    const response = await apiGetRequestSubTaskDetail(payload);
                    if (response?.data?.result?.RESULT === 'SUCCESS') {
                        return response.data.result.DATA;
                    }
                    return [];
                })
            );
            const updatedChildren = dataSource.children.map((child) => {
                return {
                    ...child,
                    subtask: child.subtask.map((subtask) => {
                        const newSubtaskData = subTaskNewData.find((elm) => elm.id === subtask.id);
                        if (newSubtaskData) {
                            // QUAN TRỌNG: Preserve children từ subtask gốc
                            // API response có thể không có children hoặc có children khác
                            // Nên ưu tiên giữ children từ subtask gốc (từ dataSource ban đầu)
                            const originalChildren = subtask.children || [];
                            const newChildren = newSubtaskData.children || [];
                            
                            // Merge children: ưu tiên children từ API mới (vì đầy đủ hơn), sau đó là children từ subtask gốc
                            const mergedChildren = newChildren.length > 0 ? newChildren : originalChildren;
                            
                            return {
                                ...newSubtaskData,
                                // Preserve children từ subtask gốc hoặc từ API mới
                                children: mergedChildren
                            };
                        }
                        return subtask;
                    }),
                    number_of_artifacts: dataSource?.number_of_artifacts,
                };
            });
            setDataChild(updatedChildren);
            setLoadingSubTaskDetail(false);
        }
    }, [loadingSubtask, dataSource?.children]);

    useEffect(() => {
        setDataAddition(dataSource?.additional_request);
    }, [dataSource?.additional_request]);

    useEffect(() => {
        setDataChild(dataSource?.children);
    }, [dataSource?.children]);

    useEffect(() => {
        fetchSubtaskDetail();
    }, [fetchSubtaskDetail]);

    useEffect(() => {
        fetchRequestDetail();
    }, [fetchRequestDetail]);

    return (
        <>
            {labels?.length > 0 ? (
                <CustomizedTabs
                  labels={labels}
                  valueTab={valueTab}
                  setValueTab={setValueTab} 
                  hiddenAlertTriangle={
                    (dataSource?.attachments?.original?.length == 0 && filesProgessing?.length == 0)
                     ? true 
                     : false}
                />
            ) : undefined}
            {tabSelect && tabSelect.key === tabKeys.cms_content_tab && (
                <RequestContentComponent
                    data={dataSource}
                    handleOnChangeText={handleOnChangeText}
                    control={control}
                    setValue={setValue}
                    disabled={!isDisabled}
                    isShowTitle={false}
                    requestText={requestText}
                />
            )}
            {tabSelect && tabSelect.key === tabKeys.process_result && (
                <TreeBusiness
                    isDisabled={isDisabled}
                    handleActionsWork={handleActionsWork}
                    handleActionsWorkAprroved={handleActionsWorkAprroved}
                    children={dataChild}
                    additional_request={dataAddition}
                    setReload={setReload}
                    handleClickFile={handleClickFile}
                    showListUser={showListUser}
                    root_request_id={root_request_id}
                    setTypeDialog={setTypeDialog}
                    dataSource={dataSource}
                    setDataSource={setDataSource}
                    loadingSubtask={loadingSubtask}
                    loadingAdditionalRequest={loadingAdditionalRequest}
                    loadingSubTaskDetail={loadingSubTaskDetail}
                    loadingRequestDetail={loadingRequestDetail}
                />
            )}
            {tabSelect && tabSelect.key === tabKeys.attachments_tab && (
                <UploadFileRequestComponent
                    setReload={setReload}
                    attachments={dataSource?.attachments?.original}
                    errors={errors}
                    control={control}
                    handleChangeFile={handleChangeFile}
                    disabled={isDisabled}
                    dataFiles={fileUpload}
                    dataSource={dataSource}
                    progessFiles={filesProgessing}
                    deleteFileIds={props?.deleteFileIds}
                    loadingAttachment={loadingAttachment}
                    setTypeDialog={setTypeDialog}
                    setVisibleDialog={setVisibleDialog}
                />
            )}
            {
                <TabElementCustom valueTab={tabSelect.key} index={tabKeys.discuss_content_tab}>
                    <CommentAndAttachComponent
                        setIsReloadFiles={setIsReloadFiles}
                        messages={messages}
                        isReload={isReloadFiles}
                        isCheckProfilePage={isCheckProfilePage}
                        loadingRequestMessages={loadingRequestMessages}
                    />
                </TabElementCustom>
            }
            {tabSelect && tabSelect.key === tabKeys.addition_info_tab && (
                <AdditionalInformation
                    control={control}
                    setChangeDataCustom={setChangeDataCustom}
                    disabled={!isDisabled}
                    data={dataSource}
                />
            )}
            {tabSelect && tabSelect.key === tabKeys.discuss_group_tab && (
                <GroupChannelRocketComponent
                    dataSource={dataSource}
                    setTypeDialog={setTypeDialog}
                />
            )}
            {tabSelect && tabSelect.key === tabKeys.last_approval_content_block && (
                <div>last_approval_content_block</div>
            )}
            {tabSelect && tabSelect.key === tabKeys.cms_content_block && (
                <div>cms_content_block</div>
            )}
            {/* {tabSelect && tabSelect.key === tabKeys.fund_tab && (
                <BudgetInfomation
                    control={control}
                    setValue={setValue}
                    dataForEdit={dataForEdit}
                    data={dataSource}
                    setDataForEdit={setDataForEdit}
                    isDisabled={!isDisabled}
                />
            )} */}
            {tabSelect && tabSelect.key === tabKeys.history_SLA_tab && (
                <HistorySLAComponent
                    handleButtonApproveHistorySLA={handleButtonApproveHistorySLA}
                    handleButtonRejectHistorySLA={handleButtonRejectHistorySLA}
                    dataSource={dataSource}
                />
            )}
            {tabSelect && tabSelect.key === tabKeys.cms_related_tab && (
                <>
                    {/* { returnRequestIds?.length > 0 ? */}
                    <TableRelatedFund
                        control={control}
                        dataDefault={returnRequestIds || []}
                        handleGetData={handleGetData}
                        isDisabled={!isDisabled}
                    />
                    {/* : */}
                    {/* <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    flexDirection: "column",
                    fontWeight: 500,
                    fontSize: 14,
                    lineHeight: "20px;"
                  }}
                  >
                    <img src={icons?.EmptyListReturn}/>
                    Không có Tờ trình liên quan 
                  </div>
                } */}
                </>
            )}
            {tabSelect && tabSelect.key === tabKeys.rating_tab && <ListRating></ListRating>}
            {tabSelect && tabSelect.key === tabKeys.history_tab && (
                <HistoryComponent></HistoryComponent>
            )}
        </>
    );
};

export default forwardRef(Tabs);
