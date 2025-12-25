import React from 'react';
import Tabs from '@mui/material/Tabs';
import Tab from '@mui/material/Tab';
import { useTranslation } from 'react-i18next';

export default function CustomizedTabs(props) {
    const { valueTab = 0, setValueTab, labels = [] } = props;
    const { t } = useTranslation();
    
    const handleChangeTab = (event, newValue) => {
        setValueTab(newValue);
    };

    return (
        <Tabs
            variant="scrollable"
            value={valueTab}
            onChange={handleChangeTab}
            sx={{
                minHeight: 'unset',
                '& .MuiTabs-indicator': {
                    display: 'none',
                },
                '& .MuiTab-root': {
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
                    '&.Mui-selected': {
                        color: '#151515',
                        fontWeight: 600,
                        '&::after': {
                            content: '""',
                            position: 'absolute',
                            bottom: 0,
                            left: 0,
                            right: 0,
                            height: '2px',
                            backgroundColor: '#005FAF',
                        },
                    },
                    '&:first-of-type': {
                        marginLeft: 0,
                    },
                    '&:last-of-type': {
                        marginRight: 0,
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
                },
            }}
            className='tab-summary'
        >
            {labels.map((label) => (
                <Tab key={label} label={t(label)} />
            ))}
        </Tabs>
    );
}
