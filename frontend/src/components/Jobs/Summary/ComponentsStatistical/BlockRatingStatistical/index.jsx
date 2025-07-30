import Box from '@mui/material/Box';
import Rating from '@mui/material/Rating';
import Typography from '@mui/material/Typography';
import * as React from 'react';
import useStyles from './styles';

const BlockRatingStatistical = (props) => {
  const { numberRating, title, value } = props;
  const classes = useStyles();
  return (
    <Box style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', width: '100%' }} px={2} className={classes.root}>
      <Box>
        <Typography className={classes.styleTitleRating}>
          {title}
        </Typography>
        <Typography>
          <Rating
            name="simple-controlled"
            value={value}
            precision={0.1}
            readOnly
            size='small'
          />
        </Typography>
      </Box>
      <Typography className={classes.styleNumberRating}>
        {numberRating}
      </Typography>
    </Box>
  );
}

export default BlockRatingStatistical;