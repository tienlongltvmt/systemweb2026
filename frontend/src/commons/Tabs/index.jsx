import React from 'react';
import { makeStyles } from '@material-ui/core/styles';
import Tabs from '@material-ui/core/Tabs';
import Tab from '@material-ui/core/Tab';
import { useTranslation } from 'react-i18next';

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
        '& .MuiTab-textColorInherit.Mui-selected': {
            color: '#794F20',
            backgroundColor: '#F9F1DA',
            borderBottom: '4px solid #007FFF',
        },
    },
    buttonTabStyles: {
        marginRight: 39,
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

    return (
        <Tabs
            variant="scrollable"
            value={valueTab}
            onChange={handleChangeTab}
            className={classes.TabsStyles}
        >
            {labels.map((label) => {
                return <Tab key={label} label={t(label)} className={classes.buttonTabStyles} />;
            })}
        </Tabs>
    );
}
