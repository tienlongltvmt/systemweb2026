import React, { memo, useEffect, useState } from 'react';
import PropTypes from 'prop-types';
import { withStyles } from '@material-ui/core/styles';
import TreeView from '@material-ui/lab/TreeView';
import TreeItem from '@material-ui/lab/TreeItem';
import Collapse from '@material-ui/core/Collapse';
import { useSpring, animated } from 'react-spring'; // web.cjs is required for IE 11 support
import { Box, CircularProgress, Typography } from '@material-ui/core';
import useStyles from './styles';
import { PATH_ROUTE } from '@constants/pathRoute';
import { useHistory, useParams, useLocation } from 'react-router';
import { icons } from '@assets';
import DialogListFile from '@helpers/DialogListFile';
import ItemTreeBusiness from './ItemTreeBusiness';
import ButtonContainer from '@commons/Button/ButtonContainer';
import { getTokenAzure, getUserInfoAruze } from '@commons/storage';
import { API_END_POINT } from '@services/types/apiEndPoint';
import axios from 'axios';
import { toastFail } from '@commons/utils';
import AddReasonDialogComponent from '../../DialogHandle/AddReasonDialogComponent';
import ShowHistoryDialog from '../../DialogHandle/ShowHistoryDialog';
import { useTranslation } from 'react-i18next';
import CollapseDetail from '@newCommon/CollapseDetail';

function TransitionComponent(props) {
    const style = useSpring({
        from: { opacity: 0, transform: 'translate3d(20px,0,0)' },
        to: {
            opacity: props.in ? 1 : 0,
            transform: `translate3d(${props.in ? 0 : 20}px,0,0)`,
        },
    });

    return (
        <animated.div style={style}>
            <Collapse {...props} />
        </animated.div>
    );
}

TransitionComponent.propTypes = {
    /**
     * Show the component; triggers the enter or exit states
     */
    in: PropTypes.bool,
};

const StyledTreeItem = withStyles((theme) => ({
    iconContainer: {
        display: 'none !important', // Ẩn collapseIcon của TreeItem
        '& .close': {
            opacity: 0.3,
        },
    },
    group: {
        marginLeft: 0,
        gap: 8,
    },
    '& .MuiTreeItem-label': {
        marginLeft: 8,
    },
}))((props) => {
    const { content, children, ...treeItemProps } = props;
    // QUAN TRỌNG: Phải truyền children vào TreeItem để Material-UI render chúng vào ul > li
    return (
        <Box>
            {content}
            <TreeItem {...treeItemProps} TransitionComponent={TransitionComponent}>
                {children}
            </TreeItem>
        </Box>
    );
});

const TreeBusiness = (props) => {
    const {
        children,
        additional_request,
        handleClickFile,
        setReload,
        showListUser,
        root_request_id,
        setTypeDialog,
        loadingSubtask,
        loadingAdditionalRequest,
        loadingSubTaskDetail,
        loadingRequestDetail,
        dataSource,
    } = props;
    const { t } = useTranslation();
    const { id } = useParams();
    const [checkedType, setCheckedType] = useState([]);
    const [dataAllIds, setDataAllIds] = useState([]);
    const [loadingExportExcell, setLoadingExportExcell] = useState(false);

    const history = useHistory();
    const [dataModalFile, setDataModalFile] = useState(false);
    const [openPopup, setOpenPopup] = useState(false);
    const [dataAction, setDataAction] = useState({
        type: '',
        data: null,
    });
    const changePageSubTask = (request_id) => {
        history.push({
            pathname: `${PATH_ROUTE.detailRequestNew}/${request_id}`,
        });
        setReload(true);
    };

    useEffect(() => {
        let subTaskIds = [];
        if (children?.length > 0) {
            children.map((i) => {
                subTaskIds = subTaskIds.concat(getIds(i.subtask));
            });
        }
        const additionalIds = getIds(additional_request);
        setDataAllIds([...subTaskIds, ...additionalIds]);
    }, []);

    const getIds = (data = []) => {
        if (data?.length <= 0) return [];
        const parentArray = data.map((item) => item.id);
        const childArray = data.map((item) => {
            return item?.additional_request?.length > 0
                ? item?.additional_request?.map((item) => item?.id)
                : [];
        });
        return [...childArray, ...parentArray].flatMap((item) => item);
    };

    const handleSelectedFileExport = (item) => {
        let array = [];
        const list_ids =
            item?.additional_request?.length > 0 ? item?.additional_request.map((i) => i.id) : [];
        const newArray = [...list_ids, item?.id];
        if (Array.isArray(checkedType) && !checkedType?.includes(item?.id)) {
            array = array.concat(checkedType, newArray);
            setCheckedType(array);
        } else {
            array = checkedType.filter((id) => !newArray.includes(id));
            setCheckedType(array);
        }
    };
    const handleExport = () => {
        setLoadingExportExcell(true);
        const formData = new FormData();
        formData.append('login', getUserInfoAruze()?.login);
        const params = {
            request_ids: checkedType?.length > 0 ? checkedType : dataAllIds,
        };
        formData.append('params', JSON.stringify(params));
        const xAccessToken = getTokenAzure();
        const headers = {
            Authorization: `Bearer ${xAccessToken}`,
            'Content-Type': 'application/json',
        };
        axios({
            url: `${API_END_POINT}/v2/common/download/request.request/export_request_processing_info`,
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
                link.setAttribute('download', `${root_request_id?.name}_Nội dung ý kiến.pdf`); //or any other extension
                document.body.appendChild(link);
                link.click();
                setLoadingExportExcell(false);
            })
            .catch((err) => {
                setLoadingExportExcell(false);
                toastFail('Đã có lỗi xảy ra khi tải file xuống');
            });
    };

    const classes = useStyles();
    const [ids, setIds] = React.useState([]);
    // const isCalling = useSelector((state) => state?.work?.status?.isCalling);
    const handleLoadMore = (key) => {
        const idExist = ids.findIndex((item) => item === key);
        const cloneIds = [...ids];
        if (idExist !== -1) {
            cloneIds.splice(idExist, 1);
        } else {
            cloneIds.push(key);
        }
        setIds(cloneIds);
    };
    // render rich text
    const onClickShowListFile = (attachments) => {
        setDataModalFile(attachments);
    };

    const onCloseModalFile = () => {
        setDataModalFile(false);
    };

    const handleShowPopupAction = (type, data) => {
        setDataAction({
            type,
            data,
        });
        setOpenPopup(true);
        setTypeDialog(type);
    };

    const handleClosePopupAction = (type) => {
        setOpenPopup(false);
        setDataAction({
            type: '',
            data: null,
        });
        setTypeDialog('');
        if (type === true) {
            setReload(true);
        }
    };

    /**
     * Build tree structure từ workflow_step
     * - Hiển thị TẤT CẢ các bản ghi từ API, kể cả workflow_step: ""
     * - Giữ nguyên thứ tự như API trả về
     * - Build hierarchical structure cho items có workflow_step (1.1, 1.2 là siblings)
     * - Items có workflow_step: "" được hiển thị như siblings, theo thứ tự từ API
     */
    const buildTreeFromWorkflowStep = (flatItems) => {
        if (!Array.isArray(flatItems) || flatItems.length === 0) return [];

        // Tách items thành 2 nhóm: có workflow_step và không có workflow_step
        const itemsWithWorkflowStep = [];
        const itemsWithoutWorkflowStep = [];
        const originalOrder = []; // Giữ thứ tự gốc từ API

        flatItems.forEach((item, index) => {
            const step = item.workflow_step || '';
            if (step !== '') {
                itemsWithWorkflowStep.push({ ...item, originalIndex: index });
            } else {
                itemsWithoutWorkflowStep.push({ ...item, originalIndex: index });
            }
            originalOrder.push({ item, hasWorkflowStep: step !== '', index });
        });

        // Nếu không có items có workflow_step, trả về tất cả items theo thứ tự gốc
        if (itemsWithWorkflowStep.length === 0) {
            return flatItems.map(item => ({
                ...item,
                children: (item.children || []).map(child => ({
                    ...child,
                    key: child.id?.toString() || child.name || `api-child-${child.id}`,
                    department: child.department || item.department,
                    number_of_artifacts: child.number_of_artifacts || item.number_of_artifacts,
                    id: child.id || child.key
                }))
            }));
        }

        const usedItemIds = new Set();
        
        // Helper: Parse workflow_step thành array of numbers
        const parseStep = (step) => {
            if (!step) return [];
            return step.split('.').map(Number);
        };

        // Helper: Compare workflow_step để sort
        const compareSteps = (stepA, stepB) => {
            const arrA = parseStep(stepA);
            const arrB = parseStep(stepB);
            const minLength = Math.min(arrA.length, arrB.length);
            for (let i = 0; i < minLength; i++) {
                if (arrA[i] !== arrB[i]) {
                    return arrA[i] - arrB[i];
                }
            }
            return arrA.length - arrB.length;
        };

        // Group items có workflow_step by workflow_step
        const itemsByStep = new Map();
        itemsWithWorkflowStep.forEach(item => {
            const step = item.workflow_step || '';
            if (!itemsByStep.has(step)) {
                itemsByStep.set(step, []);
            }
            itemsByStep.get(step).push(item);
        });

        const allSteps = Array.from(itemsByStep.keys());
        if (allSteps.length === 0) {
            // Nếu không có steps hợp lệ, trả về tất cả items theo thứ tự gốc
            return flatItems.map(item => ({
                ...item,
                children: (item.children || []).map(child => ({
                    ...child,
                    key: child.id?.toString() || child.name || `api-child-${child.id}`,
                    department: child.department || item.department,
                    number_of_artifacts: child.number_of_artifacts || item.number_of_artifacts,
                    id: child.id || child.key
                }))
            }));
        }

        // Tìm minDepth để xác định root steps
        const minDepth = Math.min(...allSteps.map(step => step.split('.').length));

        // Root steps là các steps có depth = minDepth
        const rootSteps = allSteps
            .filter(step => step.split('.').length === minDepth)
            .sort((a, b) => compareSteps(a, b));

        // Recursive function để tìm children của một step
        const findChildren = (parentStep) => {
            const parentParts = parseStep(parentStep);
            const parentDepth = parentParts.length;
            
            const childrenSteps = Array.from(itemsByStep.keys())
                .filter(step => {
                    const items = itemsByStep.get(step) || [];
                    if (items.every(item => usedItemIds.has(item.id))) return false;
                    
                    const stepParts = parseStep(step);
                    const stepDepth = stepParts.length;
                    
                    // Chỉ lấy direct children (depth = parentDepth + 1)
                    if (!step.startsWith(parentStep + '.')) return false;
                    
                    if (stepDepth === parentDepth + 1) {
                        return true;
                    }
                    
                    return false;
                })
                .sort((a, b) => compareSteps(a, b));

            const result = [];
            childrenSteps.forEach(step => {
                const items = itemsByStep.get(step) || [];
                // Giữ nguyên thứ tự từ API (sort theo originalIndex)
                const sortedItems = items.sort((a, b) => a.originalIndex - b.originalIndex);
                
                sortedItems.forEach(item => {
                    if (usedItemIds.has(item.id)) return;
                    usedItemIds.add(item.id);
                    
                    const workflowChildren = findChildren(step);
                    
                    // Merge children từ API (item.children)
                    const apiChildren = (item.children || []).map(child => ({
                        ...child,
                        key: child.id?.toString() || child.name || `api-child-${child.id}`,
                        department: child.department || item.department,
                        number_of_artifacts: child.number_of_artifacts || item.number_of_artifacts,
                        id: child.id || child.key
                    }));
                    
                    const allChildren = [...workflowChildren, ...apiChildren];
                    
                    result.push({
                        ...item,
                        children: allChildren.length > 0 ? allChildren : undefined
                    });
                });
            });
            
            return result;
        };

        // Build tree cho items có workflow_step
        const treeResult = [];
        rootSteps.forEach(step => {
            const items = itemsByStep.get(step) || [];
            // Giữ nguyên thứ tự từ API (sort theo originalIndex)
            const sortedItems = items.sort((a, b) => a.originalIndex - b.originalIndex);
            
            sortedItems.forEach(item => {
                if (usedItemIds.has(item.id)) return;
                usedItemIds.add(item.id);
                
                const workflowChildren = findChildren(step);
                
                // Merge children từ API (item.children)
                const apiChildren = (item.children || []).map(child => ({
                    ...child,
                    key: child.id?.toString() || child.name || `api-child-${child.id}`,
                    department: child.department || item.department,
                    number_of_artifacts: child.number_of_artifacts || item.number_of_artifacts,
                    id: child.id || child.key
                }));
                
                const allChildren = [...workflowChildren, ...apiChildren];
                
                treeResult.push({
                    ...item,
                    children: allChildren.length > 0 ? allChildren : undefined
                });
            });
        });

        // Merge items không có workflow_step vào kết quả theo thứ tự từ API
        const finalResult = [];
        const treeResultMap = new Map(treeResult.map(item => [item.id, item]));
        
        // Duyệt theo thứ tự gốc từ API
        flatItems.forEach(item => {
            if (treeResultMap.has(item.id)) {
                // Item có workflow_step, đã được xử lý trong treeResult
                finalResult.push(treeResultMap.get(item.id));
            } else {
                // Item không có workflow_step, thêm vào như một root item
                finalResult.push({
                    ...item,
                    children: (item.children || []).map(child => ({
                        ...child,
                        key: child.id?.toString() || child.name || `api-child-${child.id}`,
                        department: child.department || item.department,
                        number_of_artifacts: child.number_of_artifacts || item.number_of_artifacts,
                        id: child.id || child.key
                    }))
                });
            }
        });
        
        return finalResult;
    };

    /**
     * Render tree item với indentation đúng
     */
    const renderTreeItem = (item, level = 0, isRoot = false) => {
        const hasChildren = item.children && item.children.length > 0;
        
        // Sắp xếp children trước khi render để đảm bảo thứ tự đúng
        const sortedChildren = hasChildren 
            ? [...item.children].sort((a, b) => {
                const stepA = a.workflow_step || '';
                const stepB = b.workflow_step || '';
                
                // Nếu cả hai đều không có workflow_step (children từ API), giữ nguyên thứ tự
                if (!stepA && !stepB) return 0;
                
                // Nếu một trong hai không có workflow_step, đặt nó sau (hoặc trước tùy yêu cầu)
                // Ở đây ta đặt children từ API (không có workflow_step) sau children có workflow_step
                if (!stepA) return 1;
                if (!stepB) return -1;
                
                // Cả hai đều có workflow_step, sắp xếp theo workflow_step
                const parseStep = (step) => {
                    if (!step) return [];
                    return step.split('.').map(Number);
                };
                const arrA = parseStep(stepA);
                const arrB = parseStep(stepB);
                const minLength = Math.min(arrA.length, arrB.length);
                for (let i = 0; i < minLength; i++) {
                    if (arrA[i] !== arrB[i]) {
                        return arrA[i] - arrB[i];
                    }
                }
                return arrA.length - arrB.length;
            })
            : [];
        
        const indentSize = level * 46; // Mỗi cấp thụt lùi 46px
        
        const treeItemContent = (
            <Box 
                key={`tree-item-wrapper-${item.key || item.id}`}
                style={{
                    paddingLeft: level > 0 ? `${indentSize}px` : '0px'
                }}
            >
                <StyledTreeItem
                    nodeId={item.key || item.id?.toString()}
                    key={item.key || item.id}
                    content={
                        <ItemTreeBusiness
                            item={item}
                            changePageSubTask={changePageSubTask}
                            showListUser={showListUser}
                            handleLoadMore={handleLoadMore}
                            ids={ids}
                            onClickShowListFile={onClickShowListFile}
                            handleSelectedFileExport={handleSelectedFileExport}
                            handleShowPopupAction={handleShowPopupAction}
                            loadingDetail={loadingSubTaskDetail}
                            checkedType={checkedType}
                            dataSource={dataSource}
                        />
                    }
                >
                    {sortedChildren.map((child, childIndex) => {
                        // Đảm bảo child có đầy đủ thông tin để render
                        const childWithProps = {
                            ...child,
                            number_of_artifacts: child.number_of_artifacts || item.number_of_artifacts,
                            department: child.department || item.department,
                            key: child.key || child.id?.toString() || child.name || `child-${childIndex}`,
                            id: child.id || child.key || `child-${childIndex}`
                        };
                        // QUAN TRỌNG: Render trực tiếp không wrap trong Fragment
                        // Material-UI TreeItem cần children là TreeItem components trực tiếp
                        return renderTreeItem(childWithProps, level + 1, false);
                    })}
                </StyledTreeItem>
            </Box>
        );

        // Chỉ root nodes mới có CollapseDetail
        if (isRoot) {
            return (
                <Box className={`style-trees ${classes.styleTrees}`} key={item.key || item.id}>
                    <CollapseDetail 
                        defaultShow={true}
                        title={item?.department?.name}
                    >
                        {treeItemContent}
                    </CollapseDetail>
                </Box>
            );
        }

        // Children render trực tiếp
        return treeItemContent;
    };

    return (
        <Box className={classes.root}>
            <>
                {loadingSubtask ? (
                    <div
                        style={{
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            minHeight: 120,
                        }}
                    >
                        <CircularProgress />
                    </div>
                ) : (
                    <>
                        <Box display={'flex'} justifyContent={'space-between'}>
                            <Typography className={classes.titleRootTree}>
                                {t('luong_xu_ly')}
                            </Typography>
                            <Typography onClick={loadingExportExcell ? undefined : handleExport}
                            style={{
                              display: 'flex',
                              alignItems: 'center',
                              gap: 8,
                              cursor: 'pointer',
                            }}
                            >
                              <img src={icons?.exportExcel} alt="export" />
                              <span>Xuất tệp</span>
                            </Typography>
                            {/* <ButtonContainer
                                isLoading={loadingExportExcell}
                                onClick={handleExport}
                                title={t('xuat_file')}
                            ></ButtonContainer> */}
                        </Box>

                        <Box style={{ paddingTop: '2px' }}>
                            {Array.isArray(children) && children?.length > 0 ? (
                                (() => {
                                    // Build tree từ workflow_step cho mỗi department
                                    const treeDataByDepartment = children.map((departmentItem) => {
                                        const flatItems = (departmentItem.subtask || []).map(subtask => ({
                                            ...subtask,
                                            department: departmentItem.department,
                                            number_of_artifacts: departmentItem.number_of_artifacts,
                                            key: subtask.id?.toString() || subtask.name,
                                            // Preserve children từ API - QUAN TRỌNG!
                                            // Children này không có workflow_step và sẽ không bị filter
                                            children: subtask.children || []
                                        }));
                                        
                                        const treeItems = buildTreeFromWorkflowStep(flatItems);
                                        
                                        return {
                                            ...departmentItem,
                                            treeItems
                                        };
                                    });

                                    // Collect tất cả nodeIds để defaultExpanded
                                    const allNodeIds = [];
                                    const collectNodeIds = (items) => {
                                        items.forEach(item => {
                                            if (item.key || item.id) {
                                                allNodeIds.push(item.key || item.id?.toString());
                                            }
                                            if (item.children && item.children.length > 0) {
                                                collectNodeIds(item.children);
                                            }
                                        });
                                    };
                                    treeDataByDepartment.forEach(dept => {
                                        if (dept.treeItems && dept.treeItems.length > 0) {
                                            collectNodeIds(dept.treeItems);
                                        }
                                    });

                                    return (
                                        <TreeView
                                            className={classes.rootTrees}
                                            defaultExpanded={allNodeIds}
                                            defaultCollapseIcon={
                                                <div style={{ display: 'none' }} />
                                            }
                                            defaultExpandIcon={
                                                <div style={{ display: 'none' }} />
                                            }
                                        >
                                            {treeDataByDepartment.map((departmentItem, deptIndex) => {
                                                if (!departmentItem.treeItems || departmentItem.treeItems.length === 0) {
                                                    return null;
                                                }
                                                
                                                // Tìm assign_department từ các subtask items trong department
                                                const findDepartmentName = () => {
                                                    // Kiểm tra trong subtask gốc từ departmentItem
                                                    if (departmentItem.subtask && departmentItem.subtask.length > 0) {
                                                        for (const subtask of departmentItem.subtask) {
                                                            if (subtask.assign_department?.name) {
                                                                return subtask.assign_department.name;
                                                            }
                                                        }
                                                    }
                                                    // Nếu không tìm thấy trong subtask gốc, kiểm tra trong treeItems
                                                    for (const treeItem of departmentItem.treeItems) {
                                                        if (treeItem.assign_department?.name) {
                                                            return treeItem.assign_department.name;
                                                        }
                                                    }
                                                    // Fallback về department từ departmentItem
                                                    return departmentItem.department?.name || '';
                                                };
                                                
                                                const departmentName = findDepartmentName();
                                                const title = departmentName;
                                                
                                                // Group tất cả treeItems của cùng một department vào 1 CollapseDetail
                                                return (
                                                    <Box className={`style-trees ${classes.styleTrees}`} key={`dept-${departmentItem.department?.id || deptIndex}`}>
                                                        <CollapseDetail 
                                                            defaultShow={true}
                                                            title={title}
                                                        >
                                                            {departmentItem.treeItems.map((rootItem, itemIndex) => {
                                                                // Render rootItem không wrap trong CollapseDetail nữa vì đã có CollapseDetail ở level department
                                                                return renderTreeItem(rootItem, 0, false);
                                                            })}
                                                        </CollapseDetail>
                                                    </Box>
                                                );
                                            })}
                                        </TreeView>
                                    );
                                })()
                            ) : (
                                <div className={classes.styleNoTree}>
                                    {t('khong_co_ket_qua_xu_li')}
                                </div>
                            )}
                        </Box>
                    </>
                )}
                {loadingAdditionalRequest ? (
                    <div
                        style={{
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            minHeight: 120,
                        }}
                    >
                        <CircularProgress />
                    </div>
                ) : (
                    <>
                        {additional_request && additional_request?.length > 0 && (
                            <Box className={`root-trees ${classes.rootTrees}`}>
                                <Typography
                                    className={classes.titleRootTree}
                                    style={{ marginBottom: '16px' }}
                                >
                                    Công việc bổ sung
                                </Typography>
                                <div
                                    style={{
                                        display: 'flex',
                                        gap: 16,
                                        flexDirection: 'column',
                                        width: '100%',
                                    }}
                                >
                                    {additional_request.map((i, index) => {
                                        return (
                                            <>
                                                {
                                                    <ItemTreeBusiness
                                                        item={i}
                                                        changePageSubTask={changePageSubTask}
                                                        showListUser={showListUser}
                                                        handleLoadMore={handleLoadMore}
                                                        ids={ids}
                                                        onClickShowListFile={onClickShowListFile}
                                                        handleSelectedFileExport={
                                                            handleSelectedFileExport
                                                        }
                                                        checkedType={checkedType}
                                                        handleShowPopupAction={
                                                            handleShowPopupAction
                                                        }
                                                        loadingDetail={loadingRequestDetail}
                                                        dataSource={dataSource}
                                                    />
                                                }
                                            </>
                                        );
                                    })}
                                </div>
                            </Box>
                        )}
                    </>
                )}
                <DialogListFile
                    openDialog={!!dataModalFile}
                    onCloseDialog={onCloseModalFile}
                    // loading={isLoading}
                    handleClickFile={handleClickFile}
                    files={dataModalFile}
                    isPreview={true}
                />
                {dataAction.type === 'add-reason' && (
                    <AddReasonDialogComponent
                        openDialog={openPopup}
                        closeDialog={handleClosePopupAction}
                        typeDialog={dataAction.type}
                        id={dataAction?.data?.id}
                        dataSource={dataAction}
                    />
                )}
                {dataAction.type === 'show-history' && (
                    <ShowHistoryDialog
                        openDialog={openPopup}
                        closeDialog={handleClosePopupAction}
                        id={dataAction?.data?.id}
                        typeDialog={dataAction.type}
                    />
                )}
            </>
        </Box>
    );
};
export default memo(TreeBusiness);
