import { Box, Grid, Typography } from '@material-ui/core';
import React, { memo, useMemo } from 'react';
import { handleCheckRated } from '../BlockRatingDeparment';
import useStyles from './styles';

const InfoRatingDepartment = ({ dataValue }) => {
    const classes = useStyles();
    const info = useMemo(() => {
        const deRated = dataValue.filter((i) => handleCheckRated(i));
        const whiteRate = dataValue.filter((i) => i.ignore);
        const unRate = dataValue.filter((i) => !i.ignore && !handleCheckRated(i));
        return {
            total: dataValue?.length ?? 0,
            rated: deRated?.length ?? 0,
            whiteRate: whiteRate?.length ?? 0,
            unRate: unRate?.length ?? 0,
        };
    }, [dataValue]);
    return (
        <Box className={classes.root}>
            <Item title='Đơn vị cần đánh giá' value={info.total} />
            <Item title='Đơn vị đã đánh giá' value={`${info.rated}/${info.total}`} />
            <Item title='Đơn vị chưa đánh giá' value={`${info.unRate}/${info.total}`} />
            <Item title='Phiếu trắng' value={`${info.whiteRate}/${info.total}`} />
        </Box>
    );
};

export default memo(InfoRatingDepartment);

const Item = ({ title, value }) => {
    return (
        <Typography>
            {title} : <span style={{ fontWeight: 700 }}>{value}</span>
        </Typography>
    );
};
