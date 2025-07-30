import TextFieldDefault from '@commons/TextFieldDefault';
import { Box, Checkbox, FormControlLabel } from '@material-ui/core';
import React from 'react';
import useStyles from './styles';
import borderCheckBox from '@assets/icon/borderCheckBox.svg';
import iconChecked from '@assets/icon/iconChecked.svg';
import ButtonContainer from '@commons/Button/ButtonContainer';
import { useSelector } from 'react-redux';
import { useGetWindowSize } from '@hook/useGetWindowSize';
import { useTranslation } from 'react-i18next';

const FooterRequest = (props) => {
    const { control, isSaveTemplate, handleSaveTemplate, handleCancelWork, groupButton } = props;
    const classes = useStyles();

    const open = useSelector((state) => state.common.statusMenu);
    const { t } = useTranslation();
    const { isTablet } = useGetWindowSize();

    return (
        <div className={classes.footer} style={{ paddingLeft: isTablet ? 24 : !open ? 96 : '' }}>
            <div className={classes.checkboxFooter} style={{ marginRight: 8 }}>
                <FormControlLabel
                    className={classes.checkedCustom}
                    control={
                        <Checkbox
                            icon={<img src={borderCheckBox} alt="" />}
                            onClick={handleSaveTemplate}
                            checked={isSaveTemplate}
                            checkedIcon={<img src={iconChecked} alt="" />}
                        />
                    }
                    label={isSaveTemplate ? '' : t('luu_lai_lam_bieu_mau')}
                    style={{ marginRight: isSaveTemplate ? 0 : '' }}
                />
                {isSaveTemplate ? (
                    <Box className={classes.boxMarginTemplate}>
                        <TextFieldDefault
                            isNoLabel={true}
                            placeholder={t('ten_bieu_mau')}
                            control={control}
                            name="name_clone"
                            maxLength={50}
                        />
                    </Box>
                ) : null}
            </div>
            <Box className={classes.groupButton}>
                <div
                    style={{
                        display: 'flex',
                        gap: !isTablet ? 16 : 4,
                        height: 36,
                        overflow: 'auto',
                        flexWrap: 'wrap',
                    }}
                >
                    {groupButton ? (
                        groupButton
                    ) : (
                        <>
                            <ButtonContainer
                                title={t('huy_bo')}
                                style={{
                                    background: '#F9D4CC',
                                    color: '#EB5757',
                                    width: 'fit-content',
                                    minWidth: !isTablet ? 124 : 84,
                                }}
                                onClick={handleCancelWork}
                            />
                            <ButtonContainer
                                title={t('tao_moi')}
                                style={{
                                    background: '#007FFF',
                                    color: '#343434',
                                    width: 'fit-content',
                                    minWidth: !isTablet ? 124 : 84,
                                }}
                                type="submit"
                            />
                        </>
                    )}
                </div>
            </Box>
        </div>
    );
};

export default FooterRequest;
