// create by vandao 10/05/2022
import React, { useState } from 'react';
import { Box, RadioGroup, Radio, FormControlLabel, Typography } from '@material-ui/core';
import useStyles from './styles';
import { icons } from '@assets/index';
import * as _ from 'lodash';
import { images } from '@assets/index';
import { getAvatarUrl } from '@constants/shared';
import ButtonBase from '@components/MasterData/ButtonBase';
import { useTranslation } from 'react-i18next';

const StaffForm = (props) => {
    const classes = useStyles();

    const {
        avatar,
        name,
        main_department,
        positionName,
        id,
        handleChooseUser,
        selectUser,
        access,
    } = props;

    const { t } = useTranslation();
    return (
        <Box className={classes.staffInfo}>
            <Box display="flex">
                <img
                    className={classes.imgAvatar}
                    src={avatar ? getAvatarUrl(props) : images?.avatarDefault}
                />
                <div className={classes.formInfoStaff}>
                    <Box className={classes.txtNameStaff}>{name}</Box>
                    <Box className={classes.txtDepartmentName}>
                        {main_department?.name &&
                            `${main_department?.name}` +
                                `${_.isEmpty(positionName) ? '' : ` - ${positionName}`}`}
                    </Box>
                </div>
            </Box>
            {access && (
                <ButtonBase
                    title={selectUser.includes(String(id)) ? t('theo_doi') : t('bo_theo_doi')}
                    onClick={() => handleChooseUser(id)}
                />
            )}
        </Box>
    );
};

export default StaffForm;
