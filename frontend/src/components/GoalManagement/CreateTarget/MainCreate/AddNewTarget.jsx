import React from 'react';
import { Box, Typography } from '@material-ui/core';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';

import {TextFieldDefault} from '@helpers/index';
import ButtonContainer from '@commons/Button/ButtonContainer';

export default function AddNewTarget(props) {
    const { handleAddNewTarget } = props;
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
        <Box className='wrap-add'>
            <Box display={'flex'} alignItems={'start'} flex={1} style={{ gap: '16px' }}>
                <Box
                    flex={1}
                    style={{
                        maxWidth: '247px',
                        gap: '12px'
                    }}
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
                        customTitleStyle={{ fontWeight: 500, color: '#151515', fontSize: 14 }}
                        textFieldStyle={{ border: '1px solid #E3E3E3', borderRadius: 8, padding: '1px 12px' }}
                        titleWrapperStyle={{ marginBottom: 8 }}
                    />
                </Box>

                <Box flex={1}>
                    <TextFieldDefault 
                        title='Tên mục tiêu'
                        placeholder='Tên mục tiêu'
                        control={control}
                        name='nameTarget'
                        labelMarginBottom={8}
                        require
                        error=''
                        customTitleStyle={{ fontWeight: 500, color: '#151515', fontSize: 14 }}
                        textFieldStyle={{ border: '1px solid #E3E3E3', borderRadius: 8, padding: '1px 12px' }}
                        titleWrapperStyle={{ marginBottom: 8 }}
                    />
                </Box>
            </Box>

            <ButtonContainer
                onClick={() => {
                    const { targetCode, nameTarget } = getValues();
                    handleAddNewTarget(targetCode, nameTarget);
                }}
                styleTitle={{ fontWeight: 500, fontSize: '14px', color: '#fff' }}
                style={{
                    backgroundColor: '#005FAF',
                    borderRadius: '50px',
                    padding: '0',
                    width: '86px',
                    height: '40px',
                    alignSelf: 'end',
                }}
                title='Thêm'
            />
        </Box>
    );
}
