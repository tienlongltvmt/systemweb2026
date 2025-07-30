import React from 'react';
import { colors } from '@constants/colors';
import { Box, Button, Grid, FormControl } from '@material-ui/core';
import useStyles from './styles';
import WorkSummary from '../WorkSummary';
import { compose } from 'redux';
import { memo } from 'react';
import Select from '@material-ui/core/Select';
import MenuItem from '@material-ui/core/MenuItem';
import InputLabel from '@material-ui/core/InputLabel';
import bagIcon from '@assets/icon/bagIcon.svg';
import BoxColor from '../BoxColor';
import CssBaseline from '@material-ui/core/CssBaseline';
import clsx from 'clsx';

export default function SelectNoField(props) {
    const classes = useStyles();
    const { defaultValueSelect, onClick, color} = props;
    const [valueSelect, setValueSelect] = React.useState(defaultValueSelect || 'All');
    const handleChange = (event) => {
        setValueSelect(event.target.value);
    };
    return (
        <Box className={classes.blockSelect}>
            <Select
                labelId="demo-customized-select-label"
                id="demo-customized-select"
                value={valueSelect}
                onChange={handleChange}
                disableUnderline
                style={{
                    color: color,
                }}
                MenuProps={{
                    anchorOrigin: {
                        vertical: 'bottom',
                        horizontal: 'left'
                    },
                    transformOrigin: {
                        vertical: 'top',
                        horizontal: 'left'
                    },
                    getContentAnchorEl: null
                }}
                inputProps={{

                }}
                className={classes.selectCustom}
            >
                <MenuItem value={'All'}>Tất cả</MenuItem>
                <MenuItem value={'Week'}>Tuần</MenuItem>
                <MenuItem value={'Month'}>Tháng</MenuItem>
                <MenuItem value={'Quarter'}>Qúy</MenuItem>
                <MenuItem value={'Year'}>Năm</MenuItem>
            </Select>
        </Box>
    );
}
