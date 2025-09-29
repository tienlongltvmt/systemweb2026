import React, { useState } from 'react';
import { Box, Button } from '@material-ui/core';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import ButtonIconText from '@commons/Button/ButtomIconText';
import ButtonContainer from '@commons/Button/ButtonContainer';
import Checkbox from '@newCommon/Checkbox';
import { TextFieldDefault } from '@helpers/index';
import { PATH_ROUTE } from '@constants/pathRoute';
import { COMPONENT_TYPE } from '../constant';
import { useHistory } from 'react-router-dom';
import { createRequestAction, deletePlanAction } from '@services/actions/planList';
import { useDispatch, useSelector } from 'react-redux';
import { getUserInfoAruze } from '@commons/storage';

const FooterCpn = ({ componentType, isReadOnly }) => {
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

    if (isReadOnly) {
        return (
            <Box
                className='footer-right'
                style={{
                    display: 'flex',
                    justifyContent: 'flex-end',
                    padding: '28px 20px',
                }}
            >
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
            </Box>
        );
    }

    const handleCancel = () => {
        const params = {
            login: userInfo.login,
            params: {
                plan_id: detailData?.id,
            },
        };

        const callback = () => {
            history.push({
                pathname: `${PATH_ROUTE.planConfig}`,
            });
        };
        dispatch(deletePlanAction({ params, callback }));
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
            <Box display={'flex'} style={{ gap: '12px' }}>
                <Checkbox
                    checked={showFormName}
                    showLabel={showFormName}
                    onChange={onChangeCheckbox}
                    label={showFormName ? 'Lưu làm biểu mẫu' : undefined}
                />
                {showFormName && (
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
                    onClick={handleCancel}
                >
                    Huỷ
                </Button>

                {componentType === COMPONENT_TYPE.EDIT ? (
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
                ) : (
                    <ButtonContainer
                        styleTitle={{ fontWeight: 600, fontSize: '16px', color: '#fff' }}
                        style={{
                            backgroundColor: '#005FAF',
                            borderRadius: '50px',
                            padding: '10px 24px',
                            height: 'auto',
                        }}
                        onClick={onClickCreateRequest}
                        title='Trình hiệu lực'
                    />
                )}
            </Box>
        </Box>
    );
};

export default FooterCpn;
