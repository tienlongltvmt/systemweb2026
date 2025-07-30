import React from 'react';
import Grid from '@material-ui/core/Grid';
import Typography from '@material-ui/core/Typography';
import { Box } from '@material-ui/core';
import { LIST_NOTE, LIST_NOTE_TITLE } from '../data';
import clsx from 'clsx';
import { PrettoSlider, useStyles } from './style';
import EmojiRating from '../EmojiRating';
import { useTranslation } from 'react-i18next';

const PointRating = (props) => {
    const classes = useStyles();
    const { value = 0, title, handleOnChange, name, disabled, valueEmoji } = props;
    const { t } = useTranslation();
    const handleChange = (event, newValue) => {
        handleOnChange && handleOnChange(newValue, name);
    };
    const data = LIST_NOTE[name][getValueNote(value)];
    return (
        <div
            className={clsx(classes.root, {
                [classes.hotred]: getValueNote(value) === 1 ? true : false,
                [classes.red]: getValueNote(value) === 2 ? true : false,
                [classes.yellow]: getValueNote(value) === 3 ? true : false,
                [classes.green]: getValueNote(value) === 4 ? true : false,
                [classes.blue]: getValueNote(value) === 5 ? true : false,
            })}
        >
            <Box className={classes.pointHeader}>
                <Typography
                    gutterBottom
                    className={classes.title}
                    title='Kéo sang phải ( > ) hoặc sang trái ( < ) hoặc click chọn vào thanh điểm bên dưới để đánh giá'
                >
                    {t(title)}
                </Typography>
                <Typography gutterBottom className={classes.value}>
                    {value} {t('diem')}
                </Typography>
            </Box>
            <Grid container spacing={2} className={classes.margin}>
                <Grid item xs>
                    <PrettoSlider
                        value={value}
                        onChange={handleChange}
                        aria-labelledby='continuous-slider'
                        step={1}
                        min={0}
                        max={10}
                        disabled={disabled}
                        marks={marks}
                    />
                </Grid>
            </Grid>
            <EmojiRating value={valueEmoji} name={name} />
            <div title={LIST_NOTE_TITLE[name][getValueNote(value)]}>
                {data?.map((i) => {
                    return (
                        <>
                            <Typography style={{ fontWeight: 700, color: '#343434' }}>
                                {i?.title ?? ''}
                            </Typography>
                            {
                                <div
                                    style={{
                                        display: 'flex',
                                        flexDirection: 'column',
                                        justifyContent: 'center',
                                    }}
                                >
                                    {i?.dataText?.length > 0 &&
                                        i?.dataText?.map((item) => {
                                            return <p className={classes.textItem}>{item}</p>;
                                        })}
                                </div>
                            }
                        </>
                    );
                })}
            </div>
        </div>
    );
};

export default PointRating;

export const getValueNote = (v) => {
    if (v >= 0 && v < 2) {
        return 1;
    }
    if (v >= 2 && v < 4) {
        return 2;
    }
    if (v >= 4 && v < 6) {
        return 3;
    }
    if (v >= 6 && v < 8) {
        return 4;
    }
    if (v >= 8 && v <= 10) {
        return 5;
    }
};

const marks = [
    { value: 0 },
    { value: 1 },
    { value: 2 },
    { value: 3 },
    { value: 4 },
    { value: 5 },
    { value: 6 },
    { value: 7 },
    { value: 8 },
    { value: 9 },
];
