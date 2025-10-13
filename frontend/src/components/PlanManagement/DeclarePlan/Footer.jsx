import React, { useState } from 'react';
import { Box, Button } from '@material-ui/core';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import ButtonContainer from '@commons/Button/ButtonContainer';
import { PATH_ROUTE } from '@constants/pathRoute';
import { COMPONENT_TYPE, STATE } from '../constant';
import { useHistory } from 'react-router-dom';
import { createRequestAction } from '@services/actions/planList';
import { useDispatch, useSelector } from 'react-redux';
import { getUserInfoAruze } from '@commons/storage';

const FooterCpn = ({ componentType, isReadOnly, handleEdit }) => {
    const {
        formState: { errors },
        control,
        clearErrors,
    } = useForm({
        resolver: yupResolver(),
    });

    const history = useHistory();
    const dispatch = useDispatch();
    const userInfo = getUserInfoAruze();

    const [showFormName, setShowFormName] = useState(true);
    const detailData = useSelector((state) => state?.planList?.detailData);

    const handleClose = () => {
        history.push({
            pathname: `${PATH_ROUTE.planConfig}`,
        });
    };
    
    const onChangeCheckbox = () => {
        setShowFormName(!showFormName);
    };

    const onClickCreateRequest = () => {
        const params = {
            login: userInfo.login,
            id: detailData?.id,
        };

        const callback = () => {
            history.push({
                pathname: `${PATH_ROUTE.planConfig}`,
            });
        };
        dispatch(createRequestAction({ params, callback }));
    };

    return (
        <Box className='wrap-bottom'>
            <Box />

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
                    onClick={handleClose}
                >
                    Đóng
                </Button>

                {isReadOnly && detailData?.state === STATE.DRAFF &&
                    <ButtonContainer
                        styleTitle={{ fontWeight: 600, fontSize: '16px', color: '#005FAF' }}
                        style={{
                            backgroundColor: '#fff',
                            border: '1px solid #005FAF',
                            borderRadius: '50px',
                            padding: '10px 24px',
                            height: 'auto',
                        }}
                        onClick={handleEdit}
                        title='Chỉnh sửa'
                    />
                }

                {[COMPONENT_TYPE.EDIT, COMPONENT_TYPE.CLONE, COMPONENT_TYPE.CREATE].includes(componentType)  && <ButtonContainer
                        styleTitle={{ fontWeight: 600, fontSize: '16px', color: '#fff' }}
                        style={{
                            backgroundColor: '#005FAF',
                            borderRadius: '50px',
                            padding: '10px 24px',
                            height: 'auto',
                        }}
                        onClick={onClickCreateRequest}
                        title='Trình hiệu lực'
                    />}
            </Box>
        </Box>
    );
};

export default FooterCpn;
