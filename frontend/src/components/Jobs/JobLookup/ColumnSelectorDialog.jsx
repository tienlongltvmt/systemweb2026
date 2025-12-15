import React, { useState, useEffect } from 'react';
import {
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    Box,
    Typography,
} from '@material-ui/core';
import Button from '@newCommon/Button';
import Checkbox from '@newCommon/Checkbox';
import { useTranslation } from 'react-i18next';

const ColumnSelectorDialog = ({ open, onClose, allColumns, selectedColumns, onApply }) => {
    const { t } = useTranslation();
    const [tempSelected, setTempSelected] = useState([]);

    useEffect(() => {
        if (open) {
            setTempSelected([...selectedColumns]);
        }
    }, [open, selectedColumns]);

    const handleToggle = (columnId) => {
        if (tempSelected.includes(columnId)) {
            setTempSelected(tempSelected.filter(id => id !== columnId));
        } else {
            setTempSelected([...tempSelected, columnId]);
        }
    };

    const handleSelectAll = () => {
        if (tempSelected.length === allColumns.length) {
            setTempSelected([]);
        } else {
            setTempSelected(allColumns.map(col => col.id));
        }
    };

    const handleApply = () => {
        onApply(tempSelected);
        onClose();
    };

    const handleCancel = () => {
        setTempSelected([...selectedColumns]);
        onClose();
    };

    return (
        <Dialog
            open={open}
            onClose={handleCancel}
            maxWidth="sm"
            fullWidth
            PaperProps={{
                style: {
                    borderRadius: 16,
                    padding: '8px',
                }
            }}
        >
            <DialogTitle>
                <Typography style={{ fontSize: 18, fontWeight: 600, color: '#151515' }}>
                    Tùy chỉnh hiển thị cột
                </Typography>
                <Typography style={{ fontSize: 12, color: '#666666', marginTop: 8 }}>
                    * Cột Sao chép và Ưu tiên luôn hiển thị
                </Typography>
            </DialogTitle>
            <DialogContent dividers style={{ padding: '16px 24px' }}>
                <Box style={{ marginBottom: 16 }}>
                    <Checkbox
                        checked={tempSelected.length === allColumns.length}
                        onChange={handleSelectAll}
                        label="Chọn tất cả"
                        showLabel={true}
                        labelStyle={{ fontSize: 14, fontWeight: 600, color: '#151515' }}
                        containerStyle={{ justifyContent: 'flex-start' }}
                        justifyContent="flex-start"
                    />
                </Box>
                <Box style={{ 
                    maxHeight: 400, 
                    overflowY: 'auto',
                    paddingRight: 0,
                    display: 'flex',
                    alignItems: 'center',
                    gap: '16px',
                    flexWrap: 'wrap'
                }}>
                    {allColumns.map((column) => {
                        const columnId = column.id;
                        return (
                            <Box key={columnId} style={{ marginBottom: 8, width: '46%'}}>
                                <Checkbox
                                    checked={tempSelected.includes(columnId)}
                                    onChange={() => handleToggle(columnId)}
                                    label={t(column.title) || column.title}
                                    showLabel={true}
                                    labelStyle={{ fontSize: 14, fontWeight: 400, color: '#151515' }}
                                    containerStyle={{ justifyContent: 'flex-start' }}
                                    justifyContent="flex-start"
                                />
                            </Box>
                        );
                    })}
                </Box>
                <Box style={{ marginTop: 16, padding: '12px', backgroundColor: '#F5F5F5', borderRadius: 8 }}>
                    <Typography style={{ fontSize: 12, color: '#666666' }}>
                        Đã chọn: {tempSelected.length}/{allColumns.length} cột
                    </Typography>
                </Box>
            </DialogContent>
            <DialogActions style={{ padding: '16px 24px', gap: 12 }}>
                <Button
                    size='small'
                    variant='outline'
                    width={105}
                    onClick={handleCancel}
                >
                    <p style={{ fontSize: 14, fontWeight: 500 }}>Hủy</p>
                </Button>
                <Button
                    size='small'
                    width={105}
                    backgroundColor={'#669FCF'}
                    onClick={handleApply}
                    disabled={tempSelected.length === 0}
                >
                    <p style={{ fontSize: 14, fontWeight: 500, color: '#fff' }}>Áp dụng</p>
                </Button>
            </DialogActions>
        </Dialog>
    );
};

export default ColumnSelectorDialog;

