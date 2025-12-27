import React from 'react';
import { Box, Typography, Divider, Grid } from '@mui/material';
import Button from '@newCommon/Button';
import { PATH_ROUTE } from '@constants/pathRoute';
import { useHistory } from 'react-router';
import { Link } from 'react-router-dom';
import { setIdTasksSummary, setStatusListSummary } from '@commons/storage';
import queryString from 'query-string';

const generateClamp = (value) => {
    const min = value * 0.5;
    const mid = `calc(100vw * ${value} / 1920)`;
    const max = value;
    return `clamp(${min}px, ${mid}, ${max}px)`;
};

export default function WorkSummaryCard({ total, ids, statusList = [] }) {
    let history = useHistory();
    return (
        <Box
            style={{
                display: 'flex',
                flexDirection: 'column',
                padding: generateClamp(20),
                borderRadius: generateClamp(20),
                backgroundColor: '#fff',
                marginBottom: 24
            }}
        >
            {/* Header */}
            <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
                <Typography style={{ fontWeight: 600, fontSize: generateClamp(16), color: '#151515' }}>
                    Tổng công việc
                    <Link
                        style={{ textDecoration: 'none' }}
                        to={{
                            pathname: '/request/lookup',
                            search: queryString.stringify({ redirectSummary: true }),
                        }}
                        target="_blank"
                        onClick={() => {
                            setIdTasksSummary(ids || []);
                            setStatusListSummary(null);
                        }}
                    >
                        <Typography
                            component="span"
                            style={{ fontWeight: 600, fontSize: generateClamp(28), color: '#000000', marginLeft: generateClamp(24) }}
                        >
                            {total} công việc
                        </Typography>
                    </Link>
                </Typography>

                <Button
                    size='small'
                    variant='outline'
                    width={generateClamp(165)}
                    height={generateClamp(44)}
                    backgroundColor={'#005FAF'}
                    textColor={'#fff'}
                    style={{ fontSize: generateClamp(16), fontWeight: 500 }}
                    onClick={() => history.push(PATH_ROUTE.createBusiness)}
                >
                    <p>{'Tạo công việc'}</p>
                </Button>
            </Box>

            {/* Status list */}
            <Grid container spacing={2}>
                {statusList.map((item, index) => {
                    // Tính toán props responsive
                    let mdCols;
                    if (index < 4) {
                        mdCols = 3; // Hàng trên: 4 item
                    } else {
                        mdCols = 4; // Hàng dưới: 3 item
                    }

                    return (
                        <Grid
                            item
                            key={item.label}
                            xs={12}
                            sm={6}
                            md={mdCols}
                            lg // dùng flex để giãn đều
                            sx={{ display: 'flex', flexDirection: 'column', position: 'relative', }}
                        >
                            <Link
                                style={{ textDecoration: 'none' }}
                                to={{
                                    pathname: '/request/lookup',
                                    search: queryString.stringify({ redirectSummary: true }),
                                }}
                                target="_blank"
                                onClick={() => {
                                    setIdTasksSummary(item.ids || []);
                                    setStatusListSummary([item]);
                                }}
                            >
                                <Box display="flex" alignItems="center" mb={0.5}>
                                    <Box
                                        sx={{
                                            width: 12,
                                            height: 12,
                                            borderRadius: '50%',
                                            bgcolor: item.color,
                                            mr: 1.5
                                        }}
                                    />
                                    <Typography sx={{ fontSize: generateClamp(14), fontWeight: 400, color: '#000000' }}>
                                        {item.label}
                                    </Typography>
                                </Box>
                                <Box display="flex" alignItems="center" mb={0.5}>
                                    <Box
                                        sx={{
                                            width: 12,
                                            height: 12,
                                            borderRadius: '50%',
                                            bgcolor: 'transparent',
                                            mr: 1.5
                                        }}
                                    />
                                    <Typography sx={{ fontSize: generateClamp(20), fontWeight: 600, color: '#000000' }}>
                                        {item.value}
                                    </Typography>
                                </Box>
                            </Link>

                            <Divider
                                orientation="vertical"
                                flexItem
                                sx={{
                                    borderColor: '#E3E3E3',
                                    position: 'absolute',
                                    height: '80%',
                                    right: { md: 10, lg: 20 },
                                    top: '20%',
                                    bottom: '20%',
                                    display: { xs: 'none', md: 'block' }
                                }}
                            />
                        </Grid>
                    );
                })}
            </Grid>
        </Box>
    );
}
