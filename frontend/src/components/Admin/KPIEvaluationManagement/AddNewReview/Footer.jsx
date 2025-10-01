import React, { useState } from 'react';
import { Box, Button } from '@material-ui/core';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import ButtonIconText from '@commons/Button/ButtomIconText';
import ButtonContainer from '@commons/Button/ButtonContainer';


const Footer = (props) => {
    const { handleApprove, handleSaveDraft } = props;
    const {
        formState: { errors },
        control,
        clearErrors,
    } = useForm({
        resolver: yupResolver(),
    });

    return (
        <Box className='wrap-bottom'>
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
                onClick={handleSaveDraft}
            />

            <ButtonContainer
                styleTitle={{ fontWeight: 600, fontSize: '16px', color: '#fff' }}
                style={{
                    backgroundColor: '#005FAF',
                    borderRadius: '50px',
                    padding: '10px 24px',
                    height: 'auto',
                }}
                title='Trình duyệt'
                onClick={handleApprove}
            />
        </Box>
    );
};

export default Footer;
