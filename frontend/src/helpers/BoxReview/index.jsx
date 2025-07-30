import * as React from 'react';
import useStyles from './styles';
import BoxColor from '@helpers/BoxColor';
import Rating from '@material-ui/lab/Rating';
import starWhiteIcon from '@assets/icon/starWhiteIcon.svg';
import starIcon from '@assets/icon/starIcon.svg';
import { Typography } from '@material-ui/core';

function BoxReview(props) {
    const { title, valueLeft, valueRight, valueType } = props;
    const classes = useStyles();
    return (
        <div className={classes.boxReviewItem}>
            <BoxColor
                fontCustomer={40}
                valueType={valueType ? valueType : 0}
                valueLeft={valueLeft ? valueLeft : 0}
                valueRight={valueRight ? valueRight : 0}
            />
            <Typography style={{ fontWeight: '400', fontSize: '14px', color: '#333333', marginBottom: 5 }}>
                {title}
            </Typography>
        </div>
    );
}

export default BoxReview;