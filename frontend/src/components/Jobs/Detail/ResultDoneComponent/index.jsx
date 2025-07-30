import icons from '@assets/icon';
import images from '@assets/images';
import { Box, Typography } from '@material-ui/core';
import React, { memo, useState } from 'react';
import { useParams } from 'react-router';
import useStyles from './styles';
import { getUserInfoAruze } from '@commons/storage';
import {
    convertDateStringToLocal,
    convertTimeStampUTCToLocal,
    getAvatarUrl,
} from '@constants/shared';
import DialogListFile from '@helpers/DialogListFile';
import ItemRichText from './ItemRichText';
import * as _ from 'lodash';
import { getFileDoneAttchment } from '@services/apis/work';
import { toastFail } from '@commons/utils';
import { useTranslation } from 'react-i18next';

const ResultDoneComponent = (props) => {
    const { processWork, isParent, handleDownloadFile } = props;
    const { t } = useTranslation();
    const classes = useStyles();
    const [isVisble, setIsVisible] = useState(false);
    const { id } = useParams();
    const [isLoading, setIsLoading] = useState(false);
    const [files, setFiles] = useState([]);
    // getFileDoneAttchment
    const onClose = () => {
        setIsVisible(false);
    };

    const handleGetFileAttchment = (payload) => {
        setIsLoading(true);
        const data = {
            login: getUserInfoAruze().login,
            request_id: payload,
        };
        getFileDoneAttchment(data)
            .then((response) => {
                console.log(response, 'res');
                const { attachment_list = [], RESULT = '', MESSAGE } = response?.data?.result;
                if (RESULT === 'SUCCESS') {
                    setFiles(attachment_list);
                } else {
                    toastFail(MESSAGE ? MESSAGE : t('da_co_loi_xay_ra_khi_lay_file'));
                }
            })
            .catch((error) => {
                toastFail(
                    error?.data?.MESSAGE ? error?.data?.MESSAGE : t('da_co_loi_xay_ra_khi_lay_file')
                );
                console.error(error, '<<<<<------ error');
            })
            .finally(() => {
                setIsLoading(false);
            });
    };

    const onClickShowListFile = () => {
        handleGetFileAttchment(+processWork?.id);
        setIsVisible(true);
    };

    const handleClickFile = (item) => {
        handleDownloadFile(item.id);
    };
    const attachments = processWork?.attachments || [];
    const actual_completion_date = processWork?.actual_completion_date || '';
    const type = processWork?.type || {};
    const user_id = processWork?.user_id || {};
    const { avatar, name, position } = user_id;

    return (
        <div className={classes.root}>
            <img
                style={{
                    width: 30,
                    height: 30,
                    borderRadius: '50%',
                }}
                src={avatar && avatar !== '' ? getAvatarUrl(user_id) : images?.avatarDefault}
            />
            <Box className={classes.boxExpertise}>
                {/* <Typography className={classes.headingExpertise}>
                <img src={icons.iconEditApprove}/>
            {
                'Nội dung phê duyệt'
            } */}
                {/* </Typography> */}
                <Box className={classes.boxUserInfo}>
                    <Box className={classes.boxDetail}>
                        <div>
                            <Typography
                                style={{
                                    fontWeight: 600,
                                    fontSize: 14,
                                    lineHeight: '20px',
                                }}
                            >
                                {name || ''}
                            </Typography>
                            <div className={classes.divDepartmentTime}>
                                <Typography className={classes.textTime}>
                                    {position && position?.name !== ' ' ? position?.name : ''}
                                </Typography>
                                {position && actual_completion_date ? '-' : ''}
                                <Typography className={classes.textTime}>
                                    {actual_completion_date !== ''
                                        ? convertDateStringToLocal(actual_completion_date)
                                        : ''}
                                </Typography>
                            </div>
                        </div>
                    </Box>
                    <ItemRichText text={processWork?.reason || ''} />
                    {attachments?.length > 0 && (
                        <Box className={classes.boxDetail} style={{ justifyContent: 'flex-end' }}>
                            <img
                                src={icons.iconFileModal}
                                alt=""
                                className={classes.uploadFileImage}
                            />
                            <Typography className={classes.textFile} onClick={onClickShowListFile}>
                                {t('xem_file_dinh_kem')}
                            </Typography>
                        </Box>
                    )}
                    <DialogListFile
                        openDialog={isVisble}
                        onCloseDialog={onClose}
                        loading={isLoading}
                        handleClickFile={handleClickFile}
                        files={files}
                        isPreview={true}
                    />
                </Box>
            </Box>
        </div>
    );
};

export default memo(ResultDoneComponent);
