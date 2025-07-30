import React, { useMemo, useRef, useState } from 'react';
import { Box, Checkbox, FormControlLabel, FormGroup } from '@material-ui/core';
import useStyles from './styles';
import CustomizedDialogs from '@commons/CustomizedDialogs';
import ButtonContainer from '@commons/Button/ButtonContainer';
import TextFieldDefault from '@commons/TextFieldDefault';
import { useForm } from 'react-hook-form';
import validate from './validate';
import { yupResolver } from '@hookform/resolvers/yup';
import { commonApi } from '@services/apis/common';
import { getUserInfoAruze } from '@commons/storage';
import * as _ from 'lodash';
import { toastFail, toastSuccess } from '@commons/utils';
import { t } from 'i18next';
import { useTranslation } from 'react-i18next';

const SaveFilterDialog = (props) => {
    const { openDialog, closeDialog, getListFilter ,filterCondition} = props;
    const classes = useStyles();
    const {
        control,
    } = useForm({
        resolver: yupResolver(validate),
    });

    const {t } = useTranslation();
    const userLogin = getUserInfoAruze();
    const [name, setName] = useState('');
    const [isDefault, setIsDefault] = useState(false);
    const [errors, setErrors] = useState({});
    
    const handleOnChange = (_,value) => {
        setErrors({})
        setName(value)
    }
    const onChangeDefault = (e) => setIsDefault(e.target.checked)
    const handleAction = () => {
        if(!name || name === ''){
            setErrors({
                name:{
                    message:t('nhap_ten_bo_loc')
                }
            })
            return
        }
        setErrors({})
        const payload = {
            data: {
                login: userLogin?.login,
                params: {
                    name: name,
                    default: isDefault,
                    data:JSON.stringify(filterCondition) ?? {},
                    screen:'request_lookup'
                },
            },
            key: 'systemz.filter',
            method: 'save_filter',
        };
        closeDialog();
        commonApi(payload)
            .then((res) => {
                if (res?.data?.result?.RESULT === 'SUCCESS') {
                    toastSuccess(res?.data?.result?.MESSAGE ?? t('luu_bo_loc_thanh_cong'))
                } else {
                    toastFail(res?.data?.result?.MESSAGE ??t('luu_bo_loc_that_bai'));
                }
            })
            .catch((error) => {
                toastFail(error?.data?.MESSAGE ?? t('luu_bo_loc_that_bai'));
                console.error(error, ' <<<<----res');
            })
            .finally(() => {
                getListFilter();
                setIsDefault(false);
                setName('');
            });
    };

    const Content = useMemo(() => {
            return (
                <Box className={classes.contentSaveFilter}>
                    <TextFieldDefault
                        name="name"
                        value={name}
                        handleOnChange={handleOnChange}
                        require
                        requireSignal
                        error={_.get(errors, 'name', '')}
                        title={t('ten_bo_loc')}
                        placeholder={t('nhap_ten_bo_loc')}
                        control={control}
                    />
                    <FormGroup>
                        <FormControlLabel
                            onChange={(e) => onChangeDefault(e)}
                            control={<Checkbox />}
                            name="is_default"
                            label={t('bo_loc_mac_dinh')}
                            style={{ fontFamily: 'Roboto' }}
                            checked={isDefault}
                        />
                    </FormGroup>
                </Box>
            );
    },[name,isDefault,errors])
    const Action = () => {
        return (
            <Box display="flex" justifyContent="flex-end">
                <ButtonContainer
                    onClick={closeDialog}
                    style={{ backgroundColor: '#D6D6D6', width: 120, color: 'rgb(255, 255, 255)', fontWeight: 500, fontSize: '14px' }}
                    title={t('huy')}
                ></ButtonContainer>
                <ButtonContainer
                    onClick={handleAction}
                    style={{ backgroundColor: '#007FFF', width: 120, color: 'rgb(255, 255, 255)', fontWeight: 500, fontSize: '14px', marginLeft: 8 }}
                    title={t('luu')}
                ></ButtonContainer>
            </Box>
        );
    };
    return <CustomizedDialogs open={openDialog} closeDialog={closeDialog} title={t('luu_bo_loc')} content={Content} action={<Action />} />;
};

export default SaveFilterDialog;
