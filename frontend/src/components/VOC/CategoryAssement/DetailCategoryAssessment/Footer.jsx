import ButtonOutLine from '@commons/Button/ButtomOutline';
import ButtonContainer from '@commons/Button/ButtonContainer';
import { PATH_ROUTE } from '@constants/pathRoute';
import { Box } from '@material-ui/core';
import React from 'react';
import { useTranslation } from 'react-i18next';
import { useHistory, useParams } from 'react-router';
import useStyles from './styles';

const Footer = (props) => {
    const { isDisable, setIsDisable, getDataEdit } = props;
    const classes = useStyles();
    const { id } = useParams();
    const { t } = useTranslation();
    const handleCancel = () => {
        getDataEdit(id);
    };
    return (
        <div className={classes.footer}>
            <Box className={classes.groupButton}>
                <ButtonOutLine title={t('huy')} style={styleCustomOutline} onClick={handleCancel} />
                {isDisable && (
                    <ButtonContainer
                        title={t('chinh_sua')}
                        style={styleCustom.button}
                        onClick={() => setIsDisable(false)}
                        type="button"
                    />
                )}
                {!isDisable && (
                    <ButtonContainer title={t('luu')} style={styleCustom.button} type="submit" />
                )}
            </Box>
        </div>
    );
};

export default Footer;

const styleCustom = {
    button: {
        width: 120,
        background: 'rgb(255, 194, 14)',
        height: 36,
    },
    title: {
        color: '#ffffff',
    },
};
const styleCustomOutline = {
    padding: '10px 16px !important',
    border: '1px solid #EB5757',
    width: 120,
    height: 36,
    marginLeft: 0,
    color: '#EB5757',
};
