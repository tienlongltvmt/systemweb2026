import icons from '@assets/icon';
import TextFieldUrgencyReason from '@components/Admin/NewCreateProFileComponent/TextFieldUrgencyReason';
import { Box, Button, Grid, Typography } from '@material-ui/core';
import React, { memo, useEffect, useState } from 'react';
import useStyles from './styles';
import * as _ from 'lodash';
import { useTranslation } from 'react-i18next';
const styleActive = { background: 'rgba(109, 160, 255, 0.2)', color: '#2068F6' };

const UrgencyImpact = (props) => {
    const classes = useStyles();
    const {
        dataSource,
        setChangeDataCustom,
        id,
        isDisabled,
        getDeadLineRequest,
        control,
        errors,
        setIsShow,
        isShow,
    } = props;
    const { t } = useTranslation();
    const [activeImpact, setActiveImpact] = useState();
    const [activeUrgency, setActiveUrgency] = useState();
    const [text, setText] = useState('');

    useEffect(() => {
        if (dataSource?.default_impact) {
            const impactId = dataSource?.default_impact.find((val) => val.active === true).code;
            setActiveImpact(impactId);
        }
        if (dataSource?.default_urgency) {
            const urgencyId = dataSource?.default_urgency.find((val) => val.active === true).code;
            setActiveUrgency(urgencyId);
            if (Number(urgencyId) === 2) {
                setIsShow(true);
            }
        }
        if (dataSource?.urgency_reason) {
            setText(dataSource?.urgency_reason);
        }
    }, [dataSource]);

    const handleUrgency = (code) => {
        if (isDisabled) return;
        setActiveUrgency(code);
        setChangeDataCustom('default_urgency', code);
        getDeadLineRequest({
            default_urgency: code,
        });
        if (Number(activeUrgency) === Number(code)) return;
        setText('');
        setChangeDataCustom('urgency_reason', '');
        setIsShow(false);
        if (Number(code) === 2) {
            setIsShow(true);
        }
    };

    const handleImpact = (code) => {
        if (isDisabled) return;
        setActiveImpact(code);
        setChangeDataCustom('default_impact', code);
    };
    const handleOnChange = (event, value) => {
        setText(value);
        setChangeDataCustom('urgency_reason', value);
    };
    return (
        <>
            <Box className={classes.root}>
                <Grid item container className={classes.listGroup}>
                    <Grid md={4} xs={12} className={classes.gridGroup}>
                        <Typography className={classes.title}>{t('muc_do_uu_tien')}</Typography>
                        <Box className={classes.group}>
                            {Array.isArray(dataSource?.default_urgency) &&
                                dataSource?.default_urgency.length > 0 &&
                                dataSource?.default_urgency.map((item, index) => {
                                    const { active, name, code } = item;
                                    const currentActive = activeUrgency
                                        ? code === activeUrgency
                                        : active;

                                    return (
                                        <Button
                                            disabled={isDisabled}
                                            key={`impact-${index}`}
                                            variant="contained"
                                            className={classes.Button}
                                            style={currentActive ? styleActive : {}}
                                            onClick={() => handleUrgency(code)}
                                        >
                                            {currentActive && <img src={icons.iconAccept} alt="" />}
                                            {currentActive ? (
                                                <Typography className={classes.titleButtonActive}>
                                                    {name}
                                                </Typography>
                                            ) : (
                                                <Typography className={classes.titleButton}>
                                                    {name}
                                                </Typography>
                                            )}
                                        </Button>
                                    );
                                })}
                        </Box>
                    </Grid>
                    <Grid md={8} xs={12} className={classes.gridGroup}>
                        <Typography className={classes.title}>{t('muc_do_quan_trong')}</Typography>
                        <Box className={classes.group}>
                            {Array.isArray(dataSource?.default_impact) &&
                                dataSource?.default_impact.length > 0 &&
                                dataSource?.default_impact.map((item, index) => {
                                    const { active, name, code } = item;
                                    const currentActive = activeImpact
                                        ? code === activeImpact
                                        : active;
                                    return (
                                        <Button
                                            disabled={!!isDisabled && id}
                                            key={`urgency-${index}`}
                                            variant="contained"
                                            className={classes.Button}
                                            style={currentActive ? styleActive : {}}
                                            onClick={() => handleImpact(code)}
                                        >
                                            {currentActive && <img src={icons.iconAccept} alt="" />}
                                            {currentActive ? (
                                                <Typography className={classes.titleButtonActive}>
                                                    {name}
                                                </Typography>
                                            ) : (
                                                <Typography className={classes.titleButton}>
                                                    {name}
                                                </Typography>
                                            )}
                                        </Button>
                                    );
                                })}
                        </Box>
                    </Grid>
                </Grid>
            </Box>
            {isShow && (
                <div style={{ marginTop: 12 }}>
                    <TextFieldUrgencyReason
                        name="urgency_reason"
                        control={control}
                        handleOnChange={_.debounce(handleOnChange, 400)}
                        textDefault={text}
                        disabled={isDisabled}
                        error={errors}
                    />
                </div>
            )}
        </>
    );
};

export default memo(UrgencyImpact);
