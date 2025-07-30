import React, { useState, useEffect } from 'react';
import ReactDOM from 'react-dom';
import { Pie } from '@ant-design/plots';
import { Box, Typography } from "@material-ui/core";
import { fontSize } from '@mui/system';
import { useTranslation } from 'react-i18next';

const PieChart = props => {
  const { data } = props;

  const { t } = useTranslation();
  const initialValue = 0;
  const sumRecords = data.map(val => val.records).reduce((previousValue, currentValue) => previousValue + currentValue,initialValue);
  const config = {
    height: '100%',
    appendPadding: 10,
    data,
    angleField: 'value',
    colorField: 'type',
    color: ['#007FFF', '#1954C5', '#F29D41', '#3E85F7', '#3A845D', '#E12A00', '#F09480'],
    radius: 1,
    label: {
      type: 'outer',
      content: (item) => {
        return `${(item.value).toFixed(1)}%`;
      },
      style: {
        fontSize: 11,
      }
    },
    tooltip: {
      customContent: (title, data) => {
        return (
          <>
            <Box display='flex' p={1}>
              <Typography style={{ fontSize: 12 }}>Trạng thái:&nbsp;</Typography>
              <Typography style={{ fontSize: 12, fontWeight: 600 }}>{data && data?.length > 0 ? data[0].data?.type : ''}</Typography>
            </Box>
            <Box display='flex' px={1} pb={1}>
              <Typography style={{ fontSize: 12 }}>Số công việc:&nbsp;</Typography>
              <Typography style={{ fontSize: 12, fontWeight: 600 }}>{data && data?.length > 0 ? data[0].data?.records : ''}</Typography>
            </Box>
          </>
        )
      }
    },
    // interactions: [
    //   {
    //     type: 'pie-legend-active',
    //   },
    //   {
    //     type: 'element-active',
    //   },
    // ],
  };
  return (
    sumRecords > 0 ?
    <Pie {...config} /> : 
    <Box height='100%' display='flex' justifyContent='center' alignItems='center'>
      <Typography>{t('khong_co_du_lieu')}</Typography>
    </Box>
  )
};

export default React.memo(PieChart) 
