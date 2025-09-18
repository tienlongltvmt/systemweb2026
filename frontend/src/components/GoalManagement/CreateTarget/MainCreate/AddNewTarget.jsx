import React from 'react';
import { Box, Typography } from '@material-ui/core';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';

import {TextFieldDefault} from '@helpers/index';
import ButtonContainer from '@commons/Button/ButtonContainer';

export default function AddNewTarget(props) {
    const { handleAddNewTarget, className, disabled = false } = props;
    const {
        formState: { errors },
        handleSubmit,
        control,
        getValues,
    } = useForm({
        resolver: yupResolver({}),
        defaultValues: { targetCode: '', nameTarget: '' }
    });
    return (
        <Box className={`wrap-add ${className || ''}`}>
            <Box flex={1} className='g-input'>
                <Box
                    className='f-elm'
                >
                    <TextFieldDefault 
                        title='Mã mục tiêu'
                        placeholder='Mã mục tiêu'
                        control={control}
                        name='targetCode'
                        labelMarginBottom={8}
                        titleSuggest='Nhập mã mục tiêu theo cấu trúc
                        MT.<Năm hiện tại>.Số thứ tự tăng dần
                        (VD: MT.25.001)'
                        require
                        isSuggest
                        error=''
                        disabled={disabled}
                        customTitleStyle={{ fontWeight: 500, color: '#151515', fontSize: 14 }}
                        textFieldStyle={{ border: '1px solid #E3E3E3', borderRadius: 8, padding: '1px 12px' }}
                        titleWrapperStyle={{ marginBottom: 8 }}
                    />
                </Box>

                <Box className='l-elm' flex={1}>
                    <TextFieldDefault 
                        title='Tên mục tiêu'
                        placeholder='Tên mục tiêu'
                        control={control}
                        name='nameTarget'
                        labelMarginBottom={8}
                        require
                        error=''
                        disabled={disabled}
                        customTitleStyle={{ fontWeight: 500, color: '#151515', fontSize: 14 }}
                        textFieldStyle={{ border: '1px solid #E3E3E3', borderRadius: 8, padding: '1px 12px' }}
                        titleWrapperStyle={{ marginBottom: 8 }}
                    />
                </Box>
            </Box>

            <Box style={{textAlign: 'right',alignSelf: 'end', }}>
                <ButtonContainer
                    onClick={() => {
                        if (!disabled) {
                            const { targetCode, nameTarget } = getValues();
                            handleAddNewTarget(targetCode, nameTarget);
                        }
                    }}
                    disabled={disabled}
                    styleTitle={{ fontWeight: 500, fontSize: '14px', color: '#fff' }}
                    style={{
                        backgroundColor: disabled ? '#ccc' : '#005FAF',
                        borderRadius: '50px',
                        padding: '0',
                        width: '86px',
                        height: '40px',
                        cursor: disabled ? 'not-allowed' : 'pointer',
                    }}
                    title='Thêm'
                />
            </Box>
        </Box>
    );
}
