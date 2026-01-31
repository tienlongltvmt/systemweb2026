import React, { useMemo } from 'react';
import { Box, Typography, Dialog, IconButton } from '@material-ui/core';
import CloseIcon from '@material-ui/icons/Close';
import { useHistory } from 'react-router-dom';
import CollapseDetail from '@newCommon/CollapseDetail';
import './WorkListPopup.scss';

const WorkListPopup = ({ open, onClose, workData = [], hideAssigneeColumn = false }) => {
    const history = useHistory();

    const handleRowClick = (requestId) => {
        if (requestId) {
            window.open(`/request/detail/${requestId}`, '_blank');
        }
    };

    // Group workData theo parent_id
    const groupedData = useMemo(() => {
        const rootItems = []; // Các item không có cha (parent_id.id === 0)
        const groupedByParent = {}; // Các item có cha, group theo parent_id.id

        workData.forEach((item) => {
            const parentId = item?.task_og?.parent_id?.id;
            
            if (parentId === 0 || parentId === undefined || parentId === null) {
                // Không có cha -> thêm vào rootItems
                rootItems.push(item);
            } else {
                // Có cha -> group theo parent_id.id
                if (!groupedByParent[parentId]) {
                    groupedByParent[parentId] = {
                        parentId: parentId,
                        parentName: item?.task_og?.parent_id?.name_request || '',
                        children: []
                    };
                }
                groupedByParent[parentId].children.push(item);
            }
        });

        return {
            rootItems,
            groupedItems: Object.values(groupedByParent)
        };
    }, [workData]);

    const renderRow = (item, index, isChild = false) => (
        <Box 
            key={index} 
            className={`table-row ${isChild ? 'child-row' : ''}`}
            onClick={() => handleRowClick(item.requestId)}
            style={{ cursor: 'pointer' }}
        >
            <Box className="table-cell name-cell" title={item.request_name} 
            style={{
                paddingLeft: isChild ? '30px' : '16px',
                lineHeight: 1
            }}>{item.request_name}</Box>
            <Box className="table-cell code-cell code-text" title={item.name}>{item.name}</Box>
            {!hideAssigneeColumn && <Box className="table-cell assignee-cell" title={item.assignee}>{item.assignee}</Box>}
            <Box className="table-cell progress-cell" title={item.progress}>{item.progress}</Box>
            <Box className="table-cell deadline-cell" title={item.deadline}>{item.deadline}</Box>
        </Box>
    );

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
                                    title={group.parentName || `Nhóm ${group.parentId}`}
                                    titleStyle={{
                                        marginBottom: 0,
                                        padding: '8px 16px',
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
                                        fontWeight: '600 !important',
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
