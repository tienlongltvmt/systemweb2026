import React from 'react';
import { Box, Typography, Dialog, IconButton } from '@material-ui/core';
import CloseIcon from '@material-ui/icons/Close';
import { useHistory } from 'react-router-dom';
import './WorkListPopup.scss';

const WorkListPopup = ({ open, onClose, workData = [], hideAssigneeColumn = false }) => {
    const history = useHistory();

    const handleRowClick = (requestId) => {
        if (requestId) {
            window.open(`/request/detail/${requestId}`, '_blank');
        }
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

                        {workData.map((item, index) => (
                            <Box 
                                key={index} 
                                className="table-row"
                                onClick={() => handleRowClick(item.requestId)}
                                style={{ cursor: 'pointer' }}
                            >
                                <Box className="table-cell name-cell" title={item.request_name}>{item.request_name}</Box>
                                <Box className="table-cell code-cell code-text" title={item.name}>{item.name}</Box>
                                {!hideAssigneeColumn && <Box className="table-cell assignee-cell" title={item.assignee}>{item.assignee}</Box>}
                                <Box className="table-cell progress-cell progress-text" title={item.progress}>{item.progress}</Box>
                                <Box className="table-cell deadline-cell" title={item.deadline}>{item.deadline}</Box>
                            </Box>
                        ))}
                    </Box>
                </Box>
            </Box>
        </Dialog>
    );
};

export default WorkListPopup;
