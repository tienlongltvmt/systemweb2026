import React from 'react';
import { makeStyles } from '@material-ui/core/styles';
import Tabs from '@material-ui/core/Tabs';
import Tab from '@material-ui/core/Tab';
import { useTranslation } from 'react-i18next';
import { colors } from '@constants/colors';
import icons from '@assets/icon';

const useStyles = makeStyles((theme) => ({
    tabStyles: {
        width: 360,
    },
    TabsStyles: {
        // height: 41,
        height: 'auto',
        width: 'auto',
        padding: 0,
        color: '#677383',
        fontWeight: 600,
        borderBottom: '1px solid #F5F5F5',
        marginBottom: 16,
        '& .MuiTabs-indicator': {
            // height: 2,
            // backgroundColor: '#005FAF',
            // bottom: -2,
            display: 'none',
        },
        '& .MuiTab-wrapper': {
            fontWeight: 600,
            fontSize: '18px',
            lineHeight: '140%',
            letterSpacing: '0px'
        },
        '& .MuiTab-root': {
            position: 'relative',
            minWidth: 'unset',
            '&.Mui-selected': {
                color: '#151515',
                backgroundColor: '#F8F8F8',
                '&::after': {
                    content: '""',
                    position: 'absolute',
                    bottom: 0,
                    left: '0',
                    width: '100%',
                    borderBottom: '2px solid #005FAF',
                },
            },
        },
        '& .MuiTab-root::first-child': {
            marginLeft: 0
        },
        '& .MuiTab-root::last-child': {
            marginRight: 0
        },
        '& .MuiTabScrollButton-root': {
            width: 20
        }
    },
    buttonTabStyles: {
        fontSize: 14,
        height: 39,
        padding: '0 16px',
        zIndex: 1,
    },
}));

export default function CustomizedTabs(props) {
    const classes = useStyles();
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
            className={`${classes.TabsStyles}`}
        >
            {labels.map((label) => {
              if(label == 'File đính kèm') {
                return <Tab key={label} label={<div style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 8
                }}>
                  <p>{label}</p>
                  {
                    hiddenAlertTriangle ?  <img src={icons.dangerTriangle} width={20} height={20} /> : ''
                  }
                </div>} className={classes.buttonTabStyles} />;
              } else {
                return <Tab key={label} label={t(label)} className={`${classes.buttonTabStyles}`} />;
              }
            })}
        </Tabs>
    );
}
