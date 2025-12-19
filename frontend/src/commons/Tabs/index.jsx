import React from 'react';
import Tabs from '@mui/material/Tabs';
import Tab from '@mui/material/Tab';
import { useTranslation } from 'react-i18next';
import { colors } from '@constants/colors';
import icons from '@assets/icon';

export default function CustomizedTabs(props) {
    const { valueTab = 1, setValueTab, labels = [], handleChange, hiddenAlertTriangle } = props;
    const { t } = useTranslation();
    const handleChangeTab = (event, newValue) => {
        setValueTab(newValue);
        handleChange && handleChange(newValue);
    };
    return (
        <Tabs
            variant="scrollable"
            value={valueTab}
            onChange={handleChangeTab}
            sx={{
                height: 'auto',
                width: 'auto',
                padding: 0,
                color: '#677383 !important',
                fontWeight: 600,
                borderBottom: '1px solid #F5F5F5',
                marginBottom: 2,
                '& .MuiTabs-indicator': {
                    display: 'none',
                },
                '& .MuiTab-root': {
                    position: 'relative',
                    minWidth: 'unset',
                    fontSize: '20px',
                    height: '39px',
                    padding: '0',
                    margin: '0 16px',
                    zIndex: 1,
                    fontWeight: 600,
                    lineHeight: '140%',
                    letterSpacing: '0px',
                    color: '#677383 !important',
                    textTransform: 'initial',
                    '&.Mui-selected': {
                        color: '#151515 !important',
                        backgroundColor: 'transparent',
                        '&::after': {
                            content: '""',
                            position: 'absolute',
                            bottom: 0,
                            left: '0',
                            width: '100%',
                            borderBottom: '2px solid #005FAF',
                        },
                    },
                    '&:first-of-type': {
                        marginLeft: 0,
                    },
                    '&:last-of-type': {
                        marginRight: 0
                    }
                },
                // Ẩn nút scroll bên trái khi nó đang disabled (đang ở đầu danh sách tab)
                '& .MuiTabScrollButton-root.Mui-disabled:first-of-type': {
                    width: 0,
                    opacity: 0,
                    padding: 0,
                    margin: 0,
                },
                '& .MuiTabScrollButton-root:last-of-type': {
                    width: 20,
                },
            }}
        >
            {labels.map((label) => {
              if(label == 'Tệp đính kèm') {
                return <Tab key={label} label={<div style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 8
                }}>
                  <p>{label}</p>
                  {
                    hiddenAlertTriangle ?  <img src={icons.dangerTriangle} width={20} height={20} /> : ''
                  }
                </div>} />;
              } else {
                return <Tab key={label} label={t(label)} />;
              }
            })}
        </Tabs>
    );
}
