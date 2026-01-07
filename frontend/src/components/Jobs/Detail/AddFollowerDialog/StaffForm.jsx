// create by vandao 10/05/2022
import React, { useState } from 'react';
import { Box, RadioGroup, Radio, FormControlLabel, Typography } from '@material-ui/core';
import useStyles from './styles';
import { icons } from '@assets/index';
import * as _ from 'lodash';
import { images } from '@assets/index';
import { getAvatarUrl } from '@constants/shared';
import { useTranslation } from 'react-i18next';
import Checkbox from '@newCommon/Checkbox';
import clsx from 'clsx';

const StaffForm = (props) => {
    const classes = useStyles();

    const {
        avatar,
        name,
        main_department,
        job,
        email,
        id,
        handleChooseUser,
        selectUser,
        available,
    } = props;

    const { t } = useTranslation();
    return (
        <Box className={clsx(classes.staffInfo, {
            [classes.activeBoxStyle]: selectUser.includes(String(id)),
        })}>
            <Box display="flex">
                <img
                    className={classes.imgAvatar}
                    src={avatar ? getAvatarUrl(props) : images?.avatarDefault}
                />
                <div className={classes.formInfoStaff}>
                    <Box className={classes.txtNameStaff}>{name}</Box>
                    <Box style={{ display: 'flex', alignItems: 'center' }}>
                        <Box className={classes.txtDepartmentName}>
                            {job?.name || ''}
                        </Box>
                        <>
                            {job?.name && (
                                <Box
                                    style={{
                                        width: '21px',
                                        height: '0px',
                                        border: '1px solid #E3E3E3',
                                        transform: 'rotate(90deg)',
                                        margin: '0 12px',
                                    }}
                                />
                            )}

                            <Box className={classes.txtDepartmentName}>
                                {email}
                            </Box>
                        </>
                    </Box>
                </div>
            </Box>
            {available ? (
                <RadioGroup aria-label="gender" name="gender1">
                    <Checkbox
                        value={id}
                        checked={selectUser.includes(String(id))}
                        onChange={(val) => handleChooseUser(val.target.value)}
                    />
                </RadioGroup>
            ) : (
                <div>
                    <Typography className={classes.disabledText}>{t('dang_theo_doi')}</Typography>
                </div>
            )}
        </Box>
    );
};

export default StaffForm;
