import React, { useState } from 'react';
import { Box, Button } from '@material-ui/core';

import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';

import ButtonIconText from '@commons/Button/ButtomIconText';
import ButtonContainer from '@commons/Button/ButtonContainer';
import Checkbox from '@newCommon/Checkbox';
import { TextFieldDefault } from '@helpers/index';
import { useLocation } from "react-router-dom";
import { useHistory } from "react-router";
import { PATH_ROUTE } from "@constants/pathRoute";

export default function Footer(props) {
    const { onSaveDraff, onSave, onSaveSend, isDetail, onEdit, state, hook } = props;
    const {
        formState: { },
        control,
    } = useForm({
        resolver: yupResolver(),
    });

    const history = useHistory();

    const [showFormName, setShowFormName] = useState(true);
    const handleCancel = () => {
        history.push(`${PATH_ROUTE.kpiBoardManagement}`);
    }
    return (
        <Box className='wrap-bottom'>
            <Box display={'flex'} style={{ gap: '12px' }}>
                {/* <Checkbox checked={showFormName} label='Lưu làm biểu mẫu' />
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
                /> */}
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
                    onClick={handleCancel}
                >
                    Hủy
                </Button>
                {!isDetail && (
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
                        onClick={() => onSaveDraff && onSaveDraff()}
                    />
                )}
                {(!isDetail && hook == 'edit') && (
                    <ButtonContainer
                        styleTitle={{ fontWeight: 600, fontSize: '16px', color: '#fff' }}
                        style={{
                            backgroundColor: '#005FAF',
                            borderRadius: '50px',
                            padding: '10px 46px',
                            height: 'auto',
                        }}
                        title='Gửi'
                        onClick={() => onSave && onSave()}
                    />
                )}

                {(!isDetail && hook == 'add') && (
                    <ButtonContainer
                        styleTitle={{ fontWeight: 600, fontSize: '16px', color: '#fff' }}
                        style={{
                            backgroundColor: '#005FAF',
                            borderRadius: '50px',
                            padding: '10px 46px',
                            height: 'auto',
                        }}
                        title='Lưu và gửi'
                        onClick={() => onSaveSend && onSaveSend()}
                    />
                )}
                {(isDetail && state != 'confirmed') && (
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
                )}

            </Box>
        </Box>
    );
}
