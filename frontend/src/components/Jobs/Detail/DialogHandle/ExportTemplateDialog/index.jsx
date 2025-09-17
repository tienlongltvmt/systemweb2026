import React, { useRef, useState } from 'react';
import { Box, FormControlLabel, Radio, RadioGroup, Typography } from '@material-ui/core';
import useStyles from './styles';
import icons from '@assets/icon';
import CustomizedDialogs from '@commons/CustomizedDialogs';
import ButtonContainer from '@commons/Button/ButtonContainer';
import { useTranslation } from 'react-i18next';
import CommonDialog from '@newCommon/Dialog';
const listChoose = [
    { id: 'true', label: 'bao_gom_ca_y_kien_cua_cac_ben_lien_quan_&_nhat_ky_ho_so' },
    { id: 'false', label: 'khong_bao_gom_ca_y_kien_cua_cac_ben_lien_quan_&_nhat_ky_ho_so' },
];

const ExportTemplateDialog = (props) => {
    const { openDialog, closeDialog, handleDownloadFileReport, handleDownloadPDFConvert } = props;
    const { t } = useTranslation();
    const classes = useStyles();
    const ref = useRef();
    const [selectedValue, setSelectedValue] = useState('true');
    const handleChoose = (value) => {
        setSelectedValue(value);
    };

    const handleAction = () => {
        closeDialog();
        handleDownloadFileReport(selectedValue);
    };

    const handleActionPdf = () => {
        closeDialog();
        handleDownloadPDFConvert(selectedValue);
    };

    const Content = () => {
        return (
            <Box>
                <Box display='flex' marginBottom={'20px'}>
                    <Typography className={classes.txtNameStaff}>
                        {t('vui_long_lua_chon_noi_dung_file_to_trinh')}
                    </Typography>
                </Box>
                <Box
                    style={{
                        display: 'flex',
                        flexDirection: 'column',
                        gap: 20,
                    }}
                >
                    <RadioGroup aria-label='gender' name='gender1'>
                        {listChoose.map((item) => {
                            return (
                                <FormControlLabel
                                    className={classes.checked}
                                    label={t(item?.label)}
                                    control={
                                        <Radio
                                            onClick={(val) => handleChoose(val.target.value)}
                                            checked={selectedValue === item?.id}
                                            icon={
                                                <img
                                                    className={classes.checkCircleIcon}
                                                    src={icons?.unSelectedTemplate}
                                                />
                                            }
                                            checkedIcon={
                                                <img
                                                    className={classes.checkCircleIcon}
                                                    src={icons?.selectedTemplate}
                                                />
                                            }
                                            value={item?.id}
                                        />
                                    }
                                />
                            );
                        })}
                    </RadioGroup>
                </Box>
            </Box>
        );
    };
    const Action = () => {
        return (
            <Box display='flex' justifyContent='flex-end' padding={' 0 12px 12px 12px'}>
                <ButtonContainer
                    onClick={handleActionPdf}
                    style={{
                        backgroundColor: '#D6D6D6',
                        width: 200,
                        color: '#343434',
                        fontWeight: 500,
                        fontSize: '14px',
                        height: 36,
                    }}
                    title={'Tải tờ trình thay thế'}
                ></ButtonContainer>
                <ButtonContainer
                    onClick={closeDialog}
                    style={{
                        backgroundColor: '#D6D6D6',
                        width: 80,
                        color: '#343434',
                        fontWeight: 500,
                        fontSize: '14px',
                        height: 36,
                        marginLeft: 8,
                    }}
                    title={t('huy')}
                ></ButtonContainer>
                <ButtonContainer
                    onClick={handleAction}
                    style={{
                        backgroundColor: '#007FFF',
                        width: 80,
                        color: '#343434',
                        fontWeight: 500,
                        fontSize: '14px',
                        marginLeft: 8,
                        height: 36,
                    }}
                    title={t('luu')}
                ></ButtonContainer>
            </Box>
        );
    };
    return (
        <CommonDialog
            open={openDialog}
            onClose={closeDialog}
            nameDialog={'Tải tờ Trình'}
            title={''}
            primaryButton={{
                text: t('luu'),
                variant: 'fill',
                onClick: handleAction,
            }}
            secondaryButton={{
                text: 'Đóng',
                variant: 'outline',
                onClick: closeDialog,
            }}
            paddingTitle={'24.5px 24px 16px 24px'}
            contentPadding="16px 24px"
        >
            <>
                <Content />
            </>
        </CommonDialog>
        // <CustomizedDialogs
        //     open={openDialog}
        //     closeDialog={closeDialog}
        //     title={'Tải tờ Trình'}
        //     content={}
        //     action={}
        // />
    );
};

export default ExportTemplateDialog;
