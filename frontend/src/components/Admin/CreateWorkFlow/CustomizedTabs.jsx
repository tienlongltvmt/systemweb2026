import React from 'react';
import { withStyles } from '@material-ui/core/styles';
import Tabs from '@material-ui/core/Tabs';
import Tab from '@material-ui/core/Tab';

const StyledTabs = withStyles({
    root: {
        minHeight: 'unset',
        overflow: 'unset',
    },
    indicator: {
        display: 'none',
    },
    scrollButtons: {
        '&.Mui-disabled': {
            width: 0,
            opacity: 0,
            padding: 0,
            margin: 0,
        },
    },
    scroller: {
        overflow: 'unset !important',
    },
})(Tabs);

const StyledTab = withStyles({
    root: {
        minWidth: 'unset',
        minHeight: 'unset',
        fontSize: '20px',
        padding: '13px 0 12px 0',
        marginRight: '32px',
        fontWeight: 600,
        lineHeight: '140%',
        color: '#677383',
        letterSpacing: '0px',
        textTransform: 'initial',
        position: 'relative',
        '&:first-child': {
            marginLeft: 0,
        },
        '&:last-child': {
            marginRight: 0,
        },
        '&.Mui-selected': {
            color: '#151515',
            fontWeight: 600,
            '&::after': {
                content: '""',
                position: 'absolute',
                bottom: 0,
                left: 0,
                right: 0,
                height: '4px',
                backgroundColor: '#007FFF',
            },
        },
    },
})(Tab);

export default function CustomizedTabs({ valueTab = 0, setValueTab, tabs = [] }) {
    const handleChangeTab = (event, newValue) => {
        setValueTab(newValue);
    };

    return (
        <StyledTabs
            value={valueTab}
            onChange={handleChangeTab}
        >
            {tabs.map((tab, index) => (
                <StyledTab key={index} label={tab.label} />
            ))}
        </StyledTabs>
    );
}
