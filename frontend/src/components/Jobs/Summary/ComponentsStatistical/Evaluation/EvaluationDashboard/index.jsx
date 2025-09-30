import React from 'react';
import { Grid } from '@mui/material';
import PropTypes from 'prop-types';
import EvaluationCard from '../EvaluationCard';

export default function EvaluationDashboard({ data }) {
    return (
        <Grid container spacing={3}>
            {data.map((card, idx) => (
                <Grid item xs={12} sm={12} md={6} lg={4} key={idx}>
                    <EvaluationCard
                        title={card.title}
                        icon={card.icon}
                        score={card.score}
                        items={card.items}
                    />
                </Grid>
            ))}
        </Grid>
    );
}

EvaluationDashboard.propTypes = {
    data: PropTypes.arrayOf(
        PropTypes.shape({
            title: PropTypes.string.isRequired,
            icon: PropTypes.string,
            score: PropTypes.oneOfType([PropTypes.string, PropTypes.number])
                .isRequired,
            items: PropTypes.arrayOf(
                PropTypes.shape({
                    label: PropTypes.string,
                    value: PropTypes.number.isRequired,
                    icon: PropTypes.string,
                })
            ).isRequired,
        })
    ).isRequired,
};
