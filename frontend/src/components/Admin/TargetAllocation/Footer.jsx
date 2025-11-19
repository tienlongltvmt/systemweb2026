import React from 'react';
import { Box } from '@material-ui/core';
import ButtonIconText from '@commons/Button/ButtomIconText';
import ButtonContainer from '@commons/Button/ButtonContainer';

export default function Footer(props) {

    const handleSaveDraft = () => {}

    const handleCancel = () => {}

    const handleConfirm = () => {}

    return (
        <Box className='footer-area'>
            <ButtonIconText
                style={{
                    alignTtems: 'center',
                    width: 'unset',
                    height: 'unset',
                    padding: '9px 28px',
                    background: 'transparent',
                    borderRadius: '50px',
                }}
                styleTitle={{
                    color: '#005FAF',
                    fontSize: '16px',
                    fontWeight: '600',
                }}
                title='Đóng'
                onClick={handleCancel}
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
                onClick={handleSaveDraft}
            />

            <ButtonContainer
                styleTitle={{ fontWeight: 600, fontSize: '16px', color: '#fff' }}
                style={{
                    backgroundColor: '#005FAF',
                    borderRadius: '50px',
                    padding: '10px 46px',
                    height: 'auto',
                    marginRight: 12,
                }}
                title='Xác nhận'
                onClick={handleConfirm}
            />
        </Box>
    );
}
