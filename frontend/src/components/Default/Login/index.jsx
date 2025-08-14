import Logo from '@assets/logos/ZzzGroup.svg';
import React from 'react';
import { logicLogin } from './logic';
import './index.scss';
import Building from '@assets/images/building.png';
import Button from '../../../newCommon/Button/index.jsx';

export default function FormLogin() {
    const { handleLoginAzure } = logicLogin();

    return (
        <div className='login-container'>
            <div className='login-left'>
                <div className='login-top'>
                    <img src={Logo} alt='Logo' className='logo' />
                    <h1 className='title-login'>
                        Chào mừng bạn đến với
                        <br />
                        hệ sinh thái EWH
                    </h1>
                    <Button onClick={handleLoginAzure}>Đăng nhập với Azure</Button>
                </div>

                <div className='login-bottom'>
                    <p className='footer-text'>Liên hệ tổng đài để được hỗ trợ: (024) 37 474 700</p>
                </div>
            </div>

            <div className='login-right'>
                <img src={Building} alt='Building' />
            </div>
        </div>
    );
}
