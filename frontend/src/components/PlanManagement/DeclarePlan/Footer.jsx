import React, { useState } from 'react';
import { Box, Button } from '@material-ui/core';

import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';

import ButtonIconText from '@commons/Button/ButtomIconText';
import ButtonContainer from '@commons/Button/ButtonContainer';
import Checkbox from '@newCommon/Checkbox';
import { TextFieldDefault } from '@helpers/index';

export default function FooterCpn() {
    const {
        formState: { errors },
        control,
        clearErrors,
    } = useForm({
        resolver: yupResolver(),
    });

    const [showFormName, setShowFormName] = useState(true);
    const [isDetail, setIsDetail] = useState(false); // Fake

    return (
        <Box className='wrap-bottom'>
            <Box display={'flex'} style={{ gap: '12px' }}>
                <Checkbox checked={showFormName} label={isDetail ? 'Lưu làm biểu mẫu' : undefined} />
                {!isDetail && (
                    <TextFieldDefault
                        isNoLabel
                        placeholder='Tên biểu mẫu'
                        control={control}
                        name='formName'
                        customTitleStyle={{
                            fontWeight: 500,
                            color: '#151515',
                            fontSize: 14,
                        }}
                        textFieldStyle={{
                            border: '1px solid #E3E3E3',
                            borderRadius: 8,
                            padding: '1px 12px',
                        }}
                        error={''}
                        value={''}
                    />
                )}
            </Box>

            <Box className='bottom-right'>
                <Button
                    style={{
                        padding: '0',
                        background: 'transparent',
                        color: '#005FAF',
                        fontSize: '16px',
                        fontWeight: '600',
                        minWidth: 'unset',
                        textTransform: 'capitalize',
                    }}
                >
                    Huỷ
                </Button>

                {!isDetail ? (
                    <>
                        <ButtonIconText
                            style={{
                                alignTtems: 'center',
                                width: 'unset',
                                height: 'unset',
                                padding: '9px 24px',
                                background: 'transparent',
                                borderRadius: '50px',
                                border: '1px solid #005FAF',
                            }}
                            styleTitle={{
                                color: '#005FAF',
                                fontSize: '16px',
                                fontWeight: '600',
                            }}
                            title='Lưu nháp'
                        />

                        <ButtonContainer
                            styleTitle={{ fontWeight: 600, fontSize: '16px', color: '#fff' }}
                            style={{
                                backgroundColor: '#005FAF',
                                borderRadius: '50px',
                                padding: '10px 24px',
                                height: 'auto',
                            }}
                            title='Trình hiệu lực'
                        />
                    </>
                ) : (
                    <ButtonIconText
                        style={{
                            alignTtems: 'center',
                            width: 'unset',
                            height: 'unset',
                            padding: '9px 28px',
                            background: 'transparent',
                            borderRadius: '50px',
                            border: '1px solid #005FAF',
                        }}
                        styleTitle={{
                            color: '#005FAF',
                            fontSize: '16px',
                            fontWeight: '600',
                        }}
                        title='Chỉnh sửa'
                    />
                )}
            </Box>
        </Box>
    );
}
