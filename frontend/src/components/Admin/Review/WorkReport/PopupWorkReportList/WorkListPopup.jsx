import React, { useMemo } from 'react';
import { Box, Typography, Dialog, IconButton } from '@material-ui/core';
import CloseIcon from '@material-ui/icons/Close';
import { useHistory } from 'react-router-dom';
import CollapseDetail from '@newCommon/CollapseDetail';
import { addHoursToDateTime } from '@constants/shared';
import './WorkListPopup.scss';

// Format deadline từ YYYY-MM-DD HH:mm:ss sang DD/MM/YYYY HH:mm (+7h), giống con
const formatDeadline = (dateString) => {
    if (!dateString) return '';
    const date = new Date(dateString);
    if (Number.isNaN(date.getTime())) return '';
    const day = String(date.getDate()).padStart(2, '0');
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const year = date.getFullYear();
    const hours = String(date.getHours()).padStart(2, '0');
    const minutes = String(date.getMinutes()).padStart(2, '0');
    const formatted = `${day}/${month}/${year} ${hours}:${minutes}`;
    return addHoursToDateTime(formatted, 7);
};

const WorkListPopup = ({ open, onClose, workData = [], hideAssigneeColumn = false }) => {
    const history = useHistory();

    const handleRowClick = (requestId) => {
        if (requestId) {
            window.open(`/request/detail/${requestId}`, '_blank');
        }
    };

    // Helper lấy parent_id từ item (hỗ trợ task_og từ report hoặc request_id từ API get_detail)
    const getParentIdFromItem = (item) => {
        const parent = item?.task_og?.parent_id ?? item?.request_id?.parent_id;
        return parent?.id;
    };

    // Build parentItem từ parent_id (API: id, name, name_request, deadline_date, request_progress, user_id)
    const buildParentItemFromChild = (parentId, firstChild) => {
        const parent =
            firstChild?.task_og?.parent_id ?? firstChild?.request_id?.parent_id;
        if (!parent) {
            return {
                requestId: parentId,
                request_name: '',
                name: '',
                assignee: '',
                progress: '',
                deadline: ''
            };
        }
        const progressVal =
            parent.request_progress ?? parent.progress ?? '';
        const progressStr =
            typeof progressVal === 'number' ? `${progressVal}%` : (progressVal || '');
        const rawDeadline = parent.deadline_date ?? parent.deadline ?? '';
        const deadline =
            rawDeadline && String(rawDeadline).includes('/')
                ? rawDeadline
                : formatDeadline(parent.deadline_date ?? parent.deadline);
        const childTask = firstChild?.task_og ?? firstChild?.request_id;
        const assignee =
            parent.user_id?.name ??
            parent.assignee ??
            childTask?.user_id?.name ??
            '';
        return {
            requestId: parentId,
            request_name: parent.name_request ?? parent.name ?? '',
            name: parent.name ?? parent.name_request ?? '',
            assignee,
            progress: progressStr,
            deadline: deadline || ''
        };
    };

    // Group workData theo parent_id
    const groupedData = useMemo(() => {
        const rootItems = []; // Các item không có cha (parent_id.id === 0)
        const groupedByParent = {}; // Các item có cha, group theo parent_id.id

        workData.forEach((item) => {
            const parentId = getParentIdFromItem(item);

            if (parentId === 0 || parentId === undefined || parentId === null) {
                rootItems.push(item);
            } else {
                if (!groupedByParent[parentId]) {
                    let parentItem =
                        workData.find((i) => i.requestId === parentId) ||
                        buildParentItemFromChild(parentId, item);
                    const parentFromChild =
                        item?.task_og?.parent_id ?? item?.request_id?.parent_id;
                    if (parentFromChild) {
                        const progressVal =
                            parentFromChild.request_progress ??
                            parentFromChild.progress;
                        const progressStr =
                            progressVal !== undefined && progressVal !== null && progressVal !== ''
                                ? (typeof progressVal === 'number' ? `${progressVal}%` : String(progressVal))
                                : (parentItem.progress || '');
                        const rawDeadline =
                            parentFromChild.deadline_date ?? parentFromChild.deadline;
                        const deadlineFormatted =
                            rawDeadline && String(rawDeadline).includes('/')
                                ? rawDeadline
                                : formatDeadline(parentFromChild.deadline_date ?? parentFromChild.deadline);
                        const childTask = item?.task_og ?? item?.request_id;
                        const assignee =
                            parentFromChild.user_id?.name ??
                            parentFromChild.assignee ??
                            parentItem.assignee ??
                            childTask?.user_id?.name ??
                            '';
                        parentItem = {
                            ...parentItem,
                            progress: parentItem.progress || progressStr,
                            deadline: parentItem.deadline || deadlineFormatted || '',
                            assignee: assignee || parentItem.assignee
                        };
                    }
                    groupedByParent[parentId] = {
                        parentId,
                        parentName:
                            parentItem?.request_name ||
                            item?.task_og?.parent_id?.name_request ||
                            item?.request_id?.parent_id?.name_request ||
                            '',
                        parentItem,
                        children: []
                    };
                }
                groupedByParent[parentId].children.push(item);
            }
        });

        const groupedItems = Object.values(groupedByParent);
        // Bỏ item trong rootItems nếu nó đã là parent trong groupedItems → tránh hiển thị duplicate
        const parentIdsInGroups = new Set(groupedItems.map((g) => g.parentId));
        const filteredRootItems = rootItems.filter(
            (item) => !parentIdsInGroups.has(item.requestId)
        );

        return {
            rootItems: filteredRootItems,
            groupedItems
        };
    }, [workData]);

    // Lấy dữ liệu hiển thị cho 1 hàng; với hàng con ưu tiên từ task_og/request_id (công việc con)
    const getRowDisplayData = (item, isChild) => {
        const task = item?.task_og ?? item?.request_id;
        if (!isChild || !task) {
            return {
                request_name: item.request_name,
                name: item.name,
                assignee: item.assignee,
                progress: item.progress,
                deadline: item.deadline,
                requestId: item.requestId
            };
        }
        const progressVal = task.request_progress ?? task.progress;
        const progressStr =
            progressVal !== undefined && progressVal !== null && progressVal !== ''
                ? (typeof progressVal === 'number' ? `${progressVal}%` : String(progressVal))
                : (item.progress || '');
        const rawDeadline = task.deadline ?? task.deadline_date ?? (item.deadline || '');
        const deadlineDisplay =
            rawDeadline && String(rawDeadline).includes('/')
                ? rawDeadline
                : formatDeadline(task.deadline_date ?? task.deadline);
        return {
            request_name: task.name_request ?? task.name ?? item.request_name,
            name: task.code ?? task.name ?? item.name,
            assignee: task.user_id?.name ?? item.assignee,
            progress: progressStr,
            deadline: deadlineDisplay || '',
            requestId: task.id ?? task.requestId ?? item.requestId
        };
    };

    const renderRow = (item, index, isChild = false) => {
        const row = getRowDisplayData(item, isChild);
        return (
            <Box
                key={index}
                className={`table-row ${isChild ? 'child-row' : ''}`}
                onClick={() => handleRowClick(row.requestId)}
                style={{ cursor: 'pointer' }}
            >
                <Box
                    className="table-cell name-cell"
                    title={row.request_name}
                    style={{
                        paddingLeft: isChild ? '30px' : '26px',
                        lineHeight: 1
                    }}
                >
                    {row.request_name}
                </Box>
                <Box className="table-cell code-cell code-text" title={row.name}>{row.name}</Box>
                {!hideAssigneeColumn && (
                    <Box className="table-cell assignee-cell" title={row.assignee}>{row.assignee}</Box>
                )}
                <Box className="table-cell progress-cell" title={row.progress}>{row.progress}</Box>
                <Box className="table-cell deadline-cell" title={row.deadline}>{row.deadline}</Box>
            </Box>
        );
    };

    return (
        <Dialog
            open={open}
            onClose={onClose}
            maxWidth={false}
            PaperProps={{
                style: {
                    width: '1300px',
                    borderRadius: '20px',
                    boxShadow: '0px 12px 60px rgba(0, 0, 0, 0.1)',
                }
            }}
        >
            <Box className="work-list-popup">
                <Box className="popup-header">
                    <Typography className="popup-title">
                        Danh sách công việc ({workData.length})
                    </Typography>
                    <IconButton onClick={onClose} style={{ padding: 0 }}>
                        <CloseIcon />
                    </IconButton>
                </Box>

                <Box className="popup-content">
                    <Box className="table-container">
                        <Box className="table-header">
                            <Box className="header-cell name-cell">Tên công việc</Box>
                            <Box className="header-cell code-cell">Mã</Box>
                            {!hideAssigneeColumn && <Box className="header-cell assignee-cell">Người thực hiện</Box>}
                            <Box className="header-cell progress-cell">Tiến độ</Box>
                            <Box className="header-cell deadline-cell">Deadline</Box>
                        </Box>

                        {/* Render các item không có cha */}
                        {groupedData.rootItems.map((item, index) => 
                            renderRow(item, `root-${index}`, false)
                        )}

                        {/* Render các nhóm có cha */}
                        {groupedData.groupedItems.map((group, groupIndex) => (
                            <Box key={`group-${group.parentId}-${groupIndex}`} style={{ width: '100%' }}>
                                <CollapseDetail
                                    defaultShow={false}
                                    title={
                                        <Box
                                            className="table-row"
                                            style={{ width: '100%', marginBottom: 0 }}
                                            onClick={(e) => {
                                                e.stopPropagation();
                                                handleRowClick(group.parentItem?.requestId);
                                            }}
                                        >
                                            <Box
                                                className="table-cell name-cell"
                                                title={group.parentItem?.request_name}
                                                style={{ paddingLeft: '4px', lineHeight: 1, paddingRight: '4px' }}
                                            >
                                                {group.parentItem?.request_name ||
                                                    group.parentName ||
                                                    `Nhóm ${group.parentId}`}
                                            </Box>
                                            <Box
                                                className="table-cell code-cell code-text"
                                                style={{padding: '8px 0px', marginLeft: '-8px'}}
                                                title={group.parentItem?.name}
                                            >
                                                {group.parentItem?.name}
                                            </Box>
                                            {!hideAssigneeColumn && (
                                                <Box
                                                    className="table-cell assignee-cell"
                                                style={{padding: '8px 0px'}}
                                                    title={group.parentItem?.assignee}
                                                >
                                                    {group.parentItem?.assignee}
                                                </Box>
                                            )}
                                            <Box
                                                className="table-cell progress-cell"
                                                style={{padding: '8px 0px'}}
                                                title={group.parentItem?.progress}
                                            >
                                                {group.parentItem?.progress}
                                            </Box>
                                            <Box
                                                className="table-cell deadline-cell"
                                                style={{padding: '8px 0px'}}
                                                title={group.parentItem?.deadline}
                                            >
                                                {group.parentItem?.deadline}
                                            </Box>
                                        </Box>
                                    }
                                    titleStyle={{
                                        marginBottom: 0,
                                        padding: 0,
                                        width: '100%'
                                    }}
                                    paperStyle={{
                                        padding: '0 !important',
                                        borderRadius: '0 !important',
                                        backgroundColor: 'white',
                                        '& .MuiAccordionSummary-root': {
                                            flexDirection: 'row-reverse'
                                        }
                                    }}
                                    typographyStyle={{
                                        fontSize: '14px',
                                    }}
                                >
                                    <Box style={{ width: '100%' }}>
                                        {group.children.map((item, childIndex) =>
                                            renderRow(item, `child-${group.parentId}-${childIndex}`, true)
                                        )}
                                    </Box>
                                </CollapseDetail>
                            </Box>
                        ))}
                    </Box>
                </Box>
            </Box>
        </Dialog>
    );
};

export default WorkListPopup;
