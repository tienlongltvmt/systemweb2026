import React, { useState } from 'react';
import { Box, Button } from '@material-ui/core';
import { useForm } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import ButtonContainer from '@commons/Button/ButtonContainer';
import Checkbox from '@newCommon/Checkbox';
import { TextFieldDefault } from '@helpers/index';
import { PATH_ROUTE } from '@constants/pathRoute';
import { useHistory } from 'react-router';

export default function Footer(props) {

    const {
        formState: { errors },
        control,
    } = useForm({
        resolver: yupResolver(),
    });

    const { handleSave } = props;
    const history = useHistory();
    const [isChecked, setIsChecked] = useState(true);

    return (
        <Box className='create-mapping-footer'>
            <Box className='footer-left'>
                {/* <Checkbox
                    checked={isChecked}
                    onChange={(e) => setIsChecked(e.target.checked)}
                    showLabel={false}
                />
                {isChecked && (
                    <TextFieldDefault
                        control={control}
                        name='formName'
                        labelMarginBottom={12}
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
                        placeholder='Tên biểu mẫu'
                        isNoLabel
                    />
                )} */}
            </Box>

            <Box className='footer-right'>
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
                    onClick={() => history.push(PATH_ROUTE.mapping)}
                >
                    Huỷ
                </Button>

                <ButtonContainer
                    styleTitle={{ fontWeight: 600, fontSize: '16px', color: '#fff' }}
                    style={{
                        backgroundColor: '#005FAF',
                        borderRadius: '50px',
                        padding: '10px 24px',
                        height: 'auto',
                    }}
                    title='Lưu'
                    onClick={handleSave}
                />
            </Box>
        </Box>
    );
};

