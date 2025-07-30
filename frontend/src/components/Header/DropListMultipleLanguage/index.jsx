import { iconLanguage } from '@assets/iconLanguage';
import { getLanguageStorage } from '@commons/storage';
import { toastFail } from '@commons/utils';
import { colors } from '@constants/colors';
import { handleTransLang } from '@constants/shared';
import i18n from '@i18n/';
import { Box, IconButton, Popover, Tooltip, Typography } from '@material-ui/core';
import CheckIcon from '@material-ui/icons/Check';
import LanguageIcon from '@material-ui/icons/Language';
import { commonApi } from '@services/apis/common';
import clsx from 'clsx';
import React, { useCallback, useState } from 'react';
import { useTranslation } from 'react-i18next';
import useStyles from './styles';

const languages = [
    { id: 1, language: 'vi' },
    { id: 2, language: 'en' },
];

const DropListMultipleLanguage = () => {
    const classes = useStyles();

    const { t } = useTranslation();
    const [anchorEl, setAnchorEl] = useState(null);
    const [language, setLanguage] = useState(getLanguageStorage());
    const open = Boolean(anchorEl);
    const id = open ? 'simple-popover' : undefined;
    const handleClick = (event) => {
        setAnchorEl(event.currentTarget);
    };

    const handleClose = () => {
        setAnchorEl(null);
    };
    const handleChooseLanguage = useCallback(
        async ({ language: lang }) => {
            if (lang === language) return;
            setLanguage(lang);
            handleTransLang(lang);
            const res = await commonApi({
                data: {
                    params: {
                        language: lang,
                    },
                },
                key: 'res.users',
                method: 'change_user_language',
            });
            if (res.data.result.RESULT === 'ERROR') {
                toastFail(res.data.result.MESSAGE ?? 'Thay đổi ngôn ngữ thất bại');
            } else {
                window.location.reload();
            }
        },
        [language, setLanguage]
    );

    return (
        <div>
            <Tooltip title={'Danh sách ngôn ngữ'}>
                <IconButton
                    edge='end'
                    aria-label='account of current user'
                    aria-haspopup='true'
                    className={clsx(classes.iconNotificationStyles, {
                        [classes.iconChecked]: anchorEl,
                    })}
                    onClick={handleClick}
                >
                    <LanguageIcon className={classes.icon} />
                </IconButton>
            </Tooltip>
            <Popover
                id={id}
                open={open}
                anchorEl={anchorEl}
                onClose={handleClose}
                anchorOrigin={{
                    vertical: 'bottom',
                    horizontal: 'center',
                }}
                transformOrigin={{
                    vertical: 'top',
                    horizontal: 'center',
                }}
                classes={{ paper: classes.containerPopover }}
            >
                <Box className={classes.boxHeader}>
                    <Box>
                        <Typography className={classes.titleGroup}>
                            {'Danh sách ngôn ngữ'}
                        </Typography>
                    </Box>
                    <Box
                        sx={{
                            display: 'flex',
                            flexDirection: 'column',
                            gap: 16,
                            maxHeight: 300,
                            overflow: 'auto',
                            overflowX: 'hidden',
                            pr: 1,
                        }}
                    >
                        {languages.map((i) => {
                            const active = i.language === language;
                            console.log('re-render', i);
                            return (
                                <ItemLanguage
                                    {...i}
                                    handleClick={handleChooseLanguage}
                                    active={active}
                                />
                            );
                        })}
                    </Box>
                </Box>
            </Popover>
        </div>
    );
};

export default DropListMultipleLanguage;

const ItemLanguage = (props) => {
    const { name, language, handleClick, active } = props;
    const { t } = useTranslation();
    const onClick = () => {
        handleClick(props);
    };
    return (
        <Box
            sx={{
                display: 'flex',
                alignItems: 'center',
                gap: 16,
                cursor: 'pointer',
                padding: '8px',
                background: active ? '#EDF1F5' : '',
                borderRadius: 20,
            }}
            onClick={onClick}
        >
            <img src={iconLanguage[language]} alt='' style={{ width: 28, height: 28 }} />
            <Typography style={{ flex: '1', fontSize: 14, fontWeight: active ? 'bold' : '' }}>
                {/* {strings.headers.language[language]} */}
                {t(language)}
            </Typography>
            {active && (
                <Box
                    style={{
                        width: 28,
                        height: 28,
                        borderRadius: '50%',
                        background: '#6cd400',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                    }}
                >
                    <CheckIcon style={{ fontSize: 20, color: colors.white }} />
                </Box>
            )}
        </Box>
    );
};
