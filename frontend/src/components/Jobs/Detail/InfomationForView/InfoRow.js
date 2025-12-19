import React from 'react';
import { Grid, Box } from '@material-ui/core';
import { InfoItem } from './InfoItem';

export const InfoRow = ({ items = [], classes, style = {}, borderBottom = true }) => (
    <Grid item md={12} xs={12}>
        <Box
            className={classes.boxContainerRow}
            style={{
                flexWrap: 'wrap',
                borderBottom: borderBottom ? undefined : 'unset',
                ...style,
            }}
        >
            {items.map((item, i) => (
                <Grid
                    item
                    md={4}
                    xs={12}
                    key={i}
                    style={{
                        padding: '0 6px',
                    }}
                >
                    <InfoItem {...item} classes={classes} />
                </Grid>
            ))}
        </Box>
    </Grid>
);
