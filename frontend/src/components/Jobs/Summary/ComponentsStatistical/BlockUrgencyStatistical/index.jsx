import Box from '@mui/material/Box';
import Divider from '@mui/material/Divider';
import Typography from '@mui/material/Typography';
import * as React from 'react';
import { Link } from 'react-router-dom';
import queryString from 'query-string';
import useStyles from './styles';
import { setIdTasksSummary } from '@commons/storage';
import icons from '@assets/icon';
import { useTranslation } from 'react-i18next';

const BlockUrgencyStatistical = (props) => {
    const {
        numberState,
        state,
        numberUrgency,
        numberImportant,
        idsState,
        idsImportant,
        idsUrgency,
        codeSvg,
        idsOverDeadLine,
        numberOverDeadLine,
        idsInDeadline,
        numberInDeadline,
    } = props;
    const classes = useStyles();
    const { t } = useTranslation();
    return (
        <Box className={classes.root}>
            <Box display="flex" justifyContent="space-between">
                <Box alignSelf="center" marginLeft={1} marginTop={2}>
                    <Link
                        style={{ textDecoration: 'none' }}
                        to={{
                            pathname: '/request/lookup',
                            search: queryString.stringify({ redirectSummary: true }),
                        }}
                        target="_blank"
                        onClick={() => setIdTasksSummary(idsState)}
                    >
                        <Typography
                            style={{
                                fontWeight: 700,
                                fontSize: 30,
                                color: '#000000',
                                lineHeight: '38px',
                            }}
                        >
                            {numberState}
                        </Typography>
                        <Typography
                            style={{
                                fontWeight: 500,
                                fontSize: 14,
                                color: '#000000',
                                lineHeight: '20px',
                            }}
                        >
                            {state}
                        </Typography>
                    </Link>
                </Box>
                <Box alignSelf="flex-start">
                    <img src={icons[codeSvg]}></img>
                </Box>
            </Box>
            <Box marginLeft={1} style={{ display: 'flex', flexWrap: 'wrap' }}>
                <Box style={{ flexBasis: '49%' }}>
                    <Link
                        style={{ textDecoration: 'none' }}
                        to={{
                            pathname: '/request/lookup',
                            search: queryString.stringify({ redirectSummary: true }),
                        }}
                        target="_blank"
                        onClick={() => setIdTasksSummary(idsImportant)}
                    >
                        <Typography
                            style={{
                                fontWeight: 600,
                                fontSize: 16,
                                color: '#794F20',
                                display: 'inline',
                                marginRight: 4,
                                lineHeight: '24px',
                            }}
                        >
                            {numberImportant}
                        </Typography>
                        <Typography
                            style={{
                                fontWeight: 400,
                                fontSize: 12,
                                color: '#505050',
                                display: 'inline',
                                lineHeight: '14px',
                            }}
                        >
                            {t('binh_thuong')}
                        </Typography>
                    </Link>
                </Box>
                <Box style={{ flexBasis: '49%', paddingLeft: 4 }}>
                    <Link
                        style={{ textDecoration: 'none' }}
                        to={{
                            pathname: '/request/lookup',
                            search: queryString.stringify({ redirectSummary: true }),
                        }}
                        target="_blank"
                        onClick={() => setIdTasksSummary(idsUrgency)}
                    >
                        <Typography
                            style={{
                                fontWeight: 600,
                                fontSize: 16,
                                color: '#794F20',
                                display: 'inline',
                                marginRight: 4,
                                lineHeight: '24px',
                            }}
                        >
                            {numberUrgency}
                        </Typography>
                        <Typography
                            style={{
                                fontWeight: 400,
                                fontSize: 12,
                                color: '#505050',
                                display: 'inline',
                                lineHeight: '14px',
                            }}
                        >
                            {t('khan_cap')}
                        </Typography>
                    </Link>
                </Box>
                <Box style={{ flexBasis: '49%' }}>
                    <Link
                        style={{ textDecoration: 'none' }}
                        to={{
                            pathname: '/request/lookup',
                            search: queryString.stringify({ redirectSummary: true }),
                        }}
                        target="_blank"
                        onClick={() => setIdTasksSummary(idsInDeadline)}
                    >
                        <Typography
                            style={{
                                fontWeight: 600,
                                fontSize: 16,
                                color: '#794F20',
                                display: 'inline',
                                marginRight: 4,
                                lineHeight: '24px',
                            }}
                        >
                            {numberInDeadline}
                        </Typography>
                        <Typography
                            style={{
                                fontWeight: 400,
                                fontSize: 12,
                                color: '#505050',
                                display: 'inline',
                                lineHeight: '14px',
                            }}
                        >
                            {t('chua_qua_han')}
                        </Typography>
                    </Link>
                </Box>
                <Box style={{ flexBasis: '49%', paddingLeft: 4 }}>
                    <Link
                        style={{ textDecoration: 'none' }}
                        to={{
                            pathname: '/request/lookup',
                            search: queryString.stringify({ redirectSummary: true }),
                        }}
                        target="_blank"
                        onClick={() => setIdTasksSummary(idsOverDeadLine)}
                    >
                        <Typography
                            style={{
                                fontWeight: 600,
                                fontSize: 16,
                                color: 'red',
                                display: 'inline',
                                marginRight: 4,
                                lineHeight: '24px',
                            }}
                        >
                            {numberOverDeadLine}
                        </Typography>
                        <Typography
                            style={{
                                fontWeight: 400,
                                fontSize: 12,
                                color: 'red',
                                display: 'inline',
                                lineHeight: '14px',
                            }}
                        >
                            {t('qua_han')}
                        </Typography>
                    </Link>
                </Box>
            </Box>
        </Box>
    );
};

export default BlockUrgencyStatistical;
