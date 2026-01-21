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
    '& .MuiTreeItem-label': {
        marginLeft: 8,
    },
}))((props) => {
    const { content, ...treeItemProps } = props;
    return (
        <Box>
            {content}
            <TreeItem {...treeItemProps} TransitionComponent={TransitionComponent} />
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

    // Hàm xây dựng cấu trúc tree từ workflow_step
    const buildTreeFromWorkflowStep = (flatItems) => {
        if (!Array.isArray(flatItems) || flatItems.length === 0) return [];

        // QUAN TRỌNG: Chỉ filter các items trực tiếp trong flatItems (subtask)
        // KHÔNG filter children từ API vì chúng không có workflow_step và đã nằm trong parent rồi
        // Children từ API sẽ được preserve và merge vào parent sau
        const validItems = flatItems.filter(item => {
            const step = item.workflow_step || '';
            return step !== ''; // Chỉ giữ lại items có workflow_step khác rỗng
        });

        if (validItems.length === 0) return [];

        // Set để track các items đã được sử dụng (để tránh duplicate)
        const usedItemIds = new Set();

        // Hàm parse workflow_step thành mảng số để so sánh
        const parseStep = (step) => {
            if (!step) return [];
            return step.split('.').map(Number);
        };

        // Hàm so sánh workflow_step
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

        // Nhóm các items theo workflow_step
        const itemsByStep = new Map();
        validItems.forEach(item => {
            const step = item.workflow_step || '';
            if (!itemsByStep.has(step)) {
                itemsByStep.set(step, []);
            }
            itemsByStep.get(step).push(item);
        });

        // Tìm các root steps (steps có độ sâu nhỏ nhất - tức là có ít phần nhất)
        // Ví dụ: "1.1" và "1.2" đều là root (cùng độ sâu 2), cùng cấp với nhau
        const allSteps = Array.from(itemsByStep.keys());
        if (allSteps.length === 0) return [];

        // Tìm độ sâu nhỏ nhất
        const minDepth = Math.min(...allSteps.map(step => step.split('.').length));

        // Root steps là TẤT CẢ các steps có độ sâu bằng minDepth (cùng cấp với nhau)
        const rootSteps = allSteps
            .filter(step => step.split('.').length === minDepth)
            .sort((a, b) => compareSteps(a, b));

        // Hàm đệ quy để tìm children của một step
        const findChildren = (parentStep) => {
            const parentParts = parseStep(parentStep);
            const parentDepth = parentParts.length;
            const parentPrefix = parentParts[0];
            
            const childrenSteps = Array.from(itemsByStep.keys())
                .filter(step => {
                    // Bỏ qua các items đã được sử dụng
                    const items = itemsByStep.get(step) || [];
                    if (items.every(item => usedItemIds.has(item.id))) return false;
                    
                    const stepParts = parseStep(step);
                    const stepDepth = stepParts.length;
                    const stepPrefix = stepParts[0];
                    
                    // Chỉ tìm direct children - step bắt đầu bằng parentStep + "."
                    // Ví dụ: "1.1.1" là direct child của "1.1"
                    // "1.2" KHÔNG phải là child của "1.1" (chúng cùng cấp)
                    if (!step.startsWith(parentStep + '.')) return false;
                    
                    // Direct child phải có độ sâu lớn hơn parent đúng 1
                    if (stepDepth === parentDepth + 1) {
                        return true;
                    }
                    
                    return false;
                })
                .sort((a, b) => {
                    // Sắp xếp children theo workflow_step
                    return compareSteps(a, b);
                });

            const result = [];
            childrenSteps.forEach(step => {
                const items = itemsByStep.get(step) || [];
                items.forEach(item => {
                    // Bỏ qua items đã được sử dụng
                    if (usedItemIds.has(item.id)) return;
                    
                    // Đánh dấu item đã được sử dụng
                    usedItemIds.add(item.id);
                    
                    // Tìm children từ workflow_step
                    const workflowChildren = findChildren(step);
                    
                    // Merge children từ API (item.children)
                    // Children từ API luôn được hiển thị như children của parent (level + 1)
                    // QUAN TRỌNG: Children từ API không có workflow_step, không cần set workflow_step cho chúng
                    // Chúng sẽ được render trực tiếp mà không cần check workflow_step
                    const apiChildren = (item.children || []).map(child => ({
                        ...child,
                        key: child.id?.toString() || child.name || `api-child-${child.id}`,
                        // Không set workflow_step vì children từ API không có workflow_step
                        // Đảm bảo có đầy đủ thông tin từ parent
                        department: child.department || item.department,
                        number_of_artifacts: child.number_of_artifacts || item.number_of_artifacts,
                        id: child.id || child.key
                    }));
                    
                    // Merge workflow children và API children
                    // Workflow children trước, sau đó là API children
                    const allChildren = [...workflowChildren, ...apiChildren];
                    
                    result.push({
                        ...item,
                        children: allChildren.length > 0 ? allChildren : undefined
                    });
                });
            });
            
            return result;
        };

        // Xây dựng tree cho mỗi root step
        const result = [];
        rootSteps.forEach(step => {
            const items = itemsByStep.get(step) || [];
            // Sắp xếp items trong cùng một workflow_step để đảm bảo thứ tự nhất quán
            const sortedItems = items.sort((a, b) => {
                // Ưu tiên sắp xếp theo id để đảm bảo thứ tự ổn định
                if (a.id && b.id) {
                    return a.id - b.id;
                }
                // Nếu không có id, sắp xếp theo name
                if (a.name && b.name) {
                    return a.name.localeCompare(b.name);
                }
                return 0;
            });
            
            sortedItems.forEach(item => {
                // Bỏ qua items đã được sử dụng
                if (usedItemIds.has(item.id)) return;
                
                // Đánh dấu item đã được sử dụng TRƯỚC KHI tìm children
                usedItemIds.add(item.id);
                
                // Tìm children từ workflow_step
                const workflowChildren = findChildren(step);
                
                // Merge children từ API (item.children)
                // Children từ API luôn được hiển thị như children của parent (level + 1)
                // QUAN TRỌNG: Children từ API không có workflow_step, không cần set workflow_step cho chúng
                // Chúng sẽ được render trực tiếp mà không cần check workflow_step
                const apiChildren = (item.children || []).map(child => ({
                    ...child,
                    key: child.id?.toString() || child.name || `api-child-${child.id}`,
                    // Không set workflow_step vì children từ API không có workflow_step
                    // Đảm bảo có đầy đủ thông tin từ parent
                    department: child.department || item.department,
                    number_of_artifacts: child.number_of_artifacts || item.number_of_artifacts,
                    id: child.id || child.key
                }));
                
                // Merge workflow children và API children
                // Workflow children trước, sau đó là API children
                const allChildren = [...workflowChildren, ...apiChildren];
                
                result.push({
                    ...item,
                    children: allChildren.length > 0 ? allChildren : undefined
                });
            });
        });
        
        return result;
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
                                            // Làm phẳng mảng và thêm thông tin từ parent
                                            // QUAN TRỌNG: Phải preserve children từ API khi map subtask
                                            // Children từ API không có workflow_step và sẽ được merge vào parent sau
                                            const flatItems = children
                                                .flatMap((item) => 
                                                    (item.subtask || []).map(subtask => ({
                                                        ...subtask,
                                                        department: item.department,
                                                        number_of_artifacts: item.number_of_artifacts,
                                                        key: subtask.id?.toString() || subtask.name,
                                                        // Preserve children từ API - QUAN TRỌNG!
                                                        // Children này không có workflow_step và sẽ không bị filter
                                                        children: subtask.children || []
                                                    }))
                                                );

                                            // Xây dựng cấu trúc tree từ workflow_step
                                            const treeItems = buildTreeFromWorkflowStep(flatItems);
                                            
                                            // Collect tất cả nodeIds để expand mặc định
                                            const collectNodeIds = (items) => {
                                                const nodeIds = [];
                                                items.forEach(item => {
                                                    nodeIds.push(item.key || item.id?.toString());
                                                    if (item.children && item.children.length > 0) {
                                                        nodeIds.push(...collectNodeIds(item.children));
                                                    }
                                                });
                                                return nodeIds;
                                            };
                                            const allNodeIds = collectNodeIds(treeItems);

                                            // Hàm render đệ quy
                                            const renderTreeItem = (item, level = 0, isRoot = false) => {
                                                const hasChildren = item.children && item.children.length > 0;
                                                
                                                // Sắp xếp children trước khi render để đảm bảo thứ tự đúng
                                                const sortedChildren = hasChildren 
                                                    ? [...item.children].sort((a, b) => {
                                                        const stepA = a.workflow_step || '';
                                                        const stepB = b.workflow_step || '';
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
                                                
                                                // Render parent node trước, sau đó mới render children
                                                // Tính toán indent dựa trên level (cấp càng sâu thì thụt lùi càng nhiều)
                                                // level 0 = root, level 1 = child của root, level 2 = child của child, ...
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
                                                            {sortedChildren.map((child, childIndex) => (
                                                                <React.Fragment key={`child-${child.id}-${childIndex}`}>
                                                                    {renderTreeItem({
                                                                        ...child,
                                                                        number_of_artifacts: item.number_of_artifacts
                                                                    }, level + 1, false)}
                                                                </React.Fragment>
                                                            ))}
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

                                            // Sắp xếp lại treeItems để đảm bảo workflow_step: "1" luôn ở đầu
                                            // Ưu tiên sắp xếp theo workflow_step
                                            const sortedTreeItems = [...treeItems].sort((a, b) => {
                                                const stepA = a.workflow_step || '';
                                                const stepB = b.workflow_step || '';
                                                
                                                // Hàm parse workflow_step thành mảng số
                                                const parseStep = (step) => {
                                                    if (!step) return [];
                                                    return step.split('.').map(Number);
                                                };
                                                
                                                const arrA = parseStep(stepA);
                                                const arrB = parseStep(stepB);
                                                
                                                // Nếu một trong hai là rỗng, rỗng ở cuối
                                                if (arrA.length === 0 && arrB.length > 0) return 1;
                                                if (arrA.length > 0 && arrB.length === 0) return -1;
                                                if (arrA.length === 0 && arrB.length === 0) return 0;
                                                
                                                // Nếu một trong hai là root step (mảng có 1 phần tử), ưu tiên root step
                                                if (arrA.length === 1 && arrB.length > 1) {
                                                    // a là root step, b là child step
                                                    if (arrA[0] === arrB[0]) {
                                                        // a là parent của b, a phải ở trước
                                                        return -1;
                                                    }
                                                    // Khác parent, so sánh theo số đầu tiên
                                                    return arrA[0] - arrB[0];
                                                }
                                                if (arrA.length > 1 && arrB.length === 1) {
                                                    // a là child step, b là root step
                                                    if (arrA[0] === arrB[0]) {
                                                        // b là parent của a, b phải ở trước
                                                        return 1;
                                                    }
                                                    // Khác parent, so sánh theo số đầu tiên
                                                    return arrA[0] - arrB[0];
                                                }
                                                
                                                // Nếu cả hai đều là root steps (mảng có 1 phần tử)
                                                if (arrA.length === 1 && arrB.length === 1) {
                                                    return arrA[0] - arrB[0];
                                                }
                                                
                                                // Cả hai đều là child steps, so sánh bình thường
                                                const minLength = Math.min(arrA.length, arrB.length);
                                                for (let i = 0; i < minLength; i++) {
                                                    if (arrA[i] !== arrB[i]) {
                                                        return arrA[i] - arrB[i];
                                                    }
                                                }
                                                return arrA.length - arrB.length;
                                            });
                                            
                                            // Render các items theo thứ tự đã sắp xếp
                                            return (
                                                <TreeView
                                                    className={classes.rootTrees}
                                                    defaultExpanded={allNodeIds} // Expand tất cả TreeItem mặc định
                                                    defaultCollapseIcon={
                                                        <img
                                                            className={classes.collapseIcon}
                                                            src={icons?.arrowDown}
                                                            style={{ display: 'none' }} // Ẩn collapseIcon nhưng vẫn giữ chức năng
                                                        />
                                                    }
                                                    defaultExpandIcon={
                                                        <img
                                                            className={classes.expandIcon}
                                                            src={icons?.arrowDown}
                                                            style={{ display: 'none' }} // Ẩn expandIcon nhưng vẫn giữ chức năng
                                                        />
                                                    }
                                                >
                                                    {sortedTreeItems.map((item, index) => (
                                                        <React.Fragment key={`root-item-${item.id}-${index}`}>
                                                            {renderTreeItem(item, 0, true)}
                                                        </React.Fragment>
                                                    ))}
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
