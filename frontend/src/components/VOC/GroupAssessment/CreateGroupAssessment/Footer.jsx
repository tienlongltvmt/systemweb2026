import ButtonOutLine from '@commons/Button/ButtomOutline';
import ButtonContainer from '@commons/Button/ButtonContainer';
import { PATH_ROUTE } from '@constants/pathRoute';
import { Box } from '@material-ui/core';
import React, { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useHistory } from 'react-router';
import SimulateAssessementDialog from './SimulateAssissementDialog';
import useStyles from './styles';

const Footer = (props) => {
    const { control, valueTab, id, isDisable, handleChangeValue, getDetail } = props;
    const classes = useStyles();
    const history = useHistory();
    const { t } = useTranslation();
    const [openDialog, setOpenDialog] = useState(false);
    const [typeDialog, setTypeDialog] = useState('');

    const handleOpenCoppyRanking = () => {
        setTypeDialog('simulate');
        setOpenDialog(true);
    };

    const closeDialog = () => {
        setOpenDialog(false);
        setTypeDialog('');
    };
    const handleCancel = () => {
        if (!id) {
            history.push(PATH_ROUTE.groupVocRating);
        } else {
            getDetail(id);
        }
    };
    const isShowButton = !id || (!isDisable && id) ? true : false;
    return (
        <>
            <SimulateAssessementDialog
                openDialog={openDialog}
                typeDialog={typeDialog}
                closeDialog={closeDialog}
                control={control}
                id={id}
            />
            <div className={classes.footer}>
                <Box className={classes.groupButton}>
                    <ButtonContainer
                        title='huy_bo'
                        style={styleCustomOutline.button}
                        styleTitle={styleCustomOutline.title}
                        onClick={() => handleCancel()}
                    />
                    {valueTab === 1 && id && isDisable ? (
                        <ButtonContainer
                            title={'mo_phong'}
                            style={styleCustomCoppy.button}
                            styleTitle={styleCustom.title}
                            onClick={handleOpenCoppyRanking}
                        />
                    ) : (
                        <></>
                    )}
                    {isDisable && id && (
                        <ButtonContainer
                            title={'chinh_sua'}
                            style={styleCustom.button}
                            styleTitle={styleCustom.title}
                            onClick={() => handleChangeValue('is_disabled', !isDisable)}
                        />
                    )}
                    {isShowButton && (
                        <ButtonContainer
                            title={'luu'}
                            style={styleCustom.button}
                            type='submit'
                            styleTitle={styleCustom.title}
                        />
                    )}
                    {/* {
                   dataSubmit.is_disabled && 
                <ButtonContainer title={'Hoàn thanhf'} style={styleCustom.button} type="submit" styleTitle={styleCustom.title}/>
                } */}
                </Box>
            </div>
        </>
    );
};

export default Footer;

const styleCustom = {
    button: {
        width: 120,
        background: '#007FFF',
        height: 36,
        border: 'none',
        outline: 'none',
    },
    title: {
        color: '#343434',
    },
};
const styleCustomCoppy = {
    button: {
        width: 120,
        background: '#DCDCDC',
        height: 36,
        border: 'none',
        outline: 'none',
    },
    title: {
        color: '#343434',
    },
};
const styleCustomOutline = {
    button: {
        padding: '10px 16px !important',
        border: 'none',
        outline: 'none',
        background: '#F9D4CC',
        width: 120,
        height: 36,
        marginLeft: 0,
    },
    title: {
        color: '#711500',
        fontSize: 14,
        lineHeight: '20px',
        fontWeight: 500,
    },
};
