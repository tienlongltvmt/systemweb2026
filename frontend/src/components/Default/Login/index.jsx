import Logo from '@assets/logos/ZzzGroup.svg';
import React from 'react';
import { logicLogin } from './logic';
import './index.scss';
import Building from '@assets/images/building.png';
import Button from '../../../newCommon/Button/index.jsx';
import { LoadingHelper } from '@helpers/index';

export default function FormLogin() {
    const { handleLoginAzure, loading, closeLoading } = logicLogin();

    return (
        <div className='login-container'>
            <LoadingHelper openDialog={loading} onCloseDialog={closeLoading} />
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
