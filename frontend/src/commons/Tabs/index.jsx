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
        height: 39,
        width: 'auto',
        padding: 0,
        color: '#7E7E7E',
        fontWeight: 600,
        borderBottom: '1px solid #F5F5F5',
        '& .MuiTabs-indicator': {
            height: 2,
            backgroundColor: '#007FFF',
        },
        '& .MuiTab-wrapper': {
            fontWeight: 600,
            fontSize: '18px',
            lineHeight: '140%',
            letterSpacing: '0px'
        },
        '& .MuiTab-textColorInherit.Mui-selected': {
            color: colors.systemBlack,
            backgroundColor: colors.white,
            borderBottom: `4px solid ${colors.brandSecondC1000}`,
        },
        '& .MuiTab-root': {
            minWidth: 'unset',
            margin: '0 20px'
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
        padding: 0,
        zIndex: 1,
    },
}));

export default function CustomizedTabs(props) {
    const classes = useStyles();
    const { valueTab = 1, setValueTab, labels = [], handleChange } = props;
    const { t } = useTranslation();
    const handleChangeTab = (event, newValue) => {
        setValueTab(newValue);
        handleChange && handleChange(newValue);
    };
    console.log(labels,'labels');
    return (
        <Tabs
            variant="scrollable"
            value={valueTab}
            onChange={handleChangeTab}
            className={classes.TabsStyles}
        >
            {labels.map((label) => {
              if(label == 'File đính kèm') {
                return <Tab key={label} label={<div style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 8
                }}>
                  <p>{label}</p>
                  <img src={icons.dangerTriangle} width={20} height={20} />
                </div>} className={classes.buttonTabStyles} />;
              } else {
                return <Tab key={label} label={t(label)} className={classes.buttonTabStyles} />;
              }
            })}
        </Tabs>
    );
}
