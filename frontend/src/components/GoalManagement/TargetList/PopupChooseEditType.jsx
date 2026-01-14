import React from 'react';

import { yupResolver } from '@hookform/resolvers/yup/dist/yup.js';
import { useForm } from 'react-hook-form';

import CommonDialog from '@newCommon/Dialog';
import {
    FormControl,
    RadioGroup,
    FormControlLabel,
    Radio,
    Box,
} from '@material-ui/core';
import { makeStyles } from '@material-ui/core/styles';

import TypographySystem from '@newCommon/Typography';

const useStyles = makeStyles((theme) => ({
    radioButton: {
        padding: '0',
        transform: 'translateY(3px)',
        color: '#E3E3E3',
        '& .MuiSvgIcon-root': {
        },
        '&.Mui-checked': {
            '& .MuiSvgIcon-root': {
            },
        },
    },
}));

const options = [
    {
        value: 'term',
        title: 'Chỉnh sửa mục tiêu kỳ năm',
        description: 'Bạn có thể chỉnh sửa các mục tiêu của kỳ năm và mục tiêu kỳ kế hoạch',
    },
    {
        value: 'plan',
        title: 'Chỉnh sửa mục tiêu kỳ kế hoạch',
        description: 'Bạn chỉ được phép chỉnh sửa các mục tiêu của kỳ kế hoạch',
    },
];

export default function PopupChooseEditType(props) {
    const { open, onClose, onOpenConfirm, existingData, userInfo, onCreateNewVersion } = props;
    const classes = useStyles();
    

    const {
        formState: { errors },
        control,
        reset,
        watch,
        setValue,
    } = useForm({
        resolver: yupResolver({}),
        defaultValues: {
            editType: 'term', // Auto-select "Chỉnh sửa mục tiêu kỳ năm"
        },
    });

    const value = watch('editType');

    // Hàm đóng dialog
    const handleCloseDialog = () => {
        // Reset form về giá trị mặc định khi đóng
        reset({
            editType: 'term', // Auto-select lại khi mở popup lần sau
        });
        onClose && onClose();
    };

    // Function tăng version number
    const incrementVersion = (version) => {
        if (!version) return '001';
        
        // Tách version thành các phần (ví dụ: "MT.2025.001" -> ["MT", "2025", "001"])
        const parts = version.split('.');
        
        // Lấy phần số cuối cùng
        const lastPart = parts[parts.length - 1];
        
        // Tăng số lên 1
        const incremented = String(Number(lastPart) + 1).padStart(lastPart.length, '0');
        
        // Ghép lại
        parts[parts.length - 1] = incremented;
        return parts.join('.');
    };

    // Hàm xử lý khi click button "Tạo"
    const handleCreate = () => {
        const selectedEditType = value; // "term" hoặc "plan"
        
        if (!selectedEditType) {
            console.warn('Vui lòng chọn loại chỉnh sửa');
            return;
        }
        
        // Map từ value sang edit_type
        const editTypeMap = {
            'term': 'year',  // Chỉnh sửa mục tiêu kỳ năm
            'plan': 'month'  // Chỉnh sửa mục tiêu kỳ kế hoạch
        };
        
        // Tạo object data theo format yêu cầu
        const upgradeData = {
            login: userInfo?.login || '',
            id: existingData?.id || null,
            params: {
                code: existingData?.code || '',
                name: existingData?.name || '',
                version: incrementVersion(existingData?.version || ''),
                edit_type: editTypeMap[selectedEditType]
            }
        };
        
        
        // Gọi callback về component cha để dispatch action
        if (onCreateNewVersion) {
            onCreateNewVersion(upgradeData);
        }
        
        handleCloseDialog();
    };

    const handleChange = (event) => {
        setValue('editType', event.target.value);
    };

    return (
        <CommonDialog
            open={open}
            onClose={handleCloseDialog}
            nameDialog='Loại chỉnh sửa'
            title=''
            maxWidth='xs'
            paddingTitle='20px'
            contentPadding='0px 20px 20px 20px'
            actionsPadding='0px 24px 20px'
            secondaryButton={{
                text: 'Đóng',
                variant: 'outlined',
                onClick: handleCloseDialog,
                width: '138px',
            }}
            primaryButton={{
                text: 'Tạo',
                variant: 'contained',
                onClick: handleCreate,
                width: '138px',
            }}
        >
            <FormControl component='fieldset'>
                <RadioGroup value={value || ''} onChange={handleChange} style={{gap: '16px'}}>
                    {options.map((item) => (
                        <FormControlLabel
                            key={item.value}
                            value={item.value}
                            control={<Radio className={classes.radioButton} />}
                            label={
                                <Box>
                                    <TypographySystem variant="h3" tag="h3">
                                        {item.title}
                                    </TypographySystem>

                                    <TypographySystem variant="label" tag="p">
                                        {item.description}
                                    </TypographySystem>
                                </Box>
                            }
                            style={{ 
                                alignItems: 'flex-start', 
                                margin: 0,
                                gap: '20px'
                            }}
                        />
                    ))}
                </RadioGroup>
            </FormControl>
        </CommonDialog>
    );
}
