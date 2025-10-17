import React, { useState } from 'react';
import { Box, Button } from '@material-ui/core';

import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';

import ButtonIconText from '@commons/Button/ButtomIconText';
import ButtonContainer from '@commons/Button/ButtonContainer';
import Checkbox from '@newCommon/Checkbox';
import { TextFieldDefault } from '@helpers/index';

export default function Footer(props) {
    const { onSaveDraft, onSubmit, onCancel, onEdit, hook, state } = props;
    const {
        control,
    } = useForm({
        resolver: yupResolver(),
    });

    const [showFormName, setShowFormName] = useState(false);
    const normHook = (hook || '').trim().toLowerCase();
    const normState = (state || '').trim().toLowerCase();

    return (
        <Box className='wrap-bottom'>
            <Box display={'flex'} style={{ gap: '12px' }}>
                <Checkbox
                    checked={showFormName}
                    onChange={() => setShowFormName(!showFormName)}
                    label={showFormName ? '' : 'Lưu làm biểu mẫu '} />
                {
                    showFormName && (
                        <>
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
                                title='Lưu'
                            />
                        </>
                    )
                }


            </Box>

            <Box className='bottom-right'>
                {normHook === 'add' && (
                    <>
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
                            title='Hủy'
                            onClick={() => onCancel && onCancel()}
                        />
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
                            title='Lưu nháp'
                            onClick={() => onSaveDraft && onSaveDraft()}
                        />
                    </>
                )}

                {normHook === 'edit' && (
                    <>
                        {(normState === 'draft' || normState === 'wait') && (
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
                                title='Hủy'
                                onClick={() => onCancel && onCancel()}
                            />
                        )}
                        <ButtonContainer
                            styleTitle={{ fontWeight: 600, fontSize: '16px', color: '#fff' }}
                            style={{
                                backgroundColor: '#005FAF',
                                borderRadius: '50px',
                                padding: '10px 46px',
                                height: 'auto',
                            }}
                            title='Gửi'
                            onClick={() => onSubmit && onSubmit()}
                        />
                    </>
                )}

                {normHook === 'detail' && (normState === 'draft' || normState === 'wait') && (
                    <>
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
                            title='Hủy'
                            onClick={() => onCancel && onCancel()}
                        />
                        {
                          normState === 'wait' ?
                          null :
                          <ButtonContainer
                              styleTitle={{ fontWeight: 600, fontSize: '16px', color: '#fff' }}
                              style={{
                                  backgroundColor: '#005FAF',
                                  borderRadius: '50px',
                                  padding: '10px 46px',
                                  height: 'auto',
                              }}
                              title='Chỉnh sửa'
                              onClick={() => onEdit && onEdit()}
                          />
                        }
                        {normState === 'draft' && (
                            <ButtonContainer
                                styleTitle={{ fontWeight: 600, fontSize: '16px', color: '#fff' }}
                                style={{
                                    backgroundColor: '#005FAF',
                                    borderRadius: '50px',
                                    padding: '10px 46px',
                                    height: 'auto',
                                }}
                                title='Trình hiệu lực'
                                onClick={() => onSubmit && onSubmit()}
                            />
                        )}
                    </>
                )}

                {normHook === 'detail' && !(normState === 'draft' || normState === 'wait') && (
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
                        title='Hủy'
                        onClick={() => onCancel && onCancel()}
                    />
                )}
            </Box>
        </Box>
    );
}
