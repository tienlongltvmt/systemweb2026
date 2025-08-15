import React from 'react';
import { Typography, Box } from '@material-ui/core';
import { useHistory, useLocation } from 'react-router-dom';
import { colors } from '@constants/colors';
import useStyles from './styles';

const Breadcrumb = ({ items = [], separator = '>', onItemClick }) => {
  const classes = useStyles();
  const history = useHistory();
  const location = useLocation();

  const handleItemClick = (item, index) => {
    if (onItemClick) {
      onItemClick(item, index);
    } else if (item.path) {
      history.push(item.path);
    }
  };

  const isActiveItem = (item, index) => {
    if (item.path) {
      return location.pathname === item.path;
    }
    // Nếu không có path, item cuối cùng sẽ là active
    return index === items.length - 1;
  };

  return (
    <Box className={classes.breadcrumbContainer}>
      {items.map((item, index) => (
        <React.Fragment key={index}>
          <Typography
            className={`${classes.breadcrumbItem} ${
              isActiveItem(item, index) ? classes.activeItem : classes.inactiveItem
            }`}
            onClick={() => handleItemClick(item, index)}
            style={{ cursor: item.path || onItemClick ? 'pointer' : 'default' }}
          >
            {item.label}
          </Typography>
          {index < items.length - 1 && (
            <Typography className={classes.separator}>
              {separator}
            </Typography>
          )}
        </React.Fragment>
      ))}
    </Box>
  );
};

export default Breadcrumb;