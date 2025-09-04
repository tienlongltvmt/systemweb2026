import React from 'react';
import { Typography, Box } from '@material-ui/core';
import { useHistory, useLocation } from 'react-router-dom';
import { colors } from '@constants/colors';
import useStyles from './styles';
import icons from '@assets/icon';

const Breadcrumb = ({ items = [], onItemClick }) => {
  const classes = useStyles();
  const history = useHistory();
  const location = useLocation();
  const isMobile = window.innerWidth < 1024;
  const handleItemClick = (item, index) => {
    if (onItemClick) {
      onItemClick(item, index);
    } else if (item.path) {
      history.push(item.path);
    }
  };

  return (
    <Box className={classes.breadcrumbContainer}>
      {
        isMobile && items.length > 0 ?
        <div>
            <Typography
              className={`${classes.breadcrumbItem} ${classes.activeItem}`}
              onClick={() => handleItemClick(items[items.length - 1], items.length - 1)}
              style={{ cursor: 'pointer' }}
            >
            {items[items.length - 1]?.label}
          </Typography>
        </div>
        :
        items?.map((item, index) => (
          <React.Fragment key={index}>
            <Typography
              className={`${classes.breadcrumbItem} ${
                items.length - 1 == index ? classes.activeItem : classes.inactiveItem
              }`}
              onClick={() => handleItemClick(item, index)}
              style={{ cursor: item.path || onItemClick ? 'pointer' : 'default' }}
            >
              {item.label}
            </Typography>
            {index < items.length - 1 && (
              <img width={24} height={24} src={icons.altArrowRight} alt="arrow right" />
            )}
          </React.Fragment>
        ))
      }
    </Box>
  );
};

export default Breadcrumb;