import React, { useState } from 'react';
import { Box } from '@material-ui/core';

import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import { useHistory } from 'react-router';
import { PATH_ROUTE } from '@constants/pathRoute';

import ButtonIconText from '@commons/Button/ButtomIconText';
import ButtonContainer from '@commons/Button/ButtonContainer';
import { COMPONENT_TYPE } from '@constants/options';

export default function Footer(props) {
    const { onSubmit, zoneLeftRef, onSaveDraft, componentType, onEdit, onOverview, stateAssign } = props;
    const history = useHistory();
    const { control } = useForm({
        resolver: yupResolver(),
    });

    /* Hàm xử lý lưu nháp */
    const handleSaveDraft = async () => {
        if (!zoneLeftRef?.current) {
            return;
        }

        const isValid = await zoneLeftRef.current.validate();

        if (!isValid) {
            return;
        }

        // Lấy giá trị form và truyền ra component cha
        const formValues = zoneLeftRef.current.getFormValues();
        if (onSaveDraft) {
            onSaveDraft(formValues);
        }
    };

    const handleEdit = () => {
        if (typeof onEdit === 'function') {
            onEdit();
        }
    };

    const handleCancel = () => {
        history.push(PATH_ROUTE.kpiBoardManagement);
    };

    const handleOverview = () => {
        onOverview && onOverview();
    }

    return (
        <Box className='wrap-bottom'>
            <Box className='bottom-right'>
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
                    title='Đóng'
                    onClick={handleCancel}
                />

                <ButtonContainer
                    styleTitle={{ fontWeight: 600, fontSize: '16px', color: '#fff' }}
                    style={{
                        backgroundColor: '#005FAF',
                        borderRadius: '50px',
                        padding: '10px 46px',
                        height: 'auto',
                    }}
                    title='Xem tổng quan'
                    onClick={handleOverview}
                />

                {(componentType === COMPONENT_TYPE.VIEW_DETAIL && stateAssign === 'draft') && (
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
                        onClick={handleEdit}
                    />
                )}

                {((stateAssign === 'draft' && componentType == COMPONENT_TYPE.CREATE) || (stateAssign === 'draft' && componentType == COMPONENT_TYPE.EDIT)) && (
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
                        onClick={handleSaveDraft}
                    />
                )}

                {((stateAssign === 'draft' && componentType == COMPONENT_TYPE.CREATE) || (stateAssign === 'draft' && componentType == COMPONENT_TYPE.EDIT) || (stateAssign === 'draft' && componentType == COMPONENT_TYPE.VIEW_DETAIL)) && (
                    <ButtonContainer
                        styleTitle={{ fontWeight: 600, fontSize: '16px', color: '#fff' }}
                        style={{
                            backgroundColor: '#005FAF',
                            borderRadius: '50px',
                            padding: '10px 46px',
                            height: 'auto',
                            marginRight: 12,
                        }}
                        title='Trình hiệu lực'
                        onClick={() => onSubmit && onSubmit()}
                    />
                )}
            </Box>
        </Box>
    );
}
