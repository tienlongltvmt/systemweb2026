import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import { Link } from 'react-router-dom';
import queryString from 'query-string';
import * as React from 'react';
import useStyles from './styles';
import { setIdTasksSummary } from '@commons/storage';
import { icons } from '@assets/index';
import { useTranslation } from 'react-i18next';

const BlockSummary = (props) => {
    const { t } = useTranslation();
    const { number, ids } = props;
    return (
        <Link
            style={{ textDecoration: 'none' }}
            to={{
                pathname: '/request/lookup',
                search: queryString.stringify({ redirectSummary: true }),
            }}
            target="_blank"
            onClick={() => setIdTasksSummary(ids || [])}
        >
            <Box
                mb={1}
                style={{
                    height: 60,
                    display: 'flex',
                    justifyContent: 'space-between',
                    backgroundColor: '#FFFFFF',
                    border: '1px solid #F4F4F4',
                    borderRadius: 10,
                    cursor: 'pointer',
                }}
            >
                <Box></Box>
                <Box alignSelf="center" display="flex" alignItems="center">
                    <Typography
                        style={{
                            fontWeight: 700,
                            fontSize: 30,
                            color: '#000000',
                            lineHeight: '38px',
                            display: 'inline',
                            marginRight: 5,
                        }}
                    >
                        {number || 0}
                    </Typography>
                    <Typography
                        style={{
                            fontWeight: 600,
                            fontSize: 16,
                            color: '#000000',
                            lineHeight: '24px',
                            display: 'inline',
                        }}
                    >
                        {t('tong_so_cong_viec')}
                    </Typography>
                </Box>
                <Box alignSelf="flex-start">
                    <img src={icons.sum_work_summary}></img>
                </Box>
            </Box>
        </Link>
    );
};

export default BlockSummary;
