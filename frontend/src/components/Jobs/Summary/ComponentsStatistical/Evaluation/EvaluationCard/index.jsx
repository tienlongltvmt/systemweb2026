import React from 'react';
import useStyles from './styles';
import { Card, Typography } from '@material-ui/core';
import { Divider } from '@mui/material';

/**
 * Component EvaluationCard
 * - Dùng chung cho mọi loại đánh giá
 */
export default function EvaluationCard({ title, icon, score, items }) {
    const classes = useStyles();

    return (
        <Card className={classes.card}>
            {/* Header */}
            <div className={classes.header}>
                <Typography className={classes.title}>{title}</Typography>
                <div className={classes.score}>
                    {icon} <span style={{ marginLeft: 4 }}>{score}</span>
                </div>
            </div>

            <Divider orientation="horizontal" style={{ borderColor: '#E3E3E3', marginBottom: 16 }} />

            {/* Body list */}
            <ul className={classes.list}>
                {items.map((item, idx) => (
                    <li key={idx} className={classes.listItem}>
                        <div className={classes.listLeft}>
                            {item.icon && <span>{item.icon}</span>}
                            <span>{item.label}</span>
                        </div>
                        <span className={classes.valueItem}>{item.value}</span>
                    </li>
                ))}
            </ul>
        </Card>
    );
}