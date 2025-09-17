import React, { useState } from 'react';
import { Box, Typography, List, ListItem, ListItemIcon, ListItemText } from '@mui/material';
import icons from '@assets/icon';
import Button from '@newCommon/Button';
import moment from 'moment';
import { downloadFileRequest } from '@services/apis/work';
import { useParams } from 'react-router';
import { handlePreviewFile, handleShowTypeFile } from '@constants/shared';

const PreviewUploadFile = ({ title, files = [] }) => {
    const { id } = useParams();

    const handleDownloadFile = async (attachmentID) => {
        const data = await downloadFileRequest({
            request_id: +id,
            attachment_ids: [attachmentID],
        });
        const result = data?.data?.result;
        if (result?.RESULT == 'SUCCESS' && result?.list_file && result?.list_file.length > 0) {
            result?.list_file.map((item) => {
                var a = window.document.createElement('a');
                a.href = 'data:application/octet-stream;base64,' + item?.b64_file;
                a.download = `${item?.file_name}`;
                a.click();
            });
        }
    };

    const checkTypeFile = (nameFile) => {
        const splitFile = nameFile.split('.');
        const endingFile = splitFile[splitFile.length - 1];
        return endingFile;
    };

    return (
        <Box style={{ marginBottom: '150px' }}>
            <Typography style={{ fontSize: '18px', fontWeight: 600 }} mb={2}>
                {title}
            </Typography>
            <List>
                {files.map((item, idx) => (
                    <ListItem
                        key={idx}
                        sx={{
                            bgcolor: '#f6f6f6',
                            borderRadius: 3,
                            display: 'flex',
                            justifyContent: 'space-between',
                            alignItems: 'center',
                            mb: 1,
                            padding: '24px 20px 24px 20px',
                        }}
                    >
                        <Box display='flex' gap={2} alignItems='center'>
                            <Box>
                                <div>
                                    <img src={handleShowTypeFile(checkTypeFile(item?.file_name))} />
                                </div>
                            </Box>

                            <ListItemText
                                primary={item?.file_name}
                                secondary={moment(Date.now()).format('DD/MM/YYYY hh:mm')}
                                primaryTypographyProps={{ fontWeight: 500 }}
                            />
                        </Box>
                        <Box display='flex' alignItems='center' gap={2}>
                            <img
                                src={icons.DownloadMinimalistic}
                                onClick={() => handleDownloadFile(item?.file)}
                                style={{ cursor: 'pointer' }}
                            />

                            <Button
                                style={{
                                    backgroundColor: '#ffff',
                                    borderRadius: '50px',
                                    border: '1px solid var(--Brand-Second-C1000, #005FAF)',
                                }}
                                textColor='#005FAF'
                                onClick={() =>
                                    handlePreviewFile(
                                        item?.file,
                                        checkTypeFile(item?.file_name),
                                        id
                                    )
                                }
                                children='Xem file'
                            />
                        </Box>
                    </ListItem>
                ))}
            </List>
        </Box>
    );
};

export default PreviewUploadFile;
